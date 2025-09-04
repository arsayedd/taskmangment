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
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  Calendar, 
  Clock, 
  Plus, 
  Filter, 
  Search, 
  MoreHorizontal,
  Edit3,
  Trash2,
  CheckCircle2,
  Circle,
  AlertCircle,
  Target,
  FolderOpen,
  Tag,
  Zap,
  BarChart3,
  GripVertical,
  Play,
  Sun,
  RefreshCw,
  CheckSquare
} from "lucide-react";
import { format, parseISO, addDays } from "date-fns";

// Enhanced Task interface with new fields
interface Task {
  id: string;
  title: string;
  description?: string;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'completed' | 'in_progress';
  category?: string;
  project?: string;
  tags: string[];
  dueDate?: string;
  estimatedDuration?: number; // minutes
  actualDuration?: number; // minutes
  sortOrder: number;
  source: string;
  createdAt: string;
  updatedAt: string;
}

const TASK_CATEGORIES = [
  { value: 'work', label: 'Work', color: 'bg-blue-500' },
  { value: 'personal', label: 'Personal', color: 'bg-green-500' },
  { value: 'study', label: 'Study', color: 'bg-purple-500' },
  { value: 'health', label: 'Health', color: 'bg-red-500' },
  { value: 'finance', label: 'Finance', color: 'bg-yellow-500' },
  { value: 'social', label: 'Social', color: 'bg-pink-500' },
];

