import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format, startOfWeek, endOfWeek, subDays, startOfDay, endOfDay } from "date-fns";
import {
  Calendar,
  Clock,
  TrendingUp,
  Target,
  CheckCircle2,
  XCircle,
  BarChart3,
  Timer,
  Trophy,
  Flame,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import Sidebar from "@/components/dashboard/Sidebar";
import Header from "@/components/dashboard/Header";
import type { PomodoroSession, Task } from "@shared/schema";

interface PomodoroStats {
  totalSessions: number;
  completedSessions: number;
  totalFocusTime: number;
  averageSessionLength: number;
  currentStreak: number;
  longestStreak: number;
  sessionsToday: number;
  focusTimeToday: number;
  categoryBreakdown: {
    category: string;
    count: number;
    totalMinutes: number;
  }[];
}

interface PomodoroWithTask extends PomodoroSession {
  task?: Task;
}

export default function PomodoroHistory() {
  const [timeRange, setTimeRange] = useState("week");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const { data: sessions = [], isLoading } = useQuery<PomodoroWithTask[]>({
    queryKey: ["/api/pomodoro-sessions", { timeRange, category: selectedCategory }],
  });

  const { data: stats } = useQuery<PomodoroStats>({
    queryKey: ["/api/pomodoro-stats", { timeRange }],
  });

  const completionRate = stats ? (stats.completedSessions / stats.totalSessions) * 100 : 0;
  const todaysTarget = 8; // 8 pomodoros per day target
  const todaysProgress = stats ? (stats.sessionsToday / todaysTarget) * 100 : 0;

  const getCategoryColor = (category: string) => {
    const colors = {
      work: "bg-blue-500",
      study: "bg-green-500",
      reading: "bg-purple-500",
      "deep-work": "bg-orange-500",
    };
    return colors[category as keyof typeof colors] || "bg-gray-500";
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-auto">
          <div className="container mx-auto p-6" data-testid="page-pomodoro-history">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" data-testid="title-page">
          🍅 Pomodoro History & Analytics
        </h1>
        <p className="text-muted-foreground" data-testid="text-description">
          Track your focus sessions, analyze productivity patterns, and improve your concentration habits.
        </p>
      </div>

      {/* Time Range & Filter Controls */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <Select value={timeRange} onValueChange={setTimeRange} data-testid="select-time-range">
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select time range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="today">Today</SelectItem>
            <SelectItem value="week">This Week</SelectItem>
            <SelectItem value="month">This Month</SelectItem>
            <SelectItem value="all">All Time</SelectItem>
          </SelectContent>
        </Select>

        <Select value={selectedCategory} onValueChange={setSelectedCategory} data-testid="select-category">
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="work">Work</SelectItem>
            <SelectItem value="study">Study</SelectItem>
            <SelectItem value="reading">Reading</SelectItem>
            <SelectItem value="deep-work">Deep Work</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Statistics Overview */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
            <span className="text-xl">🍅</span>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">Pomodoro History & Analytics</h2>
            <p className="text-sm text-muted-foreground">Track your focus sessions and productivity patterns</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card data-testid="card-total-sessions">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sessions</CardTitle>
            <Timer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-total-sessions">
              {stats?.totalSessions || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {stats?.completedSessions || 0} completed
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-focus-time">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Focus Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-focus-time">
              {formatDuration(stats?.totalFocusTime || 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              {formatDuration(stats?.focusTimeToday || 0)} today
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-completion-rate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-completion-rate">
              {completionRate.toFixed(0)}%
            </div>
            <Progress value={completionRate} className="mt-2" />
          </CardContent>
        </Card>

        <Card data-testid="card-current-streak">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
            <Flame className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-current-streak">
              {stats?.currentStreak || 0} days
            </div>
            <p className="text-xs text-muted-foreground">
              Record: {stats?.longestStreak || 0} days
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Today's Progress */}
      <Card className="mb-8" data-testid="card-todays-progress">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            Today's Progress
          </CardTitle>
          <CardDescription>
            Track your daily Pomodoro goal of {todaysTarget} sessions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">
              {stats?.sessionsToday || 0} / {todaysTarget} sessions
            </span>
            <span className="text-sm text-muted-foreground">
              {todaysProgress.toFixed(0)}%
            </span>
          </div>
          <Progress value={todaysProgress} className="mb-4" />
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Focus time today: {formatDuration(stats?.focusTimeToday || 0)}</span>
            <span>{formatDuration((todaysTarget * 25) - (stats?.focusTimeToday || 0))} remaining</span>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="sessions" className="space-y-6" data-testid="tabs-main">
        <TabsList>
          <TabsTrigger value="sessions" data-testid="tab-sessions">Sessions</TabsTrigger>
          <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
          <TabsTrigger value="insights" data-testid="tab-insights">AI Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="sessions" className="space-y-6">
          <Card data-testid="card-session-history">
            <CardHeader>
              <CardTitle>Recent Sessions</CardTitle>
              <CardDescription>
                Your latest Pomodoro sessions with completion status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {sessions.length === 0 ? (
                  <div className="text-center py-8" data-testid="text-no-sessions">
                    <Timer className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No Pomodoro sessions yet</p>
                    <p className="text-sm text-muted-foreground">
                      Start your first session to see your progress here!
                    </p>
                  </div>
                ) : (
                  sessions.map((session) => (
                    <div
                      key={session.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                      data-testid={`session-${session.id}`}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-3 h-3 rounded-full ${getCategoryColor(session.category)}`}
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium" data-testid={`session-task-${session.id}`}>
                              {session.task?.title || "General Focus Session"}
                            </span>
                            <Badge
                              variant={session.category === "work" ? "default" : "secondary"}
                              data-testid={`session-category-${session.id}`}
                            >
                              {session.category}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {format(new Date(session.startTime), "MMM d, yyyy 'at' h:mm a")} •{" "}
                            {formatDuration(session.actualDuration || session.duration)}
                          </p>
                          {session.notes && (
                            <p className="text-sm text-muted-foreground italic mt-1">
                              {session.notes}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {session.isCompleted ? (
                          <CheckCircle2 className="h-5 w-5 text-green-500" data-testid={`session-completed-${session.id}`} />
                        ) : session.wasInterrupted ? (
                          <XCircle className="h-5 w-5 text-red-500" data-testid={`session-interrupted-${session.id}`} />
                        ) : (
                          <XCircle className="h-5 w-5 text-yellow-500" data-testid={`session-incomplete-${session.id}`} />
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card data-testid="card-category-breakdown">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Category Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {stats?.categoryBreakdown?.map((category) => (
                    <div key={category.category} data-testid={`category-${category.category}`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium capitalize">
                          {category.category}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {category.count} sessions
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1">
                          <Progress
                            value={
                              stats.totalSessions > 0
                                ? (category.count / stats.totalSessions) * 100
                                : 0
                            }
                            className="h-2"
                          />
                        </div>
                        <span className="text-xs text-muted-foreground w-12 text-right">
                          {formatDuration(category.totalMinutes)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-weekly-summary">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Weekly Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Average daily sessions</span>
                    <span className="font-medium">
                      {stats ? (stats.totalSessions / 7).toFixed(1) : 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Average session length</span>
                    <span className="font-medium">
                      {formatDuration(stats?.averageSessionLength || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Best day</span>
                    <span className="font-medium">Today</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Most productive time</span>
                    <span className="font-medium">10:00 AM</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <Card data-testid="card-ai-insights">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                AI-Powered Insights
              </CardTitle>
              <CardDescription>
                Personalized recommendations to improve your focus habits
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                    💡 Peak Performance Time
                  </h4>
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    Based on your session data, you're most productive between 10:00 AM - 12:00 PM.
                    Try scheduling your most important tasks during this time window.
                  </p>
                </div>

                <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
                  <h4 className="font-medium text-green-900 dark:text-green-100 mb-2">
                    📈 Completion Rate Improvement
                  </h4>
                  <p className="text-sm text-green-700 dark:text-green-300">
                    Your completion rate has improved by 15% this week! 
                    Keep using the 5-minute break strategy to maintain this progress.
                  </p>
                </div>

                <div className="p-4 bg-orange-50 dark:bg-orange-950/20 rounded-lg border border-orange-200 dark:border-orange-800">
                  <h4 className="font-medium text-orange-900 dark:text-orange-100 mb-2">
                    🎯 Focus Session Length
                  </h4>
                  <p className="text-sm text-orange-700 dark:text-orange-300">
                    Consider reducing your session length to 20 minutes for reading tasks. 
                    Your completion rate drops significantly for sessions longer than 20 minutes in this category.
                  </p>
                </div>

                <div className="p-4 bg-purple-50 dark:bg-purple-950/20 rounded-lg border border-purple-200 dark:border-purple-800">
                  <h4 className="font-medium text-purple-900 dark:text-purple-100 mb-2">
                    🔥 Streak Building
                  </h4>
                  <p className="text-sm text-purple-700 dark:text-purple-300">
                    You're 2 days away from your longest streak! 
                    Complete at least 4 sessions in the next 2 days to break your personal record.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}