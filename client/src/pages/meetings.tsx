import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Sidebar from "@/components/dashboard/Sidebar";
import Header from "@/components/dashboard/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { 
  Calendar, 
  Clock, 
  Plus, 
  Users, 
  MapPin,
  Video,
  Edit3,
  Trash2,
  Bell,
  FileText,
  Zap,
  CheckSquare,
  CheckCircle2,
  MoreHorizontal,
  ExternalLink,
  RefreshCw,
  Calendar as CalendarIcon,
  Lightbulb,
  MessageSquare,
  Filter,
  List,
  Grid
} from "lucide-react";
import { format, parseISO, addMinutes, isFuture, isPast, addHours, startOfDay } from "date-fns";

// Enhanced Meeting interface
interface Meeting {
  id: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  location?: string;
  meetingUrl?: string;
  attendees: string[];
  agenda: AgendaItem[];
  smartNotes?: string;
  actionItems: ActionItem[];
  reminderSent: boolean;
  reminderTime?: string;
  status?: 'scheduled' | 'completed' | 'cancelled';
  source: string;
  externalId?: string;
  createdAt: string;
  updatedAt: string;
}

interface AgendaItem {
  id: string;
  title: string;
  duration: number; // minutes
  type: 'discussion' | 'presentation' | 'decision' | 'update';
  presenter?: string;
}

interface ActionItem {
  id: string;
  task: string;
  assignee: string;
  dueDate?: string;
  completed: boolean;
}

const MEETING_TYPES = [
  { value: 'team-standup', label: 'Team Standup', duration: 30 },
  { value: 'one-on-one', label: 'One-on-One', duration: 60 },
  { value: 'project-review', label: 'Project Review', duration: 90 },
  { value: 'client-call', label: 'Client Call', duration: 60 },
  { value: 'interview', label: 'Interview', duration: 45 },
  { value: 'workshop', label: 'Workshop', duration: 120 },
];

const AGENDA_TEMPLATES = {
  'team-standup': [
    { title: 'Check-in & Updates', duration: 10, type: 'update' as const },
    { title: 'Current Sprint Progress', duration: 10, type: 'discussion' as const },
    { title: 'Blockers & Support Needed', duration: 5, type: 'discussion' as const },
    { title: 'Next Steps', duration: 5, type: 'decision' as const },
  ],
  'one-on-one': [
    { title: 'Personal Updates', duration: 10, type: 'discussion' as const },
    { title: 'Project Progress Review', duration: 20, type: 'update' as const },
    { title: 'Goals & Development', duration: 20, type: 'discussion' as const },
    { title: 'Feedback & Action Items', duration: 10, type: 'decision' as const },
  ],
  'project-review': [
    { title: 'Project Status Overview', duration: 15, type: 'presentation' as const },
    { title: 'Key Deliverables Review', duration: 30, type: 'discussion' as const },
    { title: 'Budget & Timeline Update', duration: 20, type: 'update' as const },
    { title: 'Risk Assessment', duration: 15, type: 'discussion' as const },
    { title: 'Next Phase Planning', duration: 10, type: 'decision' as const },
  ],
};

