import { Card } from "@/components/ui/card";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function QuickActions() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isReminderDialogOpen, setIsReminderDialogOpen] = useState(false);
  const [isNoteDialogOpen, setIsNoteDialogOpen] = useState(false);

  const createTaskMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest('POST', '/api/tasks', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard'] });
      toast({ title: "Success", description: "Task created successfully" });
      setIsTaskDialogOpen(false);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create task", variant: "destructive" });
    },
  });

  const createReminderMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest('POST', '/api/reminders', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard'] });
      toast({ title: "Success", description: "Reminder created successfully" });
      setIsReminderDialogOpen(false);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create reminder", variant: "destructive" });
    },
  });

  const createNoteMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest('POST', '/api/notes', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notes'] });
      toast({ title: "Success", description: "Note created successfully" });
      setIsNoteDialogOpen(false);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create note", variant: "destructive" });
    },
  });

  return (
    <Card className="bg-card rounded-xl border border-border p-6">
      <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* New Task */}
        <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
          <DialogTrigger asChild>
            <button 
              className="flex flex-col items-center p-4 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg transition-colors"
              data-testid="button-quick-new-task"
            >
              <i className="fas fa-plus text-2xl mb-2"></i>
              <span className="text-sm font-medium">New Task</span>
            </button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Task</DialogTitle>
            </DialogHeader>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target as HTMLFormElement);
              createTaskMutation.mutate({
                title: formData.get('title'),
                description: formData.get('description'),
                priority: formData.get('priority'),
                dueDate: formData.get('dueDate') ? new Date(formData.get('dueDate') as string) : undefined,
              });
            }}>
              <div className="space-y-4">
                <Input name="title" placeholder="Task title" required data-testid="input-task-title" />
                <Textarea name="description" placeholder="Description (optional)" data-testid="textarea-task-description" />
                <Select name="priority" defaultValue="medium" data-testid="select-task-priority">
                  <SelectTrigger>
                    <SelectValue placeholder="Priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
                <Input name="dueDate" type="datetime-local" data-testid="input-task-due-date" />
                <Button type="submit" disabled={createTaskMutation.isPending} data-testid="button-create-task">
                  {createTaskMutation.isPending ? 'Creating...' : 'Create Task'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Schedule Meeting */}
        <button 
          className="flex flex-col items-center p-4 bg-green-500/10 hover:bg-green-500/20 text-green-600 rounded-lg transition-colors"
          data-testid="button-quick-schedule"
        >
          <i className="fas fa-calendar-plus text-2xl mb-2"></i>
          <span className="text-sm font-medium">Schedule</span>
        </button>

        {/* Quick Note */}
        <Dialog open={isNoteDialogOpen} onOpenChange={setIsNoteDialogOpen}>
          <DialogTrigger asChild>
            <button 
              className="flex flex-col items-center p-4 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-600 rounded-lg transition-colors"
              data-testid="button-quick-note"
            >
              <i className="fas fa-comment text-2xl mb-2"></i>
              <span className="text-sm font-medium">Quick Note</span>
            </button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Quick Note</DialogTitle>
            </DialogHeader>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target as HTMLFormElement);
              createNoteMutation.mutate({
                title: formData.get('title'),
                content: formData.get('content'),
              });
            }}>
              <div className="space-y-4">
                <Input name="title" placeholder="Note title" required data-testid="input-note-title" />
                <Textarea name="content" placeholder="Note content" required data-testid="textarea-note-content" />
                <Button type="submit" disabled={createNoteMutation.isPending} data-testid="button-create-note">
                  {createNoteMutation.isPending ? 'Creating...' : 'Create Note'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Reminder */}
        <Dialog open={isReminderDialogOpen} onOpenChange={setIsReminderDialogOpen}>
          <DialogTrigger asChild>
            <button 
              className="flex flex-col items-center p-4 bg-purple-500/10 hover:bg-purple-500/20 text-purple-600 rounded-lg transition-colors"
              data-testid="button-quick-reminder"
            >
              <i className="fas fa-bell text-2xl mb-2"></i>
              <span className="text-sm font-medium">Reminder</span>
            </button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Reminder</DialogTitle>
            </DialogHeader>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target as HTMLFormElement);
              createReminderMutation.mutate({
                title: formData.get('title'),
                description: formData.get('description'),
                reminderTime: new Date(formData.get('reminderTime') as string),
              });
            }}>
              <div className="space-y-4">
                <Input name="title" placeholder="Reminder title" required data-testid="input-reminder-title" />
                <Textarea name="description" placeholder="Description (optional)" data-testid="textarea-reminder-description" />
                <Input name="reminderTime" type="datetime-local" required data-testid="input-reminder-time" />
                <Button type="submit" disabled={createReminderMutation.isPending} data-testid="button-create-reminder">
                  {createReminderMutation.isPending ? 'Creating...' : 'Create Reminder'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </Card>
  );
}
