import { useAuth } from "@/hooks/useAuth";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";
import { isUnauthorizedError } from "@/lib/authUtils";
import Sidebar from "@/components/dashboard/Sidebar";
import Header from "@/components/dashboard/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  TrendingUp, 
  TrendingDown,
  Target,
  Clock,
  CheckSquare,
  AlertTriangle,
  Brain,
  Zap,
  Calendar,
  Users,
  FileText,
  BarChart3,
  PieChart,
  Activity,
  Trophy,
  Filter,
  Download,
  RefreshCw,
  Sparkles,
  Timer,
  Coffee,
  Flame,
  Star,
  ArrowUp,
  ArrowDown
} from "lucide-react";
import { format } from "date-fns";

interface ProductivityMetrics {
  tasksCompleted: number;
  tasksCreated: number;
  completionRate: number;
  averageCompletionTime: number;
  productivityScore: number;
  focusTime: number;
  meetings: number;
  notes: number;
  pomodoroSessions: number;
}

interface TimeAnalytics {
  hourlyDistribution: Array<{ hour: number; tasks: number; meetings: number; notes: number }>;
  dailyTrends: Array<{ date: string; productivity: number; burnoutRisk: number }>;
  weeklyComparison: Array<{ week: string; completed: number; created: number }>;
  categoryBreakdown: Array<{ category: string; time: number; percentage: number }>;
}

interface AIInsights {
  recommendations: Array<{
    id: string;
    type: 'optimization' | 'warning' | 'suggestion';
    title: string;
    description: string;
    impact: 'high' | 'medium' | 'low';
    action: string;
  }>;
  burnoutRisk: number;
  peakHours: Array<{ hour: number; productivity: number }>;
  nextBestActions: Array<{ action: string; priority: number; reason: string }>;
  optimizedSchedule: Array<{ time: string; activity: string; reason: string }>;
}

interface StreakData {
  current: number;
  longest: number;
  type: string;
  lastActive: string;
}

