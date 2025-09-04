import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Sidebar from "@/components/dashboard/Sidebar";
import Header from "@/components/dashboard/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Plus, 
  CheckCircle2, 
  Calendar as CalendarIcon, 
  Target, 
  Award, 
  TrendingUp, 
  Flame, 
  Zap 
} from "lucide-react";
import { format } from "date-fns";
import { insertHabitSchema, type Habit, type InsertHabit } from "@shared/schema";

interface HabitWithStats extends Habit {
  currentStreak?: number;
  completionRate?: number;
  completedToday?: boolean;
}

interface UserStats {
  level: number;
  xp: number;
  nextLevelXp: number;
  totalHabits: number;
  completedToday: number;
  currentStreak: number;
  longestStreak: number;
}

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  earned: boolean;
  earnedDate?: Date;
}

const habitCategories = [
  { value: "health", label: "💪 Health", color: "bg-green-500" },
  { value: "productivity", label: "⚡ Productivity", color: "bg-blue-500" },
  { value: "learning", label: "📚 Learning", color: "bg-purple-500" },
  { value: "mindfulness", label: "🧘 Mindfulness", color: "bg-orange-500" },
  { value: "social", label: "👥 Social", color: "bg-pink-500" },
  { value: "creative", label: "🎨 Creative", color: "bg-indigo-500" },
];

const achievements: Achievement[] = [
  {
    id: "first_habit",
    name: "Getting Started",
    description: "Complete your first habit",
    icon: "🌱",
    earned: false,
  },
  {
    id: "week_streak",
    name: "Week Warrior",
    description: "Maintain a 7-day streak",
    icon: "🔥",
    earned: false,
  },
  {
    id: "month_streak",
    name: "Monthly Master",
    description: "Maintain a 30-day streak",
    icon: "🏆",
    earned: false,
  },
  {
    id: "habit_collector",
    name: "Habit Collector",
    description: "Track 10 different habits",
    icon: "📋",
    earned: false,
  },
  {
    id: "perfect_week",
    name: "Perfect Week",
    description: "Complete all habits for a full week",
    icon: "💎",
    earned: false,
  },
];

