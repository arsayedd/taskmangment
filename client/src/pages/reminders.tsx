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
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { format, isAfter, isBefore, addDays } from "date-fns";

interface Reminder {
  id: string;
  title: string;
  description?: string;
  reminderTime: string;
  type: string;
  isCompleted: boolean;
}

export default function Reminders() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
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

  const { data: reminders, isLoading: remindersLoading, error } = useQuery({
    queryKey: ["/api/reminders"],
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

  const createReminderMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest('POST', '/api/reminders', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reminders'] });
      toast({ title: "Success", description: "Reminder created successfully" });
      setIsCreateDialogOpen(false);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create reminder", variant: "destructive" });
    },
  });

  const updateReminderMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      return await apiRequest('PATCH', `/api/reminders/${id}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reminders'] });
      toast({ title: "Success", description: "Reminder updated successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update reminder", variant: "destructive" });
    },
  });

  const deleteReminderMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest('DELETE', `/api/reminders/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reminders'] });
      toast({ title: "Success", description: "Reminder deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete reminder", variant: "destructive" });
    },
  });

  if (isLoading || remindersLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading reminders...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const now = new Date();
  const sortedReminders = reminders?.sort((a: Reminder, b: Reminder) => 
    new Date(a.reminderTime).getTime() - new Date(b.reminderTime).getTime()
  ) || [];

  const upcomingReminders = sortedReminders.filter((reminder: Reminder) => 
    !reminder.isCompleted && isAfter(new Date(reminder.reminderTime), now)
  );

  const overdueReminders = sortedReminders.filter((reminder: Reminder) => 
    !reminder.isCompleted && isBefore(new Date(reminder.reminderTime), now)
  );

  const completedReminders = sortedReminders.filter((reminder: Reminder) => 
    reminder.isCompleted
  );

  const getTimeStatus = (reminderTime: string) => {
    const reminderDate = new Date(reminderTime);
    const today = new Date();
    const tomorrow = addDays(today, 1);

    if (isBefore(reminderDate, today) && !isBefore(reminderDate, addDays(today, -1))) {
      return { label: 'Today', color: 'bg-green-500' };
    } else if (isBefore(reminderDate, tomorrow) && isAfter(reminderDate, today)) {
      return { label: 'Tomorrow', color: 'bg-blue-500' };
    } else if (isBefore(reminderDate, now)) {
      return { label: 'Overdue', color: 'bg-red-500' };
    } else {
      return { label: 'Upcoming', color: 'bg-gray-500' };
    }
  };

  const ReminderCard = ({ reminder }: { reminder: Reminder }) => {
    const timeStatus = getTimeStatus(reminder.reminderTime);
    
    return (
      <Card className="p-4" data-testid={`reminder-card-${reminder.id}`}>
        <div className="flex items-start space-x-4">
          <Checkbox
            checked={reminder.isCompleted}
            onCheckedChange={(checked) => {
              updateReminderMutation.mutate({
                id: reminder.id,
                updates: { isCompleted: checked }
              });
            }}
            data-testid={`checkbox-reminder-${reminder.id}`}
          />
          
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <h3 className={`font-medium ${reminder.isCompleted ? 'line-through text-muted-foreground' : ''}`}>
                {reminder.title}
              </h3>
              <Badge className={`${timeStatus.color} text-white`}>
                {timeStatus.label}
              </Badge>
            </div>
            
            {reminder.description && (
              <p className="text-muted-foreground text-sm mb-2">{reminder.description}</p>
            )}
            
            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
              <span>
                <i className="fas fa-clock mr-1"></i>
                {format(new Date(reminder.reminderTime), 'MMM d, yyyy h:mm a')}
              </span>
              <span>
                <i className="fas fa-tag mr-1"></i>
                {reminder.type}
              </span>
            </div>
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => deleteReminderMutation.mutate(reminder.id)}
            disabled={deleteReminderMutation.isPending}
            data-testid={`button-delete-reminder-${reminder.id}`}
          >
            <i className="fas fa-trash text-red-500"></i>
          </Button>
        </div>
      </Card>
    );
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-auto p-6" data-testid="reminders-main">
          <div className="max-w-7xl mx-auto">
            {/* Reminders Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-semibold">Reminders</h1>
                <p className="text-muted-foreground">Never forget important events and appointments</p>
              </div>
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-create-reminder">
                    <i className="fas fa-plus mr-2"></i>New Reminder
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Reminder</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.target as HTMLFormElement);
                    createReminderMutation.mutate({
                      title: formData.get('title'),
                      description: formData.get('description'),
                      reminderTime: new Date(formData.get('reminderTime') as string),
                      type: formData.get('type') || 'general',
                    });
                  }}>
                    <div className="space-y-4">
                      <Input name="title" placeholder="Reminder title" required data-testid="input-reminder-title" />
                      <Textarea name="description" placeholder="Description (optional)" data-testid="textarea-reminder-description" />
                      <Input name="reminderTime" type="datetime-local" required data-testid="input-reminder-time" />
                      <Input name="type" placeholder="Type (e.g., appointment, personal)" defaultValue="general" data-testid="input-reminder-type" />
                      <Button type="submit" disabled={createReminderMutation.isPending} data-testid="button-submit-reminder">
                        {createReminderMutation.isPending ? 'Creating...' : 'Create Reminder'}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Overdue Reminders */}
            {overdueReminders.length > 0 && (
              <div className="mb-8">
                <h2 className="text-lg font-semibold mb-4 text-red-600">
                  <i className="fas fa-exclamation-triangle mr-2"></i>
                  Overdue ({overdueReminders.length})
                </h2>
                <div className="space-y-4">
                  {overdueReminders.map((reminder: Reminder) => (
                    <ReminderCard key={reminder.id} reminder={reminder} />
                  ))}
                </div>
              </div>
            )}

            {/* Upcoming Reminders */}
            {upcomingReminders.length > 0 && (
              <div className="mb-8">
                <h2 className="text-lg font-semibold mb-4">
                  <i className="fas fa-clock mr-2"></i>
                  Upcoming ({upcomingReminders.length})
                </h2>
                <div className="space-y-4">
                  {upcomingReminders.map((reminder: Reminder) => (
                    <ReminderCard key={reminder.id} reminder={reminder} />
                  ))}
                </div>
              </div>
            )}

            {/* Completed Reminders */}
            {completedReminders.length > 0 && (
              <div className="mb-8">
                <h2 className="text-lg font-semibold mb-4">
                  <i className="fas fa-check-circle mr-2"></i>
                  Completed ({completedReminders.length})
                </h2>
                <div className="space-y-4">
                  {completedReminders.slice(0, 5).map((reminder: Reminder) => (
                    <ReminderCard key={reminder.id} reminder={reminder} />
                  ))}
                  {completedReminders.length > 5 && (
                    <p className="text-sm text-muted-foreground text-center">
                      And {completedReminders.length - 5} more completed reminders...
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Empty State */}
            {sortedReminders.length === 0 && (
              <Card className="p-8 text-center">
                <i className="fas fa-bell text-4xl text-muted-foreground mb-4"></i>
                <h3 className="text-lg font-medium mb-2">No reminders yet</h3>
                <p className="text-muted-foreground">Create your first reminder to stay organized!</p>
              </Card>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}