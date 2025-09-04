import { useState, useEffect, useMemo, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format, isToday, startOfWeek, endOfWeek } from "date-fns";
import {
  Dumbbell,
  Plus,
  Target,
  TrendingUp,
  Clock,
  Calendar,
  Play,
  Pause,
  BarChart3,
  Trophy,
  Flame,
  Activity,
  Timer,
  MapPin,
  Video,
  Book,
  Star,
  Youtube,
  Image,
  Settings,
  Edit,
  Trash2,
  Copy,
  Zap,
  Heart,
  Repeat,
  CheckCircle,
  Sparkles,
  Search,
  Filter,
  Info,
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
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import Sidebar from "@/components/dashboard/Sidebar";
import Header from "@/components/dashboard/Header";

// Types
import type { 
  Exercise, 
  InsertExercise,
  WorkoutTemplate, 
  InsertWorkoutTemplate,
  WorkoutSession,
  InsertWorkoutSession,
  ExerciseProgress,
  FitnessGoal,
  InsertFitnessGoal 
} from "@shared/schema";

// Interfaces
interface WorkoutForm {
  name: string;
  description: string;
  category: string;
  estimatedDuration: number;
  exercises: ExerciseInWorkout[];
}

interface ExerciseInWorkout {
  exerciseId: string;
  exerciseName: string;
  sets: number;
  reps: number;
  weight?: number;
  duration?: number;
  restTime: number;
  notes?: string;
}

interface ActiveWorkout {
  sessionId: string;
  currentExerciseIndex: number;
  currentSet: number;
  startTime: Date;
  isResting: boolean;
  restStartTime?: Date;
}

export default function Fitness() {
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [isWorkoutDialogOpen, setIsWorkoutDialogOpen] = useState(false);
  const [isExerciseDialogOpen, setIsExerciseDialogOpen] = useState(false);
  const [isExerciseCreationOpen, setIsExerciseCreationOpen] = useState(false);
  const [isGoalDialogOpen, setIsGoalDialogOpen] = useState(false);
  const [activeWorkout, setActiveWorkout] = useState<ActiveWorkout | null>(null);
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null);
  const [editingWorkout, setEditingWorkout] = useState<WorkoutTemplate | null>(null);
  const [editingGoal, setEditingGoal] = useState<FitnessGoal | null>(null);
  const [isSettingsDialogOpen, setIsSettingsDialogOpen] = useState(false);
  const [selectedExercises, setSelectedExercises] = useState<string[]>([]);
  const [selectedWorkouts, setSelectedWorkouts] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterMuscleGroup, setFilterMuscleGroup] = useState('all');
  const [filterEquipment, setFilterEquipment] = useState('all');
  const [selectedExerciseForDemo, setSelectedExerciseForDemo] = useState<Exercise | null>(null);
  const [goalForm, setGoalForm] = useState({
    title: '',
    description: '',
    type: 'weight_loss' as const,
    targetValue: 0,
    currentValue: 0,
    unit: '',
    targetDate: '',
  });
  const [workoutForm, setWorkoutForm] = useState<WorkoutForm>({
    name: '',
    description: '',
    category: 'strength',
    estimatedDuration: 60,
    exercises: [],
  });
  
  // Exercise creation form state
  const [exerciseForm, setExerciseForm] = useState({
    name: '',
    description: '',
    instructions: '',
    categoryId: '',
    difficulty: 'beginner',
    caloriesPerMinute: 8,
    isCardio: false,
    muscleGroups: [] as string[],
    equipment: [] as string[],
    videoUrl: '',
    tagsInput: '',
  });
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Fetch workout templates
  const { data: workoutTemplates = [] } = useQuery<WorkoutTemplate[]>({
    queryKey: ['/api/fitness/workout-templates'],
  });

  // Fetch exercises
  const { data: exercises = [] } = useQuery<Exercise[]>({
    queryKey: ['/api/fitness/exercises'],
  });

  // Fetch workout sessions for selected date
  const { data: workoutSessions = [] } = useQuery<WorkoutSession[]>({
    queryKey: ['/api/fitness/workout-sessions', selectedDate],
  });

  // Fetch fitness goals
  const { data: fitnessGoals = [] } = useQuery<FitnessGoal[]>({
    queryKey: ['/api/fitness/goals'],
  });

  // Fetch exercise categories
  const { data: exerciseCategories = [] } = useQuery({
    queryKey: ['/api/fitness/exercise-categories'],
  });

  // Fetch weekly stats
  const { data: weeklyStats } = useQuery<{ workoutsCompleted: number; totalVolume: number; caloriesBurned?: number; avgDuration?: number }>({
    queryKey: ['/api/fitness/weekly-stats'],
  });

  // Mutations
  const createWorkoutTemplateMutation = useMutation({
    mutationFn: async (template: Partial<InsertWorkoutTemplate>) => {
      return await apiRequest('/api/fitness/workout-templates', { method: 'POST', body: JSON.stringify(template), headers: { 'Content-Type': 'application/json' } });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/fitness/workout-templates'] });
      toast({ title: "Success", description: "Workout template created successfully" });
      setIsWorkoutDialogOpen(false);
    },
  });

  const startWorkoutMutation = useMutation({
    mutationFn: async (sessionData: Partial<InsertWorkoutSession>) => {
      return await apiRequest('/api/fitness/workout-sessions', { method: 'POST', body: JSON.stringify(sessionData), headers: { 'Content-Type': 'application/json' } });
    },
    onSuccess: (session: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/fitness/workout-sessions'] });
      setActiveWorkout({
        sessionId: session.id,
        currentExerciseIndex: 0,
        currentSet: 1,
        startTime: new Date(),
        isResting: false,
      });
      toast({ title: "Workout Started", description: "Good luck with your workout!" });
    },
  });

  const logExerciseSetMutation = useMutation({
    mutationFn: async (progressData: Partial<ExerciseProgress>) => {
      return await apiRequest('/api/fitness/exercise-progress', { method: 'POST', body: JSON.stringify(progressData), headers: { 'Content-Type': 'application/json' } });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/fitness/exercise-progress'] });
      toast({ title: "Set Logged", description: "Progress recorded successfully" });
    },
  });

  const createExerciseMutation = useMutation({
    mutationFn: async (exerciseData: Partial<InsertExercise>) => {
      return await apiRequest('/api/fitness/exercises', { method: 'POST', body: JSON.stringify(exerciseData), headers: { 'Content-Type': 'application/json' } });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/fitness/exercises'] });
      toast({ title: "Success", description: "Exercise created successfully" });
      setIsExerciseCreationOpen(false);
      resetExerciseCreationForm();
    },
    onError: (error: any) => {
      toast({ 
        title: "Error", 
        description: error.message || "Failed to create exercise",
        variant: "destructive"
      });
    },
  });

  const deleteExerciseMutation = useMutation({
    mutationFn: async (exerciseId: string) => {
      return await apiRequest(`/api/fitness/exercises/${exerciseId}`, { method: 'DELETE' });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/fitness/exercises'] });
      toast({ title: "Success", description: "Exercise deleted successfully" });
    },
  });

  // Data management functions
  const handleEditExercise = (exercise: Exercise) => {
    setEditingExercise(exercise);
    setIsExerciseDialogOpen(true);
  };

  const handleEditWorkout = (workout: WorkoutTemplate) => {
    setEditingWorkout(workout);
    setWorkoutForm({
      name: workout.name,
      description: workout.description || '',
      category: workout.category,
      estimatedDuration: workout.estimatedDuration,
      exercises: workout.exercises || [],
    });
    setIsWorkoutDialogOpen(true);
  };

  const handleSelectExercise = (exerciseId: string) => {
    setSelectedExercises(prev => 
      prev.includes(exerciseId) 
        ? prev.filter(id => id !== exerciseId)
        : [...prev, exerciseId]
    );
  };

  const handleSelectAllExercises = () => {
    const filteredExerciseIds = exercises
      .filter(ex => searchQuery === '' || ex.name.toLowerCase().includes(searchQuery.toLowerCase()))
      .map(ex => ex.id);
    setSelectedExercises(filteredExerciseIds);
  };

  const handleBulkDeleteExercises = () => {
    if (confirm(`Delete ${selectedExercises.length} selected exercises?`)) {
      selectedExercises.forEach(id => deleteExerciseMutation.mutate(id));
      setSelectedExercises([]);
    }
  };

  const handleDuplicateWorkout = (workout: WorkoutTemplate) => {
    setWorkoutForm({
      name: `${workout.name} (Copy)`,
      description: workout.description || '',
      category: workout.category,
      estimatedDuration: workout.estimatedDuration,
      exercises: workout.exercises || [],
    });
    setIsWorkoutDialogOpen(true);
  };

  // Helper functions
  const resetWorkoutForm = () => {
    setWorkoutForm({
      name: '',
      description: '',
      category: 'strength',
      estimatedDuration: 60,
      exercises: [],
    });
    setEditingWorkout(null);
  };

  const resetExerciseForm = () => {
    setEditingExercise(null);
  };

  // Exercise creation form handlers
  const resetExerciseCreationForm = () => {
    setExerciseForm({
      name: '',
      description: '',
      instructions: '',
      categoryId: '',
      difficulty: 'beginner',
      caloriesPerMinute: 8,
      isCardio: false,
      muscleGroups: [],
      equipment: [],
      videoUrl: '',
      tagsInput: '',
    });
  };

  const handleExerciseFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setExerciseForm(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value
    }));
  };

  const handleCreateExercise = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!exerciseForm.name || !exerciseForm.description || !exerciseForm.instructions || !exerciseForm.categoryId) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    if (exerciseForm.muscleGroups.length === 0) {
      toast({
        title: "Validation Error", 
        description: "Please select at least one muscle group",
        variant: "destructive"
      });
      return;
    }

    const exerciseData: Partial<InsertExercise> = {
      name: exerciseForm.name,
      description: exerciseForm.description,
      instructions: exerciseForm.instructions,
      categoryId: exerciseForm.categoryId,
      difficulty: exerciseForm.difficulty as 'beginner' | 'intermediate' | 'advanced',
      caloriesPerMinute: exerciseForm.caloriesPerMinute || 8,
      isCardio: exerciseForm.isCardio,
      muscleGroups: exerciseForm.muscleGroups,
      equipment: exerciseForm.equipment.length > 0 ? exerciseForm.equipment : ['bodyweight'],
      videoUrl: exerciseForm.videoUrl || null,
      tags: exerciseForm.tagsInput ? exerciseForm.tagsInput.split(',').map(tag => tag.trim()) : [],
    };

    createExerciseMutation.mutate(exerciseData);
  };

  const addExerciseToWorkout = (exercise: Exercise) => {
    setWorkoutForm(prev => ({
      ...prev,
      exercises: [...prev.exercises, {
        exerciseId: exercise.id,
        exerciseName: exercise.name,
        sets: 3,
        reps: 10,
        weight: 0,
        restTime: 60,
        notes: '',
      }],
    }));
  };


  const deleteWorkoutMutation = useMutation({
    mutationFn: async (workoutId: string) => {
      return await apiRequest(`/api/fitness/workout-templates/${workoutId}`, { method: 'DELETE' });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/fitness/workout-templates'] });
      toast({ title: "Workout Deleted", description: "Workout template removed successfully" });
    },
  });

  // Goals mutations
  const createGoalMutation = useMutation({
    mutationFn: async (goal: Partial<InsertFitnessGoal>) => {
      return await apiRequest('/api/fitness/goals', { method: 'POST', body: JSON.stringify(goal), headers: { 'Content-Type': 'application/json' } });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/fitness/goals'] });
      toast({ title: "Goal Created", description: "New fitness goal added successfully" });
      setIsGoalDialogOpen(false);
    },
  });

  const updateGoalMutation = useMutation({
    mutationFn: async ({ id, ...goal }: Partial<FitnessGoal>) => {
      return await apiRequest(`/api/fitness/goals/${id}`, { method: 'PUT', body: JSON.stringify(goal), headers: { 'Content-Type': 'application/json' } });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/fitness/goals'] });
      toast({ title: "Goal Updated", description: "Fitness goal updated successfully" });
      setIsGoalDialogOpen(false);
    },
  });

  const deleteGoalMutation = useMutation({
    mutationFn: async (goalId: string) => {
      return await apiRequest(`/api/fitness/goals/${goalId}`, { method: 'DELETE' });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/fitness/goals'] });
      toast({ title: "Goal Deleted", description: "Fitness goal removed successfully" });
    },
  });

  // Debounced search for better performance
  const [searchInput, setSearchInput] = useState('');
  
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setSearchQuery(searchInput);
    }, 300); // 300ms debounce
    
    return () => clearTimeout(timeoutId);
  }, [searchInput]);

  // Optimized event handlers with useCallback
  const handleSearchInputChange = useCallback((value: string) => {
    setSearchInput(value);
  }, []);

  const handleCategoryChange = useCallback((value: string) => {
    setFilterCategory(value);
  }, []);

  const handleMuscleGroupChange = useCallback((value: string) => {
    setFilterMuscleGroup(value);
  }, []);

  const handleEquipmentChange = useCallback((value: string) => {
    setFilterEquipment(value);
  }, []);

  // Filter exercises and workouts with advanced filtering
  // Optimized filtering with useMemo for better performance
  const filteredExercises = useMemo(() => {
    if (!exercises || exercises.length === 0) return [];
    
    return exercises.filter(exercise => {
      // Fast early returns for better performance
      if (filterCategory !== 'all' && exercise.categoryId !== filterCategory) return false;
      if (filterMuscleGroup !== 'all' && !exercise.muscleGroups?.includes(filterMuscleGroup)) return false;
      
      // Equipment filter
      if (filterEquipment !== 'all') {
        if (filterEquipment === 'bodyweight' && !exercise.equipment?.includes('bodyweight')) return false;
        if (filterEquipment === 'gym' && exercise.equipment?.includes('bodyweight')) return false;
      }
      
      // Search filter (most expensive, do last)
      if (searchQuery !== '') {
        const searchLower = searchQuery.toLowerCase();
        const matchesSearch = 
          exercise.name.toLowerCase().includes(searchLower) ||
          exercise.description?.toLowerCase().includes(searchLower) ||
          exercise.muscleGroups?.some(mg => mg.toLowerCase().includes(searchLower)) ||
          exercise.equipment?.some(eq => eq.toLowerCase().includes(searchLower)) ||
          exercise.tags?.some(tag => tag.toLowerCase().includes(searchLower));
        if (!matchesSearch) return false;
      }
      
      return true;
    });
  }, [exercises, searchQuery, filterCategory, filterMuscleGroup, filterEquipment]);

  // Virtualization settings for better performance
  const [displayLimit, setDisplayLimit] = useState(24);
  const hasMoreExercises = useMemo(() => filteredExercises.length > displayLimit, [filteredExercises.length, displayLimit]);
  
  const displayedExercises = useMemo(() => {
    return filteredExercises.slice(0, displayLimit);
  }, [filteredExercises, displayLimit]);

  const loadMoreExercises = useCallback(() => {
    setDisplayLimit(prev => prev + 24);
  }, []);

  // Reset display limit when filters change
  useEffect(() => {
    setDisplayLimit(24);
  }, [searchQuery, filterCategory, filterMuscleGroup, filterEquipment]);

  const filteredWorkouts = workoutTemplates.filter(workout => {
    const matchesSearch = searchQuery === '' || workout.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || workout.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const getMuscleGroupColor = (muscleGroup: string) => {
    const colors: Record<string, string> = {
      chest: 'bg-red-100 text-red-800',
      back: 'bg-blue-100 text-blue-800',
      legs: 'bg-green-100 text-green-800',
      shoulders: 'bg-purple-100 text-purple-800',
      arms: 'bg-orange-100 text-orange-800',
      core: 'bg-yellow-100 text-yellow-800',
    };
    return colors[muscleGroup] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-auto">
          <div className="container mx-auto p-6 space-y-8">
      {/* Enhanced Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg p-6 border border-blue-200 dark:border-blue-800">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Main Header Info */}
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/40 rounded-xl">
              <Dumbbell className="h-8 w-8 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">🏋️‍♂️ Exercise & Fitness Hub</h1>
              <p className="text-muted-foreground mt-1">Complete fitness tracking, workout planning, and progress analytics</p>
              <div className="flex items-center gap-4 mt-2">
                <Badge variant="secondary" className="text-xs">
                  <Calendar className="h-3 w-3 mr-1" />
                  {format(new Date(), 'MMMM d, yyyy')}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  <Activity className="h-3 w-3 mr-1" />
                  {weeklyStats?.workoutsCompleted ?? 0} workouts this week
                </Badge>
                <Badge variant="outline" className="text-xs">
                  <Trophy className="h-3 w-3 mr-1" />
                  {weeklyStats?.totalVolume ?? 0} kg total volume
                </Badge>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-2">
            <Button className="bg-blue-600 hover:bg-blue-700" data-testid="button-start-workout">
              <Play className="h-4 w-4 mr-2" />
              Start Workout
            </Button>
            
            <Dialog open={isWorkoutDialogOpen} onOpenChange={setIsWorkoutDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" data-testid="button-create-workout">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Workout
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create Workout Template</DialogTitle>
                </DialogHeader>
                <div className="grid grid-cols-2 gap-4 py-4">
                  <div>
                    <Label htmlFor="workoutName">Workout Name</Label>
                    <Input 
                      value={workoutForm.name}
                      onChange={(e) => setWorkoutForm(prev => ({...prev, name: e.target.value}))}
                      placeholder="e.g., Push Day, Full Body"
                      data-testid="input-workout-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select value={workoutForm.category} onValueChange={(value) => setWorkoutForm(prev => ({...prev, category: value}))}>
                      <SelectTrigger data-testid="select-workout-category">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="strength">Strength Training</SelectItem>
                        <SelectItem value="cardio">Cardio</SelectItem>
                        <SelectItem value="mixed">Mixed</SelectItem>
                        <SelectItem value="stretching">Stretching</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="duration">Estimated Duration (minutes)</Label>
                    <Input 
                      type="number"
                      value={workoutForm.estimatedDuration}
                      onChange={(e) => setWorkoutForm(prev => ({...prev, estimatedDuration: parseInt(e.target.value) || 60}))}
                      data-testid="input-workout-duration"
                    />
                  </div>
                  <div className="col-span-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea 
                      value={workoutForm.description}
                      onChange={(e) => setWorkoutForm(prev => ({...prev, description: e.target.value}))}
                      placeholder="Workout description and notes..."
                      data-testid="textarea-workout-description"
                    />
                  </div>
                </div>
                
                {/* Exercise Selection */}
                <div className="border-t pt-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium">Exercises</h3>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setIsExerciseDialogOpen(true)}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Exercise
                    </Button>
                  </div>
                  
                  {workoutForm.exercises.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Dumbbell className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No exercises added yet</p>
                      <p className="text-sm">Click "Add Exercise" to get started</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {workoutForm.exercises.map((exercise, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex-1">
                            <h4 className="font-medium">{exercise.exerciseName}</h4>
                            <p className="text-sm text-muted-foreground">
                              {exercise.sets} sets • {exercise.reps} reps • {exercise.weight}kg • {exercise.restTime}s rest
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
                <div className="flex justify-end gap-2 pt-4 border-t">
                  <Button variant="outline" onClick={() => setIsWorkoutDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={() => {
                      createWorkoutTemplateMutation.mutate(workoutForm);
                      setIsWorkoutDialogOpen(false);
                      resetWorkoutForm();
                    }}
                  >
                    Save Workout Template
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <Dialog open={isExerciseDialogOpen} onOpenChange={setIsExerciseDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" data-testid="button-add-exercise">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Exercise
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[80vh]">
                <DialogHeader>
                  <DialogTitle>Add Exercise to Workout</DialogTitle>
                  <div className="text-sm text-muted-foreground">
                    Choose from {filteredExercises.length} exercises in our comprehensive database
                  </div>
                </DialogHeader>
                
                {/* Exercise Search and Filter */}
                <div className="space-y-4 pb-4 border-b">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search exercises by name, muscle, equipment..."
                        value={searchInput}
                        onChange={(e) => handleSearchInputChange(e.target.value)}
                        className="pl-10"
                        data-testid="input-exercise-search"
                      />
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        setSearchQuery('');
                        setFilterCategory('all');
                        setFilterMuscleGroup('all');
                        setFilterEquipment('all');
                      }}
                    >
                      Clear
                    </Button>
                  </div>
                  
                  <div className="flex gap-2">
                    <Select value={filterMuscleGroup} onValueChange={setFilterMuscleGroup}>
                      <SelectTrigger className="w-40">
                        <SelectValue placeholder="Muscle Group" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Muscles</SelectItem>
                        <SelectItem value="chest">Chest</SelectItem>
                        <SelectItem value="back">Back</SelectItem>
                        <SelectItem value="legs">Legs</SelectItem>
                        <SelectItem value="shoulders">Shoulders</SelectItem>
                        <SelectItem value="arms">Arms</SelectItem>
                        <SelectItem value="core">Core</SelectItem>
                        <SelectItem value="full-body">Full Body</SelectItem>
                      </SelectContent>
                    </Select>
                    
                    <Select value={filterEquipment} onValueChange={setFilterEquipment}>
                      <SelectTrigger className="w-36">
                        <SelectValue placeholder="Equipment" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Equipment</SelectItem>
                        <SelectItem value="bodyweight">Bodyweight</SelectItem>
                        <SelectItem value="gym">Gym Equipment</SelectItem>
                      </SelectContent>
                    </Select>
                    
                    <Select value={filterCategory} onValueChange={setFilterCategory}>
                      <SelectTrigger className="w-40">
                        <SelectValue placeholder="Category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        <SelectItem value="strength">Strength</SelectItem>
                        <SelectItem value="cardio">Cardio</SelectItem>
                        <SelectItem value="functional">Functional</SelectItem>
                        <SelectItem value="flexibility">Flexibility</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                {/* Exercise List */}
                <div className="grid grid-cols-1 gap-3 max-h-96 overflow-y-auto">
                  {filteredExercises.map((exercise) => (
                    <div key={exercise.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium">{exercise.name}</h4>
                            <p className="text-sm text-muted-foreground mt-1">{exercise.description}</p>
                          </div>
                          <Badge variant={exercise.difficulty === 'beginner' ? 'secondary' : 
                                        exercise.difficulty === 'intermediate' ? 'default' : 'destructive'} 
                                 className="ml-2">
                            {exercise.difficulty}
                          </Badge>
                        </div>
                        
                        {/* Muscle Groups */}
                        <div className="flex flex-wrap gap-1 mt-2">
                          {exercise.muscleGroups?.map((muscle) => (
                            <Badge key={muscle} variant="outline" className={`text-xs ${getMuscleGroupColor(muscle)}`}>
                              {muscle}
                            </Badge>
                          ))}
                        </div>
                        
                        {/* Equipment */}
                        <div className="flex flex-wrap gap-1 mt-1">
                          {exercise.equipment?.map((eq) => (
                            <Badge key={eq} variant="secondary" className="text-xs">
                              {eq.replace('-', ' ')}
                            </Badge>
                          ))}
                        </div>
                        
                        {/* Stats */}
                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                          <span>{exercise.caloriesPerMinute || 0} cal/min</span>
                          <span>{exercise.isCardio ? 'Cardio' : 'Strength'}</span>
                          {exercise.videoUrl && (
                            <div className="flex items-center gap-1">
                              <Youtube className="h-3 w-3 text-red-600" />
                              <span>Video Available</span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex gap-2 ml-4">
                        {exercise.videoUrl && (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => window.open(exercise.videoUrl, '_blank')}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Youtube className="h-4 w-4" />
                          </Button>
                        )}
                        
                        <Button 
                          size="sm"
                          onClick={() => {
                            addExerciseToWorkout(exercise);
                            setIsExerciseDialogOpen(false);
                          }}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          <Plus className="h-4 w-4 mr-1" />
                          Add
                        </Button>
                      </div>
                    </div>
                  ))}
                  
                  {filteredExercises.length === 0 && (
                    <div className="text-center py-8">
                      <Search className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                      <h3 className="text-lg font-medium mb-2">No exercises found</h3>
                      <p className="text-muted-foreground">Try adjusting your search or filters</p>
                    </div>
                  )}
                </div>
                
                <div className="flex justify-between items-center pt-4 border-t">
                  <div className="text-sm text-muted-foreground">
                    Showing {filteredExercises.length} exercises
                  </div>
                  <Button variant="outline" onClick={() => setIsExerciseDialogOpen(false)}>
                    Close
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
            
            <Button variant="outline" data-testid="button-fitness-analytics">
              <BarChart3 className="h-4 w-4 mr-2" />
              Analytics
            </Button>
            
            <Button variant="outline" data-testid="button-fitness-goals">
              <Target className="h-4 w-4 mr-2" />
              Goals
            </Button>
            
            <Button variant="outline" data-testid="button-fitness-settings">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>

        {/* Advanced Controls Bar */}
        <div className="flex flex-col gap-4 mt-6 pt-4 border-t border-blue-200 dark:border-blue-800">
          {/* Search and Main Filters */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search exercises by name, muscle, equipment..." 
                className="w-80"
                value={searchInput}
                onChange={(e) => handleSearchInputChange(e.target.value)}
                data-testid="input-fitness-search"
              />
            </div>
            
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="strength">Strength</SelectItem>
                  <SelectItem value="cardio">Cardio</SelectItem>
                  <SelectItem value="functional">Functional</SelectItem>
                  <SelectItem value="flexibility">Flexibility</SelectItem>
                  <SelectItem value="olympic">Olympic Lifting</SelectItem>
                  <SelectItem value="powerlifting">Powerlifting</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <Dumbbell className="h-4 w-4 text-muted-foreground" />
              <Select value={filterMuscleGroup} onValueChange={setFilterMuscleGroup}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Muscle Group" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Muscles</SelectItem>
                  <SelectItem value="chest">Chest</SelectItem>
                  <SelectItem value="back">Back</SelectItem>
                  <SelectItem value="legs">Legs</SelectItem>
                  <SelectItem value="shoulders">Shoulders</SelectItem>
                  <SelectItem value="arms">Arms</SelectItem>
                  <SelectItem value="core">Core</SelectItem>
                  <SelectItem value="full-body">Full Body</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-muted-foreground" />
              <Select value={filterEquipment} onValueChange={setFilterEquipment}>
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="Equipment" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Equipment</SelectItem>
                  <SelectItem value="bodyweight">Bodyweight</SelectItem>
                  <SelectItem value="gym">Gym Equipment</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Secondary Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <Input 
                type="date" 
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-40"
                data-testid="input-fitness-date"
              />
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <Badge variant="secondary" className="text-xs">
                {filteredExercises.length} exercises found
              </Badge>
              <Button variant="ghost" size="sm" onClick={() => {
                setSearchQuery('');
                setFilterCategory('all');
                setFilterMuscleGroup('all');
                setFilterEquipment('all');
              }}>
                Clear Filters
              </Button>
              <Button variant="ghost" size="sm" data-testid="button-workout-templates">
                <Copy className="h-4 w-4 mr-1" />
                Templates
              </Button>
              <Button variant="ghost" size="sm" data-testid="button-progress-export">
                <TrendingUp className="h-4 w-4 mr-1" />
                Export Progress
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Active Workout Status */}
      {activeWorkout && (
        <Card className="border-blue-200 bg-blue-50 dark:bg-blue-900/20">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Play className="h-5 w-5 text-blue-600" />
                <CardTitle className="text-blue-900 dark:text-blue-100">Workout in Progress</CardTitle>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Pause className="h-4 w-4 mr-2" />
                  Pause
                </Button>
                <Button variant="outline" size="sm">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Finish
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  Exercise {(activeWorkout?.currentExerciseIndex ?? 0) + 1} • Set {activeWorkout?.currentSet ?? 0}
                </p>
                <p className="font-medium">Current Exercise Name</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Duration</p>
                <p className="text-lg font-bold">
                  {Math.floor((Date.now() - (activeWorkout?.startTime?.getTime() ?? Date.now())) / 60000)}:
                  {String(Math.floor(((Date.now() - (activeWorkout?.startTime?.getTime() ?? Date.now())) % 60000) / 1000)).padStart(2, '0')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Fitness Data Control Center */}
      <div className="mb-6 p-4 bg-muted/50 rounded-lg border">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <h3 className="font-medium text-lg">Fitness Data Control Center</h3>
            <Badge variant="outline" data-testid="badge-total-exercises">
              {filteredExercises.length} exercises
            </Badge>
            <Badge variant="outline" data-testid="badge-total-workouts">
              {filteredWorkouts.length} workouts
            </Badge>
            <Badge variant="outline" data-testid="badge-total-goals">
              {fitnessGoals.length} goals
            </Badge>
            {selectedExercises.length > 0 && (
              <Badge variant="default" className="bg-blue-600" data-testid="badge-selected-exercises">
                {selectedExercises.length} selected
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handleSelectAllExercises}
              disabled={filteredExercises.length === 0}
              data-testid="button-select-all-exercises"
            >
              <CheckCircle className="h-4 w-4 mr-1" />
              Select All
            </Button>
            
            <Button
              size="sm"
              variant="outline"
              onClick={() => setSelectedExercises([])}
              disabled={selectedExercises.length === 0}
              data-testid="button-deselect-all"
            >
              Clear
            </Button>
          </div>
        </div>

        {/* Bulk Actions Row */}
        {selectedExercises.length > 0 && (
          <div className="mt-4 pt-4 border-t flex flex-wrap gap-2">
            <Button
              size="sm"
              onClick={handleBulkDeleteExercises}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
              variant="outline"
              data-testid="button-bulk-delete-exercises"
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Delete Selected ({selectedExercises.length})
            </Button>
          </div>
        )}
      </div>

      {/* Search and Filter Controls */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search exercises, workouts, muscle groups..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-fitness"
          />
        </div>

        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-full sm:w-[180px]" data-testid="select-category-filter">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Filter by category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="strength">Strength</SelectItem>
            <SelectItem value="cardio">Cardio</SelectItem>
            <SelectItem value="flexibility">Flexibility</SelectItem>
            <SelectItem value="sports">Sports</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Tabs defaultValue="exercise-browser" className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="exercise-browser" data-testid="tab-exercise-browser">
            🌍 Exercise Database
          </TabsTrigger>
          <TabsTrigger value="workouts" data-testid="tab-workouts">Workouts</TabsTrigger>
          <TabsTrigger value="templates" data-testid="tab-templates">Templates</TabsTrigger>
          <TabsTrigger value="progress" data-testid="tab-progress">Progress</TabsTrigger>
          <TabsTrigger value="goals" data-testid="tab-goals">Goals</TabsTrigger>
          <TabsTrigger value="insights" data-testid="tab-insights">Insights</TabsTrigger>
        </TabsList>

        {/* Today's Workouts Tab */}
        <TabsContent value="workouts" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Today's Workouts</h2>
              <p className="text-sm text-muted-foreground">
                {format(new Date(selectedDate), 'EEEE, MMMM d, yyyy')}
              </p>
            </div>
            <Input 
              type="date" 
              value={selectedDate} 
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-auto"
              data-testid="input-workout-date"
            />
          </div>

          {/* Weekly Overview */}
          {weeklyStats && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">This Week</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{weeklyStats?.workoutsCompleted ?? 0}</div>
                  <p className="text-xs text-muted-foreground">workouts completed</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total Volume</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{weeklyStats?.totalVolume ?? 0}kg</div>
                  <p className="text-xs text-muted-foreground">weight lifted</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Calories Burned</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{weeklyStats?.caloriesBurned ?? 0}</div>
                  <p className="text-xs text-muted-foreground">total calories</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Avg Duration</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{weeklyStats?.avgDuration ?? 0}m</div>
                  <p className="text-xs text-muted-foreground">per workout</p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Workout Sessions */}
          {workoutSessions.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8 text-muted-foreground">
                  <Dumbbell className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No workouts logged for this date</p>
                  <p className="text-sm">Start a workout from your templates</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {workoutSessions.map((session) => (
                <Card key={session.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-base">{session.name}</CardTitle>
                        <CardDescription>
                          {session.duration ? formatDuration(session.duration) : 'In progress'}
                        </CardDescription>
                      </div>
                      <Badge variant={session.isCompleted ? "default" : "secondary"}>
                        {session.isCompleted ? 'Completed' : 'In Progress'}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {session.totalVolume && (
                        <div className="flex justify-between text-sm">
                          <span>Total Volume:</span>
                          <span>{session.totalVolume}kg</span>
                        </div>
                      )}
                      {session.caloriesBurned && (
                        <div className="flex justify-between text-sm">
                          <span>Calories Burned:</span>
                          <span>{session.caloriesBurned}</span>
                        </div>
                      )}
                      {session.rating && (
                        <div className="flex justify-between text-sm">
                          <span>Rating:</span>
                          <div className="flex">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className={`h-3 w-3 ${i < session.rating! ? 'fill-current text-yellow-400' : 'text-gray-300'}`} />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Workout Templates Tab */}
        <TabsContent value="templates" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Workout Templates</h2>
              <p className="text-sm text-muted-foreground">Your saved workout routines</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {workoutTemplates.map((template) => (
              <Card key={template.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-base">{template.name}</CardTitle>
                      <CardDescription>{template.category}</CardDescription>
                    </div>
                    <Badge variant="outline">
                      {formatDuration(template.estimatedDuration)}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground">{template.description}</p>
                    
                    {template.muscleGroups && template.muscleGroups.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {template.muscleGroups.map((muscle) => (
                          <Badge key={muscle} variant="outline" className={`text-xs ${getMuscleGroupColor(muscle)}`}>
                            {muscle}
                          </Badge>
                        ))}
                      </div>
                    )}
                    
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        className="flex-1"
                        onClick={() => {
                          startWorkoutMutation.mutate({
                            templateId: template.id,
                            name: template.name,
                            sessionDate: selectedDate,
                            exercises: template.exercises as any,
                          });
                        }}
                        data-testid={`button-start-workout-${template.id}`}
                      >
                        <Play className="h-3 w-3 mr-1" />
                        Start Workout
                      </Button>
                      <Button variant="outline" size="sm">
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Exercises Tab */}
        <TabsContent value="exercises" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Exercise Library</h2>
              <p className="text-sm text-muted-foreground">Browse and manage exercises</p>
            </div>
            <Button data-testid="button-add-exercise">
              <Plus className="h-4 w-4 mr-2" />
              Add Exercise
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {exercises.map((exercise) => (
              <Card key={exercise.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-base">{exercise.name}</CardTitle>
                      <div className="flex gap-1 mt-1">
                        {exercise.muscleGroups?.map((muscle) => (
                          <Badge key={muscle} variant="outline" className={`text-xs ${getMuscleGroupColor(muscle)}`}>
                            {muscle}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <Badge variant="outline">
                      {exercise.difficulty}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground">{exercise.description}</p>
                    
                    {exercise.equipment && exercise.equipment.length > 0 && (
                      <div className="text-sm">
                        <span className="font-medium">Equipment:</span> {exercise.equipment.join(', ')}
                      </div>
                    )}
                    
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="flex-1">
                        <Book className="h-3 w-3 mr-1" />
                        Instructions
                      </Button>
                      {exercise.videoUrl && (
                        <Button size="sm" variant="outline">
                          <Video className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Progress Tab */}
        <TabsContent value="progress" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Exercise Progress</CardTitle>
              <CardDescription>Track your strength and endurance improvements</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Progress charts and analytics coming soon</p>
                <p className="text-sm">Complete workouts to see your progress</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Goals Tab */}
        <TabsContent value="goals" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Fitness Goals</h2>
              <p className="text-sm text-muted-foreground">Set and track your fitness objectives</p>
            </div>
            <Button data-testid="button-add-fitness-goal">
              <Plus className="h-4 w-4 mr-2" />
              Add Goal
            </Button>
          </div>

          {fitnessGoals.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8 text-muted-foreground">
                  <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No fitness goals set</p>
                  <p className="text-sm">Create goals to stay motivated and track progress</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {fitnessGoals.map((goal) => (
                <Card key={goal.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-base">{goal.title}</CardTitle>
                        <CardDescription>{goal.category}</CardDescription>
                      </div>
                      <Badge variant={goal.isAchieved ? "default" : "secondary"}>
                        {goal.isAchieved ? 'Achieved' : goal.priority}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {goal.description && (
                        <p className="text-sm text-muted-foreground">{goal.description}</p>
                      )}
                      
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Progress:</span>
                          <span>{goal.currentValue ?? 0} / {goal.targetValue} {goal.unit}</span>
                        </div>
                        <Progress value={((goal.currentValue ?? 0) / (goal.targetValue ?? 1)) * 100} />
                      </div>
                      
                      {goal.targetDate && (
                        <div className="text-sm text-muted-foreground">
                          Target: {format(new Date(goal.targetDate), 'MMM d, yyyy')}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Insights Tab */}
        <TabsContent value="insights" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Workout Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>AI insights coming soon</p>
                  <p className="text-sm">Get personalized workout recommendations</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Body Measurements</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button variant="outline" className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    Log Body Measurements
                  </Button>
                  <div className="text-center py-4 text-muted-foreground text-sm">
                    <p>Track weight, body fat %, and measurements</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* NEW: Complete Exercise Database Browser */}
        <TabsContent value="exercise-browser" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">🌍 World Exercise Database</h2>
            <div className="flex items-center gap-3">
              <Badge variant="outline">{filteredExercises.length} exercises available</Badge>
              <Dialog open={isExerciseCreationOpen} onOpenChange={setIsExerciseCreationOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-add-exercise">
                    <Plus className="h-4 w-4 mr-2" />
                    Add New Exercise
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Create New Exercise</DialogTitle>
                  </DialogHeader>
                  
                  <form onSubmit={handleCreateExercise} className="space-y-6">
                    {/* Basic Information */}
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="exercise-name">Exercise Name *</Label>
                          <Input
                            id="exercise-name"
                            name="name"
                            value={exerciseForm.name}
                            onChange={handleExerciseFormChange}
                            placeholder="e.g., Barbell Bench Press"
                            required
                            data-testid="input-exercise-name"
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor="exercise-category">Category *</Label>
                          <Select name="categoryId" value={exerciseForm.categoryId} onValueChange={(value) => setExerciseForm(prev => ({...prev, categoryId: value}))}>
                            <SelectTrigger data-testid="select-exercise-category">
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent>
                              {exerciseCategories?.map((category) => (
                                <SelectItem key={category.id} value={category.id}>
                                  {category.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      
                      <div>
                        <Label htmlFor="exercise-description">Description *</Label>
                        <Textarea
                          id="exercise-description"
                          name="description"
                          value={exerciseForm.description}
                          onChange={handleExerciseFormChange}
                          placeholder="Brief description of the exercise..."
                          required
                          data-testid="textarea-exercise-description"
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="exercise-instructions">Step-by-Step Instructions *</Label>
                        <Textarea
                          id="exercise-instructions"
                          name="instructions"
                          value={exerciseForm.instructions}
                          onChange={handleExerciseFormChange}
                          placeholder="1. Starting position&#10;2. Movement execution&#10;3. Return to start&#10;4. Safety tips&#10;5. Common mistakes to avoid"
                          rows={6}
                          required
                          data-testid="textarea-exercise-instructions"
                        />
                      </div>
                    </div>
                    
                    {/* Physical Properties */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold">Physical Properties</h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <Label htmlFor="exercise-difficulty">Difficulty Level *</Label>
                          <Select name="difficulty" value={exerciseForm.difficulty} onValueChange={(value) => setExerciseForm(prev => ({...prev, difficulty: value}))}>
                            <SelectTrigger data-testid="select-exercise-difficulty">
                              <SelectValue placeholder="Select difficulty" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="beginner">Beginner</SelectItem>
                              <SelectItem value="intermediate">Intermediate</SelectItem>
                              <SelectItem value="advanced">Advanced</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div>
                          <Label htmlFor="exercise-calories">Calories per Minute</Label>
                          <Input
                            id="exercise-calories"
                            name="caloriesPerMinute"
                            type="number"
                            min="1"
                            max="25"
                            value={exerciseForm.caloriesPerMinute}
                            onChange={handleExerciseFormChange}
                            placeholder="8"
                            data-testid="input-exercise-calories"
                          />
                        </div>
                        
                        <div className="flex items-center space-x-2 pt-6">
                          <Switch
                            id="exercise-cardio"
                            checked={exerciseForm.isCardio}
                            onCheckedChange={(checked) => setExerciseForm(prev => ({...prev, isCardio: checked}))}
                            data-testid="switch-exercise-cardio"
                          />
                          <Label htmlFor="exercise-cardio">Cardio Exercise</Label>
                        </div>
                      </div>
                    </div>
                    
                    {/* Muscle Groups */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold">Target Muscle Groups *</h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        {['chest', 'back', 'shoulders', 'arms', 'biceps', 'triceps', 'forearms', 'core', 'abs', 'obliques', 'legs', 'quads', 'hamstrings', 'glutes', 'calves', 'full-body', 'cardiovascular'].map((muscle) => (
                          <div key={muscle} className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              id={`muscle-${muscle}`}
                              checked={exerciseForm.muscleGroups.includes(muscle)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setExerciseForm(prev => ({...prev, muscleGroups: [...prev.muscleGroups, muscle]}));
                                } else {
                                  setExerciseForm(prev => ({...prev, muscleGroups: prev.muscleGroups.filter(m => m !== muscle)}));
                                }
                              }}
                              className="rounded"
                              data-testid={`checkbox-muscle-${muscle}`}
                            />
                            <Label htmlFor={`muscle-${muscle}`} className="text-sm">{muscle.replace('-', ' ')}</Label>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    {/* Equipment */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold">Required Equipment</h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        {['none', 'barbell', 'dumbbells', 'kettlebell', 'resistance-bands', 'pull-up-bar', 'bench', 'squat-rack', 'cable-machine', 'machine', 'mat', 'ball', 'foam-roller', 'pool', 'treadmill', 'bike', 'elliptical'].map((equipment) => (
                          <div key={equipment} className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              id={`equipment-${equipment}`}
                              checked={exerciseForm.equipment.includes(equipment)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setExerciseForm(prev => ({...prev, equipment: [...prev.equipment, equipment]}));
                                } else {
                                  setExerciseForm(prev => ({...prev, equipment: prev.equipment.filter(eq => eq !== equipment)}));
                                }
                              }}
                              className="rounded"
                              data-testid={`checkbox-equipment-${equipment}`}
                            />
                            <Label htmlFor={`equipment-${equipment}`} className="text-sm">{equipment.replace('-', ' ')}</Label>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    {/* Media & References */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold">Media & References</h3>
                      
                      <div>
                        <Label htmlFor="exercise-video">YouTube Video URL</Label>
                        <Input
                          id="exercise-video"
                          name="videoUrl"
                          type="url"
                          value={exerciseForm.videoUrl}
                          onChange={handleExerciseFormChange}
                          placeholder="https://www.youtube.com/watch?v=..."
                          data-testid="input-exercise-video"
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="exercise-tags">Tags (comma-separated)</Label>
                        <Input
                          id="exercise-tags"
                          name="tagsInput"
                          value={exerciseForm.tagsInput}
                          onChange={handleExerciseFormChange}
                          placeholder="compound, strength, mass, beginner-friendly"
                          data-testid="input-exercise-tags"
                        />
                      </div>
                    </div>
                    
                    {/* Form Actions */}
                    <div className="flex justify-end space-x-3 pt-6 border-t">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsExerciseCreationOpen(false)}
                        data-testid="button-cancel-exercise"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={createExerciseMutation.isPending}
                        data-testid="button-create-exercise"
                      >
                        {createExerciseMutation.isPending ? 'Creating...' : 'Create Exercise'}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayedExercises.map((exercise) => (
              <Card key={exercise.id} className="hover:shadow-lg transition-shadow cursor-pointer" 
                    onClick={() => setSelectedExerciseForDemo(exercise)}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{exercise.name}</CardTitle>
                      <CardDescription className="mt-1">{exercise.description}</CardDescription>
                    </div>
                    <Badge variant={exercise.difficulty === 'beginner' ? 'secondary' : 
                                  exercise.difficulty === 'intermediate' ? 'default' : 'destructive'}>
                      {exercise.difficulty}
                    </Badge>
                  </div>
                  
                  {/* Muscle Groups */}
                  <div className="flex flex-wrap gap-1 mt-2">
                    {exercise.muscleGroups?.map((muscle) => (
                      <Badge key={muscle} variant="outline" className={`text-xs ${getMuscleGroupColor(muscle)}`}>
                        {muscle}
                      </Badge>
                    ))}
                  </div>
                  
                  {/* Equipment Tags */}
                  <div className="flex flex-wrap gap-1 mt-1">
                    {exercise.equipment?.map((eq) => (
                      <Badge key={eq} variant="secondary" className="text-xs">
                        {eq.replace('-', ' ')}
                      </Badge>
                    ))}
                  </div>
                </CardHeader>
                
                <CardContent className="pt-0">
                  {/* Exercise Instructions */}
                  <div className="mb-3">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      {exercise.instructions ? exercise.instructions.split('\n').slice(0, 2).join(' • ') : exercise.description}
                    </p>
                    {exercise.videoUrl && (
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="w-full" 
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(exercise.videoUrl, '_blank');
                        }}
                      >
                        <Youtube className="h-4 w-4 mr-2" />
                        Watch on YouTube
                      </Button>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    {/* YouTube Video Button */}
                    {exercise.videoUrl && (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full bg-red-50 hover:bg-red-100 border-red-200 text-red-700"
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(exercise.videoUrl, '_blank');
                        }}
                        data-testid={`youtube-${exercise.name.toLowerCase().replace(/\s+/g, '-')}`}
                      >
                        <Youtube className="h-4 w-4 mr-2 text-red-600" />
                        Watch YouTube Demo
                      </Button>
                    )}
                    
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="flex-1"
                        onClick={(e) => {
                          e.stopPropagation();
                          addExerciseToWorkout(exercise);
                        }}
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Add to Workout
                      </Button>
                      
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedExerciseForDemo(exercise);
                        }}
                      >
                        <Video className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    {/* Exercise Stats */}
                    <div className="flex justify-between text-xs text-muted-foreground mt-2">
                      <span>{exercise.caloriesPerMinute || 0} cal/min</span>
                      <span>{exercise.isCardio ? 'Cardio' : 'Strength'}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          {/* Load More Button */}
          {hasMoreExercises && (
            <div className="text-center mt-6">
              <Button 
                onClick={loadMoreExercises}
                variant="outline"
                className="mb-4"
              >
                Load More Exercises ({filteredExercises.length - displayLimit} remaining)
              </Button>
            </div>
          )}
          
          {/* Results Summary */}
          {filteredExercises.length > 0 && (
            <div className="text-center mt-4">
              <p className="text-sm text-gray-500">
                Showing {Math.min(displayLimit, filteredExercises.length)} of {filteredExercises.length} exercises
              </p>
            </div>
          )}
          
          {filteredExercises.length === 0 && (
            <div className="text-center py-12">
              <Search className="h-16 w-16 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium mb-2">No exercises found</h3>
              <p className="text-muted-foreground">Try adjusting your search or filters</p>
              <Button 
                variant="outline" 
                className="mt-4"
                onClick={() => {
                  setSearchQuery('');
                  setFilterCategory('all');
                  setFilterMuscleGroup('all');
                  setFilterEquipment('all');
                }}
              >
                Clear All Filters
              </Button>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Exercise Demo Modal with GIF */}
      {selectedExerciseForDemo && (
        <Dialog open={!!selectedExerciseForDemo} onOpenChange={() => setSelectedExerciseForDemo(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Dumbbell className="h-5 w-5" />
                {selectedExerciseForDemo.name}
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              {/* GIF Display */}
              {/* Exercise Instructions */}
              <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4">
                <h4 className="font-semibold mb-2">Instructions:</h4>
                <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                  {selectedExerciseForDemo.instructions ? 
                    selectedExerciseForDemo.instructions.split('\n').map((step, index) => (
                      <div key={index} className="flex items-start">
                        <span className="font-medium text-blue-600 dark:text-blue-400 mr-2">{index + 1}.</span>
                        <span>{step.replace(/^\d+\. /, '')}</span>
                      </div>
                    )) :
                    <p>{selectedExerciseForDemo.description}</p>
                  }
                </div>
                {selectedExerciseForDemo.videoUrl && (
                  <Button 
                    className="w-full mt-4" 
                    onClick={() => window.open(selectedExerciseForDemo.videoUrl, '_blank')}
                  >
                    <Youtube className="h-4 w-4 mr-2" />
                    Watch Video Demonstration on YouTube
                  </Button>
                )}
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">Exercise Details</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Difficulty:</span>
                      <Badge variant={selectedExerciseForDemo.difficulty === 'beginner' ? 'secondary' : 
                                    selectedExerciseForDemo.difficulty === 'intermediate' ? 'default' : 'destructive'}>
                        {selectedExerciseForDemo.difficulty}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Type:</span>
                      <span>{selectedExerciseForDemo.isCardio ? 'Cardio' : 'Strength'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Calories/min:</span>
                      <span>{selectedExerciseForDemo.caloriesPerMinute || 0}</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium mb-2">Instructions</h4>
                  <div className="text-sm text-muted-foreground max-h-32 overflow-y-auto">
                    {selectedExerciseForDemo.instructions?.split('\n').map((step, index) => (
                      <p key={index} className="mb-1">{step}</p>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Muscle Groups */}
              <div>
                <h4 className="font-medium mb-2">Muscle Groups</h4>
                <div className="flex flex-wrap gap-1">
                  {selectedExerciseForDemo.muscleGroups?.map((muscle) => (
                    <Badge key={muscle} variant="outline" className={getMuscleGroupColor(muscle)}>
                      {muscle}
                    </Badge>
                  ))}
                </div>
              </div>
              
              {/* Equipment */}
              <div>
                <h4 className="font-medium mb-2">Equipment Needed</h4>
                <div className="flex flex-wrap gap-1">
                  {selectedExerciseForDemo.equipment?.map((eq) => (
                    <Badge key={eq} variant="secondary">
                      {eq.replace('-', ' ')}
                    </Badge>
                  ))}
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex gap-2 pt-4 border-t">
                {selectedExerciseForDemo.videoUrl && (
                  <Button 
                    className="flex-1 bg-red-600 hover:bg-red-700"
                    onClick={() => window.open(selectedExerciseForDemo.videoUrl, '_blank')}
                  >
                    <Youtube className="h-4 w-4 mr-2" />
                    Watch on YouTube
                  </Button>
                )}
                
                <Button 
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    addExerciseToWorkout(selectedExerciseForDemo);
                    setSelectedExerciseForDemo(null);
                  }}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add to Workout
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
          </div>
        </main>
      </div>
    </div>
  );
}