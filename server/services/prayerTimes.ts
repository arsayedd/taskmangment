import { format } from 'date-fns';

export interface PrayerTimesData {
  fajr: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
}

export class PrayerTimesService {
  async getPrayerTimes(date: string, latitude?: number, longitude?: number): Promise<PrayerTimesData> {
    try {
      // Use Aladhan API for prayer times calculation
      const lat = latitude || 40.7128; // Default to NYC coordinates
      const lng = longitude || -74.0060;
      const dateFormatted = format(new Date(date), 'dd-MM-yyyy');
      
      const response = await fetch(
        `http://api.aladhan.com/v1/timings/${dateFormatted}?latitude=${lat}&longitude=${lng}&method=2`
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch prayer times');
      }
      
      const data = await response.json();
      const timings = data.data.timings;
      
      return {
        fajr: this.formatTime(timings.Fajr),
        dhuhr: this.formatTime(timings.Dhuhr),
        asr: this.formatTime(timings.Asr),
        maghrib: this.formatTime(timings.Maghrib),
        isha: this.formatTime(timings.Isha),
      };
    } catch (error) {
      console.error('Error fetching prayer times:', error);
      
      // Fallback to fixed times if API fails
      return {
        fajr: '5:45 AM',
        dhuhr: '12:15 PM',
        asr: '3:30 PM',
        maghrib: '6:42 PM',
        isha: '8:15 PM',
      };
    }
  }

  private formatTime(time24: string): string {
    const [hours, minutes] = time24.split(':');
    const hour24 = parseInt(hours);
    const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
    const ampm = hour24 >= 12 ? 'PM' : 'AM';
    return `${hour12}:${minutes} ${ampm}`;
  }

  getCurrentPrayer(prayerTimes: PrayerTimesData): string | null {
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    const prayers = [
      { name: 'Fajr', time: this.parseTime(prayerTimes.fajr) },
      { name: 'Dhuhr', time: this.parseTime(prayerTimes.dhuhr) },
      { name: 'Asr', time: this.parseTime(prayerTimes.asr) },
      { name: 'Maghrib', time: this.parseTime(prayerTimes.maghrib) },
      { name: 'Isha', time: this.parseTime(prayerTimes.isha) },
    ];
    
    // Find current or next prayer
    for (let i = 0; i < prayers.length; i++) {
      const prayer = prayers[i];
      const nextPrayer = prayers[i + 1];
      
      if (currentTime >= prayer.time && (!nextPrayer || currentTime < nextPrayer.time)) {
        return prayer.name;
      }
    }
    
    return null;
  }

  private parseTime(timeStr: string): number {
    const [time, ampm] = timeStr.split(' ');
    const [hours, minutes] = time.split(':').map(Number);
    const hour24 = ampm === 'PM' && hours !== 12 ? hours + 12 : ampm === 'AM' && hours === 12 ? 0 : hours;
    return hour24 * 60 + minutes;
  }
}

export const prayerTimesService = new PrayerTimesService();
