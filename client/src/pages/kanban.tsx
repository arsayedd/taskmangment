import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  DndContext,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import {
  Plus,
  Calendar,
  Clock,
  User,
  Tag,
  MoreHorizontal,
  Star,
  AlertCircle,
  CheckCircle2,
  Circle,
  Timer,
  Target,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { queryClient, apiRequest } from "@/lib/queryClient";
import Sidebar from "@/components/dashboard/Sidebar";
import Header from "@/components/dashboard/Header";
import { KanbanTask, KanbanColumn } from "@/components/kanban/KanbanComponents";
import type { Task, InsertTask } from "@shared/schema";
import { insertTaskSchema } from "@shared/schema";
import { format } from "date-fns";

interface TaskWithSubtasks extends Task {
  subtasks: Task[];
  completedSubtasks: number;
  totalSubtasks: number;
}

interface KanbanData {
  todo: TaskWithSubtasks[];
  inProgress: TaskWithSubtasks[];
  done: TaskWithSubtasks[];
}

const priorityColors = {
  high: "bg-red-500",
  medium: "bg-yellow-500",
  low: "bg-green-500",
};

const priorityIcons = {
  high: AlertCircle,
  medium: Circle,
  low: CheckCircle2,
};

export default function Kanban() {
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [selectedColumn, setSelectedColumn] = useState<keyof KanbanData>("todo");
  const { toast } = useToast();

  const { data: tasks = [], isLoading } = useQuery<TaskWithSubtasks[]>({
    queryKey: ["/api/tasks"],
  });

  // Group tasks by status for Kanban columns
  const kanbanData: KanbanData = {
    todo: tasks.filter(task => task.status === 'pending'),
    inProgress: tasks.filter(task => task.status === 'in_progress'),
    done: tasks.filter(task => task.status === 'completed'),
  };

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const taskForm = useForm<InsertTask>({
    resolver: zodResolver(insertTaskSchema),
    defaultValues: {
      title: "",
      description: "",
      priority: "medium",
      status: "pending",
      isRecurring: false,
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: async (data: InsertTask) => {
      return apiRequest("/api/tasks", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      setIsAddTaskOpen(false);
      taskForm.reset();
      toast({
        title: "Task created",
        description: "Your new task has been added to the board.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error creating task",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertTask> }) => {
      return apiRequest(`/api/tasks/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
    },
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Find the task being moved
    const task = [...kanbanData.todo, ...kanbanData.inProgress, ...kanbanData.done]
      .find(t => t.id === activeId);

    if (!task) return;

    // Determine new status based on drop zone
    let newStatus: string;
    if (overId === 'todo' || kanbanData.todo.some(t => t.id === overId)) {
      newStatus = 'pending';
    } else if (overId === 'inProgress' || kanbanData.inProgress.some(t => t.id === overId)) {
      newStatus = 'in_progress';
    } else if (overId === 'done' || kanbanData.done.some(t => t.id === overId)) {
      newStatus = 'completed';
    } else {
      return;
    }

    // Only update if status changed
    if (task.status !== newStatus) {
      updateTaskMutation.mutate({
        id: activeId,
        data: { status: newStatus },
      });

      toast({
        title: "Task moved",
        description: `Task moved to ${newStatus.replace('_', ' ')}`,
      });
    }
  };

  const onCreateTask = (data: InsertTask) => {
    createTaskMutation.mutate({
      ...data,
      status: selectedColumn === 'todo' ? 'pending' : 
              selectedColumn === 'inProgress' ? 'in_progress' : 'completed',
    });
  };

  const getColumnStats = (column: keyof KanbanData) => {
    const columnTasks = kanbanData[column];
    const totalTasks = columnTasks.length;
    const completedSubtasks = columnTasks.reduce((acc, task) => acc + (task.completedSubtasks || 0), 0);
    const totalSubtasks = columnTasks.reduce((acc, task) => acc + (task.totalSubtasks || 0), 0);
    
    return {
      totalTasks,
      completedSubtasks,
      totalSubtasks,
      highPriorityTasks: columnTasks.filter(t => t.priority === 'high').length,
    };
  };

  const openAddTaskDialog = (column: keyof KanbanData) => {
    setSelectedColumn(column);
    setIsAddTaskOpen(true);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-96 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background" data-testid="page-kanban">
      <Sidebar />
      <div className="flex-1 overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-y-auto p-6">
      <div className="mb-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold mb-2" data-testid="title-page">
              📋 Kanban Board
            </h1>
            <p className="text-muted-foreground" data-testid="text-description">
              Organize your tasks with drag-and-drop workflow management.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Target className="h-4 w-4 mr-2" />
              Auto-Schedule
            </Button>
            <Button variant="outline" size="sm">
              <Timer className="h-4 w-4 mr-2" />
              Start Focus Mode
            </Button>
          </div>
        </div>
      </div>

      {/* Board Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {(["todo", "inProgress", "done"] as const).map((column) => {
          const stats = getColumnStats(column);
          const columnName = column === 'todo' ? 'To Do' : column === 'inProgress' ? 'In Progress' : 'Done';
          
          return (
            <Card key={column} data-testid={`stats-${column}`}>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  {column === 'todo' && <Circle className="h-4 w-4 text-gray-500" />}
                  {column === 'inProgress' && <Timer className="h-4 w-4 text-blue-500" />}
                  {column === 'done' && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                  {columnName}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Tasks</span>
                    <span className="font-medium">{stats.totalTasks}</span>
                  </div>
                  {stats.totalSubtasks > 0 && (
                    <div className="flex justify-between text-sm">
                      <span>Subtasks</span>
                      <span className="font-medium">{stats.completedSubtasks}/{stats.totalSubtasks}</span>
                    </div>
                  )}
                  {stats.highPriorityTasks > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="flex items-center gap-1">
                        <AlertCircle className="h-3 w-3 text-red-500" />
                        High Priority
                      </span>
                      <span className="font-medium">{stats.highPriorityTasks}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* To Do Column */}
          <KanbanColumn
            id="todo"
            title="📝 To Do"
            tasks={kanbanData.todo}
            onAddTask={() => openAddTaskDialog('todo')}
            color="border-l-gray-400"
          />

          {/* In Progress Column */}
          <KanbanColumn
            id="inProgress"
            title="🔥 In Progress"
            tasks={kanbanData.inProgress}
            onAddTask={() => openAddTaskDialog('inProgress')}
            color="border-l-blue-500"
          />

          {/* Done Column */}
          <KanbanColumn
            id="done"
            title="✅ Done"
            tasks={kanbanData.done}
            onAddTask={() => openAddTaskDialog('done')}
            color="border-l-green-500"
          />
        </div>
      </DndContext>

      {/* Add Task Dialog */}
      <Dialog open={isAddTaskOpen} onOpenChange={setIsAddTaskOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Add New Task to {selectedColumn === 'todo' ? 'To Do' : selectedColumn === 'inProgress' ? 'In Progress' : 'Done'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={taskForm.handleSubmit(onCreateTask)} className="space-y-4">
            <div>
              <Label htmlFor="task-title">Task Title *</Label>
              <Input
                id="task-title"
                {...taskForm.register("title")}
                placeholder="e.g., Complete project proposal"
                data-testid="input-task-title"
              />
            </div>
            <div>
              <Label htmlFor="task-description">Description</Label>
              <Textarea
                id="task-description"
                {...taskForm.register("description")}
                placeholder="What needs to be done?"
                data-testid="input-task-description"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="task-priority">Priority</Label>
                <Select
                  value={taskForm.watch("priority")}
                  onValueChange={(value) => taskForm.setValue("priority", value as any)}
                  data-testid="select-task-priority"
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">🟢 Low</SelectItem>
                    <SelectItem value="medium">🟡 Medium</SelectItem>
                    <SelectItem value="high">🔴 High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="task-due">Due Date</Label>
                <Input
                  id="task-due"
                  type="date"
                  {...taskForm.register("dueDate")}
                  data-testid="input-task-due"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="recurring"
                {...taskForm.register("isRecurring")}
                data-testid="checkbox-recurring"
              />
              <Label htmlFor="recurring">Recurring Task</Label>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddTaskOpen(false)}
                data-testid="button-cancel-task"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createTaskMutation.isPending}
                data-testid="button-save-task"
              >
                {createTaskMutation.isPending ? "Creating..." : "Create Task"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
        </main>
      </div>
    </div>
  );
}