export default function Habits() {
  const [isAddHabitOpen, setIsAddHabitOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();

  // Auth check
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: habits = [], isLoading: habitsLoading } = useQuery<HabitWithStats[]>({
    queryKey: ["/api/habits"],
    retry: false,
    enabled: isAuthenticated,
  });

  const { data: userStats } = useQuery<UserStats>({
    queryKey: ["/api/user-stats"],
    retry: false,
    enabled: isAuthenticated,
  });

  const habitForm = useForm<InsertHabit>({
    resolver: zodResolver(insertHabitSchema),
    defaultValues: {
      name: "",
      description: "",
      category: "health",
      targetFrequency: "daily",
      userId: "",
    },
  });

  const createHabitMutation = useMutation({
    mutationFn: async (data: InsertHabit) => {
      return apiRequest(`/api/habits`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Habit created successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/habits"] });
      habitForm.reset();
      setIsAddHabitOpen(false);
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to create habit. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onCreateHabit = (data: InsertHabit) => {
    createHabitMutation.mutate(data);
  };

  const getXPProgress = () => {
    if (!userStats) return 0;
    const currentLevelXp = (userStats.level - 1) * 100;
    const progress = ((userStats.xp - currentLevelXp) / (userStats.nextLevelXp - currentLevelXp)) * 100;
    return Math.min(progress, 100);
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
    <div className="flex h-screen bg-background" data-testid="page-habits">
      <Sidebar />
      <div className="flex-1 overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-y-auto p-6">
          <div className="mb-8">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold mb-2" data-testid="title-page">
                  🌟 Habit Tracker
                </h1>
                <p className="text-muted-foreground" data-testid="text-description">
                  Build lasting habits with gamified tracking and streak rewards.
                </p>
              </div>
              <Dialog open={isAddHabitOpen} onOpenChange={setIsAddHabitOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-add-habit">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Habit
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Habit</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={habitForm.handleSubmit(onCreateHabit)} className="space-y-4">
                    <div>
                      <Label htmlFor="habit-name">Habit Name *</Label>
                      <Input
                        id="habit-name"
                        {...habitForm.register("name")}
                        placeholder="e.g., Drink 8 glasses of water"
                        data-testid="input-habit-name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="habit-description">Description</Label>
                      <Textarea
                        id="habit-description"
                        {...habitForm.register("description")}
                        placeholder="Why is this habit important to you?"
                        data-testid="input-habit-description"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="habit-category">Category</Label>
                        <Select
                          value={habitForm.watch("category")}
                          onValueChange={(value) => habitForm.setValue("category", value)}
                          data-testid="select-habit-category"
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            {habitCategories.map((category) => (
                              <SelectItem key={category.value} value={category.value}>
                                {category.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="habit-frequency">Frequency</Label>
                        <Select
                          value={habitForm.watch("targetFrequency")}
                          onValueChange={(value) => habitForm.setValue("targetFrequency", value)}
                          data-testid="select-habit-frequency"
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="How often?" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="daily">Daily</SelectItem>
                            <SelectItem value="weekly">Weekly</SelectItem>
                            <SelectItem value="monthly">Monthly</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="habit-color">Color</Label>
                      <Input
                        id="habit-color"
                        type="color"
                        {...habitForm.register("color")}
                        data-testid="input-habit-color"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsAddHabitOpen(false)}
                        data-testid="button-cancel-habit"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={createHabitMutation.isPending}
                        data-testid="button-save-habit"
                      >
                        {createHabitMutation.isPending ? "Creating..." : "Create Habit"}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* User Level & Progress */}
          <Card className="mb-8" data-testid="card-user-level">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-lg">
                    {userStats?.level || 1}
                  </div>
                  <div>
                    <CardTitle>Level {userStats?.level || 1} Habit Builder</CardTitle>
                    <CardDescription>
                      {userStats?.xp || 0} XP • {userStats?.nextLevelXp || 100} XP to next level
                    </CardDescription>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-yellow-500" />
                  <span className="font-medium">{userStats?.xp || 0} XP</span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Progress value={getXPProgress()} className="mb-4" />
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-blue-500">{userStats?.totalHabits || 0}</div>
                  <div className="text-sm text-muted-foreground">Total Habits</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-500">{userStats?.completedToday || 0}</div>
                  <div className="text-sm text-muted-foreground">Completed Today</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-orange-500">{userStats?.currentStreak || 0}</div>
                  <div className="text-sm text-muted-foreground">Current Streak</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="today">Today</TabsTrigger>
              <TabsTrigger value="calendar">Calendar</TabsTrigger>
              <TabsTrigger value="achievements">Achievements</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {habits.map((habit) => (
                  <Card key={habit.id} data-testid={`habit-card-${habit.id}`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{habit.name}</CardTitle>
                        <Badge variant={habit.completedToday ? "default" : "outline"}>
                          {habit.completedToday ? "Done" : "Pending"}
                        </Badge>
                      </div>
                      <CardDescription className="text-sm">
                        {habit.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Current Streak</span>
                          <div className="flex items-center gap-1">
                            <Flame className="h-4 w-4 text-orange-500" />
                            <span className="font-medium">{habit.currentStreak || 0} days</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Completion Rate</span>
                          <span className="font-medium">{habit.completionRate || 0}%</span>
                        </div>
                        <Progress value={habit.completionRate || 0} className="h-2" />
                        <Button 
                          className="w-full" 
                          variant={habit.completedToday ? "outline" : "default"}
                          data-testid={`button-complete-habit-${habit.id}`}
                        >
                          {habit.completedToday ? "Completed ✓" : "Mark Complete"}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="today" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarIcon className="h-5 w-5" />
                    Today's Habits
                  </CardTitle>
                  <CardDescription>
                    Complete your daily habits to maintain your streaks
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {habits.filter(h => h.targetFrequency === 'daily').map((habit) => (
                      <div key={habit.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full ${habitCategories.find(c => c.value === habit.category)?.color || 'bg-gray-500'}`} />
                          <div>
                            <div className="font-medium">{habit.name}</div>
                            <div className="text-sm text-muted-foreground">
                              {habit.currentStreak || 0} day streak
                            </div>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant={habit.completedToday ? "outline" : "default"}
                          data-testid={`button-today-complete-${habit.id}`}
                        >
                          {habit.completedToday ? <CheckCircle2 className="h-4 w-4" /> : "Complete"}
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="calendar" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarIcon className="h-5 w-5" />
                    Habit Calendar
                  </CardTitle>
                  <CardDescription>
                    View your habit completion history
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => date && setSelectedDate(date)}
                    className="rounded-md border"
                  />
                  <div className="mt-4 p-4 bg-muted rounded-lg">
                    <h4 className="font-medium mb-2">
                      {format(selectedDate, "MMMM d, yyyy")}
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      Select a date to view habit completions
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="achievements" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="h-5 w-5" />
                    Achievements
                  </CardTitle>
                  <CardDescription>
                    Unlock badges by building consistent habits
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {achievements.map((achievement) => (
                      <div
                        key={achievement.id}
                        className={`flex items-center gap-4 p-4 border rounded-lg ${
                          achievement.earned ? 'bg-yellow-50 border-yellow-200' : 'opacity-75'
                        }`}
                        data-testid={`achievement-${achievement.id}`}
                      >
                        <div className="text-2xl">{achievement.icon}</div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">{achievement.name}</h4>
                            {achievement.earned && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                          </div>
                          <p className="text-sm text-muted-foreground">{achievement.description}</p>
                          {achievement.earned && achievement.earnedDate && (
                            <p className="text-xs text-muted-foreground mt-1">
                              Earned {format(achievement.earnedDate, "MMM d, yyyy")}
                            </p>
                          )}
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