import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  Timer,
  Play,
  Pause,
  Square,
  SkipForward,
  Clock,
  Target,
  Zap,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Coffee,
  BookOpen,
  Briefcase,
  Brain,
  Settings,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import Sidebar from "@/components/dashboard/Sidebar";
import Header from "@/components/dashboard/Header";

interface Task {
  id: string;
  title: string;
  description?: string;
  priority: "high" | "medium" | "low";
  status: "pending" | "in_progress" | "completed";
}

interface PomodoroSession {
  id: string;
  taskId?: string;
  task?: Task;
  duration: number;
  actualDuration?: number;
  category: string;
  isCompleted: boolean;
  wasInterrupted: boolean;
  startTime: string;
  endTime?: string;
  notes?: string;
  createdAt: string;
}

const PRESET_DURATIONS = [
  { value: 25, label: "🍅 Classic (25 min)", type: "focus" },
  { value: 15, label: "⚡ Quick (15 min)", type: "focus" },
  { value: 45, label: "📚 Study (45 min)", type: "focus" },
  { value: 90, label: "🧠 Deep Work (90 min)", type: "deep" },
  { value: 5, label: "☕ Short Break (5 min)", type: "break" },
  { value: 15, label: "🚶 Long Break (15 min)", type: "break" },
  { value: 30, label: "🍽️ Lunch Break (30 min)", type: "break" },
];

const CATEGORIES = [
  { value: "work", label: "💼 Work", color: "bg-blue-500" },
  { value: "study", label: "📚 Study", color: "bg-purple-500" },
  { value: "reading", label: "📖 Reading", color: "bg-green-500" },
  { value: "deep-work", label: "🧠 Deep Work", color: "bg-orange-500" },
  { value: "break", label: "☕ Break", color: "bg-gray-500" },
];

