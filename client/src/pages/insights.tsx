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
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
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
  Heart,
  Lightbulb,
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
  ArrowDown,
  Minus,
  Settings
} from "lucide-react";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, subDays, subWeeks, subMonths } from "date-fns";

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
  const [selectedMetric, setSelectedMetric] = useState('productivity');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showCustomization, setShowCustomization] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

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

  // Fetch analytics data
  const { data: metrics, isLoading: metricsLoading } = useQuery<ProductivityMetrics>({
    queryKey: ["/api/analytics/productivity", timeRange],
    retry: false,
    enabled: isAuthenticated,
  });

  const { data: timeAnalytics, isLoading: timeLoading } = useQuery<TimeAnalytics>({
    queryKey: ["/api/analytics/time", timeRange],
    retry: false,
    enabled: isAuthenticated,
  });

  const { data: aiInsights, isLoading: aiLoading } = useQuery<AIInsights>({
    queryKey: ["/api/analytics/ai-insights", timeRange],
    retry: false,
    enabled: isAuthenticated,
  });

  const { data: streaks } = useQuery<StreakData[]>({
    queryKey: ["/api/analytics/streaks"],
    retry: false,
    enabled: isAuthenticated,
  });

  // Use only real data - no fallback mock data
  const displayMetrics = metrics;
  const displayTimeAnalytics = timeAnalytics;
  const displayAIInsights = aiInsights;
  const displayStreaks = streaks;

  // Refresh data function
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["/api/analytics/productivity"] }),
        queryClient.invalidateQueries({ queryKey: ["/api/analytics/time"] }),
        queryClient.invalidateQueries({ queryKey: ["/api/analytics/ai-insights"] }),
        queryClient.invalidateQueries({ queryKey: ["/api/analytics/streaks"] }),
      ]);
      toast({
        title: "Data refreshed",
        description: "Analytics data has been updated with the latest information.",
      });
    } catch (error) {
      toast({
        title: "Refresh failed",
        description: "Could not refresh analytics data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  // Export data function
  const handleExport = async () => {
    setIsExporting(true);
    try {
      const exportData = {
        timeRange,
        generatedAt: new Date().toISOString(),
        metrics: displayMetrics,
        timeAnalytics: displayTimeAnalytics,
        aiInsights: displayAIInsights,
        streaks: displayStreaks,
      };

      const dataStr = JSON.stringify(exportData, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      
      const exportFileDefaultName = `productivity-report-${timeRange}-${format(new Date(), 'yyyy-MM-dd')}.json`;
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();

      toast({
        title: "Report exported",
        description: "Your productivity report has been downloaded.",
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Could not export report. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const getTrendIcon = (current: number, previous: number) => {
    if (current > previous) return <ArrowUp className="h-4 w-4 text-green-500" />;
    if (current < previous) return <ArrowDown className="h-4 w-4 text-red-500" />;
    return <Minus className="h-4 w-4 text-gray-500" />;
  };

  const getBurnoutColor = (risk: number) => {
    if (risk < 30) return "text-green-600 bg-green-50 border-green-200";
    if (risk < 60) return "text-yellow-600 bg-yellow-50 border-yellow-200";
    return "text-red-600 bg-red-50 border-red-200";
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'optimization': return <Zap className="h-4 w-4" />;
      case 'warning': return <AlertTriangle className="h-4 w-4" />;
      case 'suggestion': return <Lightbulb className="h-4 w-4" />;
      default: return <Brain className="h-4 w-4" />;
    }
  };

  if (isLoading || metricsLoading || timeLoading || aiLoading) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar />
        <div className="flex-1 overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto p-6">
            <div className="flex items-center justify-center h-96">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading your productivity data...</p>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  // Show empty state if no data is available
  if (!displayMetrics || !displayTimeAnalytics || !displayAIInsights) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar />
        <div className="flex-1 overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto p-6">
            <div className="text-center py-16">
              <BarChart3 className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h2 className="text-2xl font-semibold mb-2">No Data Yet</h2>
              <p className="text-muted-foreground mb-6">
                Start creating tasks, meetings, and notes to see your productivity analytics.
              </p>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>• Create tasks to track completion rates</p>
                <p>• Schedule meetings to analyze time patterns</p>
                <p>• Take notes to improve productivity insights</p>
                <p>• Use pomodoro sessions to track focus time</p>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background" data-testid="page-insights">
      <Sidebar />
      <div className="flex-1 overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-y-auto p-6">
          {/* Header */}
          <div className="mb-8">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-3xl font-bold mb-2" data-testid="title-insights">
                  Productivity Insights & Analytics
                </h1>
                <p className="text-muted-foreground">
                  AI-powered analysis of your productivity patterns, trends, and recommendations
                </p>
              </div>
              <div className="flex gap-2">
                <Select value={timeRange} onValueChange={setTimeRange}>
                  <SelectTrigger className="w-40" data-testid="select-time-range">
                    <Filter className="h-4 w-4 mr-2" />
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
                  variant="outline" 
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                  data-testid="button-refresh"
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
                  {isRefreshing ? 'Refreshing...' : 'Refresh'}
                </Button>
                
                <Button 
                  variant="outline" 
                  onClick={handleExport}
                  disabled={isExporting}
                  data-testid="button-export"
                >
                  <Download className="h-4 w-4 mr-2" />
                  {isExporting ? 'Exporting...' : 'Export Report'}
                </Button>
                
                <Button 
                  variant="outline" 
                  onClick={() => setShowCustomization(!showCustomization)}
                  data-testid="button-customize"
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Customize
                </Button>
              </div>
            </div>
          </div>

          {/* Customization Panel */}
          {showCustomization && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Analytics Customization
                </CardTitle>
                <CardDescription>Customize your analytics view and set productivity goals</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* Category Filter */}
                  <div>
                    <Label className="text-sm font-medium mb-2 block">Filter by Categories</Label>
                    <div className="space-y-2">
                      {displayTimeAnalytics?.categoryBreakdown?.map((category) => (
                        <div key={category.category} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id={category.category}
                            checked={selectedCategories.length === 0 || selectedCategories.includes(category.category)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedCategories(prev => [...prev.filter(c => c !== category.category), category.category]);
                              } else {
                                setSelectedCategories(prev => prev.filter(c => c !== category.category));
                              }
                            }}
                            className="rounded"
                          />
                          <label htmlFor={category.category} className="text-sm">{category.category}</label>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Productivity Goals */}
                  <div>
                    <Label className="text-sm font-medium mb-2 block">Productivity Goals</Label>
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor="completionGoal" className="text-xs">Task Completion Rate (%)</Label>
                        <Input id="completionGoal" type="number" placeholder="90" min="0" max="100" />
                      </div>
                      <div>
                        <Label htmlFor="focusGoal" className="text-xs">Daily Focus Time (hours)</Label>
                        <Input id="focusGoal" type="number" placeholder="6" min="0" max="24" />
                      </div>
                      <Button size="sm" variant="outline" className="w-full">
                        Save Goals
                      </Button>
                    </div>
                  </div>
                  
                  {/* Display Options */}
                  <div>
                    <Label className="text-sm font-medium mb-2 block">Display Options</Label>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <input type="checkbox" id="showTrends" defaultChecked className="rounded" />
                        <label htmlFor="showTrends" className="text-sm">Show trend indicators</label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input type="checkbox" id="showPredictions" defaultChecked className="rounded" />
                        <label htmlFor="showPredictions" className="text-sm">Show AI predictions</label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input type="checkbox" id="showComparisons" defaultChecked className="rounded" />
                        <label htmlFor="showComparisons" className="text-sm">Show period comparisons</label>
                      </div>
                      <Select defaultValue="standard">
                        <SelectTrigger className="w-full mt-2">
                          <SelectValue placeholder="Chart style" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="standard">Standard Charts</SelectItem>
                          <SelectItem value="minimal">Minimal View</SelectItem>
                          <SelectItem value="detailed">Detailed Analytics</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="productivity">Productivity</TabsTrigger>
              <TabsTrigger value="time">Time Analysis</TabsTrigger>
              <TabsTrigger value="ai">AI Insights</TabsTrigger>
              <TabsTrigger value="trends">Trends</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              {/* Key Metrics Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Productivity Score</p>
                        <div className="flex items-center gap-2">
                          <p className="text-3xl font-bold">{displayMetrics?.productivityScore || 0}/10</p>
                          {getTrendIcon(displayMetrics?.productivityScore || 0, 8.2)}
                        </div>
                      </div>
                      <div className="h-12 w-12 bg-blue-50 rounded-lg flex items-center justify-center">
                        <BarChart3 className="h-6 w-6 text-blue-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Completion Rate</p>
                        <div className="flex items-center gap-2">
                          <p className="text-3xl font-bold">{displayMetrics?.completionRate || 0}%</p>
                          {getTrendIcon(displayMetrics?.completionRate || 0, 87)}
                        </div>
                      </div>
                      <div className="h-12 w-12 bg-green-50 rounded-lg flex items-center justify-center">
                        <Target className="h-6 w-6 text-green-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Focus Time</p>
                        <div className="flex items-center gap-2">
                          <p className="text-3xl font-bold">{displayMetrics?.focusTime || 0}h</p>
                          {getTrendIcon(displayMetrics?.focusTime || 0, 142)}
                        </div>
                      </div>
                      <div className="h-12 w-12 bg-purple-50 rounded-lg flex items-center justify-center">
                        <Timer className="h-6 w-6 text-purple-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Burnout Risk</p>
                        <div className="flex items-center gap-2">
                          <p className="text-3xl font-bold">{displayAIInsights?.burnoutRisk || 0}%</p>
                          <Badge className={getBurnoutColor(displayAIInsights?.burnoutRisk || 0)}>
                            {(displayAIInsights?.burnoutRisk || 0) < 30 ? 'Low' : (displayAIInsights?.burnoutRisk || 0) < 60 ? 'Medium' : 'High'}
                          </Badge>
                        </div>
                      </div>
                      <div className="h-12 w-12 bg-orange-50 rounded-lg flex items-center justify-center">
                        <Heart className="h-6 w-6 text-orange-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Activity Overview */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CheckSquare className="h-5 w-5" />
                      Activity Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Tasks Completed</span>
                        <span className="font-bold">{displayMetrics.tasksCompleted}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Meetings Attended</span>
                        <span className="font-bold">{displayMetrics.meetings}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Notes Created</span>
                        <span className="font-bold">{displayMetrics.notes}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Pomodoro Sessions</span>
                        <span className="font-bold">{displayMetrics.pomodoroSessions}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Flame className="h-5 w-5" />
                      Current Streaks
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {displayStreaks.map((streak, index) => (
                        <div key={index} className="flex items-center justify-between">
                          <div className="flex flex-col">
                            <span className="text-sm font-medium">{streak.type}</span>
                            <span className="text-xs text-muted-foreground">
                              Best: {streak.longest} days
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-2xl">{streak.current}</span>
                            <span className="text-sm text-muted-foreground">days</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="productivity" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Weekly Performance Comparison</CardTitle>
                    <CardDescription>Task completion trends over time</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {displayTimeAnalytics.weeklyComparison.map((week, index) => (
                        <div key={index} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>{week.week}</span>
                            <span>{week.completed}/{week.created} tasks</span>
                          </div>
                          <Progress 
                            value={(week.completed / week.created) * 100} 
                            className="h-2"
                          />
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Time Category Breakdown</CardTitle>
                    <CardDescription>How you spend your time</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {displayTimeAnalytics.categoryBreakdown.map((category, index) => (
                        <div key={index} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>{category.category}</span>
                            <span>{category.time}m ({category.percentage}%)</span>
                          </div>
                          <Progress 
                            value={category.percentage} 
                            className="h-2"
                          />
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="time" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Hourly Activity Distribution</CardTitle>
                  <CardDescription>Your productivity patterns throughout the day</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {displayTimeAnalytics?.hourlyDistribution?.map((hour, index) => (
                      <div key={index} className="flex items-center gap-4">
                        <div className="w-16 text-sm font-medium">
                          {hour.hour}:00
                        </div>
                        <div className="flex-1 grid grid-cols-3 gap-2">
                          <div className="flex items-center gap-2">
                            <CheckSquare className="h-3 w-3 text-blue-500" />
                            <span className="text-xs">Tasks: {hour.tasks}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Users className="h-3 w-3 text-green-500" />
                            <span className="text-xs">Meetings: {hour.meetings}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <FileText className="h-3 w-3 text-purple-500" />
                            <span className="text-xs">Notes: {hour.notes}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="ai" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Brain className="h-5 w-5" />
                      AI Recommendations
                    </CardTitle>
                    <CardDescription>Personalized suggestions to boost your productivity</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {displayAIInsights?.recommendations?.map((rec) => (
                        <div key={rec.id} className="border rounded-lg p-4 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {getTypeIcon(rec.type)}
                              <span className="font-medium">{rec.title}</span>
                            </div>
                            <Badge className={getImpactColor(rec.impact)}>
                              {rec.impact} impact
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{rec.description}</p>
                          <Button size="sm" variant="outline" className="w-full">
                            {rec.action}
                          </Button>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5" />
                      Next Best Actions
                    </CardTitle>
                    <CardDescription>AI-suggested tasks for maximum impact</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {displayAIInsights?.nextBestActions?.map((action, index) => (
                        <div key={index} className="flex items-start gap-3 p-3 border rounded-lg">
                          <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-xs font-bold text-blue-600">
                            {action.priority}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-sm">{action.action}</p>
                            <p className="text-xs text-muted-foreground">{action.reason}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="h-5 w-5" />
                      Optimized Daily Schedule
                    </CardTitle>
                    <CardDescription>AI-recommended schedule based on your productivity patterns</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {displayAIInsights.optimizedSchedule.map((item, index) => (
                        <div key={index} className="flex items-center gap-3 p-3 border rounded-lg">
                          <div className="w-16 text-sm font-mono bg-muted rounded px-2 py-1">
                            {item.time}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-sm">{item.activity}</p>
                            <p className="text-xs text-muted-foreground">{item.reason}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="trends" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Daily Productivity & Burnout Trends</CardTitle>
                  <CardDescription>Track your productivity patterns and wellbeing over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {displayTimeAnalytics.dailyTrends.map((day, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>{format(new Date(day.date), 'MMM d, yyyy')}</span>
                          <div className="flex gap-4">
                            <span className="text-blue-600">Productivity: {day.productivity}%</span>
                            <span className="text-orange-600">Burnout Risk: {day.burnoutRisk}%</span>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <Progress value={day.productivity} className="h-2" />
                          <Progress value={day.burnoutRisk} className="h-2" />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}