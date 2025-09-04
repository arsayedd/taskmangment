import { Card } from "@/components/ui/card";

interface PrayerTime {
  fajr: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
}

interface PrayerTimesProps {
  prayerTimes?: PrayerTime;
}

export default function PrayerTimes({ prayerTimes }: PrayerTimesProps) {
  const prayers = [
    { name: 'Fajr', time: prayerTimes?.fajr || '5:45 AM' },
    { name: 'Dhuhr', time: prayerTimes?.dhuhr || '12:15 PM' },
    { name: 'Asr', time: prayerTimes?.asr || '3:30 PM' },
    { name: 'Maghrib', time: prayerTimes?.maghrib || '6:42 PM' },
    { name: 'Isha', time: prayerTimes?.isha || '8:15 PM' },
  ];

  // Determine current prayer
  const getCurrentPrayer = () => {
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    const parseTime = (timeStr: string) => {
      const [time, ampm] = timeStr.split(' ');
      const [hours, minutes] = time.split(':').map(Number);
      const hour24 = ampm === 'PM' && hours !== 12 ? hours + 12 : ampm === 'AM' && hours === 12 ? 0 : hours;
      return hour24 * 60 + minutes;
    };

    for (let i = 0; i < prayers.length; i++) {
      const prayer = prayers[i];
      const nextPrayer = prayers[i + 1];
      const prayerTime = parseTime(prayer.time);
      const nextPrayerTime = nextPrayer ? parseTime(nextPrayer.time) : 24 * 60;
      
      if (currentTime >= prayerTime && currentTime < nextPrayerTime) {
        return prayer.name;
      }
    }
    
    return null;
  };

  const currentPrayer = getCurrentPrayer();

  return (
    <Card className="bg-card rounded-xl border border-border p-6">
      <h2 className="text-lg font-semibold mb-4">Prayer Times</h2>
      <div className="space-y-2">
        {prayers.map((prayer) => {
          const isCurrent = currentPrayer === prayer.name;
          return (
            <div 
              key={prayer.name}
              className={`flex items-center justify-between py-2 ${
                isCurrent ? 'bg-green-50 px-2 rounded' : ''
              }`}
              data-testid={`prayer-time-${prayer.name.toLowerCase()}`}
            >
              <span className={`text-sm ${isCurrent ? 'font-medium' : ''}`}>
                {prayer.name}
              </span>
              <span className={`text-sm ${isCurrent ? 'font-medium' : ''}`}>
                {prayer.time}
              </span>
            </div>
          );
        })}
      </div>
      
      {currentPrayer && (
        <div className="mt-4 p-3 bg-green-500/10 rounded-lg border border-green-500/20">
          <div className="flex items-center space-x-2">
            <i className="fas fa-moon text-green-600"></i>
            <span className="text-sm text-green-600 font-medium">
              Current: {currentPrayer} Prayer
            </span>
          </div>
        </div>
      )}
    </Card>
  );
}