export default function Insights() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [timeRange, setTimeRange] = useState('week');
  const [isRefreshing, setIsRefreshing] = useState(false);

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

  // Fetch analytics data with correct endpoints
  const { data: metrics, isLoading: metricsLoading } = useQuery<ProductivityMetrics>({
    queryKey: [`/api/analytics/productivity`, timeRange],
    queryFn: async () => {
      const response = await fetch(`/api/analytics/productivity?timeRange=${timeRange}`, {
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch productivity metrics');
      }
      
      return await response.json();
    },
    retry: false,
    enabled: isAuthenticated,
  });

  const { data: timeAnalytics, isLoading: timeLoading } = useQuery<TimeAnalytics>({
    queryKey: [`/api/analytics/time`, timeRange],
    queryFn: async () => {
      const response = await fetch(`/api/analytics/time?timeRange=${timeRange}`, {
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch time analytics');
      }
      
      return await response.json();
    },
    retry: false,
    enabled: isAuthenticated,
  });

  const { data: aiInsights, isLoading: aiLoading } = useQuery<AIInsights>({
    queryKey: [`/api/analytics/ai-insights`, timeRange],
    queryFn: async () => {
      const response = await fetch(`/api/analytics/ai-insights?timeRange=${timeRange}`, {
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch AI insights');
      }
      
      return await response.json();
    },
    retry: false,
    enabled: isAuthenticated,
  });

  const { data: streaks } = useQuery<StreakData[]>({
    queryKey: [`/api/analytics/streaks`],
    queryFn: async () => {
      const response = await fetch('/api/analytics/streaks', {
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch streaks');
      }
      
      return await response.json();
    },
    retry: false,
    enabled: isAuthenticated,
  });

  // Task insights from existing endpoint
  const { data: taskInsights } = useQuery({
    queryKey: [`/api/tasks/insights`],
    queryFn: async () => {
      const response = await fetch('/api/tasks/insights', {
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch task insights');
      }
      
      return await response.json();
    },
    retry: false,
    enabled: isAuthenticated,
  });

  // Refresh data function
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await queryClient.invalidateQueries({ 
        predicate: (query) => query.queryKey[0].toString().includes('/api/analytics')
      });
      await queryClient.invalidateQueries({ queryKey: ['/api/tasks/insights'] });
      toast({
        title: "Data Refreshed",
        description: "Analytics data has been updated with the latest information.",
      });
    } catch (error) {
      toast({
        title: "Refresh Failed",
        description: "Failed to refresh analytics data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  // Loading state
  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading analytics...</p>
          </div>
        </div>
      </div>
    );
  }

  const isAnyLoading = metricsLoading || timeLoading || aiLoading;

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Header />
        
        <main className="flex-1 p-6 space-y-6">
          {/* Header Section */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">📊 Productivity Insights</h1>
              <p className="text-muted-foreground">Comprehensive analytics for your productivity journey</p>
            </div>
            <div className="flex items-center gap-4">
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-36" data-testid="select-time-range">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                  <SelectItem value="quarter">This Quarter</SelectItem>
                </SelectContent>
              </Select>
              
              <Button 
                onClick={handleRefresh}
                disabled={isRefreshing}
                variant="outline"
                size="sm"
                data-testid="button-refresh"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="border-primary/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Tasks Completed</p>
                    <p className="text-2xl font-bold text-foreground">
                      {taskInsights?.completedTasks ?? metrics?.tasksCompleted ?? 0}
                    </p>
                  </div>
                  <CheckSquare className="h-8 w-8 text-green-500" />
                </div>
                <div className="flex items-center mt-2 text-sm">
                  <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                  <span className="text-green-500">
                    {taskInsights?.completionRate ? `${Math.round(taskInsights.completionRate)}%` : '0%'} completion rate
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-blue-500/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Focus Time</p>
                    <p className="text-2xl font-bold text-foreground">
                      {metrics?.focusTime ?? 0}h
                    </p>
                  </div>
                  <Timer className="h-8 w-8 text-blue-500" />
                </div>
                <div className="flex items-center mt-2 text-sm">
                  <Clock className="h-4 w-4 text-blue-500 mr-1" />
                  <span className="text-blue-500">
                    {metrics?.pomodoroSessions ?? 0} pomodoro sessions
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-purple-500/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Productivity Score</p>
                    <p className="text-2xl font-bold text-foreground">
                      {metrics?.productivityScore ?? 0}%
                    </p>
                  </div>
                  <Trophy className="h-8 w-8 text-purple-500" />
                </div>
                <div className="flex items-center mt-2 text-sm">
                  <Sparkles className="h-4 w-4 text-purple-500 mr-1" />
                  <span className="text-purple-500">
                    Above average performance
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-orange-500/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Current Streak</p>
                    <p className="text-2xl font-bold text-foreground">
                      {streaks?.[0]?.current ?? 0} days
                    </p>
                  </div>
                  <Flame className="h-8 w-8 text-orange-500" />
                </div>
                <div className="flex items-center mt-2 text-sm">
                  <Star className="h-4 w-4 text-orange-500 mr-1" />
                  <span className="text-orange-500">
                    Longest: {streaks?.[0]?.longest ?? 0} days
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Analytics Tabs */}
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="time">Time Analysis</TabsTrigger>
              <TabsTrigger value="ai">AI Insights</TabsTrigger>
              <TabsTrigger value="trends">Trends</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Task Distribution */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <PieChart className="h-5 w-5" />
                      Task Distribution
                    </CardTitle>
                    <CardDescription>Breakdown of your task management</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {taskInsights ? (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Total Tasks</span>
                          <Badge variant="secondary">{taskInsights.totalTasks}</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Completed</span>
                          <Badge variant="default">{taskInsights.completedTasks}</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Overdue</span>
                          <Badge variant="destructive">{taskInsights.overdueTasks}</Badge>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Completion Rate</span>
                            <span>{Math.round(taskInsights.completionRate)}%</span>
                          </div>
                          <Progress value={taskInsights.completionRate} className="h-2" />
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>No task data available</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Weekly Activity */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Activity className="h-5 w-5" />
                      Weekly Activity
                    </CardTitle>
                    <CardDescription>Your productivity patterns this week</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {timeAnalytics?.weeklyComparison ? (
                      <div className="space-y-4">
                        {timeAnalytics.weeklyComparison.map((week, index) => (
                          <div key={index} className="flex items-center justify-between">
                            <span className="text-sm">{week.week}</span>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline">{week.completed}</Badge>
                              <ArrowUp className="h-4 w-4 text-green-500" />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>No weekly data available</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Time Analysis Tab */}
            <TabsContent value="time" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Time Distribution Analysis
                  </CardTitle>
                  <CardDescription>How you spend your productive hours</CardDescription>
                </CardHeader>
                <CardContent>
                  {timeAnalytics?.categoryBreakdown ? (
                    <div className="space-y-4">
                      {timeAnalytics.categoryBreakdown.map((category, index) => (
                        <div key={index} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="capitalize">{category.category}</span>
                            <span>{category.percentage}%</span>
                          </div>
                          <Progress value={category.percentage} className="h-2" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No time analysis data available</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* AI Insights Tab */}
            <TabsContent value="ai" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Brain className="h-5 w-5" />
                      AI Recommendations
                    </CardTitle>
                    <CardDescription>Personalized suggestions to boost productivity</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {aiInsights?.recommendations ? (
                      <div className="space-y-4">
                        {aiInsights.recommendations.map((rec) => (
                          <div key={rec.id} className="p-4 border rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant={rec.impact === 'high' ? 'destructive' : rec.impact === 'medium' ? 'default' : 'secondary'}>
                                {rec.impact}
                              </Badge>
                              <span className="text-sm font-medium">{rec.title}</span>
                            </div>
                            <p className="text-sm text-muted-foreground mb-3">{rec.description}</p>
                            <Button size="sm" variant="outline">
                              {rec.action}
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <Brain className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>No AI insights available</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Zap className="h-5 w-5" />
                      Peak Performance Hours
                    </CardTitle>
                    <CardDescription>When you're most productive</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {aiInsights?.peakHours ? (
                      <div className="space-y-4">
                        {aiInsights.peakHours.map((hour, index) => (
                          <div key={index} className="flex items-center justify-between">
                            <span className="text-sm">{hour.hour}:00</span>
                            <div className="flex items-center gap-2">
                              <Progress value={hour.productivity} className="h-2 w-24" />
                              <span className="text-sm">{hour.productivity}%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <Zap className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>No peak hours data available</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Trends Tab */}
            <TabsContent value="trends" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Productivity Trends
                  </CardTitle>
                  <CardDescription>Track your progress over time</CardDescription>
                </CardHeader>
                <CardContent>
                  {streaks && streaks.length > 0 ? (
                    <div className="space-y-6">
                      {streaks.map((streak, index) => (
                        <div key={index} className="p-4 border rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium">{streak.type} Streak</span>
                            <Badge variant="secondary">{streak.current} days</Badge>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Longest streak: {streak.longest} days
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Last active: {format(new Date(streak.lastActive), 'MMM d, yyyy')}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No trend data available</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Loading Overlay */}
          {isAnyLoading && (
            <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading analytics data...</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}