const PRIORITY_CONFIG = {
  high: { color: 'bg-red-100 text-red-800 border-red-200', icon: AlertCircle, label: 'High Priority' },
  medium: { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', icon: Circle, label: 'Medium Priority' },
  low: { color: 'bg-green-100 text-green-800 border-green-200', icon: Target, label: 'Low Priority' },
};

export default function Tasks() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [filter, setFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [showBulkActions, setShowBulkActions] = useState(false);

  // Form states
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    priority: 'medium' as 'high' | 'medium' | 'low',
    category: 'work',
    project: '',
    tags: [] as string[],
    dueDate: '',
    estimatedDuration: 30,
  });

  // Redirect to home if not authenticated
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

  const { data: tasks = [], isLoading: tasksLoading, error } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
    retry: false,
    enabled: isAuthenticated,
  });

  // Fetch smart insights
  const { data: insights } = useQuery({
    queryKey: ["/api/tasks/insights"],
    enabled: isAuthenticated,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch smart recommendations
  const { data: recommendations } = useQuery({
    queryKey: ["/api/tasks/recommendations"],
    enabled: isAuthenticated,
    refetchInterval: 60000, // Refresh every minute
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

  // Create task mutation
  const createTaskMutation = useMutation({
    mutationFn: async (data: Partial<Task>) => {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error(`${response.status}: ${response.statusText}`);
      }
      
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      setIsCreateDialogOpen(false);
      resetForm();
      toast({
        title: "Success",
        description: "Task created successfully with smart scheduling applied.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create task",
        variant: "destructive",
      });
    },
  });

  // Update task mutation
  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, ...data }: Partial<Task> & { id: string }) => {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error(`${response.status}: ${response.statusText}`);
      }
      
      return await response.json();
    },
    onSuccess: (result, variables) => {
      // Invalidate all relevant queries to ensure sync across dashboard and tasks
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks/insights"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks/recommendations"] });
      
      setEditingTask(null);
      resetForm();
      
      if (variables.status === 'completed') {
        toast({
          title: "Task Completed! ✅",
          description: `Task has been marked as done and synced across your dashboard!`,
        });
      } else {
        toast({
          title: "Success",
          description: "Task updated successfully and synced",
        });
      }
    },
    onError: (error) => {
      console.error('Task update error:', error);
      toast({
        title: "Error",
        description: "Failed to update task. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Delete task mutation
  const deleteTaskMutation = useMutation({
    mutationFn: async (taskId: string) => {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error(`${response.status}: ${response.statusText}`);
      }
      
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({
        title: "Success",
        description: "Task deleted successfully",
      });
    },
  });

  // Smart scheduling mutation
  const smartScheduleMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('/api/tasks/smart-schedule', {
        method: 'POST',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks/insights"] });
      toast({
        title: "Smart Scheduling Applied",
        description: "AI has optimized your task deadlines based on workload and priorities.",
      });
    },
  });

  // Smart prioritization mutation
  const smartPrioritizeMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('/api/tasks/smart-prioritize', {
        method: 'POST',
      });
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks/insights"] });
      toast({
        title: "Smart Prioritization Applied",
        description: `AI re-prioritized ${data.updatedCount} tasks based on urgency and workload.`,
      });
    },
  });

  const resetForm = () => {
    setTaskForm({
      title: '',
      description: '',
      priority: 'medium',
      category: 'work', // Set default instead of empty string
      project: '',
      tags: [],
      dueDate: '',
      estimatedDuration: 30,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const taskData = {
      ...taskForm,
      tags: taskForm.tags.filter(tag => tag.trim() !== ''),
      dueDate: taskForm.dueDate ? new Date(taskForm.dueDate).toISOString() : undefined,
    };

    if (editingTask) {
      updateTaskMutation.mutate({ id: editingTask.id, ...taskData });
    } else {
      createTaskMutation.mutate(taskData);
    }
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setTaskForm({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      category: task.category || '',
      project: task.project || '',
      tags: task.tags || [],
      dueDate: task.dueDate ? format(parseISO(task.dueDate), 'yyyy-MM-dd') : '',
      estimatedDuration: task.estimatedDuration || 30,
    });
  };

  const handleStatusToggle = (task: Task) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    updateTaskMutation.mutate({ id: task.id, status: newStatus });
  };

  const handleStartPomodoro = (task: Task) => {
    // Navigate to Pomodoro timer with pre-selected task
    window.location.href = `/pomodoro?taskId=${task.id}`;
  };

  const handleRescheduleTask = (task: Task) => {
    const newDate = prompt('Enter new due date (YYYY-MM-DD):');
    if (newDate && newDate.trim()) {
      updateTaskMutation.mutate({ 
        id: task.id, 
        dueDate: new Date(newDate).toISOString()
      });
      toast({
        title: "Task Rescheduled",
        description: `"${task.title}" has been rescheduled to ${newDate}`,
      });
    }
  };

  const handleMarkDone = (task: Task) => {
    updateTaskMutation.mutate({ 
      id: task.id, 
      status: 'completed',
      actualDuration: task.estimatedDuration // Use estimated as actual if not tracked
    });
    toast({
      title: "Task Completed",
      description: `"${task.title}" has been marked as done!`,
    });
  };

  // Bulk task management functions
  const handleSelectTask = (taskId: string) => {
    setSelectedTasks(prev => 
      prev.includes(taskId) 
        ? prev.filter(id => id !== taskId)
        : [...prev, taskId]
    );
  };

  const handleSelectAll = () => {
    const visibleTaskIds = filteredTasks.map(task => task.id);
    setSelectedTasks(visibleTaskIds);
  };

  const handleDeselectAll = () => {
    setSelectedTasks([]);
  };

  const handleBulkMarkDone = () => {
    selectedTasks.forEach(taskId => {
      const task = tasks.find(t => t.id === taskId);
      if (task && task.status !== 'completed') {
        updateTaskMutation.mutate({
          id: taskId,
          status: 'completed',
          actualDuration: task.estimatedDuration
        });
      }
    });
    setSelectedTasks([]);
    toast({
      title: "Bulk Action Completed",
      description: `${selectedTasks.length} tasks marked as done!`,
    });
  };

  const handleBulkReschedule = () => {
    const newDate = prompt('Enter new due date for selected tasks (YYYY-MM-DD):');
    if (newDate && newDate.trim()) {
      selectedTasks.forEach(taskId => {
        updateTaskMutation.mutate({
          id: taskId,
          dueDate: new Date(newDate).toISOString()
        });
      });
      setSelectedTasks([]);
      toast({
        title: "Bulk Rescheduled",
        description: `${selectedTasks.length} tasks rescheduled to ${newDate}`,
      });
    }
  };

  const handleBulkSetPriority = (priority: 'high' | 'medium' | 'low') => {
    selectedTasks.forEach(taskId => {
      updateTaskMutation.mutate({
        id: taskId,
        priority: priority
      });
    });
    setSelectedTasks([]);
    toast({
      title: "Priority Updated",
      description: `${selectedTasks.length} tasks set to ${priority} priority`,
    });
  };

  const handleBulkDelete = () => {
    if (confirm(`Are you sure you want to delete ${selectedTasks.length} tasks?`)) {
      selectedTasks.forEach(taskId => {
        deleteTaskMutation.mutate(taskId);
      });
      setSelectedTasks([]);
      toast({
        title: "Tasks Deleted",
        description: `${selectedTasks.length} tasks have been deleted`,
      });
    }
  };

  // Sync all pending tasks to high priority
  const syncPendingTasks = useMutation({
    mutationFn: async () => {
      const pendingTasks = tasks.filter(t => t.status === 'pending');
      await Promise.all(
        pendingTasks.map(async (task) => {
          const response = await fetch(`/api/tasks/${task.id}`, {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
              priority: 'high',
              status: 'pending'
            }),
            credentials: 'include',
          });
          
          if (!response.ok) {
            throw new Error(`${response.status}: ${response.statusText}`);
          }
          
          return await response.json();
        })
      );
      return pendingTasks.length;
    },
    onSuccess: (count) => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks/insights"] });
      toast({
        title: "Pending Tasks Synced",
        description: `${count} pending tasks synchronized and prioritized`,
      });
    },
  });

  // Filter tasks based on current filters
  const filteredTasks = tasks.filter(task => {
    const matchesStatus = filter === 'all' || 
      (filter === 'pending' && task.status === 'pending') ||
      (filter === 'completed' && task.status === 'completed') ||
      (filter === 'in_progress' && task.status === 'in_progress');
    
    const matchesCategory = categoryFilter === 'all' || task.category === categoryFilter;
    
    const matchesSearch = searchQuery === '' || 
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.project?.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesStatus && matchesCategory && matchesSearch;
  });

  // Group tasks by project
  const tasksByProject = filteredTasks.reduce((acc, task) => {
    const project = task.project || 'No Project';
    if (!acc[project]) acc[project] = [];
    acc[project].push(task);
    return acc;
  }, {} as Record<string, Task[]>);

  // Statistics
  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.status === 'completed').length,
    pending: tasks.filter(t => t.status === 'pending').length,
    overdue: tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'completed').length,
    completionRate: tasks.length > 0 ? Math.round((tasks.filter(t => t.status === 'completed').length / tasks.length) * 100) : 0,
  };

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <div className="flex h-screen bg-background" data-testid="page-tasks">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-y-auto bg-muted/10">
          <div className="max-w-full p-6 space-y-6">
              {/* Header with Smart Scheduling */}
              <div className="mb-8">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-3xl font-bold mb-2" data-testid="title-tasks">
                  Smart Task Management
                </h1>
                <p className="text-muted-foreground">
                  Organize, prioritize, and track your tasks with AI-powered scheduling
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => syncPendingTasks.mutate()}
                  disabled={syncPendingTasks.isPending}
                  variant="default"
                  className="bg-blue-600 hover:bg-blue-700"
                  data-testid="button-sync-pending"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  {syncPendingTasks.isPending ? 'Syncing...' : 'Sync Pending'}
                </Button>

                <Button
                  onClick={() => smartPrioritizeMutation.mutate()}
                  disabled={smartPrioritizeMutation.isPending}
                  variant="outline"
                  data-testid="button-smart-prioritize"
                >
                  <BarChart3 className="h-4 w-4 mr-2" />
                  {smartPrioritizeMutation.isPending ? 'Prioritizing...' : 'Smart Prioritize'}
                </Button>
                
                <Button 
                  onClick={() => smartScheduleMutation.mutate()}
                  disabled={smartScheduleMutation.isPending}
                  variant="outline" 
                  data-testid="button-smart-schedule"
                >
                  <Zap className="h-4 w-4 mr-2" />
                  {smartScheduleMutation.isPending ? 'Scheduling...' : 'Smart Schedule'}
                </Button>
                <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-new-task">
                      <Plus className="h-4 w-4 mr-2" />
                      New Task
                    </Button>
                  </DialogTrigger>
                </Dialog>
              </div>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center">
                    <CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />
                    <div>
                      <p className="text-sm font-medium">Completed</p>
                      <p className="text-2xl font-bold">{stats.completed}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center">
                    <Circle className="h-4 w-4 text-blue-500 mr-2" />
                    <div>
                      <p className="text-sm font-medium">Pending</p>
                      <p className="text-2xl font-bold">{stats.pending}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center">
                    <AlertCircle className="h-4 w-4 text-red-500 mr-2" />
                    <div>
                      <p className="text-sm font-medium">Overdue</p>
                      <p className="text-2xl font-bold">{stats.overdue}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center">
                    <BarChart3 className="h-4 w-4 text-purple-500 mr-2" />
                    <div>
                      <p className="text-sm font-medium">Completion</p>
                      <p className="text-2xl font-bold">{stats.completionRate}%</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center">
                    <Target className="h-4 w-4 text-orange-500 mr-2" />
                    <div>
                      <p className="text-sm font-medium">Total</p>
                      <p className="text-2xl font-bold">{stats.total}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Progress Bar */}
            <Card className="mb-6">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Overall Progress</span>
                  <span className="text-sm text-muted-foreground">{stats.completed} of {stats.total} completed</span>
                </div>
                <Progress value={stats.completionRate} className="h-3" />
              </CardContent>
            </Card>
          </div>

          {/* Smart Recommendations Panel */}
          {recommendations && recommendations.recommendations && recommendations.recommendations.length > 0 && (
            <Card className="mb-6 border-purple-200 bg-purple-50 dark:bg-purple-950">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-purple-700 dark:text-purple-300">
                  <Zap className="h-5 w-5" />
                  Smart Recommendations
                </CardTitle>
                <CardDescription className="text-purple-600 dark:text-purple-400">
                  AI-suggested actions based on your current workflow
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {recommendations.recommendations.map((rec, index) => (
                    <div key={index} className="bg-white dark:bg-gray-800 rounded-lg p-4 border">
                      <div className="flex items-start gap-3 mb-3">
                        {rec.icon === 'sun' && <Sun className="h-5 w-5 text-orange-500 mt-0.5" />}
                        {rec.icon === 'zap' && <Zap className="h-5 w-5 text-yellow-500 mt-0.5" />}
                        {rec.icon === 'alert-circle' && <AlertCircle className="h-5 w-5 text-red-500 mt-0.5" />}
                        {rec.icon === 'target' && <Target className="h-5 w-5 text-blue-500 mt-0.5" />}
                        <div className="flex-1">
                          <h4 className="font-medium text-sm mb-1">{rec.title}</h4>
                          <p className="text-xs text-muted-foreground mb-2">{rec.description}</p>
                          <div className="space-y-1">
                            {rec.tasks.map((task, taskIndex) => (
                              <div key={taskIndex} className="flex items-center justify-between text-xs bg-gray-50 dark:bg-gray-700 rounded px-2 py-1">
                                <span className="truncate">{task.title}</span>
                                {task.duration && <span className="text-muted-foreground ml-2">{task.duration}m</span>}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Smart Insights Panel */}
          {insights && insights.recommendations && insights.recommendations.length > 0 && (
            <Card className="mb-6 border-blue-200 bg-blue-50 dark:bg-blue-950">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                  <BarChart3 className="h-5 w-5" />
                  Smart Insights
                </CardTitle>
                <CardDescription className="text-blue-600 dark:text-blue-400">
                  AI-powered recommendations based on your task patterns
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {insights.recommendations.map((rec, index) => (
                    <div key={index} className="bg-white dark:bg-gray-800 rounded-lg p-3 border">
                      <div className="flex items-start gap-2 mb-2">
                        {rec.type === 'urgent' && <AlertCircle className="h-4 w-4 text-red-500 mt-0.5" />}
                        {rec.type === 'productivity' && <Target className="h-4 w-4 text-orange-500 mt-0.5" />}
                        {rec.type === 'deadline' && <Calendar className="h-4 w-4 text-yellow-500 mt-0.5" />}
                        <div>
                          <p className="font-medium text-sm">{rec.title}</p>
                          <p className="text-xs text-muted-foreground">{rec.action}</p>
                        </div>
                      </div>
                      <Badge variant={rec.priority === 'high' ? 'destructive' : 'secondary'} className="text-xs">
                        {rec.priority} priority
                      </Badge>
                    </div>
                  ))}
                </div>
                
                {insights.upcomingDeadlines?.length > 0 && (
                  <div className="mt-4 pt-4 border-t">
                    <h4 className="font-medium text-sm mb-2 text-blue-700 dark:text-blue-300">Upcoming Deadlines</h4>
                    <div className="flex flex-wrap gap-2">
                      {insights.upcomingDeadlines.map((task) => (
                        <Badge key={task.id} variant="outline" className="text-xs">
                          {task.title} - {format(parseISO(task.dueDate), 'MMM d')}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Bulk Actions Control Panel */}
          <div className="mb-6 p-4 bg-muted/50 rounded-lg border">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <h3 className="font-medium text-lg">Task Control Center</h3>
                <Badge variant="outline" data-testid="badge-total-tasks">
                  {filteredTasks.length} tasks displayed
                </Badge>
                <Badge variant="outline" data-testid="badge-pending-tasks">
                  {filteredTasks.filter(t => t.status === 'pending').length} pending
                </Badge>
                {selectedTasks.length > 0 && (
                  <Badge variant="default" className="bg-blue-600" data-testid="badge-selected-tasks">
                    {selectedTasks.length} selected
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleSelectAll}
                  disabled={filteredTasks.length === 0}
                  data-testid="button-select-all"
                >
                  <CheckSquare className="h-4 w-4 mr-1" />
                  Select All
                </Button>
                
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleDeselectAll}
                  disabled={selectedTasks.length === 0}
                  data-testid="button-deselect-all"
                >
                  Clear
                </Button>
              </div>
            </div>

            {/* Bulk Actions Row */}
            {selectedTasks.length > 0 && (
              <div className="mt-4 pt-4 border-t flex flex-wrap gap-2">
                <Button
                  size="sm"
                  onClick={handleBulkMarkDone}
                  className="bg-green-600 hover:bg-green-700"
                  data-testid="button-bulk-mark-done"
                >
                  <CheckCircle2 className="h-4 w-4 mr-1" />
                  Mark Done ({selectedTasks.length})
                </Button>
                
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleBulkReschedule}
                  data-testid="button-bulk-reschedule"
                >
                  <Calendar className="h-4 w-4 mr-1" />
                  Reschedule ({selectedTasks.length})
                </Button>
                
                <div className="flex items-center gap-1">
                  <span className="text-sm text-muted-foreground">Set Priority:</span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleBulkSetPriority('high')}
                    className="text-red-600 hover:text-red-700"
                    data-testid="button-bulk-priority-high"
                  >
                    High
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleBulkSetPriority('medium')}
                    className="text-orange-600 hover:text-orange-700"
                    data-testid="button-bulk-priority-medium"
                  >
                    Medium
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleBulkSetPriority('low')}
                    className="text-green-600 hover:text-green-700"
                    data-testid="button-bulk-priority-low"
                  >
                    Low
                  </Button>
                </div>
                
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleBulkDelete}
                  className="text-red-600 hover:text-red-700 ml-auto"
                  data-testid="button-bulk-delete"
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete ({selectedTasks.length})
                </Button>
              </div>
            )}
          </div>

          {/* Filters and Search */}
          <div className="flex flex-wrap gap-4 mb-6">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4" />
              <Input
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64"
                data-testid="input-search"
              />
            </div>

            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="w-40" data-testid="select-status-filter">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Tasks</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>

            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-40" data-testid="select-category-filter">
                <Tag className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {TASK_CATEGORIES.map(cat => (
                  <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Debug Information */}
          <div className="mb-4 p-3 bg-gray-100 dark:bg-gray-800 rounded text-sm">
            <p><strong>Debug Info:</strong> Total tasks: {tasks.length}, Filtered tasks: {filteredTasks.length}</p>
            <p><strong>Current filters:</strong> Status: {filter}, Category: {categoryFilter}, Search: "{searchQuery}"</p>
            {tasks.length > 0 && (
              <p><strong>Sample task:</strong> {tasks[0]?.title} (Status: {tasks[0]?.status})</p>
            )}
          </div>

          {/* All Tasks Display */}
          <div className="space-y-4">
            {filteredTasks.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Circle className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-medium mb-2">No tasks found</h3>
                  <p className="text-muted-foreground">
                    {tasks.length === 0 
                      ? "Create your first task to get started with productivity tracking"
                      : "No tasks match your current filters. Try adjusting the status or category filter above."
                    }
                  </p>
                  {tasks.length > 0 && (
                    <Button 
                      onClick={() => {
                        setFilter('all');
                        setCategoryFilter('all');
                        setSearchQuery('');
                      }}
                      className="mt-4"
                    >
                      Clear All Filters
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              filteredTasks.map((task) => (
                <Card key={task.id} className={`transition-all hover:shadow-md ${
                  selectedTasks.includes(task.id) ? 'ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-950' : ''
                } ${
                  task.status === 'completed' ? 'opacity-75 bg-green-50 dark:bg-green-950' :
                  task.priority === 'high' ? 'border-l-4 border-l-red-500 bg-red-50 dark:bg-red-950' :
                  task.priority === 'medium' ? 'border-l-4 border-l-orange-500 bg-orange-50 dark:bg-orange-950' :
                  'border-l-4 border-l-green-500 bg-green-50 dark:bg-green-950'
                }`} data-testid={`card-task-${task.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      {/* Selection Checkbox */}
                      <Checkbox
                        checked={selectedTasks.includes(task.id)}
                        onCheckedChange={() => handleSelectTask(task.id)}
                        className="mt-1"
                        data-testid={`checkbox-select-task-${task.id}`}
                      />

                      {/* Task Completion Checkbox */}
                      <div className="flex flex-col items-center gap-1">
                        <Checkbox
                          checked={task.status === 'completed'}
                          onCheckedChange={() => handleStatusToggle(task)}
                          className="h-5 w-5"
                          data-testid={`checkbox-task-done-${task.id}`}
                        />
                        <span className="text-xs text-muted-foreground">Done</span>
                      </div>

                      {/* Task Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4 mb-3">
                          <div className="flex-1">
                            <h3 className={`text-lg font-semibold mb-2 transition-all duration-300 ${
                              task.status === 'completed' 
                                ? 'line-through text-muted-foreground opacity-75 decoration-2 decoration-green-600' 
                                : ''
                            }`}>
                              {task.status === 'completed' && <span className="mr-2">✅</span>}
                              {task.title}
                            </h3>
                            
                            {task.description && (
                              <p className={`text-sm text-muted-foreground mb-3 leading-relaxed transition-all duration-300 ${
                                task.status === 'completed' ? 'line-through opacity-60' : ''
                              }`}>
                                {task.description}
                              </p>
                            )}
                          </div>
                          
                          {/* Priority Badge */}
                          <Badge 
                            variant={task.priority === 'high' ? 'destructive' : task.priority === 'medium' ? 'default' : 'secondary'}
                            className="text-xs font-medium"
                          >
                            {task.priority.toUpperCase()} PRIORITY
                          </Badge>
                        </div>

                        {/* Task Metadata */}
                        <div className="flex flex-wrap items-center gap-4 mb-4 text-sm">
                          {task.category && (
                            <div className="flex items-center gap-1">
                              <FolderOpen className="h-4 w-4 text-muted-foreground" />
                              <Badge variant="outline" className="text-xs">
                                {TASK_CATEGORIES.find(c => c.value === task.category)?.label || task.category}
                              </Badge>
                            </div>
                          )}
                          
                          {task.dueDate && (
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4 text-muted-foreground" />
                              <span className="text-muted-foreground">
                                Due: {format(parseISO(task.dueDate), 'MMM d, yyyy')}
                              </span>
                            </div>
                          )}
                          
                          {task.estimatedDuration && (
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4 text-muted-foreground" />
                              <span className="text-muted-foreground">
                                {task.estimatedDuration} minutes
                              </span>
                            </div>
                          )}

                          <div className="flex items-center gap-1">
                            <Badge variant="outline" className={`text-xs ${
                              task.status === 'completed' ? 'bg-green-100 text-green-800' :
                              task.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {task.status === 'in_progress' ? 'IN PROGRESS' : task.status.toUpperCase()}
                            </Badge>
                          </div>
                        </div>

                        {/* Tags */}
                        {task.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mb-4">
                            {task.tags.map(tag => (
                              <Badge key={tag} variant="secondary" className="text-xs px-2 py-1">
                                #{tag}
                              </Badge>
                            ))}
                          </div>
                        )}

                        {/* Enhanced Action Buttons - Always Visible */}
                        <div className="mt-4 p-3 bg-muted/30 rounded-lg border">
                          <div className="flex flex-wrap items-center gap-2">
                            {task.status !== 'completed' && (
                              <>
                                <Button
                                  size="sm"
                                  onClick={() => handleMarkDone(task)}
                                  className="bg-green-600 hover:bg-green-700 text-white font-medium"
                                  data-testid={`button-mark-done-${task.id}`}
                                >
                                  <CheckCircle2 className="h-4 w-4 mr-1" />
                                  ✅ Mark Done
                                </Button>
                                
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleRescheduleTask(task)}
                                  className="border-blue-300 text-blue-700 hover:bg-blue-50"
                                  data-testid={`button-reschedule-${task.id}`}
                                >
                                  <Calendar className="h-4 w-4 mr-1" />
                                  📅 Reschedule
                                </Button>
                                
                                <Button
                                  size="sm"
                                  onClick={() => handleStartPomodoro(task)}
                                  className="bg-blue-600 hover:bg-blue-700 text-white"
                                  data-testid={`button-start-pomodoro-${task.id}`}
                                >
                                  <Play className="h-4 w-4 mr-1" />
                                  🍅 Pomodoro
                                </Button>
                              </>
                            )}
                            
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEdit(task)}
                              className="border-orange-300 text-orange-700 hover:bg-orange-50"
                              data-testid={`button-edit-${task.id}`}
                            >
                              <Edit3 className="h-4 w-4 mr-1" />
                              ✏️ Edit
                            </Button>
                            
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => deleteTaskMutation.mutate(task.id)}
                              className="border-red-300 text-red-700 hover:bg-red-50"
                              data-testid={`button-delete-${task.id}`}
                            >
                              <Trash2 className="h-4 w-4 mr-1" />
                              🗑️ Delete
                            </Button>
                          </div>
                          
                          <div className="mt-2 text-xs text-muted-foreground">
                            <strong>Task Controls:</strong> Use checkboxes above for completion/selection, buttons for actions
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Task Dialog */}
          <Dialog open={isCreateDialogOpen || !!editingTask} onOpenChange={(open) => {
            if (!open) {
              setIsCreateDialogOpen(false);
              setEditingTask(null);
              resetForm();
            }
          }}>
            <DialogContent className="max-w-md" data-testid="dialog-task">
              <DialogHeader>
                <DialogTitle>{editingTask ? 'Edit Task' : 'Create New Task'}</DialogTitle>
              </DialogHeader>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    value={taskForm.title}
                    onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                    required
                    data-testid="input-task-title"
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={taskForm.description}
                    onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                    data-testid="textarea-task-description"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Priority</Label>
                    <Select value={taskForm.priority} onValueChange={(value: 'high' | 'medium' | 'low') => 
                      setTaskForm({ ...taskForm, priority: value })
                    }>
                      <SelectTrigger data-testid="select-task-priority">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="high">High Priority</SelectItem>
                        <SelectItem value="medium">Medium Priority</SelectItem>
                        <SelectItem value="low">Low Priority</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Category</Label>
                    <Select value={taskForm.category || 'work'} onValueChange={(value) => 
                      setTaskForm({ ...taskForm, category: value || 'work' })
                    }>
                      <SelectTrigger data-testid="select-task-category">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {TASK_CATEGORIES.map(cat => (
                          <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="project">Project</Label>
                  <Input
                    id="project"
                    value={taskForm.project}
                    onChange={(e) => setTaskForm({ ...taskForm, project: e.target.value })}
                    placeholder="Optional project name"
                    data-testid="input-task-project"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="dueDate">Due Date</Label>
                    <Input
                      id="dueDate"
                      type="date"
                      value={taskForm.dueDate}
                      onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                      data-testid="input-task-due-date"
                    />
                  </div>

                  <div>
                    <Label htmlFor="estimatedDuration">Est. Duration (min)</Label>
                    <Input
                      id="estimatedDuration"
                      type="number"
                      min="5"
                      max="480"
                      value={taskForm.estimatedDuration}
                      onChange={(e) => setTaskForm({ ...taskForm, estimatedDuration: parseInt(e.target.value) })}
                      data-testid="input-task-duration"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsCreateDialogOpen(false);
                      setEditingTask(null);
                      resetForm();
                    }}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={createTaskMutation.isPending || updateTaskMutation.isPending}
                    data-testid="button-save-task"
                  >
                    {createTaskMutation.isPending || updateTaskMutation.isPending ? 'Saving...' : (editingTask ? 'Update Task' : 'Create Task')}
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