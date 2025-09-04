import { format, parse } from "date-fns";
import { Card } from "@/components/ui/card";

interface TimelineEvent {
  id: string;
  type: 'meeting' | 'task' | 'reminder' | 'prayer';
  title: string;
  description?: string;
  time: string;
  endTime?: string;
  priority?: 'high' | 'medium' | 'low';
  icon: string;
  color: string;
}

interface DailyTimelineProps {
  meetings: any[];
  tasks: any[];
  reminders: any[];
  prayerTimes: any;
  date?: string;
}

export default function DailyTimeline({ meetings, tasks, reminders, prayerTimes, date }: DailyTimelineProps) {
  const hours = Array.from({ length: 14 }, (_, i) => i + 7); // 7 AM to 8 PM

  // Convert data to timeline events
  const events: TimelineEvent[] = [];

  // Add meetings
  meetings.forEach(meeting => {
    events.push({
      id: meeting.id,
      type: 'meeting',
      title: meeting.title,
      description: meeting.description,
      time: format(new Date(meeting.startTime), 'h:mm a'),
      endTime: format(new Date(meeting.endTime), 'h:mm a'),
      icon: 'fas fa-video',
      color: 'meeting-card',
    });
  });

  // Add tasks with due times
  tasks.forEach(task => {
    if (task.dueDate) {
      events.push({
        id: task.id,
        type: 'task',
        title: task.title,
        description: task.description,
        time: format(new Date(task.dueDate), 'h:mm a'),
        priority: task.priority,
        icon: 'fas fa-tasks',
        color: `priority-${task.priority}`,
      });
    }
  });

  // Add reminders
  reminders.forEach(reminder => {
    events.push({
      id: reminder.id,
      type: 'reminder',
      title: reminder.title,
      description: reminder.description,
      time: format(new Date(reminder.reminderTime), 'h:mm a'),
      icon: 'fas fa-bell',
      color: 'bg-blue-500',
    });
  });

  // Add prayer times
  if (prayerTimes) {
    const prayers = [
      { name: 'Fajr', time: prayerTimes.fajr },
      { name: 'Dhuhr', time: prayerTimes.dhuhr },
      { name: 'Asr', time: prayerTimes.asr },
      { name: 'Maghrib', time: prayerTimes.maghrib },
      { name: 'Isha', time: prayerTimes.isha },
    ];

    prayers.forEach((prayer, index) => {
      events.push({
        id: `prayer-${index}`,
        type: 'prayer',
        title: `${prayer.name} Prayer`,
        time: prayer.time,
        icon: 'fas fa-moon',
        color: 'prayer-time',
      });
    });
  }

  // Group events by hour
  const eventsByHour = new Map<number, TimelineEvent[]>();
  events.forEach(event => {
    try {
      const eventTime = parse(event.time, 'h:mm a', new Date());
      const hour = eventTime.getHours();
      if (!eventsByHour.has(hour)) {
        eventsByHour.set(hour, []);
      }
      eventsByHour.get(hour)!.push(event);
    } catch (error) {
      console.warn('Failed to parse event time:', event.time);
    }
  });

  return (
    <Card className="bg-card rounded-xl border border-border p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">Today's Schedule</h2>
        <div className="flex items-center space-x-2">
          <button 
            className="p-2 text-muted-foreground hover:text-foreground transition-colors"
            data-testid="button-prev-day"
          >
            <i className="fas fa-chevron-left"></i>
          </button>
          <span className="text-sm text-muted-foreground" data-testid="text-current-date">
            {date ? format(new Date(date), 'MMM d, yyyy') : format(new Date(), 'MMM d, yyyy')}
          </span>
          <button 
            className="p-2 text-muted-foreground hover:text-foreground transition-colors"
            data-testid="button-next-day"
          >
            <i className="fas fa-chevron-right"></i>
          </button>
        </div>
      </div>

      <div className="space-y-0 max-h-96 overflow-y-auto scroll-hide">
        {hours.map(hour => {
          const hourEvents = eventsByHour.get(hour) || [];
          const timeString = format(new Date().setHours(hour, 0, 0, 0), 'h:mm a');

          return (
            <div key={hour} className="grid grid-cols-12 gap-4 timeline-hour border-b border-border/50 py-3">
              <div className="col-span-2 text-sm text-muted-foreground font-medium">
                {timeString}
              </div>
              <div className="col-span-10">
                {hourEvents.length === 0 ? (
                  <div className="h-6"></div>
                ) : (
                  <div className="space-y-2">
                    {hourEvents.map(event => (
                      <div 
                        key={event.id} 
                        className={`${event.color} text-white p-3 rounded-lg`}
                        data-testid={`timeline-event-${event.type}-${event.id}`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium">{event.title}</h4>
                            {event.description && (
                              <p className="text-sm opacity-80">{event.description}</p>
                            )}
                            {event.endTime && event.endTime !== event.time && (
                              <p className="text-sm opacity-80">{event.time} - {event.endTime}</p>
                            )}
                          </div>
                          <i className={event.icon}></i>
                        </div>
                        {event.priority && (
                          <span className={`priority-${event.priority} text-white px-2 py-1 rounded text-xs mt-2 inline-block`}>
                            {event.priority.toUpperCase()}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
