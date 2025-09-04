import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useDroppable } from "@dnd-kit/core";
import {
  Calendar,
  Clock,
  User,
  Tag,
  MoreHorizontal,
  Star,
  AlertCircle,
  CheckCircle2,
  Circle,
  Plus,
  Timer,
  GripVertical,
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { format } from "date-fns";
import type { Task } from "@shared/schema";

interface TaskWithSubtasks extends Task {
  subtasks?: Task[];
  completedSubtasks?: number;
  totalSubtasks?: number;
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

interface KanbanTaskProps {
  task: TaskWithSubtasks;
}

export function KanbanTask({ task }: KanbanTaskProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const PriorityIcon = priorityIcons[task.priority as keyof typeof priorityIcons] || Circle;
  const subtaskProgress = task.totalSubtasks ? (task.completedSubtasks || 0) / task.totalSubtasks * 100 : 0;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      className="mb-3"
      data-testid={`task-${task.id}`}
    >
      <Card className="hover:shadow-md transition-shadow cursor-pointer group">
        <CardContent className="p-4">
          {/* Drag Handle and Priority */}
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2">
              <button
                {...listeners}
                className="opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing"
              >
                <GripVertical className="h-4 w-4 text-muted-foreground" />
              </button>
              <div className="flex items-center gap-2">
                <PriorityIcon 
                  className={`h-4 w-4 ${
                    task.priority === 'high' ? 'text-red-500' : 
                    task.priority === 'medium' ? 'text-yellow-500' : 
                    'text-green-500'
                  }`} 
                />
                {task.isRecurring && <Star className="h-4 w-4 text-blue-500" />}
              </div>
            </div>
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100">
              <MoreHorizontal className="h-3 w-3" />
            </Button>
          </div>

          {/* Task Title */}
          <h4 className="font-medium mb-2 line-clamp-2" data-testid={`task-title-${task.id}`}>
            {task.title}
          </h4>

          {/* Task Description */}
          {task.description && (
            <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
              {task.description}
            </p>
          )}

          {/* Subtasks Progress */}
          {task.totalSubtasks && task.totalSubtasks > 0 && (
            <div className="mb-3">
              <div className="flex justify-between text-xs mb-1">
                <span>Subtasks</span>
                <span>{task.completedSubtasks}/{task.totalSubtasks}</span>
              </div>
              <Progress value={subtaskProgress} className="h-2" />
            </div>
          )}

          {/* Tags */}
          {task.tags && task.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {task.tags.slice(0, 2).map((tag, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
              {task.tags.length > 2 && (
                <Badge variant="secondary" className="text-xs">
                  +{task.tags.length - 2}
                </Badge>
              )}
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              {task.dueDate && (
                <div className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  <span>{format(new Date(task.dueDate), "MMM d")}</span>
                </div>
              )}
              {task.estimatedTime && (
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  <span>{task.estimatedTime}min</span>
                </div>
              )}
            </div>
            
            {task.assignedTo && (
              <Avatar className="h-6 w-6">
                <AvatarFallback className="text-xs">
                  {task.assignedTo.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

interface KanbanColumnProps {
  id: string;
  title: string;
  tasks: TaskWithSubtasks[];
  onAddTask: () => void;
  color: string;
}

export function KanbanColumn({ id, title, tasks, onAddTask, color }: KanbanColumnProps) {
  const { setNodeRef } = useDroppable({ id });

  return (
    <div 
      ref={setNodeRef}
      className={`flex flex-col h-full border-l-4 ${color} bg-muted/20 rounded-lg p-4`}
      data-testid={`column-${id}`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-lg" data-testid={`column-title-${id}`}>
            {title}
          </h3>
          <Badge variant="secondary" className="text-xs">
            {tasks.length}
          </Badge>
        </div>
        <Button
          onClick={onAddTask}
          size="sm"
          variant="ghost"
          className="h-8 w-8 p-0"
          data-testid={`add-task-${id}`}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Tasks List */}
      <div className="flex-1 overflow-y-auto space-y-3" data-testid={`tasks-${id}`}>
        {tasks.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Circle className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No tasks yet</p>
            <p className="text-xs">Add a task to get started</p>
          </div>
        ) : (
          tasks.map((task) => <KanbanTask key={task.id} task={task} />)
        )}
      </div>

      {/* Quick Add */}
      <Button
        onClick={onAddTask}
        variant="outline"
        className="w-full mt-4 border-dashed border-2 hover:border-primary/50"
        data-testid={`quick-add-${id}`}
      >
        <Plus className="h-4 w-4 mr-2" />
        Add Task
      </Button>
    </div>
  );
}