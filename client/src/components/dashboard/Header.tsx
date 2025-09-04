import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { format } from "date-fns";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import UniversalSearch from "@/components/UniversalSearch";
import UnifiedNotifications from "@/components/UnifiedNotifications";

export default function Header() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isMeetingDialogOpen, setIsMeetingDialogOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Keyboard shortcut for search (Cmd+K or Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault();
        setIsSearchOpen(true);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);
  
  const safeUser = user || { firstName: '', email: '', profileImageUrl: '' };
  const today = new Date();
  const dayName = format(today, 'EEEE');
  const formattedDate = format(today, 'MMMM d, yyyy');

  const signOutMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/auth/signout', {
        method: 'POST',
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error('Logout failed');
      }
      
      return await response.json();
    },
    onSuccess: () => {
      // Invalidate all queries and redirect to landing
      queryClient.clear();
      toast({
        title: "Signed out successfully",
        description: "You have been logged out of your account.",
      });
      setLocation('/');
    },
    onError: (error: Error) => {
      console.error('Sign out error:', error);
      // Even if sign out fails on server, clear local state
      queryClient.clear();
      setLocation('/');
    },
  });

  const handleSignOut = () => {
    signOutMutation.mutate();
  };

  return (
    <header className="bg-card border-b border-border px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button className="lg:hidden" data-testid="button-mobile-menu">
            <i className="fas fa-bars"></i>
          </button>
          <div>
            <h1 className="text-2xl font-semibold" data-testid="text-greeting">
              Good morning, {safeUser.firstName || 'there'}!
            </h1>
            <p className="text-muted-foreground text-sm" data-testid="text-date">
              Today is {dayName}, {formattedDate}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* Quick Actions */}
          <div className="hidden md:flex items-center space-x-2">
            <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                  data-testid="button-new-task"
                >
                  <i className="fas fa-plus mr-2"></i>New Task
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>
                    <i className="fas fa-plus mr-2 text-blue-500"></i>
                    Create New Task
                  </DialogTitle>
                </DialogHeader>
                <QuickTaskForm onClose={() => setIsTaskDialogOpen(false)} />
              </DialogContent>
            </Dialog>
            
            <Dialog open={isMeetingDialogOpen} onOpenChange={setIsMeetingDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  variant="secondary"
                  data-testid="button-schedule"
                >
                  <i className="fas fa-calendar-plus mr-2"></i>Schedule
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>
                    <i className="fas fa-video mr-2 text-blue-500"></i>
                    Schedule Meeting
                  </DialogTitle>
                </DialogHeader>
                <QuickMeetingForm onClose={() => setIsMeetingDialogOpen(false)} />
              </DialogContent>
            </Dialog>
          </div>

          {/* Notifications */}
          <Popover open={isNotificationOpen} onOpenChange={setIsNotificationOpen}>
            <PopoverTrigger asChild>
              <button 
                className="relative p-2 text-muted-foreground hover:text-foreground transition-colors"
                data-testid="button-notifications"
              >
                <i className="fas fa-bell"></i>
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full text-xs"></span>
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-80" align="end">
              <UnifiedNotifications />
            </PopoverContent>
          </Popover>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center space-x-2 cursor-pointer">
              {safeUser.profileImageUrl ? (
                <img 
                  src={safeUser.profileImageUrl}
                  alt="Profile"
                  className="w-8 h-8 rounded-full object-cover"
                  data-testid="img-user-avatar"
                />
              ) : (
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                  <span className="text-primary-foreground text-sm font-medium">
                    {safeUser.firstName?.[0] || safeUser.email?.[0] || 'U'}
                  </span>
                </div>
              )}
              <i className="fas fa-chevron-down text-muted-foreground hover:text-foreground transition-colors"></i>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => setLocation('/settings')} className="cursor-pointer">
                <i className="fas fa-cog mr-2"></i>
                Settings
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setLocation('/integrations')} className="cursor-pointer">
                <i className="fas fa-plug mr-2"></i>
                Integrations
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={handleSignOut} 
                className="cursor-pointer text-red-600"
              >
                <i className="fas fa-sign-out-alt mr-2"></i>
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Search Bar - Main Dashboard */}
      <div className="mt-4 max-w-xl mx-auto">
        <div className="relative cursor-pointer" onClick={() => setIsSearchOpen(true)}>
          <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"></i>
          <Input
            placeholder="Search across all your tools... (Ctrl+K)"
            className="pl-10 bg-muted/50 border-0 focus:bg-background cursor-pointer"
            data-testid="input-global-search"
            readOnly
            onClick={() => setIsSearchOpen(true)}
          />
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded border">
              ⌘K
            </span>
          </div>
        </div>
      </div>
      
      {/* Universal Search Modal */}
      <UniversalSearch 
        isOpen={isSearchOpen} 
        onClose={() => setIsSearchOpen(false)} 
      />
    </header>
  );
}

