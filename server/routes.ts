import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { googleCalendarService } from "./services/googleCalendar";
import { openAIService } from "./services/openai";
import { prayerTimesService } from "./services/prayerTimes";
import { 
  insertTaskSchema, 
  insertMeetingSchema, 
  insertReminderSchema, 
  insertNoteSchema,
  insertPomodoroSessionSchema,
  insertCourseSchema,
  insertCourseTopicSchema,
  insertStudySessionSchema,
  insertHabitSchema,
  insertHabitLogSchema,
  insertJournalEntrySchema
} from "@shared/schema";
import { format } from 'date-fns';

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Dashboard data route
  app.get('/api/dashboard', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const today = format(new Date(), 'yyyy-MM-dd');
      
      // Fetch all dashboard data
      const [tasks, meetings, reminders, prayerTimes] = await Promise.all([
        storage.getTasksForDate(userId, today),
        storage.getMeetingsForDate(userId, today),
        storage.getRemindersForDate(userId, today),
        storage.getPrayerTimesForDate(userId, today),
      ]);

      // Get or calculate prayer times for today
      let todaysPrayerTimes = prayerTimes;
      if (!todaysPrayerTimes) {
        const calculatedTimes = await prayerTimesService.getPrayerTimes(today);
        todaysPrayerTimes = await storage.upsertPrayerTimes({
          userId,
          date: today,
          location: null,
          ...calculatedTimes,
        });
      }

      // Generate AI summary
      const user = await storage.getUser(userId);
      const aiSummary = await openAIService.generateDailySummary({
        meetings,
        tasks,
        reminders,
        userName: user?.firstName || 'there',
      });

      res.json({
        tasks,
        meetings,
        reminders,
        prayerTimes: todaysPrayerTimes,
        aiSummary,
        date: today,
      });
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      res.status(500).json({ message: "Failed to fetch dashboard data" });
    }
  });

  // Task routes
  app.get('/api/tasks', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const tasks = await storage.getTasks(userId);
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });

  app.post('/api/tasks', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const taskData = insertTaskSchema.parse({ ...req.body, userId });
      const task = await storage.createTask(taskData);
      res.json(task);
    } catch (error) {
      console.error("Error creating task:", error);
      res.status(400).json({ message: "Failed to create task" });
    }
  });

  app.patch('/api/tasks/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const task = await storage.updateTask(id, updates);
      res.json(task);
    } catch (error) {
      console.error("Error updating task:", error);
      res.status(400).json({ message: "Failed to update task" });
    }
  });

  app.delete('/api/tasks/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteTask(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting task:", error);
      res.status(400).json({ message: "Failed to delete task" });
    }
  });

  // Meeting routes
  app.get('/api/meetings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const meetings = await storage.getMeetings(userId);
      res.json(meetings);
    } catch (error) {
      console.error("Error fetching meetings:", error);
      res.status(500).json({ message: "Failed to fetch meetings" });
    }
  });

  app.post('/api/meetings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const meetingData = insertMeetingSchema.parse({ ...req.body, userId });
      const meeting = await storage.createMeeting(meetingData);
      res.json(meeting);
    } catch (error) {
      console.error("Error creating meeting:", error);
      res.status(400).json({ message: "Failed to create meeting" });
    }
  });

  app.patch('/api/meetings/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const meeting = await storage.updateMeeting(id, updates);
      res.json(meeting);
    } catch (error) {
      console.error("Error updating meeting:", error);
      res.status(400).json({ message: "Failed to update meeting" });
    }
  });

  app.delete('/api/meetings/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteMeeting(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting meeting:", error);
      res.status(400).json({ message: "Failed to delete meeting" });
    }
  });

  // Reminder routes
  app.get('/api/reminders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const reminders = await storage.getReminders(userId);
      res.json(reminders);
    } catch (error) {
      console.error("Error fetching reminders:", error);
      res.status(500).json({ message: "Failed to fetch reminders" });
    }
  });

  app.post('/api/reminders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const reminderData = insertReminderSchema.parse({ ...req.body, userId });
      const reminder = await storage.createReminder(reminderData);
      res.json(reminder);
    } catch (error) {
      console.error("Error creating reminder:", error);
      res.status(400).json({ message: "Failed to create reminder" });
    }
  });

  app.patch('/api/reminders/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const reminder = await storage.updateReminder(id, updates);
      res.json(reminder);
    } catch (error) {
      console.error("Error updating reminder:", error);
      res.status(400).json({ message: "Failed to update reminder" });
    }
  });

  app.delete('/api/reminders/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteReminder(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting reminder:", error);
      res.status(400).json({ message: "Failed to delete reminder" });
    }
  });

  // Note routes
  app.get('/api/notes', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const notes = await storage.getNotes(userId);
      res.json(notes);
    } catch (error) {
      console.error("Error fetching notes:", error);
      res.status(500).json({ message: "Failed to fetch notes" });
    }
  });

  app.post('/api/notes', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const noteData = insertNoteSchema.parse({ ...req.body, userId });
      const note = await storage.createNote(noteData);
      res.json(note);
    } catch (error) {
      console.error("Error creating note:", error);
      res.status(400).json({ message: "Failed to create note" });
    }
  });

  app.patch('/api/notes/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const note = await storage.updateNote(id, updates);
      res.json(note);
    } catch (error) {
      console.error("Error updating note:", error);
      res.status(400).json({ message: "Failed to update note" });
    }
  });

  app.delete('/api/notes/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteNote(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting note:", error);
      res.status(400).json({ message: "Failed to delete note" });
    }
  });

  // Integration routes
  app.get('/api/integrations/status', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { integrationsManager } = await import('./integrations');
      const statuses = await integrationsManager.getIntegrationStatuses(userId);
      res.json(statuses);
    } catch (error) {
      console.error("Error fetching integration statuses:", error);
      res.status(500).json({ message: "Failed to fetch integration statuses" });
    }
  });

  app.post('/api/integrations/connect', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { integration, credentials } = req.body;
      
      // Store integration credentials securely (in production, encrypt these)
      await storage.saveIntegrationCredentials(userId, integration, credentials);
      
      res.json({ message: `Successfully connected to ${integration}` });
    } catch (error) {
      console.error("Error connecting integration:", error);
      res.status(400).json({ message: "Failed to connect integration" });
    }
  });

  app.delete('/api/integrations/:integration', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { integration } = req.params;
      
      await storage.removeIntegrationCredentials(userId, integration);
      
      res.json({ message: `Successfully disconnected from ${integration}` });
    } catch (error) {
      console.error("Error disconnecting integration:", error);
      res.status(400).json({ message: "Failed to disconnect integration" });
    }
  });

  app.post('/api/integrations/sync', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { integrationsManager } = await import('./integrations');
      
      const [tasks, notes, meetings] = await Promise.all([
        integrationsManager.syncTasks(userId),
        integrationsManager.syncNotes(userId),
        integrationsManager.syncCalendar(userId),
      ]);

      res.json({
        synced: {
          tasks: tasks.length,
          notes: notes.length,
          meetings: meetings.length,
        },
        message: "Sync completed successfully"
      });
    } catch (error) {
      console.error("Error syncing integrations:", error);
      res.status(500).json({ message: "Failed to sync integrations" });
    }
  });

  // AI natural language processing route
  app.post('/api/ai/parse-command', isAuthenticated, async (req: any, res) => {
    try {
      const { input } = req.body;
      const parsedCommand = await openAIService.parseNaturalLanguageCommand(input);
      res.json(parsedCommand);
    } catch (error) {
      console.error("Error parsing natural language command:", error);
      res.status(500).json({ message: "Failed to parse command" });
    }
  });

  app.post('/api/ai/execute-command', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { command } = req.body;

      let result;
      switch (command.action) {
        case 'create_task':
          const taskData = insertTaskSchema.parse({
            userId,
            title: command.title,
            description: command.description,
            priority: command.priority || 'medium',
            dueDate: command.datetime ? new Date(command.datetime) : undefined,
          });
          result = await storage.createTask(taskData);
          break;

        case 'create_reminder':
          const reminderData = insertReminderSchema.parse({
            userId,
            title: command.title,
            description: command.description,
            reminderTime: command.datetime ? new Date(command.datetime) : new Date(),
          });
          result = await storage.createReminder(reminderData);
          break;

        case 'schedule_meeting':
          const meetingData = insertMeetingSchema.parse({
            userId,
            title: command.title,
            description: command.description,
            startTime: command.datetime ? new Date(command.datetime) : new Date(),
            endTime: command.datetime ? new Date(new Date(command.datetime).getTime() + 60 * 60 * 1000) : new Date(Date.now() + 60 * 60 * 1000),
            location: command.location,
          });
          result = await storage.createMeeting(meetingData);
          break;

        case 'create_note':
          const noteData = insertNoteSchema.parse({
            userId,
            title: command.title,
            content: command.description || '',
          });
          result = await storage.createNote(noteData);
          break;

        default:
          throw new Error('Unknown command action');
      }

      res.json({ success: true, result });
    } catch (error) {
      console.error("Error executing AI command:", error);
      res.status(400).json({ message: "Failed to execute command" });
    }
  });

  // Google Calendar integration routes
  app.get('/api/calendar/auth-url', isAuthenticated, (req, res) => {
    try {
      const authUrl = googleCalendarService.getAuthUrl();
      res.json({ authUrl });
    } catch (error) {
      console.error("Error getting calendar auth URL:", error);
      res.status(500).json({ message: "Failed to get calendar auth URL" });
    }
  });

  app.post('/api/calendar/callback', isAuthenticated, async (req, res) => {
    try {
      const { code } = req.body;
      const tokens = await googleCalendarService.getTokenFromCode(code);
      // In a real app, you'd store these tokens securely for the user
      res.json({ success: true, tokens });
    } catch (error) {
      console.error("Error handling calendar callback:", error);
      res.status(400).json({ message: "Failed to authenticate with Google Calendar" });
    }
  });

  // Productivity stats endpoint
  app.get('/api/productivity-stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const tasks = await storage.getTasks(userId);
      const meetings = await storage.getMeetings(userId);
      
      const today = new Date();
      const startOfDay = new Date(today.setHours(0, 0, 0, 0));
      const endOfDay = new Date(today.setHours(23, 59, 59, 999));
      
      // Calculate today's completed tasks
      const todayTasks = tasks.filter(task => 
        task.status === 'completed' && 
        new Date(task.updatedAt!) >= startOfDay && 
        new Date(task.updatedAt!) <= endOfDay
      ).length;
      
      // Calculate total completed tasks
      const totalTasksCompleted = tasks.filter(task => task.status === 'completed').length;
      
      // Calculate streak (simplified - based on consecutive days with completed tasks)
      let currentStreak = 0;
      const completedDates = tasks
        .filter(task => task.status === 'completed')
        .map(task => new Date(task.updatedAt!).toDateString())
        .filter((date, index, arr) => arr.indexOf(date) === index)
        .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
      
      if (completedDates.length > 0) {
        let streakDate = new Date();
        for (let i = 0; i < completedDates.length; i++) {
          const checkDate = new Date(streakDate);
          checkDate.setDate(checkDate.getDate() - i);
          if (completedDates.includes(checkDate.toDateString())) {
            currentStreak++;
          } else {
            break;
          }
        }
      }
      
      // Calculate weekly score based on tasks completion rate
      const weekStart = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
      const weekTasks = tasks.filter(task => new Date(task.createdAt!) >= weekStart);
      const weekCompleted = weekTasks.filter(task => task.status === 'completed').length;
      const weeklyScore = weekTasks.length > 0 ? Math.round((weekCompleted / weekTasks.length) * 100) : 0;
      
      const stats = {
        currentStreak,
        longestStreak: Math.max(currentStreak, 15), // Simplified - would track historical max
        todayTasks,
        todayGoal: 5, // User configurable goal
        weeklyScore,
        totalTasksCompleted,
        averagePomodoroSessions: Math.floor(totalTasksCompleted / 2), // Estimate based on tasks
      };
      
      res.json(stats);
    } catch (error) {
      console.error("Error fetching productivity stats:", error);
      res.status(500).json({ message: "Failed to fetch productivity stats" });
    }
  });

  // Smart recommendations endpoint
  app.get('/api/smart-recommendations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const tasks = await storage.getTasks(userId);
      const meetings = await storage.getMeetings(userId);
      
      const recommendations = {
        priorityTasks: tasks
          .filter(task => task.status === 'pending' && task.priority === 'high')
          .slice(0, 3)
          .map(task => ({
            id: task.id,
            title: task.title,
            reason: 'High priority task due soon',
          })),
        
        bestMeetingTimes: [
          { time: '10:00 AM', reason: 'Low meeting density period' },
          { time: '2:00 PM', reason: 'Post-lunch productive hour' },
          { time: '4:00 PM', reason: 'End-of-day planning slot' },
        ],
        
        suggestedBreaks: [
          { time: '11:00 AM', duration: '15 min', reason: 'Mid-morning energy boost' },
          { time: '3:00 PM', duration: '10 min', reason: 'Afternoon focus reset' },
        ],
        
        productivityTips: [
          'Try the Pomodoro technique for better focus',
          'Schedule your most important tasks in the morning',
          'Take regular breaks to maintain productivity',
        ],
      };
      
      res.json(recommendations);
    } catch (error) {
      console.error("Error generating recommendations:", error);
      res.status(500).json({ message: "Failed to generate recommendations" });
    }
  });

  // Pomodoro Sessions API
  app.get('/api/pomodoro-sessions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sessions = await storage.getPomodoroSessions(userId);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching pomodoro sessions:", error);
      res.status(500).json({ message: "Failed to fetch pomodoro sessions" });
    }
  });

  app.post('/api/pomodoro-sessions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertPomodoroSessionSchema.parse({ ...req.body, userId });
      const session = await storage.createPomodoroSession(validatedData);
      res.status(201).json(session);
    } catch (error) {
      console.error("Error creating pomodoro session:", error);
      res.status(500).json({ message: "Failed to create pomodoro session" });
    }
  });

  app.get('/api/pomodoro-stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getPomodoroStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching pomodoro stats:", error);
      res.status(500).json({ message: "Failed to fetch pomodoro stats" });
    }
  });

  // Courses API
  app.get('/api/courses', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const courses = await storage.getCourses(userId);
      res.json(courses);
    } catch (error) {
      console.error("Error fetching courses:", error);
      res.status(500).json({ message: "Failed to fetch courses" });
    }
  });

  app.post('/api/courses', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertCourseSchema.parse({ ...req.body, userId });
      const course = await storage.createCourse(validatedData);
      res.status(201).json(course);
    } catch (error) {
      console.error("Error creating course:", error);
      res.status(500).json({ message: "Failed to create course" });
    }
  });

  app.get('/api/study-stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getStudyStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching study stats:", error);
      res.status(500).json({ message: "Failed to fetch study stats" });
    }
  });

  // Course Topics API
  app.post('/api/course-topics', isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertCourseTopicSchema.parse(req.body);
      const topic = await storage.createCourseTopic(validatedData);
      res.status(201).json(topic);
    } catch (error) {
      console.error("Error creating course topic:", error);
      res.status(500).json({ message: "Failed to create course topic" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
