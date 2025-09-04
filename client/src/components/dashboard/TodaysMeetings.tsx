import { Card } from "@/components/ui/card";
import { format } from "date-fns";

interface Meeting {
  id: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  location?: string;
  meetingUrl?: string;
  source: string;
}

interface TodaysMeetingsProps {
  meetings: Meeting[];
}

export default function TodaysMeetings({ meetings }: TodaysMeetingsProps) {
  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'google_calendar':
        return 'fas fa-video';
      case 'zoom':
        return 'fas fa-video';
      case 'teams':
        return 'fas fa-users';
      default:
        return 'fas fa-calendar';
    }
  };

  const getSourceColor = (index: number) => {
    const colors = ['bg-blue-500', 'bg-red-500', 'bg-green-500', 'bg-purple-500', 'bg-yellow-500'];
    return colors[index % colors.length];
  };

  return (
    <Card className="bg-card rounded-xl border border-border p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Today's Meetings</h2>
        <span className="text-sm text-muted-foreground" data-testid="text-meetings-count">
          {meetings.length} meetings
        </span>
      </div>
      
      {meetings.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <i className="fas fa-calendar-times text-2xl mb-2"></i>
          <p className="text-sm">No meetings scheduled for today</p>
        </div>
      ) : (
        <div className="space-y-3">
          {meetings.map((meeting, index) => (
            <div 
              key={meeting.id} 
              className="flex items-center space-x-3 p-3 bg-muted rounded-lg"
              data-testid={`meeting-card-${meeting.id}`}
            >
              <div className={`w-2 h-8 ${getSourceColor(index)} rounded-full`}></div>
              <div className="flex-1">
                <h4 className="font-medium text-sm">{meeting.title}</h4>
                <p className="text-xs text-muted-foreground">
                  {format(new Date(meeting.startTime), 'h:mm a')} - {format(new Date(meeting.endTime), 'h:mm a')}
                </p>
                {meeting.location && (
                  <p className="text-xs text-muted-foreground mt-1">
                    <i className="fas fa-map-marker-alt mr-1"></i>
                    {meeting.location}
                  </p>
                )}
              </div>
              <div className="flex flex-col items-center space-y-1">
                <i className={`${getSourceIcon(meeting.source)} text-muted-foreground`}></i>
                {meeting.meetingUrl && (
                  <a 
                    href={meeting.meetingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary hover:underline"
                    data-testid={`meeting-join-${meeting.id}`}
                  >
                    Join
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
