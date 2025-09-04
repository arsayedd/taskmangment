import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format, startOfWeek, endOfWeek, startOfDay } from "date-fns";
import {
  Brain,
  Target,
  TrendingUp,
  Calendar,
  Clock,
  Award,
  Zap,
  BarChart3,
  Heart,
  Briefcase,
  GraduationCap,
  Users,
  DollarSign,
  Activity,
  Lightbulb,
  CheckCircle2,
  AlertTriangle,
  Star,
  RefreshCw,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";

interface DailyPlan {
  id: string;
  date: string;
  aiGenerated: boolean;
  tasks: DailyPlanItem[];
  meetings: DailyPlanItem[];
  studySessions: DailyPlanItem[];
  breaks: DailyPlanItem[];
  moodCheck: string;
  energyLevel: number;
  completionRate: number;
}

interface DailyPlanItem {
  id: string;
  title: string;
  description?: string;
  startTime: string;
  duration: number;
  priority: string;
  category: string;
  completed: boolean;
  aiSuggestion?: boolean;
}

interface LifeArea {
  id: string;
  name: string;
  icon: any;
  color: string;
  currentScore: number;
  targetScore: number;
  weeklyProgress: number;
  monthlyProgress: number;
  insights: string[];
  improvements: string[];
}

interface WeeklyReview {
  weekStart: string;
  weekEnd: string;
  overallScore: number;
  tasksCompleted: number;
  studyHours: number;
  meetingsAttended: number;
  notesCreated: number;
  insights: string[];
  recommendations: string[];
  nextWeekGoals: string[];
}

const lifeAreas: LifeArea[] = [
  {
    id: "work",
    name: "Work & Career",
    icon: Briefcase,
    color: "bg-blue-500",
    currentScore: 85,
    targetScore: 90,
    weeklyProgress: 12,
    monthlyProgress: 35,
    insights: ["High productivity on Mondays", "Best focus time: 9-11 AM"],
    improvements: ["Schedule breaks between meetings", "Batch similar tasks together"],
  },
  {
    id: "study",
    name: "Learning & Growth",
    icon: GraduationCap,
    color: "bg-purple-500",
    currentScore: 78,
    targetScore: 85,
    weeklyProgress: 8,
    monthlyProgress: 28,
    insights: ["Most effective study sessions: 45 min", "Better retention with spaced repetition"],
    improvements: ["Add more visual learning materials", "Practice active recall techniques"],
  },
  {
    id: "health",
    name: "Health & Fitness",
    icon: Heart,
    color: "bg-red-500",
    currentScore: 72,
    targetScore: 80,
    weeklyProgress: 6,
    monthlyProgress: 22,
    insights: ["Energy peaks after morning exercise", "Sleep quality affects focus"],
    improvements: ["Increase water intake", "Add evening stretches"],
  },
  {
    id: "social",
    name: "Family & Social",
    icon: Users,
    color: "bg-green-500",
    currentScore: 68,
    targetScore: 75,
    weeklyProgress: 4,
    monthlyProgress: 18,
    insights: ["Quality time improves mood", "Social activities reduce stress"],
    improvements: ["Schedule regular family dinners", "Plan weekend activities"],
  },
  {
    id: "finance",
    name: "Finance & Goals",
    icon: DollarSign,
    color: "bg-yellow-500",
    currentScore: 82,
    targetScore: 85,
    weeklyProgress: 3,
    monthlyProgress: 15,
    insights: ["Consistent saving habits", "Good expense tracking"],
    improvements: ["Automate more investments", "Review subscription services"],
  },
];

export default function AICoach() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [moodEntry, setMoodEntry] = useState("");
  const [energyLevel, setEnergyLevel] = useState(5);
  const [isReflectionOpen, setIsReflectionOpen] = useState(false);
  const { toast } = useToast();

  const { data: dailyPlan } = useQuery<DailyPlan>({
    queryKey: ["/api/ai-coach/daily-plan", format(selectedDate, "yyyy-MM-dd")],
  });

  const { data: weeklyReview } = useQuery<WeeklyReview>({
    queryKey: ["/api/ai-coach/weekly-review"],
  });

  const generateDailyPlanMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("/api/ai-coach/generate-daily-plan", {
        method: "POST",
        body: JSON.stringify({
          date: format(selectedDate, "yyyy-MM-dd"),
          mood: moodEntry,
          energy: energyLevel,
        }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai-coach/daily-plan"] });
      toast({
        title: "🧠 Smart Daily Plan Generated!",
        description: "Your personalized plan is ready with AI recommendations.",
      });
    },
  });

  const updateMoodMutation = useMutation({
    mutationFn: async (data: { mood: string; energy: number }) => {
      return apiRequest("/api/ai-coach/mood-check", {
        method: "POST",
        body: JSON.stringify({
          date: format(selectedDate, "yyyy-MM-dd"),
          ...data,
        }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai-coach/daily-plan"] });
      toast({
        title: "Mood logged! 📊",
        description: "Your energy patterns are being tracked for better insights.",
      });
    },
  });

  const handleGeneratePlan = () => {
    generateDailyPlanMutation.mutate();
  };

  const handleMoodSubmit = () => {
    updateMoodMutation.mutate({
      mood: moodEntry,
      energy: energyLevel,
    });
    setIsReflectionOpen(false);
  };

  const getLifeAreaAverage = () => {
    return Math.round(lifeAreas.reduce((sum, area) => sum + area.currentScore, 0) / lifeAreas.length);
  };

  return (
    <div className="container mx-auto p-6" data-testid="page-ai-coach">
      <div className="mb-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold mb-2 flex items-center gap-3" data-testid="title-page">
              <Brain className="h-8 w-8 text-purple-500" />
              AI Life Coach
            </h1>
            <p className="text-muted-foreground" data-testid="text-description">
              Your intelligent productivity companion that learns from your patterns and optimizes your daily life.
            </p>
          </div>
          <div className="flex gap-2">
            <Dialog open={isReflectionOpen} onOpenChange={setIsReflectionOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" data-testid="button-mood-check">
                  <Activity className="h-4 w-4 mr-2" />
                  Mood Check
                </Button>
              </DialogTrigger>
            </Dialog>
            <Button onClick={handleGeneratePlan} disabled={generateDailyPlanMutation.isPending} data-testid="button-generate-plan">
              <RefreshCw className={`h-4 w-4 mr-2 ${generateDailyPlanMutation.isPending ? 'animate-spin' : ''}`} />
              {generateDailyPlanMutation.isPending ? "Generating..." : "Generate Today's Plan"}
            </Button>
          </div>
        </div>
      </div>

      <Tabs defaultValue="daily" className="space-y-6" data-testid="tabs-main">
        <TabsList>
          <TabsTrigger value="daily" data-testid="tab-daily">Smart Daily Brain</TabsTrigger>
          <TabsTrigger value="life-areas" data-testid="tab-life-areas">Life Areas Balance</TabsTrigger>
          <TabsTrigger value="weekly-review" data-testid="tab-weekly-review">AI Life Coach</TabsTrigger>
          <TabsTrigger value="insights" data-testid="tab-insights">Insights & Patterns</TabsTrigger>
        </TabsList>

        <TabsContent value="daily" className="space-y-6">
          {/* Today's Plan Overview */}
          <Card data-testid="card-daily-overview">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Today's Smart Plan
                  </CardTitle>
                  <CardDescription>
                    {dailyPlan?.aiGenerated ? "AI-optimized" : "Standard"} schedule for {format(selectedDate, "EEEE, MMMM d")}
                  </CardDescription>
                </div>
                {dailyPlan && (
                  <div className="text-right">
                    <div className="text-2xl font-bold text-green-600">
                      {Math.round(dailyPlan.completionRate)}%
                    </div>
                    <div className="text-sm text-muted-foreground">Complete</div>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {dailyPlan ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-blue-500" />
                      <span className="font-medium">Tasks</span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {dailyPlan.tasks.filter(t => t.completed).length} of {dailyPlan.tasks.length} done
                    </div>
                    <Progress 
                      value={(dailyPlan.tasks.filter(t => t.completed).length / dailyPlan.tasks.length) * 100} 
                      className="h-2" 
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-green-500" />
                      <span className="font-medium">Meetings</span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {dailyPlan.meetings.length} scheduled
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {dailyPlan.meetings.reduce((sum, m) => sum + m.duration, 0)} min total
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <GraduationCap className="h-4 w-4 text-purple-500" />
                      <span className="font-medium">Study</span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {dailyPlan.studySessions.length} sessions
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {dailyPlan.studySessions.reduce((sum, s) => sum + s.duration, 0)} min planned
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-orange-500" />
                      <span className="font-medium">Breaks</span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {dailyPlan.breaks.length} breaks
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {dailyPlan.breaks.reduce((sum, b) => sum + b.duration, 0)} min rest
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-4">No plan generated for today</p>
                  <Button onClick={handleGeneratePlan} disabled={generateDailyPlanMutation.isPending}>
                    <Lightbulb className="h-4 w-4 mr-2" />
                    Generate AI Plan
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* AI Suggestions */}
          {dailyPlan?.aiGenerated && (
            <Card data-testid="card-ai-suggestions">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-yellow-500" />
                  AI Optimization Suggestions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {dailyPlan.tasks.filter(t => t.aiSuggestion).map((task, index) => (
                    <div key={task.id} className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                      <Star className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="font-medium text-sm">{task.title}</div>
                        <div className="text-xs text-muted-foreground">
                          Scheduled for {task.startTime} - AI suggests this is your peak productivity time
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="life-areas" className="space-y-6">
          {/* Life Balance Score */}
          <Card data-testid="card-life-balance">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Life Balance Score
              </CardTitle>
              <CardDescription>
                Overall balance across all life areas
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 mb-6">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                    <span className="text-2xl font-bold text-white">{getLifeAreaAverage()}</span>
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-bold">Great Balance!</div>
                  <div className="text-muted-foreground">
                    You're maintaining good progress across {lifeAreas.filter(a => a.currentScore >= 70).length} out of {lifeAreas.length} areas
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {lifeAreas.map((area) => {
                  const IconComponent = area.icon;
                  return (
                    <Card key={area.id} className="relative overflow-hidden">
                      <div className={`absolute top-0 left-0 w-1 h-full ${area.color}`} />
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3 mb-3">
                          <div className={`p-2 rounded-lg ${area.color}/20`}>
                            <IconComponent className={`h-4 w-4 text-white`} style={{ color: area.color.replace('bg-', '') }} />
                          </div>
                          <div>
                            <div className="font-medium text-sm">{area.name}</div>
                            <div className="text-xs text-muted-foreground">
                              {area.currentScore}/{area.targetScore} target
                            </div>
                          </div>
                        </div>
                        <Progress value={(area.currentScore / area.targetScore) * 100} className="h-2 mb-2" />
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>This week: +{area.weeklyProgress}%</span>
                          <span>This month: +{area.monthlyProgress}%</span>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Area Insights */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card data-testid="card-insights">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Key Insights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {lifeAreas.slice(0, 3).map((area) => (
                    <div key={area.id} className="space-y-2">
                      <div className="font-medium text-sm flex items-center gap-2">
                        <area.icon className="h-4 w-4" />
                        {area.name}
                      </div>
                      {area.insights.map((insight, index) => (
                        <div key={index} className="text-xs text-muted-foreground pl-6">
                          • {insight}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-improvements">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Suggested Improvements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {lifeAreas.filter(a => a.currentScore < a.targetScore).slice(0, 3).map((area) => (
                    <div key={area.id} className="space-y-2">
                      <div className="font-medium text-sm flex items-center gap-2">
                        <area.icon className="h-4 w-4" />
                        {area.name}
                      </div>
                      {area.improvements.map((improvement, index) => (
                        <div key={index} className="text-xs text-muted-foreground pl-6">
                          • {improvement}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="weekly-review" className="space-y-6">
          {/* Weekly Review */}
          <Card data-testid="card-weekly-review">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                AI Weekly Review
              </CardTitle>
              <CardDescription>
                {weeklyReview ? 
                  `Week of ${format(new Date(weeklyReview.weekStart), "MMM d")} - ${format(new Date(weeklyReview.weekEnd), "MMM d")}` :
                  "Your comprehensive weekly analysis"
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
              {weeklyReview ? (
                <div className="space-y-6">
                  {/* Weekly Stats */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">{weeklyReview.tasksCompleted}</div>
                      <div className="text-sm text-muted-foreground">Tasks Completed</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">{weeklyReview.studyHours}h</div>
                      <div className="text-sm text-muted-foreground">Study Hours</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">{weeklyReview.meetingsAttended}</div>
                      <div className="text-sm text-muted-foreground">Meetings Attended</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-orange-600">{weeklyReview.notesCreated}</div>
                      <div className="text-sm text-muted-foreground">Notes Created</div>
                    </div>
                  </div>

                  {/* AI Insights */}
                  <div>
                    <h4 className="font-medium mb-3 flex items-center gap-2">
                      <Brain className="h-4 w-4" />
                      AI Insights
                    </h4>
                    <div className="space-y-2">
                      {weeklyReview.insights.map((insight, index) => (
                        <div key={index} className="flex items-start gap-2">
                          <Lightbulb className="h-4 w-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{insight}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div>
                    <h4 className="font-medium mb-3 flex items-center gap-2">
                      <Target className="h-4 w-4" />
                      Recommendations for Next Week
                    </h4>
                    <div className="space-y-2">
                      {weeklyReview.recommendations.map((rec, index) => (
                        <div key={index} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{rec}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Overall Score */}
                  <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 rounded-lg">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                      <span className="text-xl font-bold text-white">{weeklyReview.overallScore}</span>
                    </div>
                    <div>
                      <div className="font-semibold">Excellent Week!</div>
                      <div className="text-sm text-muted-foreground">
                        You maintained great balance and achieved most of your goals.
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Weekly review will be available at the end of the week</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <Card data-testid="card-mood-patterns">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Mood & Energy Patterns
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">Start tracking your mood to see patterns</p>
                <Button onClick={() => setIsReflectionOpen(true)}>
                  <Heart className="h-4 w-4 mr-2" />
                  Log Today's Mood
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Mood Check Dialog */}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Daily Mood & Energy Check</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="mood">How are you feeling today?</Label>
            <Textarea
              id="mood"
              value={moodEntry}
              onChange={(e) => setMoodEntry(e.target.value)}
              placeholder="Describe your mood, what's affecting your energy, any thoughts..."
              rows={3}
              data-testid="input-mood"
            />
          </div>
          <div>
            <Label htmlFor="energy">Energy Level (1-10)</Label>
            <Select value={energyLevel.toString()} onValueChange={(value) => setEnergyLevel(parseInt(value))}>
              <SelectTrigger data-testid="select-energy">
                <SelectValue placeholder="Select energy level" />
              </SelectTrigger>
              <SelectContent>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((level) => (
                  <SelectItem key={level} value={level.toString()}>
                    {level} - {level <= 3 ? "Low" : level <= 6 ? "Medium" : "High"} Energy
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setIsReflectionOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleMoodSubmit} data-testid="button-save-mood">
              Save Mood Check
            </Button>
          </div>
        </div>
      </DialogContent>
    </div>
  );
}