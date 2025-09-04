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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format, addDays, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, parseISO, addMinutes } from "date-fns";

interface Meeting {
  id: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  location?: string;
  meetingUrl?: string;
  attendees?: string[];
  source: string;
  status: 'scheduled' | 'completed' | 'cancelled';
}

export default function Meetings() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<Meeting | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');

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
      toast({ 
        title: "✅ Success", 
        description: "Meeting created successfully!",
      });
      setIsCreateDialogOpen(false);
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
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
      toast({ 
        title: "❌ Error", 
        description: "Failed to create meeting", 
        variant: "destructive" 
      });
    },
  });

  const updateMeetingMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      return await apiRequest('PATCH', `/api/meetings/${id}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/meetings'] });
      toast({ 
        title: "✅ Success", 
        description: "Meeting updated successfully!",
      });
      setIsEditDialogOpen(false);
      setEditingMeeting(null);
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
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
      toast({ 
        title: "❌ Error", 
        description: "Failed to update meeting", 
        variant: "destructive" 
      });
    },
  });

  const deleteMeetingMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest('DELETE', `/api/meetings/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/meetings'] });
      toast({ 
        title: "✅ Success", 
        description: "Meeting deleted successfully!",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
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
      toast({ 
        title: "❌ Error", 
        description: "Failed to delete meeting", 
        variant: "destructive" 
      });
    },
  });

  if (isLoading || meetingsLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading meetings...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const handleEditMeeting = (meeting: Meeting) => {
    setEditingMeeting(meeting);
    setIsEditDialogOpen(true);
  };

  const handleJoinMeeting = (meeting: Meeting) => {
    if (meeting.meetingUrl) {
      window.open(meeting.meetingUrl, '_blank');
    } else {
      toast({
        title: "No meeting link",
        description: "This meeting doesn't have a join link",
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'scheduled':
        return <Badge className="bg-blue-500 text-white">Scheduled</Badge>;
      case 'completed':
        return <Badge className="bg-green-500 text-white">Completed</Badge>;
      case 'cancelled':
        return <Badge className="bg-red-500 text-white">Cancelled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const weekStart = startOfWeek(selectedDate);
  const weekEnd = endOfWeek(selectedDate);
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

  const getMeetingsForDate = (date: Date) => {
    if (!meetings || !Array.isArray(meetings)) return [];
    return (meetings as Meeting[]).filter((meeting: Meeting) => 
      isSameDay(parseISO(meeting.startTime), date)
    );
  };

  const upcomingMeetings = (meetings as Meeting[] || []).filter((meeting: Meeting) => {
    const meetingDate = parseISO(meeting.startTime);
    return meetingDate > new Date() && meeting.status === 'scheduled';
  }).slice(0, 5);

  const MeetingForm = ({ meeting, onSubmit, isLoading }: { meeting?: Meeting; onSubmit: (data: any) => void; isLoading: boolean }) => (
    <form onSubmit={(e) => {
      e.preventDefault();
      const formData = new FormData(e.target as HTMLFormElement);
      onSubmit({
        title: formData.get('title'),
        description: formData.get('description'),
        startTime: new Date(formData.get('startTime') as string),
        endTime: new Date(formData.get('endTime') as string),
        location: formData.get('location'),
        meetingUrl: formData.get('meetingUrl'),
        attendees: (formData.get('attendees') as string)?.split(',').map(email => email.trim()).filter(Boolean) || [],
      });
    }}>
      <div className="space-y-4">
        <Input 
          name="title" 
          placeholder="Meeting title" 
          required 
          defaultValue={meeting?.title}
          data-testid="input-meeting-title" 
        />
        <Textarea 
          name="description" 
          placeholder="Meeting description (optional)" 
          defaultValue={meeting?.description}
          data-testid="textarea-meeting-description" 
        />
        <div className="grid grid-cols-2 gap-4">
          <Input 
            name="startTime" 
            type="datetime-local" 
            required 
            defaultValue={meeting ? format(parseISO(meeting.startTime), "yyyy-MM-dd'T'HH:mm") : ''}
            data-testid="input-meeting-start" 
          />
          <Input 
            name="endTime" 
            type="datetime-local" 
            required 
            defaultValue={meeting ? format(parseISO(meeting.endTime), "yyyy-MM-dd'T'HH:mm") : ''}
            data-testid="input-meeting-end" 
          />
        </div>
        <Input 
          name="location" 
          placeholder="Location (optional)" 
          defaultValue={meeting?.location}
          data-testid="input-meeting-location" 
        />
        <Input 
          name="meetingUrl" 
          placeholder="Meeting URL/Link (optional)" 
          defaultValue={meeting?.meetingUrl}
          data-testid="input-meeting-url" 
        />
        <Input 
          name="attendees" 
          placeholder="Attendees (comma-separated emails)" 
          defaultValue={meeting?.attendees?.join(', ')}
          data-testid="input-meeting-attendees" 
        />
        <Button type="submit" disabled={isLoading} className="w-full" data-testid="button-submit-meeting">
          {isLoading ? (
            <>
              <i className="fas fa-spinner animate-spin mr-2"></i>
              {meeting ? 'Updating...' : 'Creating...'}
            </>
          ) : (
            <>
              <i className={`fas ${meeting ? 'fa-edit' : 'fa-plus'} mr-2`}></i>
              {meeting ? 'Update Meeting' : 'Create Meeting'}
            </>
          )}
        </Button>
      </div>
    </form>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-auto p-6" data-testid="meetings-main">
          <div className="max-w-7xl mx-auto">
            {/* Meetings Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold flex items-center">
                  <i className="fas fa-video mr-3 text-blue-500"></i>
                  Meetings
                </h1>
                <p className="text-muted-foreground">Manage your meetings and video conferences</p>
              </div>
              <div className="flex items-center space-x-3">
                <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as 'list' | 'calendar')}>
                  <TabsList>
                    <TabsTrigger value="list" data-testid="tab-list-view">
                      <i className="fas fa-list mr-2"></i>List
                    </TabsTrigger>
                    <TabsTrigger value="calendar" data-testid="tab-calendar-view">
                      <i className="fas fa-calendar mr-2"></i>Calendar
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
                <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-blue-500 hover:bg-blue-600" data-testid="button-create-meeting">
                      <i className="fas fa-plus mr-2"></i>New Meeting
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>
                        <i className="fas fa-video mr-2 text-blue-500"></i>
                        Create New Meeting
                      </DialogTitle>
                    </DialogHeader>
                    <MeetingForm onSubmit={createMeetingMutation.mutate} isLoading={createMeetingMutation.isPending} />
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                    <i className="fas fa-calendar-day text-blue-500"></i>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Today's Meetings</p>
                    <p className="text-2xl font-bold">{getMeetingsForDate(new Date()).length}</p>
                  </div>
                </div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                    <i className="fas fa-clock text-green-500"></i>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Upcoming</p>
                    <p className="text-2xl font-bold">{upcomingMeetings.length}</p>
                  </div>
                </div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                    <i className="fas fa-users text-purple-500"></i>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Meetings</p>
                    <p className="text-2xl font-bold">{Array.isArray(meetings) ? meetings.length : 0}</p>
                  </div>
                </div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-lg">
                    <i className="fas fa-link text-orange-500"></i>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Integrations</p>
                    <p className="text-2xl font-bold">3</p>
                  </div>
                </div>
              </Card>
            </div>

            {/* View Content */}
            {viewMode === 'list' ? (
              // List View
              <div className="space-y-4">
                {!meetings || !Array.isArray(meetings) || meetings.length === 0 ? (
                  <Card className="p-12 text-center">
                    <i className="fas fa-video text-6xl text-muted-foreground mb-4"></i>
                    <h3 className="text-xl font-semibold mb-2">No meetings scheduled</h3>
                    <p className="text-muted-foreground mb-6">Create your first meeting to get started!</p>
                    <Button onClick={() => setIsCreateDialogOpen(true)} className="bg-blue-500 hover:bg-blue-600">
                      <i className="fas fa-plus mr-2"></i>Schedule Meeting
                    </Button>
                  </Card>
                ) : (
                  (meetings as Meeting[]).map((meeting: Meeting) => (
                    <Card key={meeting.id} className="p-6 hover:shadow-lg transition-shadow" data-testid={`meeting-card-${meeting.id}`}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="text-lg font-semibold">{meeting.title}</h3>
                            {getStatusBadge(meeting.status)}
                            <Badge variant="outline" className="text-xs">
                              <i className="fas fa-tag mr-1"></i>
                              {meeting.source}
                            </Badge>
                          </div>
                          
                          {meeting.description && (
                            <p className="text-muted-foreground text-sm mb-3">{meeting.description}</p>
                          )}
                          
                          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center">
                              <i className="fas fa-calendar mr-2 text-blue-500"></i>
                              {format(parseISO(meeting.startTime), 'MMM d, yyyy')}
                            </span>
                            <span className="flex items-center">
                              <i className="fas fa-clock mr-2 text-green-500"></i>
                              {format(parseISO(meeting.startTime), 'h:mm a')} - {format(parseISO(meeting.endTime), 'h:mm a')}
                            </span>
                            {meeting.location && (
                              <span className="flex items-center">
                                <i className="fas fa-map-marker-alt mr-2 text-red-500"></i>
                                {meeting.location}
                              </span>
                            )}
                            {meeting.attendees && meeting.attendees.length > 0 && (
                              <span className="flex items-center">
                                <i className="fas fa-users mr-2 text-purple-500"></i>
                                {meeting.attendees.length} attendee{meeting.attendees.length > 1 ? 's' : ''}
                              </span>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2 ml-4">
                          {meeting.meetingUrl && (
                            <Button
                              size="sm"
                              onClick={() => handleJoinMeeting(meeting)}
                              className="bg-green-500 hover:bg-green-600"
                              data-testid={`button-join-${meeting.id}`}
                            >
                              <i className="fas fa-video mr-2"></i>Join
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditMeeting(meeting)}
                            data-testid={`button-edit-${meeting.id}`}
                          >
                            <i className="fas fa-edit"></i>
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => deleteMeetingMutation.mutate(meeting.id)}
                            disabled={deleteMeetingMutation.isPending}
                            data-testid={`button-delete-${meeting.id}`}
                            className="text-red-500 hover:text-red-700"
                          >
                            <i className="fas fa-trash"></i>
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            ) : (
              // Calendar View
              <div>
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
                              className="p-2 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded text-xs cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors"
                              onClick={() => handleEditMeeting(meeting)}
                              data-testid={`calendar-meeting-${meeting.id}`}
                            >
                              <p className="font-medium truncate">{meeting.title}</p>
                              <p className="text-muted-foreground">
                                {format(parseISO(meeting.startTime), 'h:mm a')}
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
            )}

            {/* Edit Dialog */}
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>
                    <i className="fas fa-edit mr-2 text-blue-500"></i>
                    Edit Meeting
                  </DialogTitle>
                </DialogHeader>
                {editingMeeting && (
                  <MeetingForm 
                    meeting={editingMeeting}
                    onSubmit={(updates) => updateMeetingMutation.mutate({ id: editingMeeting.id, updates })}
                    isLoading={updateMeetingMutation.isPending}
                  />
                )}
              </DialogContent>
            </Dialog>
          </div>
        </main>
      </div>
    </div>
  );
}