// Quick Task Form Component
function QuickTaskForm({ onClose }: { onClose: () => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');

  const createTaskMutation = useMutation({
    mutationFn: async (taskData: any) => {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(taskData),
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error('Failed to create task');
      }
      
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard'] });
      toast({ title: "✅ Task Created!", description: "Your new task has been added" });
      onClose();
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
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
      toast({ title: "❌ Error", description: "Failed to create task", variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast({ title: "Missing Information", description: "Please enter a task title", variant: "destructive" });
      return;
    }

    createTaskMutation.mutate({
      title: title.trim(),
      description: description.trim(),
      priority,
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      completed: false,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="task-title">Task Title *</Label>
        <Input
          id="task-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to be done?"
          data-testid="input-quick-task-title"
        />
      </div>
      <div>
        <Label htmlFor="task-description">Description</Label>
        <Textarea
          id="task-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add more details..."
          rows={3}
          data-testid="input-quick-task-description"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="task-priority">Priority</Label>
          <Select value={priority} onValueChange={setPriority}>
            <SelectTrigger data-testid="select-quick-task-priority">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="task-due-date">Due Date</Label>
          <Input
            id="task-due-date"
            type="datetime-local"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            data-testid="input-quick-task-due-date"
          />
        </div>
      </div>
      <div className="flex justify-end space-x-2 pt-4">
        <Button type="button" variant="outline" onClick={onClose} data-testid="button-cancel-quick-task">
          Cancel
        </Button>
        <Button 
          type="submit" 
          disabled={createTaskMutation.isPending}
          className="bg-blue-500 hover:bg-blue-600"
          data-testid="button-create-quick-task"
        >
          {createTaskMutation.isPending ? (
            <>
              <i className="fas fa-spinner animate-spin mr-2"></i>
              Creating...
            </>
          ) : (
            <>
              <i className="fas fa-plus mr-2"></i>
              Create Task
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

// Quick Meeting Form Component
function QuickMeetingForm({ onClose }: { onClose: () => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState('');
  const [duration, setDuration] = useState('60');
  const [meetingUrl, setMeetingUrl] = useState('');

  const createMeetingMutation = useMutation({
    mutationFn: async (meetingData: any) => {
      return await apiRequest('POST', '/api/meetings', meetingData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/meetings'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard'] });
      toast({ title: "✅ Meeting Scheduled!", description: "Your meeting has been added to the calendar" });
      onClose();
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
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
      toast({ title: "❌ Error", description: "Failed to schedule meeting", variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !startTime) {
      toast({ title: "Missing Information", description: "Please enter title and start time", variant: "destructive" });
      return;
    }

    const startDateTime = new Date(startTime);
    const endDateTime = new Date(startDateTime.getTime() + parseInt(duration) * 60000);

    createMeetingMutation.mutate({
      title: title.trim(),
      description: description.trim(),
      startTime: startDateTime.toISOString(),
      endTime: endDateTime.toISOString(),
      meetingUrl: meetingUrl.trim() || null,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="meeting-title">Meeting Title *</Label>
        <Input
          id="meeting-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Team standup, client call, etc."
          data-testid="input-quick-meeting-title"
        />
      </div>
      <div>
        <Label htmlFor="meeting-description">Description</Label>
        <Textarea
          id="meeting-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Meeting agenda or notes..."
          rows={2}
          data-testid="input-quick-meeting-description"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="meeting-start-time">Start Time *</Label>
          <Input
            id="meeting-start-time"
            type="datetime-local"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            data-testid="input-quick-meeting-start-time"
          />
        </div>
        <div>
          <Label htmlFor="meeting-duration">Duration (minutes)</Label>
          <Select value={duration} onValueChange={setDuration}>
            <SelectTrigger data-testid="select-quick-meeting-duration">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="15">15 minutes</SelectItem>
              <SelectItem value="30">30 minutes</SelectItem>
              <SelectItem value="60">1 hour</SelectItem>
              <SelectItem value="90">1.5 hours</SelectItem>
              <SelectItem value="120">2 hours</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div>
        <Label htmlFor="meeting-url">Meeting Link (optional)</Label>
        <Input
          id="meeting-url"
          value={meetingUrl}
          onChange={(e) => setMeetingUrl(e.target.value)}
          placeholder="https://zoom.us/j/... or Google Meet link"
          data-testid="input-quick-meeting-url"
        />
      </div>
      <div className="flex justify-end space-x-2 pt-4">
        <Button type="button" variant="outline" onClick={onClose} data-testid="button-cancel-quick-meeting">
          Cancel
        </Button>
        <Button 
          type="submit" 
          disabled={createMeetingMutation.isPending}
          className="bg-blue-500 hover:bg-blue-600"
          data-testid="button-create-quick-meeting"
        >
          {createMeetingMutation.isPending ? (
            <>
              <i className="fas fa-spinner animate-spin mr-2"></i>
              Scheduling...
            </>
          ) : (
            <>
              <i className="fas fa-calendar-plus mr-2"></i>
              Schedule Meeting
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

// Notification Panel Component
function NotificationPanel() {
  const notifications = [
    {
      id: '1',
      title: 'Team Meeting in 15 minutes',
      description: 'Daily standup with development team',
      time: '2 minutes ago',
      icon: 'fas fa-video',
      color: 'text-blue-500',
      unread: true,
    },
    {
      id: '2',
      title: 'Task Due Soon',
      description: 'Complete project proposal',
      time: '1 hour ago',
      icon: 'fas fa-tasks',
      color: 'text-orange-500',
      unread: true,
    },
    {
      id: '3',
      title: 'New Note Added',
      description: 'Research findings saved to workspace',
      time: '3 hours ago',
      icon: 'fas fa-sticky-note',
      color: 'text-green-500',
      unread: false,
    },
  ];

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <h3 className="font-semibold">Notifications</h3>
        <Button variant="ghost" size="sm" className="text-xs text-muted-foreground">
          Mark all read
        </Button>
      </div>
      <div className="max-h-64 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="py-8 text-center">
            <i className="fas fa-bell-slash text-2xl text-muted-foreground mb-2"></i>
            <p className="text-sm text-muted-foreground">No notifications yet</p>
          </div>
        ) : (
          notifications.map((notification) => (
            <div 
              key={notification.id}
              className={`p-3 rounded-lg hover:bg-accent cursor-pointer transition-colors ${
                notification.unread ? 'bg-blue-50/50 dark:bg-blue-950/20' : ''
              }`}
              data-testid={`notification-${notification.id}`}
            >
              <div className="flex items-start space-x-3">
                <i className={`${notification.icon} ${notification.color} mt-1`}></i>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium truncate">{notification.title}</p>
                    {notification.unread && (
                      <div className="w-2 h-2 bg-blue-500 rounded-full ml-2"></div>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                    {notification.description}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">{notification.time}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      <div className="pt-3 border-t border-border">
        <Button variant="ghost" size="sm" className="w-full text-xs">
          View All Notifications
        </Button>
      </div>
    </div>
  );
}
