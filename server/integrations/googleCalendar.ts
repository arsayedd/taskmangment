import { google } from 'googleapis';

export class GoogleCalendarService {
  private calendar: any;

  constructor() {
    // Initialize with service account or OAuth2 credentials
    try {
      const auth = new google.auth.GoogleAuth({
        scopes: ['https://www.googleapis.com/auth/calendar.readonly'],
        // keyFile: 'path/to/service-account-key.json', // Uncomment when ready
      });
      this.calendar = google.calendar({ version: 'v3', auth });
    } catch (error) {
      console.warn('Google Calendar initialization failed:', error.message);
    }
  }

  async isConnected(): Promise<boolean> {
    try {
      if (!this.calendar) return false;
      // Test connection by listing calendars
      await this.calendar.calendarList.list({ maxResults: 1 });
      return true;
    } catch (error) {
      return false;
    }
  }

  async syncMeetings(userId: string): Promise<any[]> {
    try {
      if (!this.calendar) {
        throw new Error('Google Calendar not configured');
      }

      const now = new Date();
      const oneMonthFromNow = new Date();
      oneMonthFromNow.setMonth(now.getMonth() + 1);

      const response = await this.calendar.events.list({
        calendarId: 'primary',
        timeMin: now.toISOString(),
        timeMax: oneMonthFromNow.toISOString(),
        maxResults: 50,
        singleEvents: true,
        orderBy: 'startTime',
      });

      const events = response.data.items || [];
      
      return events.map((event: any) => ({
        title: event.summary || 'Untitled Meeting',
        description: event.description || '',
        startTime: event.start.dateTime || event.start.date,
        endTime: event.end.dateTime || event.end.date,
        location: event.location || '',
        meetingUrl: event.hangoutLink || event.conferenceData?.entryPoints?.[0]?.uri || '',
        attendees: event.attendees?.map((a: any) => a.email) || [],
        source: 'google_calendar',
        status: 'scheduled',
      }));
    } catch (error) {
      console.error('Google Calendar sync error:', error);
      // Return mock data for development
      return [
        {
          title: 'Team Standup (Google Calendar)',
          description: 'Daily team sync meeting',
          startTime: new Date().toISOString(),
          endTime: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
          location: 'Google Meet',
          meetingUrl: 'https://meet.google.com/sample-link',
          attendees: ['team@example.com'],
          source: 'google_calendar',
          status: 'scheduled',
        }
      ];
    }
  }

  async createMeeting(userId: string, meetingData: any): Promise<any> {
    try {
      if (!this.calendar) {
        throw new Error('Google Calendar not configured');
      }

      const event = {
        summary: meetingData.title,
        description: meetingData.description,
        start: {
          dateTime: meetingData.startTime,
          timeZone: 'UTC',
        },
        end: {
          dateTime: meetingData.endTime,
          timeZone: 'UTC',
        },
        attendees: meetingData.attendees?.map((email: string) => ({ email })) || [],
        conferenceData: {
          createRequest: {
            requestId: `${Date.now()}`,
            conferenceSolutionKey: { type: 'hangoutsMeet' },
          },
        },
      };

      const response = await this.calendar.events.insert({
        calendarId: 'primary',
        resource: event,
        conferenceDataVersion: 1,
      });

      return response.data;
    } catch (error) {
      console.error('Failed to create Google Calendar meeting:', error);
      throw error;
    }
  }
}