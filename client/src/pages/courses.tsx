import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format, addDays, startOfWeek, eachDayOfInterval } from "date-fns";
import {
  BookOpen,
  Plus,
  Calendar,
  Clock,
  Target,
  TrendingUp,
  Award,
  Users,
  PlayCircle,
  CheckCircle2,
  BarChart3,
  Flame,
  Timer,
  Edit3,
  Trash2,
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
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { queryClient, apiRequest } from "@/lib/queryClient";
import Sidebar from "@/components/dashboard/Sidebar";
import Header from "@/components/dashboard/Header";
import type { Course, CourseTopic, StudySession, InsertCourse, InsertCourseTopic } from "@shared/schema";
import { insertCourseSchema, insertCourseTopicSchema } from "@shared/schema";

interface CourseWithTopics extends Course {
  topics: CourseTopic[];
  studySessions: StudySession[];
  totalTopics: number;
  completedTopics: number;
  progressPercentage: number;
  studyStreak: number;
  recentSessions: StudySession[];
}

interface StudyStats {
  totalHoursThisWeek: number;
  avgHoursPerDay: number;
  currentStreak: number;
  longestStreak: number;
  completionRate: number;
  mostStudiedCourse: string;
}

const colors = [
  "#3b82f6", // blue
  "#10b981", // emerald
  "#f59e0b", // amber
  "#ef4444", // red
  "#8b5cf6", // violet
  "#06b6d4", // cyan
  "#f97316", // orange
  "#84cc16", // lime
];

export default function Courses() {
  const [selectedCourse, setSelectedCourse] = useState<CourseWithTopics | null>(null);
  const [isAddCourseOpen, setIsAddCourseOpen] = useState(false);
  const [isAddTopicOpen, setIsAddTopicOpen] = useState(false);
  const { toast } = useToast();

  const { data: courses = [], isLoading } = useQuery<CourseWithTopics[]>({
    queryKey: ["/api/courses"],
  });

  const { data: studyStats } = useQuery<StudyStats>({
    queryKey: ["/api/study-stats"],
  });

  // Course form
  const courseForm = useForm<InsertCourse>({
    resolver: zodResolver(insertCourseSchema),
    defaultValues: {
      name: "",
      description: "",
      targetHours: 0,
      color: colors[0],
    },
  });

  // Topic form
  const topicForm = useForm<InsertCourseTopic>({
    resolver: zodResolver(insertCourseTopicSchema),
    defaultValues: {
      courseId: "",
      name: "",
      description: "",
      estimatedHours: 1,
    },
  });

  const createCourseMutation = useMutation({
    mutationFn: async (data: InsertCourse) => {
      return apiRequest("/api/courses", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses"] });
      setIsAddCourseOpen(false);
      courseForm.reset();
      toast({
        title: "Course created",
        description: "Your new course has been added successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error creating course",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const createTopicMutation = useMutation({
    mutationFn: async (data: InsertCourseTopic) => {
      return apiRequest("/api/course-topics", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses"] });
      setIsAddTopicOpen(false);
      topicForm.reset();
      toast({
        title: "Topic added",
        description: "New topic has been added to the course.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error adding topic",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onCreateCourse = (data: InsertCourse) => {
    createCourseMutation.mutate(data);
  };

  const onCreateTopic = (data: InsertCourseTopic) => {
    if (!selectedCourse) return;
    createTopicMutation.mutate({
      ...data,
      courseId: selectedCourse.id,
    });
  };

  const formatHours = (minutes: number) => {
    const hours = minutes / 60;
    return hours.toFixed(1) + "h";
  };

  const getWeekDays = () => {
    const start = startOfWeek(new Date(), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end: addDays(start, 6) });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-48 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background" data-testid="page-courses">
      <Sidebar />
      <div className="flex-1 overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-y-auto p-6">
      <div className="mb-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold mb-2" data-testid="title-page">
              📚 Study Hub & Courses
            </h1>
            <p className="text-muted-foreground" data-testid="text-description">
              Organize your learning journey with structured courses, progress tracking, and study analytics.
            </p>
          </div>
          <Dialog open={isAddCourseOpen} onOpenChange={setIsAddCourseOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-course">
                <Plus className="h-4 w-4 mr-2" />
                Add Course
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Course</DialogTitle>
              </DialogHeader>
              <form onSubmit={courseForm.handleSubmit(onCreateCourse)} className="space-y-4">
                <div>
                  <Label htmlFor="course-name">Course Name *</Label>
                  <Input
                    id="course-name"
                    {...courseForm.register("name")}
                    placeholder="e.g., Web Development Bootcamp"
                    data-testid="input-course-name"
                  />
                </div>
                <div>
                  <Label htmlFor="course-description">Description</Label>
                  <Textarea
                    id="course-description"
                    {...courseForm.register("description")}
                    placeholder="What will you learn in this course?"
                    data-testid="input-course-description"
                  />
                </div>
                <div>
                  <Label htmlFor="target-hours">Target Hours</Label>
                  <Input
                    id="target-hours"
                    type="number"
                    {...courseForm.register("targetHours", { valueAsNumber: true })}
                    placeholder="e.g., 40"
                    data-testid="input-target-hours"
                  />
                </div>
                <div>
                  <Label htmlFor="course-color">Color</Label>
                  <div className="flex gap-2 mt-2">
                    {colors.map((color) => (
                      <button
                        key={color}
                        type="button"
                        className={`w-8 h-8 rounded-full border-2 ${
                          courseForm.watch("color") === color ? "border-gray-800" : "border-gray-300"
                        }`}
                        style={{ backgroundColor: color }}
                        onClick={() => courseForm.setValue("color", color)}
                        data-testid={`color-${color}`}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsAddCourseOpen(false)}
                    data-testid="button-cancel-course"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={createCourseMutation.isPending}
                    data-testid="button-save-course"
                  >
                    {createCourseMutation.isPending ? "Creating..." : "Create Course"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Study Statistics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card data-testid="card-weekly-hours">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Week</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-weekly-hours">
              {formatHours((studyStats?.totalHoursThisWeek || 0) * 60)}
            </div>
            <p className="text-xs text-muted-foreground">
              {formatHours((studyStats?.avgHoursPerDay || 0) * 60)} per day avg
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-study-streak">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Study Streak</CardTitle>
            <Flame className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-study-streak">
              {studyStats?.currentStreak || 0} days
            </div>
            <p className="text-xs text-muted-foreground">
              Record: {studyStats?.longestStreak || 0} days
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
              {(studyStats?.completionRate || 0).toFixed(0)}%
            </div>
            <Progress value={studyStats?.completionRate || 0} className="mt-2" />
          </CardContent>
        </Card>

        <Card data-testid="card-active-courses">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Courses</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-active-courses">
              {courses.filter(c => c.isActive).length}
            </div>
            <p className="text-xs text-muted-foreground">
              {courses.length} total courses
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Course Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {courses.length === 0 ? (
          <div className="col-span-full text-center py-12" data-testid="text-no-courses">
            <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No courses yet</h3>
            <p className="text-muted-foreground mb-4">
              Create your first course to start tracking your learning progress
            </p>
            <Button onClick={() => setIsAddCourseOpen(true)} data-testid="button-create-first-course">
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Course
            </Button>
          </div>
        ) : (
          courses.map((course) => (
            <Card
              key={course.id}
              className="cursor-pointer transition-shadow hover:shadow-md"
              onClick={() => setSelectedCourse(course)}
              data-testid={`course-card-${course.id}`}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: course.color }}
                  />
                  <Badge variant={course.isActive ? "default" : "secondary"}>
                    {course.isActive ? "Active" : "Paused"}
                  </Badge>
                </div>
                <CardTitle className="text-lg" data-testid={`course-name-${course.id}`}>
                  {course.name}
                </CardTitle>
                <CardDescription data-testid={`course-description-${course.id}`}>
                  {course.description || "No description"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Progress</span>
                      <span>{course.progressPercentage?.toFixed(0) || 0}%</span>
                    </div>
                    <Progress value={course.progressPercentage || 0} className="h-2" />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-muted-foreground">Topics</div>
                      <div className="font-medium" data-testid={`course-topics-${course.id}`}>
                        {course.completedTopics || 0} / {course.totalTopics || 0}
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Hours</div>
                      <div className="font-medium" data-testid={`course-hours-${course.id}`}>
                        {formatHours(course.hoursStudied)} / {formatHours(course.targetHours * 60)}
                      </div>
                    </div>
                  </div>

                  {course.studyStreak > 0 && (
                    <div className="flex items-center gap-1 text-sm text-orange-600">
                      <Flame className="h-4 w-4" />
                      <span>{course.studyStreak} day streak</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Course Detail Dialog */}
      <Dialog open={!!selectedCourse} onOpenChange={() => setSelectedCourse(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div
                className="w-6 h-6 rounded-full"
                style={{ backgroundColor: selectedCourse?.color }}
              />
              <DialogTitle data-testid="dialog-course-title">
                {selectedCourse?.name}
              </DialogTitle>
            </div>
          </DialogHeader>

          {selectedCourse && (
            <Tabs defaultValue="overview" className="space-y-6">
              <TabsList>
                <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
                <TabsTrigger value="topics" data-testid="tab-topics">Topics</TabsTrigger>
                <TabsTrigger value="schedule" data-testid="tab-schedule">Study Schedule</TabsTrigger>
                <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Progress</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold mb-2">
                        {selectedCourse.progressPercentage?.toFixed(0) || 0}%
                      </div>
                      <Progress value={selectedCourse.progressPercentage || 0} className="mb-2" />
                      <p className="text-sm text-muted-foreground">
                        {selectedCourse.completedTopics} of {selectedCourse.totalTopics} topics completed
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Study Time</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold mb-2">
                        {formatHours(selectedCourse.hoursStudied)}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        of {formatHours(selectedCourse.targetHours * 60)} target
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Streak</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold mb-2 flex items-center gap-2">
                        <Flame className="h-6 w-6 text-orange-500" />
                        {selectedCourse.studyStreak || 0} days
                      </div>
                      <p className="text-sm text-muted-foreground">Current study streak</p>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Recent Study Sessions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {selectedCourse.recentSessions?.length === 0 ? (
                        <p className="text-muted-foreground text-center py-4">
                          No study sessions yet. Start your first session!
                        </p>
                      ) : (
                        selectedCourse.recentSessions?.map((session) => (
                          <div key={session.id} className="flex items-center justify-between p-3 border rounded">
                            <div>
                              <p className="font-medium">
                                {format(new Date(session.scheduledDate), "MMM d, yyyy")}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {session.actualDuration ? formatHours(session.actualDuration) : formatHours(session.scheduledDuration)} studied
                              </p>
                            </div>
                            <Badge variant={session.isCompleted ? "default" : "secondary"}>
                              {session.isCompleted ? "Completed" : "Incomplete"}
                            </Badge>
                          </div>
                        ))
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="topics" className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium">Course Topics</h3>
                  <Dialog open={isAddTopicOpen} onOpenChange={setIsAddTopicOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" data-testid="button-add-topic">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Topic
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add New Topic</DialogTitle>
                      </DialogHeader>
                      <form onSubmit={topicForm.handleSubmit(onCreateTopic)} className="space-y-4">
                        <div>
                          <Label htmlFor="topic-name">Topic Name *</Label>
                          <Input
                            id="topic-name"
                            {...topicForm.register("name")}
                            placeholder="e.g., JavaScript Basics"
                            data-testid="input-topic-name"
                          />
                        </div>
                        <div>
                          <Label htmlFor="topic-description">Description</Label>
                          <Textarea
                            id="topic-description"
                            {...topicForm.register("description")}
                            placeholder="What will you learn in this topic?"
                            data-testid="input-topic-description"
                          />
                        </div>
                        <div>
                          <Label htmlFor="estimated-hours">Estimated Hours</Label>
                          <Input
                            id="estimated-hours"
                            type="number"
                            {...topicForm.register("estimatedHours", { valueAsNumber: true })}
                            placeholder="e.g., 4"
                            data-testid="input-estimated-hours"
                          />
                        </div>
                        <div className="flex justify-end gap-2 pt-4">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setIsAddTopicOpen(false)}
                            data-testid="button-cancel-topic"
                          >
                            Cancel
                          </Button>
                          <Button
                            type="submit"
                            disabled={createTopicMutation.isPending}
                            data-testid="button-save-topic"
                          >
                            {createTopicMutation.isPending ? "Adding..." : "Add Topic"}
                          </Button>
                        </div>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>

                <div className="space-y-3">
                  {selectedCourse.topics?.length === 0 ? (
                    <div className="text-center py-8" data-testid="text-no-topics">
                      <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No topics added yet</p>
                      <p className="text-sm text-muted-foreground">
                        Break your course into topics to track progress better
                      </p>
                    </div>
                  ) : (
                    selectedCourse.topics?.map((topic, index) => (
                      <Card key={topic.id} data-testid={`topic-${topic.id}`}>
                        <CardContent className="pt-6">
                          <div className="flex items-start justify-between">
                            <div className="flex items-start gap-3">
                              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-muted text-sm font-medium">
                                {index + 1}
                              </div>
                              <div className="flex-1">
                                <h4 className="font-medium mb-1" data-testid={`topic-name-${topic.id}`}>
                                  {topic.name}
                                </h4>
                                {topic.description && (
                                  <p className="text-sm text-muted-foreground mb-2">
                                    {topic.description}
                                  </p>
                                )}
                                <div className="text-sm text-muted-foreground">
                                  Estimated: {formatHours(topic.estimatedHours * 60)} • 
                                  Actual: {formatHours(topic.actualHours * 60)}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {topic.isCompleted ? (
                                <CheckCircle2 className="h-5 w-5 text-green-500" />
                              ) : (
                                <Button size="sm" variant="outline">
                                  <PlayCircle className="h-4 w-4 mr-2" />
                                  Start
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </TabsContent>

              <TabsContent value="schedule" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Study Schedule</CardTitle>
                    <CardDescription>
                      Plan your study sessions throughout the week
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-7 gap-2 mb-4">
                      {getWeekDays().map((day) => (
                        <div key={day.toISOString()} className="text-center">
                          <div className="text-sm font-medium mb-2">
                            {format(day, "EEE")}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {format(day, "d")}
                          </div>
                          <div className="mt-2 h-16 border-2 border-dashed border-muted rounded-lg flex items-center justify-center text-xs text-muted-foreground hover:border-primary cursor-pointer transition-colors">
                            Schedule
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="text-center">
                      <Button variant="outline">
                        <Plus className="h-4 w-4 mr-2" />
                        Schedule Study Session
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="analytics" className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <BarChart3 className="h-5 w-5" />
                        Study Pattern
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-sm">Average session length</span>
                          <span className="font-medium">45m</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm">Best study time</span>
                          <span className="font-medium">10:00 AM</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm">Most productive day</span>
                          <span className="font-medium">Tuesday</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm">Topics mastered</span>
                          <span className="font-medium">
                            {selectedCourse.completedTopics}/{selectedCourse.totalTopics}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5" />
                        Progress Insights
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg">
                          <p className="text-sm text-green-700 dark:text-green-300">
                            🎯 You're ahead of schedule! Keep up the great work.
                          </p>
                        </div>
                        <div className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                          <p className="text-sm text-blue-700 dark:text-blue-300">
                            💡 Your best study sessions are in the morning. Try scheduling important topics then.
                          </p>
                        </div>
                        <div className="p-3 bg-orange-50 dark:bg-orange-950/20 rounded-lg">
                          <p className="text-sm text-orange-700 dark:text-orange-300">
                            ⚡ Consider taking a 5-minute break every 25 minutes for better retention.
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>
        </main>
      </div>
    </div>
  );
}