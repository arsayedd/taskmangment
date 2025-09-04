import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Sidebar from "@/components/dashboard/Sidebar";
import Header from "@/components/dashboard/Header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { format, addDays, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay } from "date-fns";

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

export default function Calendar() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: meetings, isLoading: meetingsLoading, error } = useQuery({
    queryKey: ["/api/meetings"],
    retry: false,
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (error && isUnauthorizedError(error as Error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [error, toast]);

  const createMeetingMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest('POST', '/api/meetings', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/meetings'] });
      toast({ title: "Success", description: "Meeting created successfully" });
      setIsCreateDialogOpen(false);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create meeting", variant: "destructive" });
    },
  });

  if (isLoading || meetingsLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading calendar...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const weekStart = startOfWeek(selectedDate);
  const weekEnd = endOfWeek(selectedDate);
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

  const getMeetingsForDate = (date: Date) => {
    if (!meetings) return [];
    return meetings.filter((meeting: Meeting) => 
      isSameDay(new Date(meeting.startTime), date)
    );
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-auto p-6" data-testid="calendar-main">
          <div className="max-w-7xl mx-auto">
            {/* Calendar Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-semibold">Calendar</h1>
                <p className="text-muted-foreground">Manage your meetings and events</p>
              </div>
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-create-meeting">
                    <i className="fas fa-plus mr-2"></i>New Meeting
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Meeting</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.target as HTMLFormElement);
                    createMeetingMutation.mutate({
                      title: formData.get('title'),
                      description: formData.get('description'),
                      startTime: new Date(formData.get('startTime') as string),
                      endTime: new Date(formData.get('endTime') as string),
                      location: formData.get('location'),
                    });
                  }}>
                    <div className="space-y-4">
                      <Input name="title" placeholder="Meeting title" required data-testid="input-meeting-title" />
                      <Textarea name="description" placeholder="Description (optional)" data-testid="textarea-meeting-description" />
                      <Input name="startTime" type="datetime-local" required data-testid="input-meeting-start" />
                      <Input name="endTime" type="datetime-local" required data-testid="input-meeting-end" />
                      <Input name="location" placeholder="Location (optional)" data-testid="input-meeting-location" />
                      <Button type="submit" disabled={createMeetingMutation.isPending} data-testid="button-submit-meeting">
                        {createMeetingMutation.isPending ? 'Creating...' : 'Create Meeting'}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Week Navigation */}
            <div className="flex items-center justify-between mb-6">
              <Button
                variant="outline"
                onClick={() => setSelectedDate(addDays(selectedDate, -7))}
                data-testid="button-prev-week"
              >
                <i className="fas fa-chevron-left mr-2"></i>Previous Week
              </Button>
              <h2 className="text-lg font-medium">
                {format(weekStart, 'MMM d')} - {format(weekEnd, 'MMM d, yyyy')}
              </h2>
              <Button
                variant="outline"
                onClick={() => setSelectedDate(addDays(selectedDate, 7))}
                data-testid="button-next-week"
              >
                Next Week<i className="fas fa-chevron-right ml-2"></i>
              </Button>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-4">
              {weekDays.map((day) => {
                const dayMeetings = getMeetingsForDate(day);
                const isToday = isSameDay(day, new Date());
                
                return (
                  <Card key={day.toISOString()} className={`p-4 min-h-[200px] ${isToday ? 'ring-2 ring-primary' : ''}`}>
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-medium">{format(day, 'EEE')}</h3>
                        <p className={`text-2xl ${isToday ? 'text-primary font-bold' : ''}`}>
                          {format(day, 'd')}
                        </p>
                      </div>
                      {dayMeetings.length > 0 && (
                        <Badge variant="secondary">{dayMeetings.length}</Badge>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      {dayMeetings.slice(0, 3).map((meeting: Meeting) => (
                        <div
                          key={meeting.id}
                          className="p-2 bg-primary/10 rounded text-xs"
                          data-testid={`meeting-${meeting.id}`}
                        >
                          <p className="font-medium truncate">{meeting.title}</p>
                          <p className="text-muted-foreground">
                            {format(new Date(meeting.startTime), 'h:mm a')}
                          </p>
                        </div>
                      ))}
                      {dayMeetings.length > 3 && (
                        <p className="text-xs text-muted-foreground">
                          +{dayMeetings.length - 3} more
                        </p>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}