export default function Pomodoro() {
  const [selectedTaskId, setSelectedTaskId] = useState<string>("");
  const [selectedDuration, setSelectedDuration] = useState(25);
  const [selectedCategory, setSelectedCategory] = useState("work");
  const [timeLeft, setTimeLeft] = useState(selectedDuration * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [sessionNotes, setSessionNotes] = useState("");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showCompletionDialog, setShowCompletionDialog] = useState(false);
  const [lastCompletedSession, setLastCompletedSession] = useState<any>(null);
  const { toast } = useToast();

  const { data: tasks = [] } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });

  const { data: todaySessions = [] } = useQuery<PomodoroSession[]>({
    queryKey: ["/api/pomodoro/today"],
  });

  const { data: stats } = useQuery({
    queryKey: ["/api/pomodoro-stats"],
  });

  const { data: recommendations } = useQuery({
    queryKey: ["/api/pomodoro/recommendations"],
  });

  // Timer logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning && !isPaused && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => {
          if (time <= 1) {
            completeSession();
            return 0;
          }
          return time - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, isPaused, timeLeft]);

  // Update timer when duration changes
  useEffect(() => {
    if (!isRunning) {
      setTimeLeft(selectedDuration * 60);
    }
  }, [selectedDuration, isRunning]);

  const startSessionMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("/api/pomodoro-sessions", {
        method: "POST",
        body: JSON.stringify({
          taskId: selectedTaskId || null,
          duration: selectedDuration,
          category: selectedCategory,
        }),
      });
    },
    onSuccess: (session) => {
      setCurrentSessionId(session.id);
      setIsRunning(true);
      setIsPaused(false);
      toast({
        title: "🍅 Pomodoro Started!",
        description: selectedTaskId 
          ? `Working on task for ${selectedDuration} minutes`
          : `${selectedCategory} session started`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/pomodoro/today"] });
      queryClient.invalidateQueries({ queryKey: ["/api/pomodoro-stats"] });
    },
  });

  const completeSessionMutation = useMutation({
    mutationFn: async (data: { outcome: "completed" | "interrupted", notes?: string }) => {
      if (!currentSessionId) return;
      return apiRequest(`/api/pomodoro-sessions/${currentSessionId}`, {
        method: "PATCH",
        body: JSON.stringify({
          actualDuration: Math.round((selectedDuration * 60 - timeLeft) / 60),
          isCompleted: data.outcome === "completed",
          wasInterrupted: data.outcome === "interrupted",
          notes: data.notes,
          endTime: new Date().toISOString(),
        }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pomodoro/today"] });
      queryClient.invalidateQueries({ queryKey: ["/api/pomodoro-stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/pomodoro/recommendations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      setIsRunning(false);
      setIsPaused(false);
      setCurrentSessionId(null);
      setTimeLeft(selectedDuration * 60);
      setSessionNotes("");
    },
  });

  const handleStart = () => {
    if (currentSessionId) {
      // Resume paused session
      setIsPaused(false);
    } else {
      // Start new session
      startSessionMutation.mutate();
    }
  };

  const handlePause = () => {
    setIsPaused(true);
    toast({
      title: "⏸️ Session Paused",
      description: "Take a moment, resume when ready",
    });
  };

  const completeSession = () => {
    // Store completion data for dialog
    setLastCompletedSession({
      task: selectedTask,
      duration: selectedDuration,
      actualTime: Math.round((selectedDuration * 60 - timeLeft) / 60),
      notes: sessionNotes,
      shouldSuggestCompletion: shouldSuggestTaskCompletion()
    });
    
    completeSessionMutation.mutate({ 
      outcome: "completed",
      notes: sessionNotes 
    });
    
    // Auto-mark task as in_progress if it was pending
    if (selectedTaskId && selectedTask?.status === "pending") {
      updateTaskMutation.mutate({
        id: selectedTaskId,
        status: "in_progress"
      });
    }
    
    // Show completion dialog
    setShowCompletionDialog(true);
    
    toast({
      title: "✅ Session Completed!",
      description: selectedTask 
        ? `Made progress on "${selectedTask.title}". Great work!`
        : "Session completed! Time for a break.",
    });
  };

  const updateTaskMutation = useMutation({
    mutationFn: async (data: { id: string, status: string }) => {
      return apiRequest(`/api/tasks/${data.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: data.status }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
    },
  });

  const handleStop = () => {
    completeSessionMutation.mutate({ 
      outcome: "interrupted",
      notes: sessionNotes 
    });
    toast({
      title: "🛑 Session Stopped",
      description: "No worries, every attempt counts!",
      variant: "destructive",
    });
  };

  const skipSession = () => {
    if (currentSessionId) {
      handleStop();
    } else {
      // Skip to break or next session
      const isBreak = CATEGORIES.find(c => c.value === selectedCategory)?.value === "break";
      if (isBreak) {
        setSelectedCategory("work");
        setSelectedDuration(25);
      } else {
        setSelectedCategory("break");
        setSelectedDuration(5);
      }
      toast({
        title: "⏭️ Skipped to " + (isBreak ? "Work" : "Break"),
        description: "Timer adjusted for next session type",
      });
    }
  };

  // Auto-suggest task completion after multiple sessions
  const shouldSuggestTaskCompletion = () => {
    if (!selectedTask || selectedTask.status === "completed") return false;
    const taskSessions = todaySessions.filter(s => 
      s.taskId === selectedTaskId && s.isCompleted
    );
    return taskSessions.length >= 2; // Suggest after 2+ sessions
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const getProgress = () => {
    const totalTime = selectedDuration * 60;
    return ((totalTime - timeLeft) / totalTime) * 100;
  };

  const selectedTask = tasks.find(t => t.id === selectedTaskId);
  const categoryInfo = CATEGORIES.find(c => c.value === selectedCategory);

  return (
    <div className="flex h-screen bg-background" data-testid="page-pomodoro">
      <Sidebar />
      <div className="flex-1 overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-y-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-3" data-testid="title-page">
          <Timer className="h-8 w-8 text-red-500" />
          Task-Based Pomodoro
        </h1>
        <p className="text-muted-foreground" data-testid="text-description">
          Link your focus sessions to specific tasks and boost productivity with smart time management.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Timer */}
        <div className="lg:col-span-2">
          <Card className="text-center" data-testid="card-main-timer">
            <CardHeader>
              <CardTitle className="flex items-center justify-center gap-2">
                <div className={`w-3 h-3 rounded-full ${categoryInfo?.color || 'bg-gray-500'}`} />
                {selectedTask ? `Working on: ${selectedTask.title}` : categoryInfo?.label || "Focus Session"}
              </CardTitle>
              <CardDescription>
                {isRunning ? (isPaused ? "Paused" : "In Progress") : "Ready to Start"} • {selectedDuration} minute session
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Timer Display */}
              <div className="relative">
                <div className="text-8xl font-mono font-bold text-center">
                  {formatTime(timeLeft)}
                </div>
                {isRunning && (
                  <div className="mt-4">
                    <Progress 
                      value={getProgress()} 
                      className="h-3"
                      data-testid="progress-timer"
                    />
                  </div>
                )}
              </div>

              {/* Controls */}
              <div className="flex justify-center items-center gap-4">
                {!isRunning || isPaused ? (
                  <Button
                    size="lg"
                    onClick={handleStart}
                    disabled={startSessionMutation.isPending}
                    className="bg-green-500 hover:bg-green-600"
                    data-testid="button-start"
                  >
                    <Play className="h-5 w-5 mr-2" />
                    {isPaused ? "Resume" : "Start"}
                  </Button>
                ) : (
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={handlePause}
                    data-testid="button-pause"
                  >
                    <Pause className="h-5 w-5 mr-2" />
                    Pause
                  </Button>
                )}

                {isRunning && (
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={handleStop}
                    data-testid="button-stop"
                  >
                    <Square className="h-5 w-5 mr-2" />
                    Stop
                  </Button>
                )}

                <Button
                  size="lg"
                  variant="outline"
                  onClick={skipSession}
                  data-testid="button-skip"
                >
                  <SkipForward className="h-5 w-5 mr-2" />
                  Skip
                </Button>

                <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
                  <DialogTrigger asChild>
                    <Button size="lg" variant="outline" data-testid="button-settings">
                      <Settings className="h-5 w-5" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Pomodoro Settings</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-2">Smart Suggestions</h4>
                        <div className="text-sm text-muted-foreground space-y-1">
                          <p>• You focus best in the morning - schedule important tasks then</p>
                          <p>• Take breaks every 2 sessions for peak performance</p>
                          <p>• Your average session length is 23 minutes</p>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-medium mb-2">Automatic Features</h4>
                        <div className="space-y-2">
                          <label className="flex items-center space-x-2 text-sm">
                            <input type="checkbox" defaultChecked />
                            <span>Auto-start breaks after focus sessions</span>
                          </label>
                          <label className="flex items-center space-x-2 text-sm">
                            <input type="checkbox" defaultChecked />
                            <span>Mark task complete when finishing session</span>
                          </label>
                          <label className="flex items-center space-x-2 text-sm">
                            <input type="checkbox" defaultChecked />
                            <span>Send break reminders</span>
                          </label>
                        </div>
                      </div>

                      <div className="flex justify-end pt-4">
                        <Button onClick={() => setIsSettingsOpen(false)}>
                          Save Settings
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              {/* Session Notes */}
              {isRunning && (
                <div className="max-w-md mx-auto">
                  <Label htmlFor="session-notes">Session Notes (optional)</Label>
                  <Textarea
                    id="session-notes"
                    value={sessionNotes}
                    onChange={(e) => setSessionNotes(e.target.value)}
                    placeholder="Jot down thoughts, progress, or blockers..."
                    rows={2}
                    data-testid="input-session-notes"
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Session Setup */}
        <div className="space-y-6">
          <Card data-testid="card-session-setup">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Session Setup
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Smart Recommendations */}
              {recommendations && (
                <div className="bg-blue-50 dark:bg-blue-950 rounded-lg p-3 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-medium text-blue-700 dark:text-blue-300">
                    <Brain className="h-4 w-4" />
                    Smart Recommendations
                  </div>
                  
                  {recommendations.suggestedTask && (
                    <div className="text-sm">
                      <p className="text-blue-600 dark:text-blue-400 mb-1">Suggested Task:</p>
                      <Button
                        variant="ghost" 
                        size="sm"
                        className="h-auto p-1 text-left justify-start"
                        onClick={() => {
                          setSelectedTaskId(recommendations.suggestedTask.id);
                          setSelectedDuration(recommendations.suggestedDuration);
                        }}
                        data-testid="button-suggested-task"
                      >
                        <div className="flex items-center gap-2">
                          <Badge variant={recommendations.suggestedTask.priority === "high" ? "destructive" : "default"} className="text-xs">
                            {recommendations.suggestedTask.priority}
                          </Badge>
                          <span className="text-xs">{recommendations.suggestedTask.title}</span>
                        </div>
                      </Button>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-4 text-xs text-blue-600 dark:text-blue-400">
                    <span>✨ Recommended: {recommendations.suggestedDuration}min</span>
                    {recommendations.nextBreakRecommended && (
                      <span className="flex items-center gap-1">
                        <Coffee className="h-3 w-3" />
                        Break suggested
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Task Selection */}
              <div>
                <Label htmlFor="task-select">Link to Task (optional)</Label>
                <Select value={selectedTaskId} onValueChange={setSelectedTaskId}>
                  <SelectTrigger id="task-select" data-testid="select-task">
                    <SelectValue placeholder="Choose a task to work on" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No specific task</SelectItem>
                    {tasks.filter(t => t.status !== "completed").map((task) => (
                      <SelectItem key={task.id} value={task.id}>
                        <div className="flex items-center gap-2">
                          <Badge variant={task.priority === "high" ? "destructive" : task.priority === "medium" ? "default" : "secondary"}>
                            {task.priority}
                          </Badge>
                          <span className="truncate">{task.title}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Duration Preset */}
              <div>
                <Label htmlFor="duration-select">Duration</Label>
                <Select 
                  value={selectedDuration.toString()} 
                  onValueChange={(value) => setSelectedDuration(parseInt(value))}
                  disabled={isRunning}
                >
                  <SelectTrigger id="duration-select" data-testid="select-duration">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PRESET_DURATIONS.map((preset) => (
                      <SelectItem key={preset.value} value={preset.value.toString()}>
                        {preset.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Category */}
              <div>
                <Label htmlFor="category-select">Category</Label>
                <Select 
                  value={selectedCategory} 
                  onValueChange={setSelectedCategory}
                  disabled={isRunning}
                >
                  <SelectTrigger id="category-select" data-testid="select-category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((category) => (
                      <SelectItem key={category.value} value={category.value}>
                        {category.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Today's Stats */}
          <Card data-testid="card-today-stats">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Today's Focus
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {todaySessions.filter(s => s.isCompleted).length}
                  </div>
                  <div className="text-xs text-muted-foreground">Completed</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {Math.round(todaySessions.reduce((sum, s) => sum + (s.actualDuration || 0), 0))}m
                  </div>
                  <div className="text-xs text-muted-foreground">Focus Time</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">
                    {todaySessions.filter(s => s.wasInterrupted).length}
                  </div>
                  <div className="text-xs text-muted-foreground">Interrupted</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {stats?.currentStreak || 0}
                  </div>
                  <div className="text-xs text-muted-foreground">Day Streak</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Today's Sessions */}
          <Card data-testid="card-today-sessions">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Today's Sessions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {todaySessions.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No sessions yet today
                  </p>
                ) : (
                  todaySessions.slice(0, 5).map((session) => (
                    <div key={session.id} className="flex items-center justify-between p-2 rounded bg-muted/50">
                      <div className="flex items-center gap-2">
                        {session.isCompleted ? (
                          <CheckCircle2 className="h-4 w-4 text-green-500" />
                        ) : (
                          <AlertCircle className="h-4 w-4 text-orange-500" />
                        )}
                        <div>
                          <div className="text-xs font-medium">
                            {session.task?.title || CATEGORIES.find(c => c.value === session.category)?.label}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {format(new Date(session.startTime), "HH:mm")} • {session.actualDuration || session.duration}m
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Session Completion Dialog */}
      <Dialog open={showCompletionDialog} onOpenChange={setShowCompletionDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              Session Complete!
            </DialogTitle>
          </DialogHeader>
          
          {lastCompletedSession && (
            <div className="space-y-4">
              <div className="bg-green-50 dark:bg-green-950 rounded-lg p-3">
                <div className="text-sm space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Duration:</span>
                    <span className="font-medium">{lastCompletedSession.actualTime}m</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Focus Time:</span>
                    <span className="font-medium">{lastCompletedSession.duration}m planned</span>
                  </div>
                  {lastCompletedSession.task && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Task:</span>
                      <span className="font-medium text-xs">{lastCompletedSession.task.title}</span>
                    </div>
                  )}
                </div>
              </div>
              
              {lastCompletedSession.task && lastCompletedSession.shouldSuggestCompletion && (
                <div className="bg-blue-50 dark:bg-blue-950 rounded-lg p-3">
                  <p className="text-sm text-blue-700 dark:text-blue-300 mb-2">
                    🎉 You've completed multiple sessions on this task!
                  </p>
                  <Button
                    size="sm"
                    onClick={() => {
                      updateTaskMutation.mutate({
                        id: lastCompletedSession.task.id,
                        status: "completed"
                      });
                      setShowCompletionDialog(false);
                      toast({
                        title: "✅ Task Completed!",
                        description: `"${lastCompletedSession.task.title}" marked as complete`,
                      });
                    }}
                    className="w-full"
                    data-testid="button-complete-task"
                  >
                    Mark Task as Complete
                  </Button>
                </div>
              )}
              
              <div className="flex gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedCategory("break");
                    setSelectedDuration(5);
                    setShowCompletionDialog(false);
                  }}
                  className="flex-1"
                  data-testid="button-take-break"
                >
                  Take a Break
                </Button>
                <Button
                  onClick={() => {
                    // Set up next session with recommendations
                    if (recommendations?.suggestedTask) {
                      setSelectedTaskId(recommendations.suggestedTask.id);
                      setSelectedDuration(recommendations.suggestedDuration);
                    }
                    setShowCompletionDialog(false);
                  }}
                  className="flex-1"
                  data-testid="button-next-session"
                >
                  Next Session
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

        </main>
      </div>
    </div>
  );
}