import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface Task {
  id: string;
  title: string;
  description?: string;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'completed' | 'in_progress';
  dueDate?: string;
  source: string;
}

interface PendingTasksProps {
  tasks: Task[];
}

export default function PendingTasks({ tasks }: PendingTasksProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      return await apiRequest(`/api/tasks/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
    },
    onSuccess: (_, { updates }) => {
      // Invalidate both dashboard and tasks queries to ensure sync
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      
      if (updates.status === 'completed') {
        toast({ 
          title: "Task Completed! ✅", 
          description: "Great job! Task marked as done and synced across the dashboard." 
        });
      } else {
        toast({ title: "Success", description: "Task updated successfully" });
      }
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update task", variant: "destructive" });
    },
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'priority-high';
      case 'medium':
        return 'priority-medium';
      case 'low':
        return 'priority-low';
      default:
        return 'bg-gray-500';
    }
  };

  const getSourceColor = (source: string) => {
    switch (source) {
      case 'notion':
        return 'bg-red-50 border-red-200';
      case 'asana':
        return 'bg-purple-50 border-purple-200';
      case 'trello':
        return 'bg-blue-50 border-blue-200';
      default:
        return 'bg-muted';
    }
  };

  const pendingTasks = tasks.filter(task => task.status === 'pending' || task.status === 'in_progress');

  const handleTaskToggle = (taskId: string, isCompleted: boolean) => {
    updateTaskMutation.mutate({
      id: taskId,
      updates: { status: isCompleted ? 'completed' : 'pending' }
    });
  };

  return (
    <Card className="bg-card rounded-xl border border-border p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Pending Tasks</h2>
        <span className="text-sm text-muted-foreground" data-testid="text-tasks-count">
          {pendingTasks.length} tasks
        </span>
      </div>
      
      {pendingTasks.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <i className="fas fa-check-circle text-2xl mb-2"></i>
          <p className="text-sm">All tasks completed!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {pendingTasks.slice(0, 4).map((task) => (
            <div 
              key={task.id} 
              className={`flex items-center space-x-3 p-3 rounded-lg ${
                task.priority === 'high' ? getSourceColor(task.source) : 'bg-muted'
              }`}
              data-testid={`task-card-${task.id}`}
            >
              <Checkbox
                checked={task.status === 'completed'}
                onCheckedChange={(checked) => handleTaskToggle(task.id, checked as boolean)}
                data-testid={`checkbox-task-${task.id}`}
              />
              <div className="flex-1">
                <h4 className="font-medium text-sm">{task.title}</h4>
                <p className="text-xs text-muted-foreground">
                  {task.dueDate ? `Due ${format(new Date(task.dueDate), 'MMM d')}` : 'No due date'} - {task.source}
                </p>
              </div>
              <span 
                className={`${getPriorityColor(task.priority)} text-white px-2 py-1 rounded text-xs`}
                data-testid={`priority-badge-${task.id}`}
              >
                {task.priority.toUpperCase()}
              </span>
            </div>
          ))}
          
          {pendingTasks.length > 4 && (
            <Button 
              variant="ghost" 
              className="w-full mt-4 py-2 text-sm text-primary hover:bg-primary/10 rounded-lg transition-colors"
              data-testid="button-view-all-tasks"
            >
              View all tasks ({pendingTasks.length - 4} more)
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}
