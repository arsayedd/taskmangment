import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format, startOfWeek, addDays, isToday, isSameDay } from "date-fns";
import {
  Plus,
  Flame,
  Trophy,
  Target,
  TrendingUp,
  Calendar,
  Check,
  X,
  Star,
  Zap,
  Award,
  BarChart3,
  Timer,
  CheckCircle2,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Habit, HabitLog, InsertHabit, InsertHabitLog } from "@shared/schema";
import { insertHabitSchema } from "@shared/schema";

interface HabitWithStats extends Habit {
  currentStreak: number;
  longestStreak: number;
  completionRate: number;
  totalCompletions: number;
  weekProgress: boolean[];
}

interface UserStats {
  level: number;
  xp: number;
  nextLevelXp: number;
  totalHabits: number;
  activeStreaks: number;
  achievements: Achievement[];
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

  const { data: habits = [], isLoading } = useQuery<HabitWithStats[]>({
    queryKey: ["/api/habits"],
  });

  const { data: userStats } = useQuery<UserStats>({
    queryKey: ["/api/user-stats"],
  });

  const habitForm = useForm<InsertHabit>({
    resolver: zodResolver(insertHabitSchema),
    defaultValues: {
      name: "",
      description: "",
      category: "health",
      frequency: "daily",
      targetValue: 1,
      unit: "times",
      isActive: true,
    },
  });

