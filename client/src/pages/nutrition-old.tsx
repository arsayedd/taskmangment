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
          
          <Dialog open={isMealDialogOpen} onOpenChange={setIsMealDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-meal">
                <Plus className="h-4 w-4 mr-2" />
                Add Meal
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Meal</DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-4 py-4">
                <div className="col-span-2">
                  <Label htmlFor="mealName">Meal Name</Label>
                  <Input 
                    value={mealForm.name}
                    onChange={(e) => setMealForm(prev => ({...prev, name: e.target.value}))}
                    placeholder="e.g., Grilled Chicken Salad"
                    data-testid="input-meal-name"
                  />
                </div>
                <div>
                  <Label htmlFor="calories">Calories</Label>
                  <Input 
                    type="number"
                    value={mealForm.calories}
                    onChange={(e) => setMealForm(prev => ({...prev, calories: parseInt(e.target.value) || 0}))}
                    data-testid="input-meal-calories"
                  />
                </div>
                <div>
                  <Label htmlFor="portionSize">Portion Size (g)</Label>
                  <Input 
                    type="number"
                    value={mealForm.portionSize}
                    onChange={(e) => setMealForm(prev => ({...prev, portionSize: parseFloat(e.target.value) || 100}))}
                    data-testid="input-portion-size"
                  />
                </div>
                <div>
                  <Label htmlFor="protein">Protein (g)</Label>
                  <Input 
                    type="number"
                    step="0.1"
                    value={mealForm.protein}
                    onChange={(e) => setMealForm(prev => ({...prev, protein: parseFloat(e.target.value) || 0}))}
                    data-testid="input-meal-protein"
                  />
                </div>
                <div>
                  <Label htmlFor="carbs">Carbs (g)</Label>
                  <Input 
                    type="number"
                    step="0.1"
                    value={mealForm.carbs}
                    onChange={(e) => setMealForm(prev => ({...prev, carbs: parseFloat(e.target.value) || 0}))}
                    data-testid="input-meal-carbs"
                  />
                </div>
                <div>
                  <Label htmlFor="fat">Fat (g)</Label>
                  <Input 
                    type="number"
                    step="0.1"
                    value={mealForm.fat}
                    onChange={(e) => setMealForm(prev => ({...prev, fat: parseFloat(e.target.value) || 0}))}
                    data-testid="input-meal-fat"
                  />
                </div>
                <div>
                  <Label htmlFor="mealType">Meal Type</Label>
                  <Select value={mealForm.mealType} onValueChange={(value) => setMealForm(prev => ({...prev, mealType: value}))}>
                    <SelectTrigger data-testid="select-meal-type">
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
                <div className="col-span-2">
                  <Label htmlFor="recipe">Recipe/Instructions</Label>
                  <Textarea 
                    value={mealForm.recipe}
                    onChange={(e) => setMealForm(prev => ({...prev, recipe: e.target.value}))}
                    placeholder="Cooking instructions..."
                    data-testid="textarea-recipe"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsMealDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={() => createMealMutation.mutate(mealForm)}
                  data-testid="button-save-meal"
                >
                  Save Meal
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Date & Quick Stats */}
      <div className="flex items-center gap-6 mb-6">
        <div>
          <Input 
            type="date" 
            value={selectedDate} 
            onChange={(e) => setSelectedDate(e.target.value)}
            data-testid="input-selected-date"
          />
        </div>
        {dailySummary && (
          <div className="flex items-center gap-4 text-sm">
            <Badge variant="outline">
              {dailySummary.totalCalories} / {dailySummary.targetCalories} cal
            </Badge>
            <Badge variant="outline">
              Protein: {dailySummary.totalProtein}g
            </Badge>
            <Badge variant="outline">
              Carbs: {dailySummary.totalCarbs}g
            </Badge>
            <Badge variant="outline">
              Fat: {dailySummary.totalFat}g
            </Badge>
          </div>
        )}
      </div>

      <Tabs defaultValue="daily" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="daily" data-testid="tab-daily">Daily Tracker</TabsTrigger>
          <TabsTrigger value="meals" data-testid="tab-meals">Meal Library</TabsTrigger>
          <TabsTrigger value="goals" data-testid="tab-goals">Goals & Progress</TabsTrigger>
          <TabsTrigger value="insights" data-testid="tab-insights">Insights</TabsTrigger>
          <TabsTrigger value="ai-suggestions" data-testid="tab-ai">AI Suggestions</TabsTrigger>
        </TabsList>

        {/* Daily Tracker Tab */}
        <TabsContent value="daily" className="space-y-6">
          {/* Macro Progress */}
          {dailySummary && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Calories</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold mb-2">
                    {dailySummary.totalCalories}
                  </div>
                  <Progress 
                    value={(dailySummary.totalCalories / dailySummary.targetCalories) * 100} 
                    className="mb-1" 
                  />
                  <p className="text-xs text-muted-foreground">
                    {dailySummary.targetCalories - dailySummary.totalCalories} remaining
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Protein</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold mb-2">
                    {dailySummary.totalProtein}g
                  </div>
                  <Progress 
                    value={(dailySummary.totalProtein / dailySummary.targetProtein) * 100} 
                    className="mb-1" 
                  />
                  <p className="text-xs text-muted-foreground">
                    Target: {dailySummary.targetProtein}g
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Carbs</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold mb-2">
                    {dailySummary.totalCarbs}g
                  </div>
                  <Progress 
                    value={(dailySummary.totalCarbs / dailySummary.targetCarbs) * 100} 
                    className="mb-1" 
                  />
                  <p className="text-xs text-muted-foreground">
                    Target: {dailySummary.targetCarbs}g
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Fat</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold mb-2">
                    {dailySummary.totalFat}g
                  </div>
                  <Progress 
                    value={(dailySummary.totalFat / dailySummary.targetFat) * 100} 
                    className="mb-1" 
                  />
                  <p className="text-xs text-muted-foreground">
                    Target: {dailySummary.targetFat}g
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Today's Meals */}
          <Card>
            <CardHeader>
              <CardTitle>Today's Meals</CardTitle>
              <CardDescription>
                Meals logged for {format(new Date(selectedDate), 'EEEE, MMMM d')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {nutritionLogs.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Utensils className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No meals logged for this date</p>
                  <p className="text-sm">Start by adding meals from your library</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {nutritionLogs.map((log) => (
                    <div key={log.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">
                          {getMealTypeIcon(log.mealId)}
                        </span>
                        <div>
                          <h3 className="font-medium">Meal Name</h3>
                          <p className="text-sm text-muted-foreground">
                            {log.actualCalories} cal • P: {log.actualProtein}g • C: {log.actualCarbs}g • F: {log.actualFat}g
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">
                          {log.quantity}x portion
                        </Badge>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Meal Library Tab */}
        <TabsContent value="meals" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Meal Library</h2>
              <p className="text-sm text-muted-foreground">Your saved meals and recipes</p>
            </div>
            <div className="flex gap-2">
              <Select value={selectedMealType} onValueChange={setSelectedMealType}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Meals</SelectItem>
                  <SelectItem value="breakfast">Breakfast</SelectItem>
                  <SelectItem value="lunch">Lunch</SelectItem>
                  <SelectItem value="dinner">Dinner</SelectItem>
                  <SelectItem value="snack">Snack</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {meals
              .filter(meal => selectedMealType === 'all' || meal.mealType === selectedMealType)
              .map((meal) => (
                <Card key={meal.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-base">{meal.name}</CardTitle>
                        <CardDescription className="text-sm">
                          {getMealTypeIcon(meal.mealType)} {meal.mealType}
                        </CardDescription>
                      </div>
                      {meal.isFavorite && (
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                      <div>Calories: {meal.calories}</div>
                      <div>Protein: {meal.protein}g</div>
                      <div>Carbs: {meal.carbs}g</div>
                      <div>Fat: {meal.fat}g</div>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        className="flex-1"
                        onClick={() => {
                          // Log this meal for today
                          logMealMutation.mutate({
                            mealId: meal.id,
                            logDate: selectedDate,
                            quantity: 1,
                            actualCalories: meal.calories,
                            actualProtein: meal.protein,
                            actualCarbs: meal.carbs,
                            actualFat: meal.fat,
                          });
                        }}
                        data-testid={`button-log-meal-${meal.id}`}
                      >
                        <Plus className="h-3 w-3 mr-1" />
                        Log Meal
                      </Button>
                      <Button variant="outline" size="sm">
                        <BookOpen className="h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        </TabsContent>

        {/* AI Suggestions Tab */}
        <TabsContent value="ai-suggestions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-purple-500" />
                AI Recipe Suggestions
              </CardTitle>
              <CardDescription>
                Get personalized meal recommendations based on your goals and preferences
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <Label>Target Calories for Meal</Label>
                  <Input type="number" placeholder="500" />
                </div>
                <div>
                  <Label>Meal Type</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select meal type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="breakfast">Breakfast</SelectItem>
                      <SelectItem value="lunch">Lunch</SelectItem>
                      <SelectItem value="dinner">Dinner</SelectItem>
                      <SelectItem value="snack">Snack</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2">
                  <Label>Dietary Preferences</Label>
                  <Input placeholder="vegetarian, gluten-free, low-carb..." />
                </div>
              </div>
              <Button 
                className="w-full"
                onClick={() => {
                  generateAIMealMutation.mutate({
                    targetCalories: 500,
                    mealType: 'lunch',
                    dietaryRestrictions: []
                  });
                }}
                data-testid="button-generate-ai-meals"
              >
                <Sparkles className="h-4 w-4 mr-2" />
                Generate AI Suggestions
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Goals & Progress Tab */}
        <TabsContent value="goals" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Current Goals</CardTitle>
              </CardHeader>
              <CardContent>
                {nutritionGoals ? (
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Goal Type:</span>
                      <Badge variant="outline">
                        {nutritionGoals.goalType === 'bulking' ? '💪 Bulking' : 
                         nutritionGoals.goalType === 'cutting' ? '🔥 Cutting' : 
                         '⚖️ Maintenance'}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Daily Calories:</span>
                      <span>{nutritionGoals.targetCalories}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Protein:</span>
                      <span>{nutritionGoals.targetProtein}g</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Carbs:</span>
                      <span>{nutritionGoals.targetCarbs}g</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Fat:</span>
                      <span>{nutritionGoals.targetFat}g</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4 text-muted-foreground">
                    <Target className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No nutrition goals set</p>
                    <Button 
                      variant="outline" 
                      className="mt-2"
                      onClick={() => setIsGoalsDialogOpen(true)}
                    >
                      Set Goals
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Weekly Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-4 text-muted-foreground">
                  <BarChart3 className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>Progress charts coming soon</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Insights Tab */}
        <TabsContent value="insights" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Nutrition Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-4 text-muted-foreground">
                  <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>Insights and analytics coming soon</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Meal Reminders</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span>Breakfast</span>
                    <Button variant="outline" size="sm">
                      <Bell className="h-3 w-3 mr-1" />
                      8:30 AM
                    </Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Lunch</span>
                    <Button variant="outline" size="sm">
                      <Bell className="h-3 w-3 mr-1" />
                      1:00 PM
                    </Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Dinner</span>
                    <Button variant="outline" size="sm">
                      <Bell className="h-3 w-3 mr-1" />
                      7:00 PM
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}