import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  createUser, 
  authenticateUser, 
  getUserById, 
  emailExists, 
 
  attachUser,
  type AuthUser 
} from "./auth";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { googleCalendarService } from "./services/googleCalendar";
import { openAIService } from "./services/openai";
import { prayerTimesService } from "./services/prayerTimes";
import { notificationService } from "./services/notification";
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
import { setupAuth, isAuthenticated } from "./replitAuth";

export async function registerRoutes(app: Express): Promise<Server> {
  // Session configuration
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: 7 * 24 * 60 * 60 * 1000, // 1 week
    tableName: "sessions",
  });

  app.use(session({
    secret: process.env.SESSION_SECRET || 'your-secret-key-change-this-in-production',
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false, // Set to true in production with HTTPS
      maxAge: 7 * 24 * 60 * 60 * 1000, // 1 week
    },
  }));

  // Replit Auth handles user attachment automatically

  // Auth middleware - setup Replit Auth
  await setupAuth(app);

  // Custom Authentication Routes
  
  // Register new user
  app.post('/api/auth/register', async (req, res) => {
    try {
      const { email, password, firstName, lastName } = req.body;

      // Validation
      if (!email || !password || !firstName || !lastName) {
        return res.status(400).json({ 
          error: 'Missing required fields',
          message: 'Email, password, first name, and last name are required' 
        });
      }

      // Check if email already exists
      if (await emailExists(email)) {
        return res.status(409).json({ 
          error: 'Email already exists',
          message: 'An account with this email already exists' 
        });
      }

      // Create user
      const user = await createUser(email, password, firstName, lastName);
      
      res.status(201).json({ 
        message: 'Account created successfully',
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
        }
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ 
        error: 'Registration failed',
        message: 'An error occurred while creating your account' 
      });
    }
  });

  // Sign in user
  app.post('/api/auth/signin', async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ 
          error: 'Missing credentials',
          message: 'Email and password are required' 
        });
      }

      // Authenticate user
      const user = await authenticateUser(email, password);
      if (!user) {
        return res.status(401).json({ 
          error: 'Invalid credentials',
          message: 'Invalid email or password' 
        });
      }

      // Create session
      req.session.userId = user.id;

      res.json({ 
        message: 'Sign in successful',
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          profileImageUrl: user.profileImageUrl,
        }
      });
    } catch (error) {
      console.error('Sign in error:', error);
      res.status(500).json({ 
        error: 'Sign in failed',
        message: 'An error occurred while signing you in' 
      });
    }
  });

  // Sign out user
  app.post('/api/auth/signout', (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        console.error('Sign out error:', err);
        return res.status(500).json({ 
          error: 'Sign out failed',
          message: 'An error occurred while signing you out' 
        });
      }

      res.clearCookie('connect.sid');
      res.json({ message: 'Signed out successfully' });
    });
  });

  // Get current user
  app.get('/api/auth/user', isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ 
        error: 'Failed to fetch user',
        message: "Unable to retrieve user information" 
      });
    }
  });

  // Dashboard data route
  app.get('/api/dashboard', isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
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
        userName: user?.firstName || req.user!.firstName || 'there',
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
  app.get('/api/tasks', isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const tasks = await storage.getTasks(userId);
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });

  app.post('/api/tasks', isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      // Convert date strings to Date objects before validation
      const processedData = { ...req.body, userId };
      if (processedData.dueDate && typeof processedData.dueDate === 'string') {
        processedData.dueDate = new Date(processedData.dueDate);
      }
      const taskData = insertTaskSchema.parse(processedData);
      const task = await storage.createTask(taskData);
      
      // Create notification for new task
      await notificationService.createNotification({
        type: 'task',
        title: 'New Task Created',
        description: `Task "${taskData.title}" has been added to your list.`,
        userId,
        priority: taskData.priority === 'high' ? 'high' : 'medium',
        actionUrl: '/tasks',
        actionText: 'View Tasks',
        relatedEntityId: task.id,
        relatedEntityType: 'task',
        source: 'system'
      });
      
      res.json(task);
    } catch (error) {
      console.error("Error creating task:", error);
      res.status(400).json({ message: "Failed to create task" });
    }
  });

  // Smart task prioritization
  app.post('/api/tasks/smart-prioritize', isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const tasks = await storage.getTasks(userId);
      
      // AI-powered prioritization logic
      const prioritizedTasks = tasks.map(task => {
        let priorityScore = 0;
        
        // Due date urgency
        if (task.dueDate) {
          const daysUntilDue = Math.ceil((new Date(task.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
          if (daysUntilDue <= 1) priorityScore += 50;
          else if (daysUntilDue <= 3) priorityScore += 30;
          else if (daysUntilDue <= 7) priorityScore += 15;
        }
        
        // Current priority weight
        if (task.priority === 'high') priorityScore += 30;
        else if (task.priority === 'medium') priorityScore += 15;
        
        // Task age (older tasks get higher priority)
        const daysSinceCreated = Math.ceil((Date.now() - new Date(task.createdAt).getTime()) / (1000 * 60 * 60 * 24));
        priorityScore += Math.min(daysSinceCreated, 10);
        
        // Estimated duration (shorter tasks get slight boost)
        if (task.estimatedDuration && task.estimatedDuration <= 30) priorityScore += 5;
        
        return { ...task, priorityScore };
      });
      
      // Update tasks with new priorities
      const updates = prioritizedTasks
        .sort((a, b) => b.priorityScore - a.priorityScore)
        .map((task, index) => ({
          id: task.id,
          priority: index < Math.ceil(tasks.length * 0.3) ? 'high' : 
                   index < Math.ceil(tasks.length * 0.7) ? 'medium' : 'low',
          sortOrder: index
        }));
      
      // Apply updates
      await Promise.all(updates.map(update => 
        storage.updateTask(update.id, { priority: update.priority, sortOrder: update.sortOrder })
      ));
      
      res.json({ 
        message: 'Tasks re-prioritized using AI',
        updatedCount: updates.length,
        recommendations: prioritizedTasks.slice(0, 5).map(t => ({
          title: t.title,
          reason: `Priority score: ${t.priorityScore}`,
          newPriority: updates.find(u => u.id === t.id)?.priority
        }))
      });
    } catch (error) {
      console.error("Error in smart prioritization:", error);
      res.status(500).json({ message: "Failed to prioritize tasks" });
    }
  });

  // Smart task scheduling
  app.post('/api/tasks/smart-schedule', isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const tasks = await storage.getTasks(userId).then(tasks => 
        tasks.filter(t => t.status !== 'completed' && !t.dueDate)
      );
      
      if (tasks.length === 0) {
        return res.json({ message: 'No tasks to schedule', updatedCount: 0 });
      }
      
      // Smart scheduling logic
      const today = new Date();
      const updates = tasks.map((task, index) => {
        let daysToAdd = 1; // Default: tomorrow
        
        // Priority-based scheduling
        if (task.priority === 'high') daysToAdd = 1;
        else if (task.priority === 'medium') daysToAdd = 3;
        else daysToAdd = 7;
        
        // Workload distribution
        const baseDate = new Date(today);
        baseDate.setDate(today.getDate() + daysToAdd + Math.floor(index / 3));
        
        // Skip weekends for work tasks
        if (task.category === 'work' && (baseDate.getDay() === 0 || baseDate.getDay() === 6)) {
          baseDate.setDate(baseDate.getDate() + (baseDate.getDay() === 0 ? 1 : 2));
        }
        
        return {
          id: task.id,
          dueDate: baseDate
        };
      });
      
      // Apply updates
      await Promise.all(updates.map(update => 
        storage.updateTask(update.id, { dueDate: update.dueDate })
      ));
      
      res.json({ 
        message: 'Smart scheduling applied',
        updatedCount: updates.length,
        nextActions: tasks.slice(0, 3).map(t => t.title)
      });
    } catch (error) {
      console.error("Error in smart scheduling:", error);
      res.status(500).json({ message: "Failed to schedule tasks" });
    }
  });

  // Get smart task recommendations
  app.get('/api/tasks/recommendations', isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const tasks = await storage.getTasks(userId);
      
      const recommendations = [];
      
      // Only provide recommendations if there are tasks
      if (tasks.length === 0) {
        return res.json({ recommendations: [] });
      }
      
      // Based on time of day
      const hour = new Date().getHours();
      if (hour >= 9 && hour <= 11) {
        const highPriorityTasks = tasks.filter(t => t.priority === 'high' && t.status === 'pending');
        if (highPriorityTasks.length > 0) {
          recommendations.push({
            type: 'optimal_time',
            title: 'Peak productivity time',
            description: 'Focus on high-priority tasks during your morning energy boost',
            tasks: highPriorityTasks.slice(0, 3).map(t => ({ id: t.id, title: t.title })),
            icon: 'sun'
          });
        }
      }
      
      // Quick wins
      const quickTasks = tasks.filter(t => 
        t.status === 'pending' && 
        t.estimatedDuration && 
        t.estimatedDuration <= 15
      );
      if (quickTasks.length > 0) {
        recommendations.push({
          type: 'quick_wins',
          title: 'Quick wins available',
          description: 'Knock out these short tasks to build momentum',
          tasks: quickTasks.slice(0, 3).map(t => ({ 
            id: t.id, 
            title: t.title, 
            duration: t.estimatedDuration 
          })),
          icon: 'zap'
        });
      }
      
      // Overdue tasks
      const overdueTasks = tasks.filter(t => 
        t.dueDate && 
        new Date(t.dueDate) < new Date() && 
        t.status !== 'completed'
      );
      if (overdueTasks.length > 0) {
        recommendations.push({
          type: 'urgent',
          title: 'Overdue items need attention',
          description: 'These tasks are past their deadlines',
          tasks: overdueTasks.slice(0, 3).map(t => ({ 
            id: t.id, 
            title: t.title, 
            dueDate: t.dueDate 
          })),
          icon: 'alert-circle'
        });
      }
      
      // Category focus (only if there are enough pending tasks)
      const pendingTasks = tasks.filter(t => t.status === 'pending');
      if (pendingTasks.length >= 3) {
        const categoryBreakdown = pendingTasks.reduce((acc, task) => {
          const cat = task.category || 'uncategorized';
          if (!acc[cat]) acc[cat] = [];
          acc[cat].push(task);
          return acc;
        }, {} as Record<string, any[]>);
        
        const largestCategory = Object.entries(categoryBreakdown)
          .sort(([,a], [,b]) => b.length - a.length)[0];
        
        if (largestCategory && largestCategory[1].length >= 3) {
          recommendations.push({
            type: 'focus_session',
            title: `Focus on ${largestCategory[0]} tasks`,
            description: `You have ${largestCategory[1].length} pending ${largestCategory[0]} tasks`,
            tasks: largestCategory[1].slice(0, 3).map(t => ({ id: t.id, title: t.title })),
            icon: 'target'
          });
        }
      }
      
      res.json({ recommendations });
    } catch (error) {
      console.error("Error fetching task recommendations:", error);
      res.status(500).json({ message: "Failed to fetch recommendations" });
    }
  });

  // Get smart task insights
  app.get('/api/tasks/insights', isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const tasks = await storage.getTasks(userId);
      
      // Calculate insights
      const totalTasks = tasks.length;
      const completedTasks = tasks.filter(t => t.status === 'completed').length;
      const overdueTasks = tasks.filter(t => 
        t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'completed'
      ).length;
      
      const categoryBreakdown = totalTasks > 0 ? tasks.reduce((acc, task) => {
        const cat = task.category || 'uncategorized';
        if (!acc[cat]) acc[cat] = { total: 0, completed: 0 };
        acc[cat].total++;
        if (task.status === 'completed') acc[cat].completed++;
        return acc;
      }, {} as Record<string, { total: number; completed: number }>) : {};
      
      const tasksWithDuration = tasks.filter(t => t.actualDuration && t.actualDuration > 0);
      const averageCompletionTime = tasksWithDuration.length > 0 
        ? tasksWithDuration.reduce((sum, t) => sum + (t.actualDuration || 0), 0) / tasksWithDuration.length
        : 0;
      
      // Smart recommendations (only generate if there are tasks)
      const recommendations = [];
      
      if (totalTasks === 0) {
        // No recommendations if no tasks exist
      } else {
        if (overdueTasks > 0) {
          recommendations.push({
            type: 'urgent',
            title: `${overdueTasks} overdue tasks need attention`,
            action: 'Review and reschedule overdue tasks',
            priority: 'high'
          });
        }
        
        if (totalTasks >= 3 && completedTasks / totalTasks < 0.7) {
          recommendations.push({
            type: 'productivity',
            title: 'Consider breaking down large tasks',
            action: 'Split complex tasks into smaller, manageable subtasks',
            priority: 'medium'
          });
        }
        
        const upcomingDeadlines = tasks.filter(t => {
          if (!t.dueDate || t.status === 'completed') return false;
          const daysUntil = Math.ceil((new Date(t.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
          return daysUntil <= 3 && daysUntil >= 0;
        });
        
        if (upcomingDeadlines.length > 0) {
          recommendations.push({
            type: 'deadline',
            title: `${upcomingDeadlines.length} tasks due soon`,
            action: 'Focus on upcoming deadlines this week',
            priority: 'high'
          });
        }
      }
      
      const upcomingDeadlines = totalTasks > 0 ? tasks.filter(t => {
        if (!t.dueDate || t.status === 'completed') return false;
        const daysUntil = Math.ceil((new Date(t.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
        return daysUntil <= 3 && daysUntil >= 0;
      }) : [];

      res.json({
        totalTasks,
        completedTasks,
        completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
        overdueTasks,
        categoryBreakdown,
        averageCompletionTime: Math.round(averageCompletionTime),
        recommendations,
        upcomingDeadlines: upcomingDeadlines.map(t => ({
          id: t.id,
          title: t.title,
          dueDate: t.dueDate,
          priority: t.priority
        }))
      });
    } catch (error) {
      console.error("Error fetching task insights:", error);
      res.status(500).json({ message: "Failed to fetch insights" });
    }
  });

  app.patch('/api/tasks/:id', isAuthenticated, async (req, res) => {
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

  app.delete('/api/tasks/:id', isAuthenticated, async (req, res) => {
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
  app.get('/api/meetings', isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const meetings = await storage.getMeetings(userId);
      res.json(meetings);
    } catch (error) {
      console.error("Error fetching meetings:", error);
      res.status(500).json({ message: "Failed to fetch meetings" });
    }
  });

  app.post('/api/meetings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      // Convert date strings to Date objects before validation
      const processedData = { ...req.body, userId };
      if (processedData.startTime && typeof processedData.startTime === 'string') {
        processedData.startTime = new Date(processedData.startTime);
      }
      if (processedData.endTime && typeof processedData.endTime === 'string') {
        processedData.endTime = new Date(processedData.endTime);
      }
      if (processedData.reminderTime && typeof processedData.reminderTime === 'string') {
        processedData.reminderTime = new Date(processedData.reminderTime);
      }
      
      const meetingData = insertMeetingSchema.parse(processedData);
      const meeting = await storage.createMeeting(meetingData);
      
      // Create notification for new meeting
      await notificationService.createNotification({
        type: 'meeting',
        title: 'New Meeting Scheduled',
        description: `Meeting "${meetingData.title}" has been scheduled.`,
        userId,
        priority: 'medium',
        actionUrl: '/meetings',
        actionText: 'View Meeting',
        relatedEntityId: meeting.id,
        relatedEntityType: 'meeting',
        source: 'system'
      });
      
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
      const userId = (req.user as any)?.claims?.sub;
      const reminders = await storage.getReminders(userId);
      res.json(reminders);
    } catch (error) {
      console.error("Error fetching reminders:", error);
      res.status(500).json({ message: "Failed to fetch reminders" });
    }
  });

  app.post('/api/reminders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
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
      const userId = (req.user as any)?.claims?.sub;
      const notes = await storage.getNotes(userId);
      res.json(notes);
    } catch (error) {
      console.error("Error fetching notes:", error);
      res.status(500).json({ message: "Failed to fetch notes" });
    }
  });

  app.post('/api/notes', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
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
      const userId = (req.user as any)?.claims?.sub;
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
      const userId = (req.user as any)?.claims?.sub;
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
      const userId = (req.user as any)?.claims?.sub;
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
      const userId = (req.user as any)?.claims?.sub;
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
      const userId = (req.user as any)?.claims?.sub;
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
      const userId = (req.user as any)?.claims?.sub;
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
      const userId = (req.user as any)?.claims?.sub;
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
      const userId = (req.user as any)?.claims?.sub;
      const sessions = await storage.getPomodoroSessions(userId);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching pomodoro sessions:", error);
      res.status(500).json({ message: "Failed to fetch pomodoro sessions" });
    }
  });

  app.post('/api/pomodoro-sessions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const sessionData = {
        ...req.body,
        userId,
        startTime: new Date(),
        isCompleted: false,
        wasInterrupted: false
      };
      const validatedData = insertPomodoroSessionSchema.parse(sessionData);
      const session = await storage.createPomodoroSession(validatedData);
      res.status(201).json(session);
    } catch (error) {
      console.error("Error creating pomodoro session:", error);
      res.status(500).json({ message: "Failed to create pomodoro session" });
    }
  });

  app.patch('/api/pomodoro-sessions/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      // If completing the session, set endTime and calculate actualDuration
      if (updates.isCompleted && !updates.endTime) {
        updates.endTime = new Date();
      }
      
      const session = await storage.updatePomodoroSession(id, updates);
      res.json(session);
    } catch (error) {
      console.error("Error updating pomodoro session:", error);
      res.status(500).json({ message: "Failed to update pomodoro session" });
    }
  });

  app.get('/api/pomodoro-stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const stats = await storage.getPomodoroStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching pomodoro stats:", error);
      res.status(500).json({ message: "Failed to fetch pomodoro stats" });
    }
  });

  // Get today's sessions for quick access
  app.get('/api/pomodoro/today', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const sessions = await storage.getPomodoroSessions(userId);
      const today = new Date().toISOString().split('T')[0];
      const todaySessions = sessions.filter(session => 
        session.startTime.toISOString().startsWith(today)
      );
      res.json(todaySessions);
    } catch (error) {
      console.error("Error fetching today's pomodoro sessions:", error);
      res.status(500).json({ message: "Failed to fetch today's sessions" });
    }
  });

  // Smart recommendations for next pomodoro session
  app.get('/api/pomodoro/recommendations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const tasks = await storage.getTasks(userId);
      const sessions = await storage.getPomodoroSessions(userId);
      
      // Filter pending/in-progress tasks
      const availableTasks = tasks.filter(task => 
        task.status === 'pending' || task.status === 'in_progress'
      );
      
      // Sort by priority and creation date
      const sortedTasks = availableTasks.sort((a, b) => {
        const priorityOrder = { 'high': 3, 'medium': 2, 'low': 1 };
        const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
        if (priorityDiff !== 0) return priorityDiff;
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      });

      // Get recent session stats for smart duration recommendations
      const recentSessions = sessions.slice(-10);
      const avgDuration = recentSessions.length > 0 
        ? Math.round(recentSessions.reduce((sum, s) => sum + s.duration, 0) / recentSessions.length)
        : 25;

      const recommendations = {
        suggestedTask: sortedTasks[0] || null,
        suggestedDuration: avgDuration,
        availableTasks: sortedTasks.slice(0, 5),
        nextBreakRecommended: sessions.filter(s => 
          s.startTime.toISOString().startsWith(new Date().toISOString().split('T')[0]) &&
          s.isCompleted
        ).length % 4 === 3, // Recommend break after every 4 sessions
      };
      
      res.json(recommendations);
    } catch (error) {
      console.error("Error generating pomodoro recommendations:", error);
      res.status(500).json({ message: "Failed to generate recommendations" });
    }
  });

  // Courses API
  app.get('/api/courses', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const courses = await storage.getCourses(userId);
      res.json(courses);
    } catch (error) {
      console.error("Error fetching courses:", error);
      res.status(500).json({ message: "Failed to fetch courses" });
    }
  });

  app.post('/api/courses', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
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
      const userId = (req.user as any)?.claims?.sub;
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

  // Analytics endpoints for Insights Dashboard
  app.get('/api/analytics/productivity', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const timeRange = req.query.timeRange || 'week';
      
      // Calculate date range based on timeRange parameter
      const now = new Date();
      let startDate: Date, endDate: Date = now;
      
      switch (timeRange) {
        case 'today':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          break;
        case 'week':
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case 'month':
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
        case 'quarter':
          startDate = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
          break;
        default:
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      }

      // Get all tasks and related data for the time period
      const tasks = await storage.getTasks(userId);
      const meetings = await storage.getMeetings(userId);
      const notes = await storage.getNotes(userId);
      const pomodoroSessions = await storage.getPomodoroSessions(userId);

      // Filter data by date range
      const filteredTasks = tasks.filter(task => 
        (!task.dueDate || new Date(task.dueDate) >= startDate) && 
        (!task.dueDate || new Date(task.dueDate) <= endDate)
      );
      const filteredMeetings = meetings.filter(meeting => 
        meeting.startTime && new Date(meeting.startTime) >= startDate && 
        new Date(meeting.startTime) <= endDate
      );
      const filteredNotes = notes.filter(note => 
        note.createdAt && new Date(note.createdAt) >= startDate && 
        new Date(note.createdAt) <= endDate
      );
      const filteredPomodoro = pomodoroSessions.filter(session => 
        session.startTime && new Date(session.startTime) >= startDate && 
        new Date(session.startTime) <= endDate
      );

      // Calculate metrics
      const completedTasks = filteredTasks.filter(task => task.status === 'completed');
      const totalTasks = filteredTasks.length;
      const completionRate = totalTasks > 0 ? (completedTasks.length / totalTasks) * 100 : 0;
      
      // Calculate average completion time (mock calculation)
      const averageCompletionTime = completedTasks.length > 0 ? 2.5 : 0;
      
      // Calculate focus time from pomodoro sessions
      const focusTime = filteredPomodoro.reduce((total, session) => {
        return total + (session.duration || 25);
      }, 0) / 60; // Convert to hours
      
      // Calculate productivity score based on various factors
      const productivityScore = Math.min(10, Math.max(1, 
        (completionRate * 0.4) / 10 + 
        (Math.min(focusTime, 8) * 0.3) + 
        (Math.min(filteredMeetings.length, 5) * 0.2) + 
        (Math.min(filteredNotes.length, 10) * 0.1)
      ));

      const metrics = {
        tasksCompleted: completedTasks.length,
        tasksCreated: totalTasks,
        completionRate: Math.round(completionRate * 10) / 10,
        averageCompletionTime,
        productivityScore: Math.round(productivityScore * 10) / 10,
        focusTime: Math.round(focusTime * 10) / 10,
        meetings: filteredMeetings.length,
        notes: filteredNotes.length,
        pomodoroSessions: filteredPomodoro.length,
      };

      res.json(metrics);
    } catch (error) {
      console.error("Error fetching productivity analytics:", error);
      res.status(500).json({ message: "Failed to fetch productivity analytics" });
    }
  });

  app.get('/api/analytics/time', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const timeRange = req.query.timeRange || 'week';

      // Calculate date range
      const now = new Date();
      let startDate: Date, endDate: Date = now;
      
      switch (timeRange) {
        case 'today':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          break;
        case 'week':
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case 'month':
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
        case 'quarter':
          startDate = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
          break;
        default:
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      }

      // Get user data for real analytics
      const tasks = await storage.getTasks(userId);
      const meetings = await storage.getMeetings(userId);
      const notes = await storage.getNotes(userId);

      // Calculate hourly distribution from actual data
      const hourlyDistribution = Array.from({ length: 24 }, (_, hour) => {
        const tasksInHour = tasks.filter(task => {
          if (!task.dueDate) return false;
          const taskDate = new Date(task.dueDate);
          return taskDate.getHours() === hour && taskDate >= startDate && taskDate <= endDate;
        }).length;
        
        const meetingsInHour = meetings.filter(meeting => {
          if (!meeting.startTime) return false;
          const meetingDate = new Date(meeting.startTime);
          return meetingDate.getHours() === hour && meetingDate >= startDate && meetingDate <= endDate;
        }).length;
        
        const notesInHour = notes.filter(note => {
          if (!note.createdAt) return false;
          const noteDate = new Date(note.createdAt);
          return noteDate.getHours() === hour && noteDate >= startDate && noteDate <= endDate;
        }).length;
        
        return { hour, tasks: tasksInHour, meetings: meetingsInHour, notes: notesInHour };
      }).filter(item => item.tasks > 0 || item.meetings > 0 || item.notes > 0);

      // Calculate daily trends from actual data
      const dailyTrends = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
        
        const dayTasks = tasks.filter(task => 
          task.dueDate && new Date(task.dueDate) >= dayStart && new Date(task.dueDate) < dayEnd
        );
        const completedTasks = dayTasks.filter(task => task.status === 'completed');
        
        const productivity = dayTasks.length > 0 ? (completedTasks.length / dayTasks.length) * 100 : 0;
        const burnoutRisk = Math.max(0, Math.min(100, 100 - productivity + (dayTasks.length > 10 ? 20 : 0)));
        
        dailyTrends.push({
          date: date.toISOString().split('T')[0],
          productivity: Math.round(productivity),
          burnoutRisk: Math.round(burnoutRisk)
        });
      }

      // Calculate weekly comparison
      const thisWeekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const lastWeekStart = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
      const twoWeeksStart = new Date(now.getTime() - 21 * 24 * 60 * 60 * 1000);
      
      const thisWeekTasks = tasks.filter(task => 
        task.dueDate && new Date(task.dueDate) >= thisWeekStart
      );
      const lastWeekTasks = tasks.filter(task => 
        task.dueDate && new Date(task.dueDate) >= lastWeekStart && new Date(task.dueDate) < thisWeekStart
      );
      const twoWeeksAgoTasks = tasks.filter(task => 
        task.dueDate && new Date(task.dueDate) >= twoWeeksStart && new Date(task.dueDate) < lastWeekStart
      );
      
      const weeklyComparison = [
        { 
          week: 'This Week', 
          completed: thisWeekTasks.filter(t => t.status === 'completed').length, 
          created: thisWeekTasks.length 
        },
        { 
          week: 'Last Week', 
          completed: lastWeekTasks.filter(t => t.status === 'completed').length, 
          created: lastWeekTasks.length 
        },
        { 
          week: '2 Weeks Ago', 
          completed: twoWeeksAgoTasks.filter(t => t.status === 'completed').length, 
          created: twoWeeksAgoTasks.length 
        },
      ];

      // Calculate category breakdown from tasks
      const categoryTotals = tasks.reduce((acc, task) => {
        const category = task.category || 'Uncategorized';
        acc[category] = (acc[category] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      const totalTasks = tasks.length;
      const categoryBreakdown = Object.entries(categoryTotals)
        .map(([category, count]) => ({
          category,
          time: count * 30, // Estimated 30 minutes per task
          percentage: totalTasks > 0 ? Math.round((count / totalTasks) * 100) : 0
        }))
        .sort((a, b) => b.time - a.time)
        .slice(0, 6); // Top 6 categories

      const timeAnalytics = {
        hourlyDistribution,
        dailyTrends,
        weeklyComparison,
        categoryBreakdown,
      };

      res.json(timeAnalytics);
    } catch (error) {
      console.error("Error fetching time analytics:", error);
      res.status(500).json({ message: "Failed to fetch time analytics" });
    }
  });

  app.get('/api/analytics/ai-insights', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      
      // Mock AI insights - in a real app, this would be generated by AI analysis
      const aiInsights = {
        recommendations: [
          {
            id: '1',
            type: 'optimization',
            title: 'Peak Productivity Window Detected',
            description: 'Your highest productivity occurs between 10-11 AM. Schedule complex tasks during this time.',
            impact: 'high',
            action: 'Block 10-11 AM for deep work',
          },
          {
            id: '2',
            type: 'warning',
            title: 'Increasing Meeting Load',
            description: 'Your meeting time has increased 40% this week, potentially affecting deep work.',
            impact: 'medium',
            action: 'Review and consolidate meetings',
          },
          {
            id: '3',
            type: 'suggestion',
            title: 'Note-Taking Opportunity',
            description: 'Meetings without notes have 60% less follow-up completion. Consider taking notes.',
            impact: 'medium',
            action: 'Enable meeting note templates',
          },
        ],
        burnoutRisk: 25,
        peakHours: [
          { hour: 10, productivity: 95 },
          { hour: 15, productivity: 88 },
          { hour: 11, productivity: 85 },
        ],
        nextBestActions: [
          { action: 'Complete high-priority development tasks', priority: 1, reason: 'Peak productivity time approaching' },
          { action: 'Schedule team standup meeting', priority: 2, reason: 'Best collaboration window' },
          { action: 'Review and plan tomorrow\'s priorities', priority: 3, reason: 'End-of-day optimization' },
        ],
        optimizedSchedule: [
          { time: '09:00', activity: 'Email review and quick responses', reason: 'Low cognitive load start' },
          { time: '10:00', activity: 'Deep work on complex tasks', reason: 'Peak productivity window' },
          { time: '14:00', activity: 'Meetings and collaboration', reason: 'Post-lunch social energy' },
          { time: '16:00', activity: 'Administrative tasks and planning', reason: 'Declining focus period' },
        ],
      };

      res.json(aiInsights);
    } catch (error) {
      console.error("Error fetching AI insights:", error);
      res.status(500).json({ message: "Failed to fetch AI insights" });
    }
  });

  // Notification Routes
  app.get('/api/notifications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const { type, priority, isRead, limit } = req.query;
      
      const filters: any = {};
      if (type) filters.type = type;
      if (priority) filters.priority = priority;
      if (isRead !== undefined) filters.isRead = isRead === 'true';
      if (limit) filters.limit = parseInt(limit);

      const notifications = await notificationService.getNotifications(userId, filters);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.get('/api/notifications/counts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const counts = await notificationService.getNotificationCounts(userId);
      res.json(counts);
    } catch (error) {
      console.error("Error fetching notification counts:", error);
      res.status(500).json({ message: "Failed to fetch notification counts" });
    }
  });

  app.patch('/api/notifications/:id/read', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const { id } = req.params;
      
      await notificationService.markAsRead(id, userId);
      res.json({ message: "Notification marked as read" });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  app.patch('/api/notifications/read-all', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      
      await notificationService.markAllAsRead(userId);
      res.json({ message: "All notifications marked as read" });
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
      res.status(500).json({ message: "Failed to mark all notifications as read" });
    }
  });

  app.delete('/api/notifications/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const { id } = req.params;
      
      await notificationService.deleteNotification(id, userId);
      res.json({ message: "Notification deleted" });
    } catch (error) {
      console.error("Error deleting notification:", error);
      res.status(500).json({ message: "Failed to delete notification" });
    }
  });

  app.get('/api/notifications/preferences', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const preferences = await notificationService.getUserPreferences(userId);
      res.json(preferences);
    } catch (error) {
      console.error("Error fetching notification preferences:", error);
      res.status(500).json({ message: "Failed to fetch notification preferences" });
    }
  });

  app.patch('/api/notifications/preferences', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const updates = req.body;
      
      const preferences = await notificationService.updatePreferences(userId, updates);
      res.json(preferences);
    } catch (error) {
      console.error("Error updating notification preferences:", error);
      res.status(500).json({ message: "Failed to update notification preferences" });
    }
  });

  // Create sample notifications for testing
  app.post('/api/notifications/seed', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      
      const sampleNotifications = [
        {
          type: 'system' as const,
          title: 'Welcome to OneFlow!',
          description: 'Your productivity platform is ready. Explore all the features to maximize your workflow.',
          userId,
          priority: 'medium' as const,
          actionText: 'Get Started',
          actionUrl: '/dashboard',
          source: 'system'
        },
        {
          type: 'task' as const,
          title: 'Task Reminder',
          description: 'You have 3 pending tasks that need attention.',
          userId,
          priority: 'high' as const,
          actionText: 'View Tasks',
          actionUrl: '/tasks',
          source: 'system'
        },
        {
          type: 'meeting' as const,
          title: 'Upcoming Meeting',
          description: 'Your meeting with the development team starts in 30 minutes.',
          userId,
          priority: 'high' as const,
          actionText: 'Join Meeting',
          actionUrl: '/meetings',
          source: 'calendar'
        },
        {
          type: 'habit' as const,
          title: 'Daily Habit Check',
          description: 'Don\'t forget to complete your daily reading habit!',
          userId,
          priority: 'medium' as const,
          actionText: 'Mark Complete',
          actionUrl: '/habits',
          source: 'habit_tracker'
        },
        {
          type: 'reminder' as const,
          title: 'Weekly Review',
          description: 'Time for your weekly productivity review and planning session.',
          userId,
          priority: 'low' as const,
          actionText: 'Start Review',
          actionUrl: '/insights',
          source: 'system'
        }
      ];

      const createdNotifications = [];
      for (const notification of sampleNotifications) {
        const created = await notificationService.createNotification(notification);
        createdNotifications.push(created);
      }

      res.json({ message: "Sample notifications created", count: createdNotifications.length });
    } catch (error) {
      console.error("Error creating sample notifications:", error);
      res.status(500).json({ message: "Failed to create sample notifications" });
    }
  });

  app.get('/api/analytics/streaks', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      
      // Mock streak data - in a real app, this would be calculated from user activity
      const streaks = [
        { current: 12, longest: 18, type: 'Daily Tasks', lastActive: '2024-01-05' },
        { current: 5, longest: 8, type: 'Meeting Notes', lastActive: '2024-01-05' },
        { current: 23, longest: 23, type: 'Pomodoro Sessions', lastActive: '2024-01-05' },
      ];

      res.json(streaks);
    } catch (error) {
      console.error("Error fetching streak data:", error);
      res.status(500).json({ message: "Failed to fetch streak data" });
    }
  });

  // Nutrition API Routes
  app.get('/api/nutrition/goals', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      // Return mock data for now
      res.json({
        id: '1',
        userId,
        goalType: 'maintenance',
        targetCalories: 2000,
        targetProtein: 150,
        targetCarbs: 200,
        targetFat: 65,
        currentWeight: 70.0,
        targetWeight: 68.0,
        height: 175.0,
        age: 30,
        gender: 'male',
        activityLevel: 'moderate'
      });
    } catch (error) {
      console.error('Error fetching nutrition goals:', error);
      res.status(500).json({ error: 'Failed to fetch nutrition goals' });
    }
  });

  app.get('/api/nutrition/daily-summary', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const date = req.query.date as string || new Date().toISOString().split('T')[0];
      
      // Return mock daily summary data
      res.json({
        date,
        totalCalories: 1650,
        totalProtein: 120,
        totalCarbs: 180,
        totalFat: 55,
        targetCalories: 2000,
        targetProtein: 150,
        targetCarbs: 200,
        targetFat: 65
      });
    } catch (error) {
      console.error('Error fetching daily summary:', error);
      res.status(500).json({ error: 'Failed to fetch daily summary' });
    }
  });

  app.get('/api/nutrition/meals', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      
      // Return mock meals data
      res.json([
        {
          id: '1',
          userId,
          name: 'Greek Yogurt with Berries',
          description: 'Protein-rich breakfast with antioxidants',
          calories: 250,
          protein: 20,
          carbs: 25,
          fat: 8,
          fiber: 4,
          portionSize: 200,
          mealType: 'breakfast',
          isFavorite: true,
          tags: ['high-protein', 'quick']
        },
        {
          id: '2',
          userId,
          name: 'Grilled Chicken Salad',
          description: 'Lean protein with mixed vegetables',
          calories: 350,
          protein: 35,
          carbs: 15,
          fat: 12,
          fiber: 8,
          portionSize: 300,
          mealType: 'lunch',
          isFavorite: false,
          tags: ['low-carb', 'healthy']
        }
      ]);
    } catch (error) {
      console.error('Error fetching meals:', error);
      res.status(500).json({ error: 'Failed to fetch meals' });
    }
  });

  app.get('/api/nutrition/logs/:date', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const { date } = req.params;
      
      // Return mock nutrition logs
      res.json([
        {
          id: '1',
          userId,
          mealId: '1',
          logDate: date,
          quantity: 1.0,
          actualCalories: 250,
          actualProtein: 20,
          actualCarbs: 25,
          actualFat: 8,
          mealTime: '08:30'
        }
      ]);
    } catch (error) {
      console.error('Error fetching nutrition logs:', error);
      res.status(500).json({ error: 'Failed to fetch nutrition logs' });
    }
  });

  // Fitness API Routes
  app.get('/api/fitness/workout-templates', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      
      // Return mock workout templates
      res.json([
        {
          id: '1',
          userId,
          name: 'Push Day',
          description: 'Chest, shoulders, and triceps workout',
          category: 'strength',
          estimatedDuration: 75,
          difficulty: 'intermediate',
          muscleGroups: ['chest', 'shoulders', 'arms'],
          exercises: [
            {
              exerciseId: '1',
              exerciseName: 'Bench Press',
              sets: 4,
              reps: 8,
              weight: 80,
              restTime: 120
            },
            {
              exerciseId: '2', 
              exerciseName: 'Shoulder Press',
              sets: 3,
              reps: 10,
              weight: 25,
              restTime: 90
            }
          ],
          usageCount: 5,
          tags: ['strength', 'upper-body']
        },
        {
          id: '2',
          userId,
          name: 'Full Body Circuit',
          description: 'High-intensity full body workout',
          category: 'mixed',
          estimatedDuration: 45,
          difficulty: 'beginner',
          muscleGroups: ['full-body'],
          exercises: [
            {
              exerciseId: '3',
              exerciseName: 'Burpees',
              sets: 3,
              reps: 10,
              restTime: 60
            }
          ],
          usageCount: 12,
          tags: ['cardio', 'hiit']
        }
      ]);
    } catch (error) {
      console.error('Error fetching workout templates:', error);
      res.status(500).json({ error: 'Failed to fetch workout templates' });
    }
  });

  app.get('/api/fitness/exercises', isAuthenticated, async (req: any, res) => {
    try {
      // Return mock exercises
      res.json([
        {
          id: '1',
          name: 'Bench Press',
          description: 'Chest exercise using barbell',
          categoryId: '1',
          muscleGroups: ['chest', 'shoulders', 'arms'],
          equipment: ['barbell', 'bench'],
          difficulty: 'intermediate',
          instructions: 'Lie on bench, grip bar with hands wider than shoulders...',
          caloriesPerMinute: 8,
          isCardio: false,
          tags: ['compound', 'strength']
        },
        {
          id: '2',
          name: 'Push-ups',
          description: 'Bodyweight chest exercise',
          categoryId: '1',
          muscleGroups: ['chest', 'shoulders', 'arms'],
          equipment: ['bodyweight'],
          difficulty: 'beginner',
          instructions: 'Start in plank position, lower body to ground...',
          caloriesPerMinute: 6,
          isCardio: false,
          tags: ['bodyweight', 'compound']
        },
        {
          id: '3',
          name: 'Running',
          description: 'Cardiovascular exercise',
          categoryId: '2',
          muscleGroups: ['legs', 'core'],
          equipment: ['none'],
          difficulty: 'beginner',
          instructions: 'Maintain steady pace, land midfoot...',
          caloriesPerMinute: 12,
          isCardio: true,
          tags: ['cardio', 'endurance']
        }
      ]);
    } catch (error) {
      console.error('Error fetching exercises:', error);
      res.status(500).json({ error: 'Failed to fetch exercises' });
    }
  });

  app.get('/api/fitness/workout-sessions/:date', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const { date } = req.params;
      
      // Return mock workout sessions
      res.json([
        {
          id: '1',
          userId,
          templateId: '1',
          name: 'Morning Push Session',
          sessionDate: date,
          startTime: new Date().toISOString(),
          duration: 65,
          totalVolume: 2400,
          caloriesBurned: 380,
          rating: 4,
          isCompleted: true
        }
      ]);
    } catch (error) {
      console.error('Error fetching workout sessions:', error);
      res.status(500).json({ error: 'Failed to fetch workout sessions' });
    }
  });

  app.get('/api/fitness/goals', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      
      // Return mock fitness goals
      res.json([
        {
          id: '1',
          userId,
          goalType: 'strength',
          title: 'Bench Press 100kg',
          description: 'Increase bench press to 100kg',
          targetValue: 100,
          currentValue: 80,
          unit: 'kg',
          targetDate: '2025-12-31',
          isAchieved: false,
          priority: 'high',
          category: 'strength',
          exerciseId: '1'
        },
        {
          id: '2',
          userId,
          goalType: 'endurance',
          title: 'Run 10k in 45 minutes',
          description: 'Improve 10k running time',
          targetValue: 45,
          currentValue: 52,
          unit: 'minutes',
          targetDate: '2025-10-01',
          isAchieved: false,
          priority: 'medium',
          category: 'cardio',
          exerciseId: '3'
        }
      ]);
    } catch (error) {
      console.error('Error fetching fitness goals:', error);
      res.status(500).json({ error: 'Failed to fetch fitness goals' });
    }
  });

  app.get('/api/fitness/weekly-stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      
      // Return mock weekly stats
      res.json({
        workoutsCompleted: 4,
        totalVolume: 8500,
        caloriesBurned: 1420,
        avgDuration: 62
      });
    } catch (error) {
      console.error('Error fetching weekly stats:', error);
      res.status(500).json({ error: 'Failed to fetch weekly stats' });
    }
  });

  // Financial Management Routes
  
  // Financial Accounts
  app.get('/api/financial/accounts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const accounts = await storage.getFinancialAccounts(userId);
      res.json(accounts);
    } catch (error) {
      console.error('Error fetching financial accounts:', error);
      res.status(500).json({ error: 'Failed to fetch financial accounts' });
    }
  });

  app.post('/api/financial/accounts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const accountData = { ...req.body, userId };
      const account = await storage.createFinancialAccount(accountData);
      res.json(account);
    } catch (error) {
      console.error('Error creating financial account:', error);
      res.status(400).json({ error: 'Failed to create financial account' });
    }
  });

  app.put('/api/financial/accounts/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const account = await storage.updateFinancialAccount(id, req.body);
      res.json(account);
    } catch (error) {
      console.error('Error updating financial account:', error);
      res.status(400).json({ error: 'Failed to update financial account' });
    }
  });

  app.delete('/api/financial/accounts/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteFinancialAccount(id);
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting financial account:', error);
      res.status(400).json({ error: 'Failed to delete financial account' });
    }
  });

  // Expense Categories
  app.get('/api/financial/categories', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const categories = await storage.getExpenseCategories(userId);
      res.json(categories);
    } catch (error) {
      console.error('Error fetching expense categories:', error);
      res.status(500).json({ error: 'Failed to fetch expense categories' });
    }
  });

  app.post('/api/financial/categories', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const categoryData = { ...req.body, userId };
      const category = await storage.createExpenseCategory(categoryData);
      res.json(category);
    } catch (error) {
      console.error('Error creating expense category:', error);
      res.status(400).json({ error: 'Failed to create expense category' });
    }
  });

  // Budgets
  app.get('/api/financial/budgets/:month', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const { month } = req.params;
      const budgets = await storage.getBudgets(userId, month);
      res.json(budgets);
    } catch (error) {
      console.error('Error fetching budgets:', error);
      res.status(500).json({ error: 'Failed to fetch budgets' });
    }
  });

  app.post('/api/financial/budgets', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const budgetData = { ...req.body, userId };
      const budget = await storage.createBudget(budgetData);
      res.json(budget);
    } catch (error) {
      console.error('Error creating budget:', error);
      res.status(400).json({ error: 'Failed to create budget' });
    }
  });

  app.put('/api/financial/budgets/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const budget = await storage.updateBudget(id, req.body);
      res.json(budget);
    } catch (error) {
      console.error('Error updating budget:', error);
      res.status(400).json({ error: 'Failed to update budget' });
    }
  });

  app.delete('/api/financial/budgets/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteBudget(id);
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting budget:', error);
      res.status(400).json({ error: 'Failed to delete budget' });
    }
  });

  // Transactions
  app.get('/api/financial/transactions/:month', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const { month } = req.params;
      const transactions = await storage.getTransactions(userId, month);
      res.json(transactions);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      res.status(500).json({ error: 'Failed to fetch transactions' });
    }
  });

  app.post('/api/financial/transactions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const transactionData = { ...req.body, userId };
      const transaction = await storage.createTransaction(transactionData);
      res.json(transaction);
    } catch (error) {
      console.error('Error creating transaction:', error);
      res.status(400).json({ error: 'Failed to create transaction' });
    }
  });

  app.put('/api/financial/transactions/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const transaction = await storage.updateTransaction(id, req.body);
      res.json(transaction);
    } catch (error) {
      console.error('Error updating transaction:', error);
      res.status(400).json({ error: 'Failed to update transaction' });
    }
  });

  app.delete('/api/financial/transactions/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteTransaction(id);
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting transaction:', error);
      res.status(400).json({ error: 'Failed to delete transaction' });
    }
  });

  // Financial Goals
  app.get('/api/financial/goals', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const goals = await storage.getFinancialGoals(userId);
      res.json(goals);
    } catch (error) {
      console.error('Error fetching financial goals:', error);
      res.status(500).json({ error: 'Failed to fetch financial goals' });
    }
  });

  app.post('/api/financial/goals', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const goalData = { ...req.body, userId };
      const goal = await storage.createFinancialGoal(goalData);
      res.json(goal);
    } catch (error) {
      console.error('Error creating financial goal:', error);
      res.status(400).json({ error: 'Failed to create financial goal' });
    }
  });

  app.put('/api/financial/goals/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const goal = await storage.updateFinancialGoal(id, req.body);
      res.json(goal);
    } catch (error) {
      console.error('Error updating financial goal:', error);
      res.status(400).json({ error: 'Failed to update financial goal' });
    }
  });

  app.delete('/api/financial/goals/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteFinancialGoal(id);
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting financial goal:', error);
      res.status(400).json({ error: 'Failed to delete financial goal' });
    }
  });

  // Investment Portfolios
  app.get('/api/financial/portfolios', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const portfolios = await storage.getInvestmentPortfolios(userId);
      res.json(portfolios);
    } catch (error) {
      console.error('Error fetching investment portfolios:', error);
      res.status(500).json({ error: 'Failed to fetch investment portfolios' });
    }
  });

  app.post('/api/financial/portfolios', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const portfolioData = { ...req.body, userId };
      const portfolio = await storage.createInvestmentPortfolio(portfolioData);
      res.json(portfolio);
    } catch (error) {
      console.error('Error creating investment portfolio:', error);
      res.status(400).json({ error: 'Failed to create investment portfolio' });
    }
  });

  app.put('/api/financial/portfolios/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const portfolio = await storage.updateInvestmentPortfolio(id, req.body);
      res.json(portfolio);
    } catch (error) {
      console.error('Error updating investment portfolio:', error);
      res.status(400).json({ error: 'Failed to update investment portfolio' });
    }
  });

  app.delete('/api/financial/portfolios/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteInvestmentPortfolio(id);
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting investment portfolio:', error);
      res.status(400).json({ error: 'Failed to delete investment portfolio' });
    }
  });

  // Investments
  app.get('/api/financial/investments/:portfolioId', isAuthenticated, async (req: any, res) => {
    try {
      const { portfolioId } = req.params;
      const investments = await storage.getInvestments(portfolioId);
      res.json(investments);
    } catch (error) {
      console.error('Error fetching investments:', error);
      res.status(500).json({ error: 'Failed to fetch investments' });
    }
  });

  app.post('/api/financial/investments', isAuthenticated, async (req: any, res) => {
    try {
      const investment = await storage.createInvestment(req.body);
      res.json(investment);
    } catch (error) {
      console.error('Error creating investment:', error);
      res.status(400).json({ error: 'Failed to create investment' });
    }
  });

  app.put('/api/financial/investments/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const investment = await storage.updateInvestment(id, req.body);
      res.json(investment);
    } catch (error) {
      console.error('Error updating investment:', error);
      res.status(400).json({ error: 'Failed to update investment' });
    }
  });

  app.delete('/api/financial/investments/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteInvestment(id);
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting investment:', error);
      res.status(400).json({ error: 'Failed to delete investment' });
    }
  });

  // Financial Statistics
  app.get('/api/financial/stats/:month', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const { month } = req.params;
      const stats = await storage.getFinancialStats(userId, month);
      res.json(stats);
    } catch (error) {
      console.error('Error fetching financial stats:', error);
      res.status(500).json({ error: 'Failed to fetch financial stats' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