export default function Meetings() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  
  // State management
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<Meeting | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [filterType, setFilterType] = useState('all');
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Form states
  const [meetingForm, setMeetingForm] = useState({
    title: '',
    description: '',
    startTime: '',
    endTime: '',
    location: '',
    meetingUrl: '',
    attendees: [] as string[],
    agenda: [] as AgendaItem[],
    reminderTime: '',
    enableReminder: false,
    meetingType: '',
  });

  const [newAttendee, setNewAttendee] = useState('');
  const [newAgendaItem, setNewAgendaItem] = useState({
    title: '',
    duration: 15,
    type: 'discussion' as const,
    presenter: '',
  });

  // Auth check
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/signin";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Fetch meetings
  const { data: meetings = [], isLoading: meetingsLoading, error } = useQuery<Meeting[]>({
    queryKey: ["/api/meetings"],
    retry: false,
    enabled: isAuthenticated,
  });

  // Handle unauthorized errors
  useEffect(() => {
    if (error && isUnauthorizedError(error as Error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/signin";
      }, 500);
    }
  }, [error, toast]);

  // Mutations
  const createMeetingMutation = useMutation({
    mutationFn: async (data: Partial<Meeting>) => {
      return await apiRequest('POST', '/api/meetings', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/meetings"] });
      setIsCreateDialogOpen(false);
      resetForm();
      toast({
        title: "Success",
        description: "Meeting created with smart agenda and reminders set up",
      });
    },
  });

  const updateMeetingMutation = useMutation({
    mutationFn: async ({ id, ...data }: Partial<Meeting> & { id: string }) => {
      return await apiRequest('PATCH', `/api/meetings/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/meetings"] });
      setEditingMeeting(null);
      resetForm();
      toast({
        title: "Success",
        description: "Meeting updated successfully",
      });
    },
  });

  const deleteMeetingMutation = useMutation({
    mutationFn: async (meetingId: string) => {
      return await apiRequest('DELETE', `/api/meetings/${meetingId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/meetings"] });
      toast({
        title: "Success",
        description: "Meeting deleted successfully",
      });
    },
  });

  const syncGoogleCalendarMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('POST', '/api/meetings/sync-google-calendar');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/meetings"] });
      toast({
        title: "Calendar Synced",
        description: "Google Calendar events have been synchronized",
      });
    },
  });

  const generateSmartAgendaMutation = useMutation({
    mutationFn: async (meetingData: any) => {
      return await apiRequest('POST', '/api/meetings/generate-agenda', meetingData);
    },
    onSuccess: (data: any) => {
      setMeetingForm(prev => ({
        ...prev,
        agenda: data.agenda,
      }));
      toast({
        title: "Smart Agenda Generated",
        description: "AI has created an optimized agenda for your meeting",
      });
    },
  });

  // Helper functions
  const resetForm = () => {
    setMeetingForm({
      title: '',
      description: '',
      startTime: '',
      endTime: '',
      location: '',
      meetingUrl: '',
      attendees: [],
      agenda: [],
      reminderTime: '',
      enableReminder: false,
      meetingType: '',
    });
    setNewAttendee('');
    setNewAgendaItem({
      title: '',
      duration: 15,
      type: 'discussion',
      presenter: '',
    });
  };

  const addAttendee = () => {
    if (newAttendee.trim() && !meetingForm.attendees.includes(newAttendee.trim())) {
      setMeetingForm(prev => ({
        ...prev,
        attendees: [...prev.attendees, newAttendee.trim()],
      }));
      setNewAttendee('');
    }
  };

  const removeAttendee = (email: string) => {
    setMeetingForm(prev => ({
      ...prev,
      attendees: prev.attendees.filter(a => a !== email),
    }));
  };

  const addAgendaItem = () => {
    if (newAgendaItem.title.trim()) {
      const item: AgendaItem = {
        id: Date.now().toString(),
        ...newAgendaItem,
        title: newAgendaItem.title.trim(),
      };
      setMeetingForm(prev => ({
        ...prev,
        agenda: [...prev.agenda, item],
      }));
      setNewAgendaItem({
        title: '',
        duration: 15,
        type: 'discussion',
        presenter: '',
      });
    }
  };

  const removeAgendaItem = (id: string) => {
    setMeetingForm(prev => ({
      ...prev,
      agenda: prev.agenda.filter(item => item.id !== id),
    }));
  };

  const applyAgendaTemplate = (templateKey: string) => {
    const template = AGENDA_TEMPLATES[templateKey as keyof typeof AGENDA_TEMPLATES];
    if (template) {
      const agendaItems = template.map((item, index) => ({
        ...item,
        id: (Date.now() + index).toString(),
      }));
      setMeetingForm(prev => ({
        ...prev,
        agenda: agendaItems,
      }));
    }
  };

  const handleEdit = (meeting: Meeting) => {
    setEditingMeeting(meeting);
    setMeetingForm({
      title: meeting.title,
      description: meeting.description || '',
      startTime: format(parseISO(meeting.startTime), "yyyy-MM-dd'T'HH:mm"),
      endTime: format(parseISO(meeting.endTime), "yyyy-MM-dd'T'HH:mm"),
      location: meeting.location || '',
      meetingUrl: meeting.meetingUrl || '',
      attendees: meeting.attendees || [],
      agenda: meeting.agenda || [],
      reminderTime: meeting.reminderTime ? format(parseISO(meeting.reminderTime), "yyyy-MM-dd'T'HH:mm") : '',
      enableReminder: !!meeting.reminderTime,
      meetingType: '',
    });
  };

  const handleMarkMeetingDone = (meeting: Meeting) => {
    updateMeetingMutation.mutate({ 
      id: meeting.id, 
      status: 'completed'
    });
    toast({
      title: "Meeting Completed",
      description: `"${meeting.title}" has been marked as completed!`,
    });
  };

  const handleRescheduleMeeting = (meeting: Meeting) => {
    const newStartTime = prompt('Enter new start time (YYYY-MM-DD HH:MM):');
    if (newStartTime && newStartTime.trim()) {
      const startTime = new Date(newStartTime);
      const duration = new Date(meeting.endTime).getTime() - new Date(meeting.startTime).getTime();
      const endTime = new Date(startTime.getTime() + duration);
      
      updateMeetingMutation.mutate({ 
        id: meeting.id, 
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString()
      });
      toast({
        title: "Meeting Rescheduled",
        description: `"${meeting.title}" has been rescheduled to ${newStartTime}`,
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const meetingData = {
      ...meetingForm,
      startTime: new Date(meetingForm.startTime).toISOString(),
      endTime: new Date(meetingForm.endTime).toISOString(),
      reminderTime: meetingForm.enableReminder && meetingForm.reminderTime 
        ? new Date(meetingForm.reminderTime).toISOString() 
        : undefined,
    };

    if (editingMeeting) {
      updateMeetingMutation.mutate({ id: editingMeeting.id, ...meetingData });
    } else {
      createMeetingMutation.mutate(meetingData);
    }
  };

  // Filter meetings
  const filteredMeetings = meetings.filter(meeting => {
    if (filterType === 'upcoming') return isFuture(parseISO(meeting.startTime));
    if (filterType === 'past') return isPast(parseISO(meeting.endTime));
    if (filterType === 'today') {
      const meetingDate = startOfDay(parseISO(meeting.startTime));
      const today = startOfDay(new Date());
      return meetingDate.getTime() === today.getTime();
    }
    return true;
  });

  // Meeting statistics
  const stats = {
    total: meetings.length,
    upcoming: meetings.filter(m => isFuture(parseISO(m.startTime))).length,
    today: meetings.filter(m => {
      const meetingDate = startOfDay(parseISO(m.startTime));
      const today = startOfDay(new Date());
      return meetingDate.getTime() === today.getTime();
    }).length,
    thisWeek: meetings.filter(m => {
      const meetingDate = parseISO(m.startTime);
      const weekStart = startOfDay(new Date());
      const weekEnd = addHours(weekStart, 7 * 24);
      return meetingDate >= weekStart && meetingDate <= weekEnd;
    }).length,
  };

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <div className="flex h-screen bg-background" data-testid="page-meetings">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-y-auto bg-muted/10">
          <div className="max-w-full p-6 space-y-6">
          {/* Header */}
          <div className="mb-8">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-3xl font-bold mb-2" data-testid="title-meetings">
                  Smart Meeting Management
                </h1>
                <p className="text-muted-foreground">
                  Schedule, organize, and optimize your meetings with AI-powered agendas
                </p>
              </div>
              <div className="flex gap-2">
                <Button 
                  onClick={() => syncGoogleCalendarMutation.mutate()}
                  disabled={syncGoogleCalendarMutation.isPending}
                  variant="outline"
                  data-testid="button-sync-calendar"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  {syncGoogleCalendarMutation.isPending ? 'Syncing...' : 'Sync Google Calendar'}
                </Button>
                <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-new-meeting">
                      <Plus className="h-4 w-4 mr-2" />
                      New Meeting
                    </Button>
                  </DialogTrigger>
                </Dialog>
              </div>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center">
                    <CalendarIcon className="h-4 w-4 text-blue-500 mr-2" />
                    <div>
                      <p className="text-sm font-medium">Total</p>
                      <p className="text-2xl font-bold">{stats.total}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 text-green-500 mr-2" />
                    <div>
                      <p className="text-sm font-medium">Today</p>
                      <p className="text-2xl font-bold">{stats.today}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center">
                    <Users className="h-4 w-4 text-purple-500 mr-2" />
                    <div>
                      <p className="text-sm font-medium">Upcoming</p>
                      <p className="text-2xl font-bold">{stats.upcoming}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center">
                    <Bell className="h-4 w-4 text-orange-500 mr-2" />
                    <div>
                      <p className="text-sm font-medium">This Week</p>
                      <p className="text-2xl font-bold">{stats.thisWeek}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Filters and View Mode */}
          <div className="flex justify-between items-center mb-6">
            <div className="flex gap-4">
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-40" data-testid="select-meeting-filter">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Meetings</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="upcoming">Upcoming</SelectItem>
                  <SelectItem value="past">Past</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2">
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
                data-testid="button-list-view"
              >
                <List className="h-4 w-4 mr-2" />
                List
              </Button>
              <Button
                variant={viewMode === 'calendar' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('calendar')}
                data-testid="button-calendar-view"
              >
                <Grid className="h-4 w-4 mr-2" />
                Calendar
              </Button>
            </div>
          </div>

          {/* Meetings List */}
          <div className="space-y-4">
            {filteredMeetings.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <CalendarIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No meetings found</h3>
                  <p className="text-muted-foreground mb-4">
                    {filterType === 'all' ? 'Get started by scheduling your first meeting' : 'No meetings match your current filter'}
                  </p>
                  <Button onClick={() => setIsCreateDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Schedule Meeting
                  </Button>
                </CardContent>
              </Card>
            ) : (
              filteredMeetings.map((meeting) => (
                <Card key={meeting.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold">{meeting.title}</h3>
                          {isFuture(parseISO(meeting.startTime)) && (
                            <Badge variant="outline" className="text-green-600 border-green-200">
                              Upcoming
                            </Badge>
                          )}
                          {isPast(parseISO(meeting.endTime)) && (
                            <Badge variant="outline" className="text-gray-500 border-gray-200">
                              Completed
                            </Badge>
                          )}
                        </div>

                        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {format(parseISO(meeting.startTime), 'MMM d, yyyy h:mm a')} - 
                            {format(parseISO(meeting.endTime), 'h:mm a')}
                          </span>
                          
                          {meeting.location && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              {meeting.location}
                            </span>
                          )}
                          
                          {meeting.attendees.length > 0 && (
                            <span className="flex items-center gap-1">
                              <Users className="h-4 w-4" />
                              {meeting.attendees.length} attendees
                            </span>
                          )}
                        </div>

                        {meeting.description && (
                          <p className="text-sm text-muted-foreground mb-3">
                            {meeting.description}
                          </p>
                        )}

                        {/* Agenda Preview */}
                        {meeting.agenda.length > 0 && (
                          <div className="mb-3">
                            <h4 className="text-sm font-medium mb-2 flex items-center gap-1">
                              <FileText className="h-4 w-4" />
                              Agenda ({meeting.agenda.length} items)
                            </h4>
                            <div className="space-y-1">
                              {meeting.agenda.slice(0, 3).map((item) => (
                                <div key={item.id} className="text-xs flex items-center gap-2 text-muted-foreground">
                                  <span className="w-2 h-2 bg-blue-200 rounded-full"></span>
                                  {item.title} ({item.duration}min)
                                </div>
                              ))}
                              {meeting.agenda.length > 3 && (
                                <div className="text-xs text-muted-foreground">
                                  +{meeting.agenda.length - 3} more items...
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Action Items */}
                        {meeting.actionItems.length > 0 && (
                          <div className="mb-3">
                            <h4 className="text-sm font-medium mb-2 flex items-center gap-1">
                              <CheckSquare className="h-4 w-4" />
                              Action Items ({meeting.actionItems.filter(a => !a.completed).length} pending)
                            </h4>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {meeting.status !== 'completed' && !isPast(parseISO(meeting.endTime)) && (
                          <>
                            <Button
                              size="sm"
                              variant="default"
                              onClick={() => handleMarkMeetingDone(meeting)}
                              className="bg-green-600 hover:bg-green-700"
                              data-testid={`button-mark-meeting-done-${meeting.id}`}
                            >
                              <CheckCircle2 className="h-3 w-3" />
                            </Button>
                            
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleRescheduleMeeting(meeting)}
                              data-testid={`button-reschedule-meeting-${meeting.id}`}
                            >
                              <CalendarIcon className="h-3 w-3" />
                            </Button>
                          </>
                        )}

                        {meeting.meetingUrl && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => window.open(meeting.meetingUrl, '_blank')}
                            data-testid={`button-join-meeting-${meeting.id}`}
                          >
                            <Video className="h-4 w-4 mr-1" />
                            Join
                          </Button>
                        )}
                        
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(meeting)}
                          data-testid={`button-edit-meeting-${meeting.id}`}
                        >
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => deleteMeetingMutation.mutate(meeting.id)}
                          disabled={deleteMeetingMutation.isPending}
                          className="text-red-600 hover:text-red-700"
                          data-testid={`button-delete-meeting-${meeting.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Meeting Dialog */}
          <Dialog open={isCreateDialogOpen || !!editingMeeting} onOpenChange={(open) => {
            if (!open) {
              setIsCreateDialogOpen(false);
              setEditingMeeting(null);
              resetForm();
            }
          }}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="dialog-meeting">
              <DialogHeader>
                <DialogTitle>{editingMeeting ? 'Edit Meeting' : 'Schedule New Meeting'}</DialogTitle>
              </DialogHeader>

              <form onSubmit={handleSubmit} className="space-y-6">
                <Tabs defaultValue="details" className="w-full">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="details">Details</TabsTrigger>
                    <TabsTrigger value="attendees">Attendees</TabsTrigger>
                    <TabsTrigger value="agenda">Smart Agenda</TabsTrigger>
                    <TabsTrigger value="reminders">Reminders</TabsTrigger>
                  </TabsList>

                  <TabsContent value="details" className="space-y-4">
                    <div>
                      <Label htmlFor="title">Meeting Title *</Label>
                      <Input
                        id="title"
                        value={meetingForm.title}
                        onChange={(e) => setMeetingForm({ ...meetingForm, title: e.target.value })}
                        required
                        data-testid="input-meeting-title"
                      />
                    </div>

                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={meetingForm.description}
                        onChange={(e) => setMeetingForm({ ...meetingForm, description: e.target.value })}
                        data-testid="textarea-meeting-description"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="startTime">Start Time *</Label>
                        <Input
                          id="startTime"
                          type="datetime-local"
                          value={meetingForm.startTime}
                          onChange={(e) => setMeetingForm({ ...meetingForm, startTime: e.target.value })}
                          required
                          data-testid="input-meeting-start"
                        />
                      </div>

                      <div>
                        <Label htmlFor="endTime">End Time *</Label>
                        <Input
                          id="endTime"
                          type="datetime-local"
                          value={meetingForm.endTime}
                          onChange={(e) => setMeetingForm({ ...meetingForm, endTime: e.target.value })}
                          required
                          data-testid="input-meeting-end"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="location">Location</Label>
                        <Input
                          id="location"
                          value={meetingForm.location}
                          onChange={(e) => setMeetingForm({ ...meetingForm, location: e.target.value })}
                          placeholder="Meeting room or address"
                          data-testid="input-meeting-location"
                        />
                      </div>

                      <div>
                        <Label htmlFor="meetingUrl">Meeting URL</Label>
                        <Input
                          id="meetingUrl"
                          value={meetingForm.meetingUrl}
                          onChange={(e) => setMeetingForm({ ...meetingForm, meetingUrl: e.target.value })}
                          placeholder="Zoom, Teams, or Meet link"
                          data-testid="input-meeting-url"
                        />
                      </div>
                    </div>

                    <div>
                      <Label>Meeting Type (for smart agenda)</Label>
                      <Select value={meetingForm.meetingType} onValueChange={(value) => {
                        setMeetingForm({ ...meetingForm, meetingType: value });
                        applyAgendaTemplate(value);
                      }}>
                        <SelectTrigger data-testid="select-meeting-type">
                          <SelectValue placeholder="Select meeting type" />
                        </SelectTrigger>
                        <SelectContent>
                          {MEETING_TYPES.map(type => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label} ({type.duration}min)
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </TabsContent>

                  <TabsContent value="attendees" className="space-y-4">
                    <div>
                      <Label>Add Attendees</Label>
                      <div className="flex gap-2">
                        <Input
                          value={newAttendee}
                          onChange={(e) => setNewAttendee(e.target.value)}
                          placeholder="Email address"
                          onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addAttendee())}
                          data-testid="input-new-attendee"
                        />
                        <Button type="button" onClick={addAttendee} data-testid="button-add-attendee">
                          Add
                        </Button>
                      </div>
                    </div>

                    <div>
                      <Label>Attendees ({meetingForm.attendees.length})</Label>
                      <div className="space-y-2 mt-2">
                        {meetingForm.attendees.map((attendee) => (
                          <div key={attendee} className="flex items-center justify-between p-2 bg-muted rounded">
                            <span>{attendee}</span>
                            <Button 
                              type="button" 
                              variant="ghost" 
                              size="sm"
                              onClick={() => removeAttendee(attendee)}
                              data-testid={`button-remove-attendee-${attendee}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="agenda" className="space-y-4">
                    <div className="flex justify-between items-center">
                      <Label>Meeting Agenda</Label>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => generateSmartAgendaMutation.mutate({
                          title: meetingForm.title,
                          description: meetingForm.description,
                          duration: meetingForm.startTime && meetingForm.endTime 
                            ? Math.round((new Date(meetingForm.endTime).getTime() - new Date(meetingForm.startTime).getTime()) / 60000)
                            : 60
                        })}
                        disabled={!meetingForm.title || generateSmartAgendaMutation.isPending}
                        data-testid="button-generate-agenda"
                      >
                        <Zap className="h-4 w-4 mr-2" />
                        {generateSmartAgendaMutation.isPending ? 'Generating...' : 'Generate Smart Agenda'}
                      </Button>
                    </div>

                    <div>
                      <Label>Add Agenda Item</Label>
                      <div className="grid grid-cols-12 gap-2">
                        <Input
                          className="col-span-5"
                          value={newAgendaItem.title}
                          onChange={(e) => setNewAgendaItem({ ...newAgendaItem, title: e.target.value })}
                          placeholder="Agenda item title"
                          data-testid="input-new-agenda-title"
                        />
                        <Input
                          className="col-span-2"
                          type="number"
                          min="5"
                          max="120"
                          value={newAgendaItem.duration}
                          onChange={(e) => setNewAgendaItem({ ...newAgendaItem, duration: parseInt(e.target.value) })}
                          data-testid="input-agenda-duration"
                        />
                        <Select value={newAgendaItem.type} onValueChange={(value: any) => 
                          setNewAgendaItem({ ...newAgendaItem, type: value })
                        }>
                          <SelectTrigger className="col-span-3" data-testid="select-agenda-type">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="discussion">Discussion</SelectItem>
                            <SelectItem value="presentation">Presentation</SelectItem>
                            <SelectItem value="decision">Decision</SelectItem>
                            <SelectItem value="update">Update</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button 
                          type="button" 
                          className="col-span-2"
                          onClick={addAgendaItem}
                          data-testid="button-add-agenda-item"
                        >
                          Add
                        </Button>
                      </div>
                    </div>

                    <div>
                      <Label>Agenda Items ({meetingForm.agenda.reduce((sum, item) => sum + item.duration, 0)} total minutes)</Label>
                      <div className="space-y-2 mt-2">
                        {meetingForm.agenda.map((item) => (
                          <div key={item.id} className="flex items-center justify-between p-3 bg-muted rounded">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-medium">{item.title}</span>
                                <Badge variant="outline" className="text-xs">
                                  {item.type}
                                </Badge>
                                <span className="text-sm text-muted-foreground">
                                  {item.duration}min
                                </span>
                              </div>
                              {item.presenter && (
                                <div className="text-sm text-muted-foreground">
                                  Presenter: {item.presenter}
                                </div>
                              )}
                            </div>
                            <Button 
                              type="button" 
                              variant="ghost" 
                              size="sm"
                              onClick={() => removeAgendaItem(item.id)}
                              data-testid={`button-remove-agenda-${item.id}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="reminders" className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <Switch 
                        id="enableReminder"
                        checked={meetingForm.enableReminder}
                        onCheckedChange={(checked) => setMeetingForm({ ...meetingForm, enableReminder: checked })}
                        data-testid="switch-enable-reminder"
                      />
                      <Label htmlFor="enableReminder">Enable meeting reminder</Label>
                    </div>

                    {meetingForm.enableReminder && (
                      <div>
                        <Label htmlFor="reminderTime">Reminder Time</Label>
                        <Input
                          id="reminderTime"
                          type="datetime-local"
                          value={meetingForm.reminderTime}
                          onChange={(e) => setMeetingForm({ ...meetingForm, reminderTime: e.target.value })}
                          data-testid="input-reminder-time"
                        />
                        <p className="text-sm text-muted-foreground mt-1">
                          You'll receive a notification at this time
                        </p>
                      </div>
                    )}
                  </TabsContent>
                </Tabs>

                <div className="flex justify-end gap-2 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsCreateDialogOpen(false);
                      setEditingMeeting(null);
                      resetForm();
                    }}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={createMeetingMutation.isPending || updateMeetingMutation.isPending}
                    data-testid="button-save-meeting"
                  >
                    {createMeetingMutation.isPending || updateMeetingMutation.isPending 
                      ? 'Saving...' 
                      : (editingMeeting ? 'Update Meeting' : 'Schedule Meeting')}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
          </div>
        </main>
      </div>
    </div>
  );
}