  const createHabitMutation = useMutation({
    mutationFn: async (data: InsertHabit) => {
      return apiRequest("/api/habits", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user-stats"] });
      setIsAddHabitOpen(false);
      habitForm.reset();
      toast({
        title: "Habit created! 🎉",
        description: "Your new habit has been added to your tracker.",
      });
    },
  });

  const logHabitMutation = useMutation({
    mutationFn: async (data: InsertHabitLog) => {
      return apiRequest("/api/habit-logs", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user-stats"] });
    },
  });

  const onCreateHabit = (data: InsertHabit) => {
    createHabitMutation.mutate(data);
  };

  const toggleHabitCompletion = (habitId: string, completed: boolean) => {
    logHabitMutation.mutate({
      habitId,
      date: format(selectedDate, "yyyy-MM-dd"),
      value: completed ? 1 : 0,
      completed,
    });

    toast({
      title: completed ? "Great job! 🎉" : "Habit unmarked",
      description: completed ? "You're building amazing momentum!" : "Keep going, you've got this!",
    });
  };

  const getWeekDays = () => {
    const start = startOfWeek(new Date(), { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  };

  const getCategoryColor = (category: string) => {
    const cat = habitCategories.find(c => c.value === category);
    return cat?.color || "bg-gray-500";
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
    <div className="container mx-auto p-6" data-testid="page-habits">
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
              <div className="text-2xl font-bold text-orange-500 flex items-center justify-center gap-1">
                <Flame className="h-6 w-6" />
                {userStats?.activeStreaks || 0}
              </div>
              <div className="text-sm text-muted-foreground">Active Streaks</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-500">{userStats?.achievements?.filter(a => a.earned).length || 0}</div>
              <div className="text-sm text-muted-foreground">Achievements</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="today" className="space-y-6" data-testid="tabs-main">
        <TabsList>
          <TabsTrigger value="today" data-testid="tab-today">Today</TabsTrigger>
          <TabsTrigger value="week" data-testid="tab-week">This Week</TabsTrigger>
          <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
          <TabsTrigger value="achievements" data-testid="tab-achievements">Achievements</TabsTrigger>
        </TabsList>

        <TabsContent value="today" className="space-y-6">
          {/* Today's Habits */}
          <Card data-testid="card-todays-habits">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Today's Habits
                <Badge variant="secondary">{habits.length}</Badge>
              </CardTitle>
              <CardDescription>
                Complete your daily habits to maintain your streaks and earn XP.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {habits.length === 0 ? (
                  <div className="text-center py-8" data-testid="text-no-habits">
                    <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No habits yet</p>
                    <p className="text-sm text-muted-foreground">
                      Start building healthy habits today!
                    </p>
                  </div>
                ) : (
                  habits.map((habit) => {
                    const isCompleted = false; // This would come from today's logs
                    
                    return (
                      <div
                        key={habit.id}
                        className={`flex items-center justify-between p-4 border rounded-lg transition-colors ${
                          isCompleted ? 'bg-green-50 border-green-200' : 'hover:bg-muted/50'
                        }`}
                        data-testid={`habit-${habit.id}`}
                      >
                        <div className="flex items-center gap-4">
                          <Button
                            onClick={() => toggleHabitCompletion(habit.id, !isCompleted)}
                            size="sm"
                            variant={isCompleted ? "default" : "outline"}
                            className={isCompleted ? "bg-green-500 hover:bg-green-600" : ""}
                            data-testid={`habit-toggle-${habit.id}`}
                          >
                            {isCompleted ? <Check className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
                          </Button>
                          
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-medium" data-testid={`habit-name-${habit.id}`}>
                                {habit.name}
                              </h4>
                              <div className={`w-3 h-3 rounded-full ${getCategoryColor(habit.category)}`} />
                            </div>
                            {habit.description && (
                              <p className="text-sm text-muted-foreground">{habit.description}</p>
                            )}
                            <div className="flex items-center gap-4 mt-1">
                              <span className="text-xs text-muted-foreground">
                                Target: {habit.targetValue} {habit.unit}
                              </span>
                              {habit.currentStreak > 0 && (
                                <div className="flex items-center gap-1 text-xs text-orange-600">
                                  <Flame className="h-3 w-3" />
                                  <span>{habit.currentStreak} day streak</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-sm font-medium">
                            {Math.round(habit.completionRate)}% complete
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Best: {habit.longestStreak} days
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="week" className="space-y-6">
          {/* Weekly Calendar View */}
          <Card data-testid="card-weekly-view">
            <CardHeader>
              <CardTitle>Weekly Progress</CardTitle>
              <CardDescription>
                Track your habit completion across the week
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Week Header */}
                <div className="grid grid-cols-8 gap-2">
                  <div className="text-sm font-medium">Habit</div>
                  {getWeekDays().map((day) => (
                    <div key={day.toISOString()} className="text-center">
                      <div className="text-xs font-medium">
                        {format(day, 'EEE')}
                      </div>
                      <div className={`text-sm ${isToday(day) ? 'font-bold text-primary' : 'text-muted-foreground'}`}>
                        {format(day, 'd')}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Habit Rows */}
                {habits.map((habit) => (
                  <div key={habit.id} className="grid grid-cols-8 gap-2 items-center">
                    <div className="text-sm font-medium truncate">{habit.name}</div>
                    {getWeekDays().map((day, index) => {
                      const isCompleted = habit.weekProgress?.[index] || false;
                      return (
                        <div key={day.toISOString()} className="flex justify-center">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              isCompleted
                                ? 'bg-green-500 text-white'
                                : 'bg-muted text-muted-foreground'
                            }`}
                          >
                            {isCompleted ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Completion Rates */}
            <Card data-testid="card-completion-rates">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Completion Rates
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {habits.map((habit) => (
                    <div key={habit.id}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">{habit.name}</span>
                        <span className="text-sm text-muted-foreground">
                          {Math.round(habit.completionRate)}%
                        </span>
                      </div>
                      <Progress value={habit.completionRate} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Category Breakdown */}
            <Card data-testid="card-category-breakdown">
              <CardHeader>
                <CardTitle>Category Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {habitCategories.map((category) => {
                    const count = habits.filter(h => h.category === category.value).length;
                    if (count === 0) return null;
                    
                    return (
                      <div key={category.value} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${category.color}`} />
                          <span className="text-sm">{category.label}</span>
                        </div>
                        <Badge variant="secondary">{count}</Badge>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="achievements" className="space-y-6">
          <Card data-testid="card-achievements">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5" />
                Achievements
              </CardTitle>
              <CardDescription>
                Unlock rewards as you build consistent habits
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

      {/* Add Habit Dialog */}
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
                value={habitForm.watch("frequency")}
                onValueChange={(value) => habitForm.setValue("frequency", value)}
                data-testid="select-habit-frequency"
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="habit-target">Target Value</Label>
              <Input
                id="habit-target"
                type="number"
                {...habitForm.register("targetValue", { valueAsNumber: true })}
                placeholder="1"
                data-testid="input-habit-target"
              />
            </div>
            <div>
              <Label htmlFor="habit-unit">Unit</Label>
              <Input
                id="habit-unit"
                {...habitForm.register("unit")}
                placeholder="times, minutes, pages..."
                data-testid="input-habit-unit"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-4">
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
    </div>
  );
}