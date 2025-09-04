import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format, isToday, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from "date-fns";
import {
  Apple,
  Plus,
  Target,
  TrendingUp,
  Clock,
  Utensils,
  Calculator,
  Bell,
  ChefHat,
  BarChart3,
  Settings,
  Calendar,
  Edit,
  Trash2,
  Heart,
  Zap,
  Activity,
  Star,
  Search,
  Filter,
  BookOpen,
  Sparkles,
  Scale,
} from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import Sidebar from "@/components/dashboard/Sidebar";
import Header from "@/components/dashboard/Header";

// Types
import type { 
  NutritionGoals, 
  InsertNutritionGoals,
  Meal, 
  InsertMeal,
  NutritionLog,
  InsertNutritionLog 
} from "@shared/schema";

// Interfaces for component state
interface DailySummary {
  date: string;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  targetCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFat: number;
}

interface MealForm {
  name: string;
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  portionSize: number;
  mealType: string;
  recipe: string;
  ingredients: any[];
  tags: string[];
}

export default function Nutrition() {
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [isGoalsDialogOpen, setIsGoalsDialogOpen] = useState(false);
  const [isMealDialogOpen, setIsMealDialogOpen] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState('all');
  const [mealForm, setMealForm] = useState<MealForm>({
    name: '',
    description: '',
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: 0,
    portionSize: 100,
    mealType: 'other',
    recipe: '',
    ingredients: [],
    tags: [],
  });
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Fetch nutrition goals
  const { data: nutritionGoals } = useQuery<NutritionGoals>({
    queryKey: ['/api/nutrition/goals'],
  });

  // Fetch daily nutrition summary
  const { data: dailySummary } = useQuery<DailySummary>({
    queryKey: ['/api/nutrition/daily-summary', selectedDate],
  });

  // Fetch meals
  const { data: meals = [] } = useQuery<Meal[]>({
    queryKey: ['/api/nutrition/meals'],
  });

  // Fetch nutrition logs for selected date
  const { data: nutritionLogs = [] } = useQuery<NutritionLog[]>({
    queryKey: ['/api/nutrition/logs', selectedDate],
  });

  // Mutations
  const updateGoalsMutation = useMutation({
    mutationFn: async (goals: Partial<InsertNutritionGoals>) => {
      return await apiRequest('PUT', '/api/nutrition/goals', goals);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/nutrition/goals'] });
      toast({ title: "Success", description: "Nutrition goals updated successfully" });
      setIsGoalsDialogOpen(false);
    },
  });

  const createMealMutation = useMutation({
    mutationFn: async (meal: Partial<InsertMeal>) => {
      return await apiRequest('POST', '/api/nutrition/meals', meal);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/nutrition/meals'] });
      toast({ title: "Success", description: "Meal added successfully" });
      setIsMealDialogOpen(false);
      resetMealForm();
    },
  });

  const logMealMutation = useMutation({
    mutationFn: async (log: Partial<InsertNutritionLog>) => {
      return await apiRequest('POST', '/api/nutrition/logs', log);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/nutrition/logs'] });
      queryClient.invalidateQueries({ queryKey: ['/api/nutrition/daily-summary'] });
      toast({ title: "Success", description: "Meal logged successfully" });
    },
  });

  const generateAIMealMutation = useMutation({
    mutationFn: async (preferences: { targetCalories: number; mealType: string; dietaryRestrictions?: string[] }) => {
      return await apiRequest('POST', '/api/nutrition/ai-meal-suggestions', preferences);
    },
    onSuccess: (suggestions) => {
      toast({ title: "AI Suggestions Ready", description: "Generated personalized meal recommendations" });
      // Handle AI suggestions display
    },
  });

  // Helper functions
  const resetMealForm = () => {
    setMealForm({
      name: '',
      description: '',
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      portionSize: 100,
      mealType: 'other',
      recipe: '',
      ingredients: [],
      tags: [],
    });
  };

  const calculateMacroPercentages = (summary: DailySummary) => {
    const totalMacros = summary.totalProtein + summary.totalCarbs + summary.totalFat;
    return {
      protein: totalMacros > 0 ? Math.round((summary.totalProtein * 4 / summary.totalCalories) * 100) : 0,
      carbs: totalMacros > 0 ? Math.round((summary.totalCarbs * 4 / summary.totalCalories) * 100) : 0,
      fat: totalMacros > 0 ? Math.round((summary.totalFat * 9 / summary.totalCalories) * 100) : 0,
    };
  };

  const getMealTypeIcon = (mealType: string) => {
    switch (mealType) {
      case 'breakfast': return '🌅';
      case 'lunch': return '🌞';
      case 'dinner': return '🌙';
      case 'snack': return '🥨';
      default: return '🍽️';
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-auto">
          <div className="container mx-auto p-6 space-y-8">
      {/* Enhanced Header */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg p-6 border border-green-200 dark:border-green-800">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Main Header Info */}
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 dark:bg-green-900/40 rounded-xl">
              <Apple className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">🥗 Diet & Nutrition Hub</h1>
              <p className="text-muted-foreground mt-1">Complete nutrition management and meal tracking system</p>
              <div className="flex items-center gap-4 mt-2">
                <Badge variant="secondary" className="text-xs">
                  <Calendar className="h-3 w-3 mr-1" />
                  {format(new Date(), 'MMMM d, yyyy')}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  {dailySummary?.totalCalories || 0} cal today
                </Badge>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-2">
            <Dialog open={isMealDialogOpen} onOpenChange={setIsMealDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-green-600 hover:bg-green-700" data-testid="button-quick-add-meal">
                  <Plus className="h-4 w-4 mr-2" />
                  Quick Add Meal
                </Button>
              </DialogTrigger>
            </Dialog>
            
            <Dialog open={isGoalsDialogOpen} onOpenChange={setIsGoalsDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" data-testid="button-nutrition-goals">
                  <Target className="h-4 w-4 mr-2" />
                  Goals
                </Button>
              </DialogTrigger>
            </Dialog>

            <Button variant="outline" data-testid="button-ai-suggestions">
              <Sparkles className="h-4 w-4 mr-2" />
              AI Suggestions
            </Button>
            
            <Button variant="outline" data-testid="button-nutrition-reports">
              <BarChart3 className="h-4 w-4 mr-2" />
              Reports
            </Button>
            
            <Button variant="outline" data-testid="button-nutrition-settings">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>

        {/* Advanced Controls Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 mt-6 pt-4 border-t border-green-200 dark:border-green-800">
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search meals, ingredients..." 
              className="w-64"
              data-testid="input-nutrition-search"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Select value={selectedMealType} onValueChange={setSelectedMealType}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Meals</SelectItem>
                <SelectItem value="breakfast">Breakfast</SelectItem>
                <SelectItem value="lunch">Lunch</SelectItem>
                <SelectItem value="dinner">Dinner</SelectItem>
                <SelectItem value="snack">Snacks</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <Input 
              type="date" 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-40"
              data-testid="input-nutrition-date"
            />
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <Button variant="ghost" size="sm" data-testid="button-bulk-actions">
              <BookOpen className="h-4 w-4 mr-1" />
              Bulk Actions
            </Button>
            <Button variant="ghost" size="sm" data-testid="button-export-data">
              <TrendingUp className="h-4 w-4 mr-1" />
              Export
            </Button>
          </div>
        </div>
      </div>

      {/* Goals Dialog */}
      <Dialog open={isGoalsDialogOpen} onOpenChange={setIsGoalsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Nutrition Goals</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            <div>
              <Label htmlFor="goalType">Goal Type</Label>
              <Select defaultValue={nutritionGoals?.goalType || "maintenance"}>
                <SelectTrigger>
                  <SelectValue placeholder="Select goal" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                  <SelectItem value="cutting">Weight Loss</SelectItem>
                  <SelectItem value="bulking">Weight Gain</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="targetCalories">Daily Calories</Label>
              <Input 
                type="number" 
                defaultValue={nutritionGoals?.targetCalories || 2000}
                data-testid="input-target-calories"
              />
            </div>
            <div>
              <Label htmlFor="targetProtein">Protein (g)</Label>
              <Input 
                type="number" 
                defaultValue={nutritionGoals?.targetProtein || 150}
                data-testid="input-target-protein"
              />
            </div>
            <div>
              <Label htmlFor="targetCarbs">Carbs (g)</Label>
              <Input 
                type="number" 
                defaultValue={nutritionGoals?.targetCarbs || 200}
                data-testid="input-target-carbs"
              />
            </div>
            <div>
              <Label htmlFor="targetFat">Fat (g)</Label>
              <Input 
                type="number" 
                defaultValue={nutritionGoals?.targetFat || 65}
                data-testid="input-target-fat"
              />
            </div>
            <div>
              <Label htmlFor="currentWeight">Current Weight (kg)</Label>
              <Input 
                type="number" 
                step="0.1"
                defaultValue={nutritionGoals?.currentWeight || ''}
                data-testid="input-current-weight"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsGoalsDialogOpen(false)}>
              Cancel
            </Button>
            <Button data-testid="button-save-goals">
              Save Goals
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Meal Dialog */}
      <Dialog open={isMealDialogOpen} onOpenChange={setIsMealDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add New Meal</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="col-span-2">
              <Label htmlFor="mealName">Meal Name</Label>
              <Input 
                value={mealForm.name}
                onChange={(e) => setMealForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter meal name"
                data-testid="input-meal-name"
              />
            </div>
            <div>
              <Label htmlFor="calories">Calories</Label>
              <Input 
                type="number"
                value={mealForm.calories}
                onChange={(e) => setMealForm(prev => ({ ...prev, calories: Number(e.target.value) }))}
                data-testid="input-meal-calories"
              />
            </div>
            <div>
              <Label htmlFor="protein">Protein (g)</Label>
              <Input 
                type="number"
                value={mealForm.protein}
                onChange={(e) => setMealForm(prev => ({ ...prev, protein: Number(e.target.value) }))}
                data-testid="input-meal-protein"
              />
            </div>
            <div>
              <Label htmlFor="carbs">Carbs (g)</Label>
              <Input 
                type="number"
                value={mealForm.carbs}
                onChange={(e) => setMealForm(prev => ({ ...prev, carbs: Number(e.target.value) }))}
                data-testid="input-meal-carbs"
              />
            </div>
            <div>
              <Label htmlFor="fat">Fat (g)</Label>
              <Input 
                type="number"
                value={mealForm.fat}
                onChange={(e) => setMealForm(prev => ({ ...prev, fat: Number(e.target.value) }))}
                data-testid="input-meal-fat"
              />
            </div>
            <div>
              <Label htmlFor="mealType">Meal Type</Label>
              <Select value={mealForm.mealType} onValueChange={(value) => setMealForm(prev => ({ ...prev, mealType: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="breakfast">Breakfast</SelectItem>
                  <SelectItem value="lunch">Lunch</SelectItem>
                  <SelectItem value="dinner">Dinner</SelectItem>
                  <SelectItem value="snack">Snack</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="portionSize">Portion Size (g)</Label>
              <Input 
                type="number"
                value={mealForm.portionSize}
                onChange={(e) => setMealForm(prev => ({ ...prev, portionSize: Number(e.target.value) }))}
                data-testid="input-portion-size"
              />
            </div>
            <div className="col-span-2">
              <Label htmlFor="description">Description</Label>
              <Textarea 
                value={mealForm.description}
                onChange={(e) => setMealForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Optional meal description"
                data-testid="input-meal-description"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsMealDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => createMealMutation.mutate(mealForm)} data-testid="button-save-meal">
              Save Meal
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Rest of the page content would go here */}
      <div className="text-center text-muted-foreground py-8">
        <p>Enhanced nutrition page with comprehensive header controls</p>
      </div>
          </div>
        </main>
      </div>
    </div>
  );
}