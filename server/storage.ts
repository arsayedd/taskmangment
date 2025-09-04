import {
  users,
  tasks,
  meetings,
  reminders,
  prayerTimes,
  notes,
  pomodoroSessions,
  courses,
  courseTopics,
  studySessions,
  habits,
  habitLogs,
  journalEntries,
  financialAccounts,
  expenseCategories,
  budgets,
  transactions,
  financialGoals,
  investmentPortfolios,
  investments,
  type User,
  type UpsertUser,
  type Task,
  type InsertTask,
  type Meeting,
  type InsertMeeting,
  type Reminder,
  type InsertReminder,
  type PrayerTime,
  type Note,
  type InsertNote,
  type PomodoroSession,
  type InsertPomodoroSession,
  type Course,
  type InsertCourse,
  type CourseTopic,
  type InsertCourseTopic,
  type StudySession,
  type InsertStudySession,
  type Habit,
  type InsertHabit,
  type HabitLog,
  type InsertHabitLog,
  type JournalEntry,
  type InsertJournalEntry,
  type FinancialAccount,
  type InsertFinancialAccount,
  type ExpenseCategory,
  type InsertExpenseCategory,
  type Budget,
  type InsertBudget,
  type Transaction,
  type InsertTransaction,
  type FinancialGoal,
  type InsertFinancialGoal,
  type InvestmentPortfolio,
  type InsertInvestmentPortfolio,
  type Investment,
  type InsertInvestment,
  exercises,
  exerciseCategories,
  workoutTemplates,
  workoutSessions,
  exerciseProgress,
  bodyMeasurements,
  fitnessGoals,
  type Exercise,
  type InsertExercise,
  type ExerciseCategory,
  type WorkoutTemplate,
  type InsertWorkoutTemplate,
  type WorkoutSession,
  type InsertWorkoutSession,
  type ExerciseProgress,
  type InsertExerciseProgress,
  type BodyMeasurement,
  type InsertBodyMeasurement,
  type FitnessGoal,
  type InsertFitnessGoal,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, desc } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Task operations
  getTasks(userId: string): Promise<Task[]>;
  getTasksForDate(userId: string, date: string): Promise<Task[]>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, task: Partial<InsertTask>): Promise<Task>;
  deleteTask(id: string): Promise<void>;
  
  // Meeting operations
  getMeetings(userId: string): Promise<Meeting[]>;
  getMeetingsForDate(userId: string, date: string): Promise<Meeting[]>;
  createMeeting(meeting: InsertMeeting): Promise<Meeting>;
  updateMeeting(id: string, meeting: Partial<InsertMeeting>): Promise<Meeting>;
  deleteMeeting(id: string): Promise<void>;
  
  // Reminder operations
  getReminders(userId: string): Promise<Reminder[]>;
  getRemindersForDate(userId: string, date: string): Promise<Reminder[]>;
  createReminder(reminder: InsertReminder): Promise<Reminder>;
  updateReminder(id: string, reminder: Partial<InsertReminder>): Promise<Reminder>;
  deleteReminder(id: string): Promise<void>;
  
  // Prayer times operations
  getPrayerTimesForDate(userId: string, date: string): Promise<PrayerTime | undefined>;
  upsertPrayerTimes(prayerTime: Omit<PrayerTime, 'id' | 'createdAt'>): Promise<PrayerTime>;
  
  // Note operations
  getNotes(userId: string): Promise<Note[]>;
  createNote(note: InsertNote): Promise<Note>;
  updateNote(id: string, note: Partial<InsertNote>): Promise<Note>;
  deleteNote(id: string): Promise<void>;
  
  // Integration operations
  saveIntegrationCredentials(userId: string, integration: string, credentials: any): Promise<void>;
  getIntegrationCredentials(userId: string, integration: string): Promise<any>;
  removeIntegrationCredentials(userId: string, integration: string): Promise<void>;
  
  // Pomodoro operations
  getPomodoroSessions(userId: string): Promise<PomodoroSession[]>;
  createPomodoroSession(session: InsertPomodoroSession): Promise<PomodoroSession>;
  updatePomodoroSession(id: string, updates: Partial<InsertPomodoroSession>): Promise<PomodoroSession>;
  getPomodoroStats(userId: string): Promise<any>;
  
  // Course operations  
  getCourses(userId: string): Promise<Course[]>;
  createCourse(course: InsertCourse): Promise<Course>;
  getStudyStats(userId: string): Promise<any>;
  
  // Course topic operations
  createCourseTopic(topic: InsertCourseTopic): Promise<CourseTopic>;
  
  // Financial operations
  getFinancialAccounts(userId: string): Promise<FinancialAccount[]>;
  createFinancialAccount(account: InsertFinancialAccount): Promise<FinancialAccount>;
  updateFinancialAccount(id: string, account: Partial<InsertFinancialAccount>): Promise<FinancialAccount>;
  deleteFinancialAccount(id: string): Promise<void>;
  
  getExpenseCategories(userId: string): Promise<ExpenseCategory[]>;
  createExpenseCategory(category: InsertExpenseCategory): Promise<ExpenseCategory>;
  
  getBudgets(userId: string, month?: string): Promise<Budget[]>;
  createBudget(budget: InsertBudget): Promise<Budget>;
  updateBudget(id: string, budget: Partial<InsertBudget>): Promise<Budget>;
  deleteBudget(id: string): Promise<void>;
  
  getTransactions(userId: string, month?: string): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  updateTransaction(id: string, transaction: Partial<InsertTransaction>): Promise<Transaction>;
  deleteTransaction(id: string): Promise<void>;
  
  getFinancialGoals(userId: string): Promise<FinancialGoal[]>;
  createFinancialGoal(goal: InsertFinancialGoal): Promise<FinancialGoal>;
  updateFinancialGoal(id: string, goal: Partial<InsertFinancialGoal>): Promise<FinancialGoal>;
  deleteFinancialGoal(id: string): Promise<void>;
  
  getInvestmentPortfolios(userId: string): Promise<InvestmentPortfolio[]>;
  createInvestmentPortfolio(portfolio: InsertInvestmentPortfolio): Promise<InvestmentPortfolio>;
  updateInvestmentPortfolio(id: string, portfolio: Partial<InsertInvestmentPortfolio>): Promise<InvestmentPortfolio>;
  deleteInvestmentPortfolio(id: string): Promise<void>;
  
  getInvestments(portfolioId: string): Promise<Investment[]>;
  createInvestment(investment: InsertInvestment): Promise<Investment>;
  updateInvestment(id: string, investment: Partial<InsertInvestment>): Promise<Investment>;
  deleteInvestment(id: string): Promise<void>;
  
  getFinancialStats(userId: string, month?: string): Promise<any>;
  
  // Fitness operations
  getExercises(): Promise<Exercise[]>;
  createExercise(exercise: InsertExercise): Promise<Exercise>;
  updateExercise(id: string, exercise: Partial<InsertExercise>): Promise<Exercise>;
  deleteExercise(id: string): Promise<void>;
  
  getExerciseCategories(): Promise<ExerciseCategory[]>;
  
  getWorkoutTemplates(userId: string): Promise<WorkoutTemplate[]>;
  createWorkoutTemplate(template: InsertWorkoutTemplate): Promise<WorkoutTemplate>;
  updateWorkoutTemplate(id: string, template: Partial<InsertWorkoutTemplate>): Promise<WorkoutTemplate>;
  deleteWorkoutTemplate(id: string): Promise<void>;
  
  getWorkoutSessions(userId: string, date?: string): Promise<WorkoutSession[]>;
  createWorkoutSession(session: InsertWorkoutSession): Promise<WorkoutSession>;
  updateWorkoutSession(id: string, session: Partial<InsertWorkoutSession>): Promise<WorkoutSession>;
  deleteWorkoutSession(id: string): Promise<void>;
  
  getExerciseProgress(userId: string, exerciseId?: string): Promise<ExerciseProgress[]>;
  createExerciseProgress(progress: InsertExerciseProgress): Promise<ExerciseProgress>;
  
  getBodyMeasurements(userId: string): Promise<BodyMeasurement[]>;
  createBodyMeasurement(measurement: InsertBodyMeasurement): Promise<BodyMeasurement>;
  
  getFitnessGoals(userId: string): Promise<FitnessGoal[]>;
  createFitnessGoal(goal: InsertFitnessGoal): Promise<FitnessGoal>;
  updateFitnessGoal(id: string, goal: Partial<InsertFitnessGoal>): Promise<FitnessGoal>;
  deleteFitnessGoal(id: string): Promise<void>;
  
  getFitnessStats(userId: string): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Task operations
  async getTasks(userId: string): Promise<Task[]> {
    return await db
      .select()
      .from(tasks)
      .where(eq(tasks.userId, userId))
      .orderBy(desc(tasks.createdAt));
  }

  async getTasksForDate(userId: string, date: string): Promise<Task[]> {
    const startOfDay = new Date(date + 'T00:00:00.000Z');
    const endOfDay = new Date(date + 'T23:59:59.999Z');
    
    return await db
      .select()
      .from(tasks)
      .where(
        and(
          eq(tasks.userId, userId),
          gte(tasks.dueDate, startOfDay),
          lte(tasks.dueDate, endOfDay)
        )
      )
      .orderBy(tasks.dueDate);
  }

  async createTask(task: InsertTask): Promise<Task> {
    const [newTask] = await db.insert(tasks).values(task).returning();
    return newTask;
  }

  async updateTask(id: string, task: Partial<InsertTask>): Promise<Task> {
    const [updatedTask] = await db
      .update(tasks)
      .set({ ...task, updatedAt: new Date() })
      .where(eq(tasks.id, id))
      .returning();
    return updatedTask;
  }

  async deleteTask(id: string): Promise<void> {
    await db.delete(tasks).where(eq(tasks.id, id));
  }

  // Meeting operations
  async getMeetings(userId: string): Promise<Meeting[]> {
    return await db
      .select()
      .from(meetings)
      .where(eq(meetings.userId, userId))
      .orderBy(meetings.startTime);
  }

  async getMeetingsForDate(userId: string, date: string): Promise<Meeting[]> {
    const startOfDay = new Date(date + 'T00:00:00.000Z');
    const endOfDay = new Date(date + 'T23:59:59.999Z');
    
    return await db
      .select()
      .from(meetings)
      .where(
        and(
          eq(meetings.userId, userId),
          gte(meetings.startTime, startOfDay),
          lte(meetings.startTime, endOfDay)
        )
      )
      .orderBy(meetings.startTime);
  }

  async createMeeting(meeting: InsertMeeting): Promise<Meeting> {
    const [newMeeting] = await db.insert(meetings).values(meeting).returning();
    return newMeeting;
  }

  async updateMeeting(id: string, meeting: Partial<InsertMeeting>): Promise<Meeting> {
    const [updatedMeeting] = await db
      .update(meetings)
      .set({ ...meeting, updatedAt: new Date() })
      .where(eq(meetings.id, id))
      .returning();
    return updatedMeeting;
  }

  async deleteMeeting(id: string): Promise<void> {
    await db.delete(meetings).where(eq(meetings.id, id));
  }

  // Reminder operations
  async getReminders(userId: string): Promise<Reminder[]> {
    return await db
      .select()
      .from(reminders)
      .where(eq(reminders.userId, userId))
      .orderBy(reminders.reminderTime);
  }

  async getRemindersForDate(userId: string, date: string): Promise<Reminder[]> {
    const startOfDay = new Date(date + 'T00:00:00.000Z');
    const endOfDay = new Date(date + 'T23:59:59.999Z');
    
    return await db
      .select()
      .from(reminders)
      .where(
        and(
          eq(reminders.userId, userId),
          gte(reminders.reminderTime, startOfDay),
          lte(reminders.reminderTime, endOfDay)
        )
      )
      .orderBy(reminders.reminderTime);
  }

  async createReminder(reminder: InsertReminder): Promise<Reminder> {
    const [newReminder] = await db.insert(reminders).values(reminder).returning();
    return newReminder;
  }

  async updateReminder(id: string, reminder: Partial<InsertReminder>): Promise<Reminder> {
    const [updatedReminder] = await db
      .update(reminders)
      .set({ ...reminder, updatedAt: new Date() })
      .where(eq(reminders.id, id))
      .returning();
    return updatedReminder;
  }

  async deleteReminder(id: string): Promise<void> {
    await db.delete(reminders).where(eq(reminders.id, id));
  }

  // Prayer times operations
  async getPrayerTimesForDate(userId: string, date: string): Promise<PrayerTime | undefined> {
    const [prayerTime] = await db
      .select()
      .from(prayerTimes)
      .where(
        and(
          eq(prayerTimes.userId, userId),
          eq(prayerTimes.date, date)
        )
      );
    return prayerTime;
  }

  async upsertPrayerTimes(prayerTime: Omit<PrayerTime, 'id' | 'createdAt'>): Promise<PrayerTime> {
    // First check if prayer time exists for this user and date
    const existing = await this.getPrayerTimesForDate(prayerTime.userId, prayerTime.date);
    
    if (existing) {
      // Update existing record
      const [result] = await db
        .update(prayerTimes)
        .set(prayerTime)
        .where(and(
          eq(prayerTimes.userId, prayerTime.userId),
          eq(prayerTimes.date, prayerTime.date)
        ))
        .returning();
      return result;
    } else {
      // Insert new record
      const [result] = await db
        .insert(prayerTimes)
        .values(prayerTime)
        .returning();
      return result;
    }
  }

  // Note operations
  async getNotes(userId: string): Promise<Note[]> {
    return await db
      .select()
      .from(notes)
      .where(eq(notes.userId, userId))
      .orderBy(desc(notes.updatedAt));
  }

  async createNote(note: InsertNote): Promise<Note> {
    const [newNote] = await db.insert(notes).values(note).returning();
    return newNote;
  }

  async updateNote(id: string, note: Partial<InsertNote>): Promise<Note> {
    const [updatedNote] = await db
      .update(notes)
      .set({ ...note, updatedAt: new Date() })
      .where(eq(notes.id, id))
      .returning();
    return updatedNote;
  }

  async deleteNote(id: string): Promise<void> {
    await db.delete(notes).where(eq(notes.id, id));
  }
  
  // Integration credentials (stored in memory for development)
  private integrationCredentials = new Map<string, any>();
  
  async saveIntegrationCredentials(userId: string, integration: string, credentials: any): Promise<void> {
    const key = `${userId}-${integration}`;
    this.integrationCredentials.set(key, credentials);
  }
  
  async getIntegrationCredentials(userId: string, integration: string): Promise<any> {
    const key = `${userId}-${integration}`;
    return this.integrationCredentials.get(key);
  }
  
  async removeIntegrationCredentials(userId: string, integration: string): Promise<void> {
    const key = `${userId}-${integration}`;
    this.integrationCredentials.delete(key);
  }
  
  // Pomodoro operations
  async getPomodoroSessions(userId: string): Promise<PomodoroSession[]> {
    const sessions = await db.select({
      id: pomodoroSessions.id,
      userId: pomodoroSessions.userId,
      taskId: pomodoroSessions.taskId,
      duration: pomodoroSessions.duration,
      actualDuration: pomodoroSessions.actualDuration,
      category: pomodoroSessions.category,
      isCompleted: pomodoroSessions.isCompleted,
      wasInterrupted: pomodoroSessions.wasInterrupted,
      startTime: pomodoroSessions.startTime,
      endTime: pomodoroSessions.endTime,
      notes: pomodoroSessions.notes,
      createdAt: pomodoroSessions.createdAt,
      task: {
        id: tasks.id,
        title: tasks.title,
        description: tasks.description,
        priority: tasks.priority,
        status: tasks.status,
      }
    })
    .from(pomodoroSessions)
    .leftJoin(tasks, eq(pomodoroSessions.taskId, tasks.id))
    .where(eq(pomodoroSessions.userId, userId))
    .orderBy(desc(pomodoroSessions.createdAt));

    return sessions.map(session => ({
      ...session,
      task: session.task.id ? session.task : undefined
    })) as PomodoroSession[];
  }
  
  async createPomodoroSession(session: InsertPomodoroSession): Promise<PomodoroSession> {
    const [newSession] = await db
      .insert(pomodoroSessions)
      .values(session)
      .returning();

    // Get task info if linked
    if (newSession.taskId) {
      const [task] = await db.select()
        .from(tasks)
        .where(eq(tasks.id, newSession.taskId));
      
      return {
        ...newSession,
        task: task || undefined
      } as PomodoroSession;
    }

    return newSession as PomodoroSession;
  }

  async updatePomodoroSession(id: string, updates: Partial<InsertPomodoroSession>): Promise<PomodoroSession> {
    const [updatedSession] = await db
      .update(pomodoroSessions)
      .set(updates)
      .where(eq(pomodoroSessions.id, id))
      .returning();

    // Get task info if linked
    if (updatedSession.taskId) {
      const [task] = await db.select()
        .from(tasks)
        .where(eq(tasks.id, updatedSession.taskId));
      
      return {
        ...updatedSession,
        task: task || undefined
      } as PomodoroSession;
    }

    return updatedSession as PomodoroSession;
  }

  async getPomodoroStats(userId: string): Promise<any> {
    const sessions = await db.select()
      .from(pomodoroSessions)
      .where(eq(pomodoroSessions.userId, userId));

    const completedSessions = sessions.filter(s => s.isCompleted);
    const totalFocusTime = completedSessions.reduce((sum, s) => sum + (s.actualDuration || s.duration), 0);

    // Today's sessions
    const today = new Date().toISOString().split('T')[0];
    const todaySessions = sessions.filter(s => 
      s.startTime.toISOString().startsWith(today)
    );
    const todayCompleted = todaySessions.filter(s => s.isCompleted);
    const focusTimeToday = todayCompleted.reduce((sum, s) => sum + (s.actualDuration || s.duration), 0);

    // Category breakdown
    const categoryStats = completedSessions.reduce((acc, session) => {
      const category = session.category;
      if (!acc[category]) {
        acc[category] = { category, sessions: 0, time: 0 };
      }
      acc[category].sessions++;
      acc[category].time += session.actualDuration || session.duration;
      return acc;
    }, {} as Record<string, any>);

    // Calculate streak
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    
    // Group sessions by date
    const sessionsByDate = sessions.reduce((acc, session) => {
      const date = session.startTime.toISOString().split('T')[0];
      if (!acc[date]) acc[date] = [];
      acc[date].push(session);
      return acc;
    }, {} as Record<string, any[]>);

    // Calculate streaks based on daily completion
    const dates = Object.keys(sessionsByDate).sort().reverse();
    for (const date of dates) {
      const dayCompleted = sessionsByDate[date].some(s => s.isCompleted);
      if (dayCompleted) {
        tempStreak++;
        longestStreak = Math.max(longestStreak, tempStreak);
        if (date === today) currentStreak = tempStreak;
      } else {
        if (date === today) currentStreak = 0;
        tempStreak = 0;
      }
    }

    return {
      totalSessions: sessions.length,
      completedSessions: completedSessions.length,
      totalFocusTime,
      averageSessionLength: completedSessions.length > 0 ? 
        Math.round(totalFocusTime / completedSessions.length) : 0,
      currentStreak,
      longestStreak,
      sessionsToday: todaySessions.length,
      focusTimeToday,
      categoryBreakdown: Object.values(categoryStats),
    };
  }
  
  // Course operations
  async getCourses(userId: string): Promise<Course[]> {
    // Return empty array for now - will be implemented when database tables are ready
    return [];
  }
  
  async createCourse(course: InsertCourse): Promise<Course> {
    // Stub implementation - will be replaced with real database operations
    return {
      ...course,
      id: crypto.randomUUID(),
      hoursStudied: 0,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Course;
  }
  
  async getStudyStats(userId: string): Promise<any> {
    return {
      totalHoursThisWeek: 0,
      avgHoursPerDay: 0,
      currentStreak: 0,
      longestStreak: 0,
      completionRate: 0,
      mostStudiedCourse: '',
    };
  }
  
  // Course topic operations
  async createCourseTopic(topic: InsertCourseTopic): Promise<CourseTopic> {
    // Stub implementation - will be replaced with real database operations
    return {
      ...topic,
      id: crypto.randomUUID(),
      actualHours: 0,
      isCompleted: false,
      completedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as CourseTopic;
  }

  // Financial Account operations
  async getFinancialAccounts(userId: string): Promise<FinancialAccount[]> {
    return await db
      .select()
      .from(financialAccounts)
      .where(eq(financialAccounts.userId, userId))
      .orderBy(desc(financialAccounts.createdAt));
  }

  async createFinancialAccount(account: InsertFinancialAccount): Promise<FinancialAccount> {
    const [newAccount] = await db
      .insert(financialAccounts)
      .values(account)
      .returning();
    return newAccount;
  }

  async updateFinancialAccount(id: string, account: Partial<InsertFinancialAccount>): Promise<FinancialAccount> {
    const [updated] = await db
      .update(financialAccounts)
      .set({ ...account, updatedAt: new Date() })
      .where(eq(financialAccounts.id, id))
      .returning();
    return updated;
  }

  async deleteFinancialAccount(id: string): Promise<void> {
    await db.delete(financialAccounts).where(eq(financialAccounts.id, id));
  }

  // Expense Category operations
  async getExpenseCategories(userId: string): Promise<ExpenseCategory[]> {
    return await db
      .select()
      .from(expenseCategories)
      .where(eq(expenseCategories.userId, userId))
      .orderBy(expenseCategories.name);
  }

  async createExpenseCategory(category: InsertExpenseCategory): Promise<ExpenseCategory> {
    const [newCategory] = await db
      .insert(expenseCategories)
      .values(category)
      .returning();
    return newCategory;
  }

  // Budget operations
  async getBudgets(userId: string, month?: string): Promise<Budget[]> {
    let query = db
      .select()
      .from(budgets)
      .where(eq(budgets.userId, userId));

    if (month) {
      const startDate = new Date(`${month}-01`);
      const endDate = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0);
      query = query.where(
        and(
          eq(budgets.userId, userId),
          gte(budgets.startDate, startDate),
          lte(budgets.startDate, endDate)
        )
      );
    }

    return await query.orderBy(desc(budgets.createdAt));
  }

  async createBudget(budget: InsertBudget): Promise<Budget> {
    const [newBudget] = await db
      .insert(budgets)
      .values(budget)
      .returning();
    return newBudget;
  }

  async updateBudget(id: string, budget: Partial<InsertBudget>): Promise<Budget> {
    const [updated] = await db
      .update(budgets)
      .set({ ...budget, updatedAt: new Date() })
      .where(eq(budgets.id, id))
      .returning();
    return updated;
  }

  async deleteBudget(id: string): Promise<void> {
    await db.delete(budgets).where(eq(budgets.id, id));
  }

  // Transaction operations
  async getTransactions(userId: string, month?: string): Promise<Transaction[]> {
    let query = db
      .select()
      .from(transactions)
      .where(eq(transactions.userId, userId));

    if (month) {
      const startDate = new Date(`${month}-01`);
      const endDate = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0);
      query = query.where(
        and(
          eq(transactions.userId, userId),
          gte(transactions.transactionDate, startDate),
          lte(transactions.transactionDate, endDate)
        )
      );
    }

    return await query.orderBy(desc(transactions.transactionDate));
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [newTransaction] = await db
      .insert(transactions)
      .values(transaction)
      .returning();

    // Update account balance
    const account = await db
      .select()
      .from(financialAccounts)
      .where(eq(financialAccounts.id, transaction.accountId))
      .limit(1);

    if (account.length > 0) {
      const currentBalance = account[0].balance;
      let newBalance = currentBalance;

      if (transaction.type === 'income') {
        newBalance += transaction.amount;
      } else if (transaction.type === 'expense') {
        newBalance -= transaction.amount;
      }

      await db
        .update(financialAccounts)
        .set({ balance: newBalance, updatedAt: new Date() })
        .where(eq(financialAccounts.id, transaction.accountId));
    }

    return newTransaction;
  }

  async updateTransaction(id: string, transaction: Partial<InsertTransaction>): Promise<Transaction> {
    const [updated] = await db
      .update(transactions)
      .set({ ...transaction, updatedAt: new Date() })
      .where(eq(transactions.id, id))
      .returning();
    return updated;
  }

  async deleteTransaction(id: string): Promise<void> {
    await db.delete(transactions).where(eq(transactions.id, id));
  }

  // Financial Goal operations
  async getFinancialGoals(userId: string): Promise<FinancialGoal[]> {
    return await db
      .select()
      .from(financialGoals)
      .where(eq(financialGoals.userId, userId))
      .orderBy(desc(financialGoals.createdAt));
  }

  async createFinancialGoal(goal: InsertFinancialGoal): Promise<FinancialGoal> {
    const [newGoal] = await db
      .insert(financialGoals)
      .values(goal)
      .returning();
    return newGoal;
  }

  async updateFinancialGoal(id: string, goal: Partial<InsertFinancialGoal>): Promise<FinancialGoal> {
    const [updated] = await db
      .update(financialGoals)
      .set({ ...goal, updatedAt: new Date() })
      .where(eq(financialGoals.id, id))
      .returning();
    return updated;
  }

  async deleteFinancialGoal(id: string): Promise<void> {
    await db.delete(financialGoals).where(eq(financialGoals.id, id));
  }

  // Investment Portfolio operations
  async getInvestmentPortfolios(userId: string): Promise<InvestmentPortfolio[]> {
    return await db
      .select()
      .from(investmentPortfolios)
      .where(eq(investmentPortfolios.userId, userId))
      .orderBy(desc(investmentPortfolios.createdAt));
  }

  async createInvestmentPortfolio(portfolio: InsertInvestmentPortfolio): Promise<InvestmentPortfolio> {
    const [newPortfolio] = await db
      .insert(investmentPortfolios)
      .values(portfolio)
      .returning();
    return newPortfolio;
  }

  async updateInvestmentPortfolio(id: string, portfolio: Partial<InsertInvestmentPortfolio>): Promise<InvestmentPortfolio> {
    const [updated] = await db
      .update(investmentPortfolios)
      .set({ ...portfolio, updatedAt: new Date() })
      .where(eq(investmentPortfolios.id, id))
      .returning();
    return updated;
  }

  async deleteInvestmentPortfolio(id: string): Promise<void> {
    await db.delete(investmentPortfolios).where(eq(investmentPortfolios.id, id));
  }

  // Investment operations
  async getInvestments(portfolioId: string): Promise<Investment[]> {
    return await db
      .select()
      .from(investments)
      .where(eq(investments.portfolioId, portfolioId))
      .orderBy(desc(investments.createdAt));
  }

  async createInvestment(investment: InsertInvestment): Promise<Investment> {
    const [newInvestment] = await db
      .insert(investments)
      .values(investment)
      .returning();
    return newInvestment;
  }

  async updateInvestment(id: string, investment: Partial<InsertInvestment>): Promise<Investment> {
    const [updated] = await db
      .update(investments)
      .set({ ...investment, updatedAt: new Date() })
      .where(eq(investments.id, id))
      .returning();
    return updated;
  }

  async deleteInvestment(id: string): Promise<void> {
    await db.delete(investments).where(eq(investments.id, id));
  }

  // Financial Statistics
  async getFinancialStats(userId: string, month?: string): Promise<any> {
    const accounts = await this.getFinancialAccounts(userId);
    const transactionsData = await this.getTransactions(userId, month);
    const goals = await this.getFinancialGoals(userId);
    const budgets = await this.getBudgets(userId, month);

    const totalBalance = accounts.reduce((sum, account) => sum + account.balance, 0);
    
    const monthlyIncome = transactionsData
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
      
    const monthlyExpenses = transactionsData
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalBudgetAmount = budgets.reduce((sum, budget) => sum + budget.amount, 0);
    const budgetUtilization = totalBudgetAmount > 0 ? (monthlyExpenses / totalBudgetAmount) * 100 : 0;

    const activeGoals = goals.filter(goal => goal.isActive);
    const goalProgress = activeGoals.length > 0 ? 
      activeGoals.reduce((sum, goal) => sum + ((goal.currentAmount || 0) / goal.targetAmount) * 100, 0) / activeGoals.length : 0;

    return {
      totalBalance,
      monthlyIncome,
      monthlyExpenses,
      netWorth: totalBalance,
      savingsRate: monthlyIncome > 0 ? ((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100 : 0,
      budgetUtilization: Math.min(budgetUtilization, 100),
      goalProgress: Math.min(goalProgress, 100),
      investmentReturns: 0, // Placeholder - would need market data integration
    };
  }
  
  // Fitness operations
  async getExercises(): Promise<Exercise[]> {
    return await db.select().from(exercises).orderBy(exercises.name);
  }

  async createExercise(exercise: InsertExercise): Promise<Exercise> {
    const [newExercise] = await db.insert(exercises).values(exercise).returning();
    return newExercise;
  }

  async updateExercise(id: string, exercise: Partial<InsertExercise>): Promise<Exercise> {
    const [updatedExercise] = await db
      .update(exercises)
      .set({ ...exercise, updatedAt: new Date() })
      .where(eq(exercises.id, id))
      .returning();
    return updatedExercise;
  }

  async deleteExercise(id: string): Promise<void> {
    await db.delete(exercises).where(eq(exercises.id, id));
  }

  async getExerciseCategories(): Promise<ExerciseCategory[]> {
    return await db.select().from(exerciseCategories).orderBy(exerciseCategories.name);
  }

  async getWorkoutTemplates(userId: string): Promise<WorkoutTemplate[]> {
    return await db
      .select()
      .from(workoutTemplates)
      .where(eq(workoutTemplates.userId, userId))
      .orderBy(desc(workoutTemplates.createdAt));
  }

  async createWorkoutTemplate(template: InsertWorkoutTemplate): Promise<WorkoutTemplate> {
    const [newTemplate] = await db.insert(workoutTemplates).values(template).returning();
    return newTemplate;
  }

  async updateWorkoutTemplate(id: string, template: Partial<InsertWorkoutTemplate>): Promise<WorkoutTemplate> {
    const [updatedTemplate] = await db
      .update(workoutTemplates)
      .set({ ...template, updatedAt: new Date() })
      .where(eq(workoutTemplates.id, id))
      .returning();
    return updatedTemplate;
  }

  async deleteWorkoutTemplate(id: string): Promise<void> {
    await db.delete(workoutTemplates).where(eq(workoutTemplates.id, id));
  }

  async getWorkoutSessions(userId: string, date?: string): Promise<WorkoutSession[]> {
    let query = db
      .select()
      .from(workoutSessions)
      .where(eq(workoutSessions.userId, userId));

    if (date) {
      query = query.where(eq(workoutSessions.sessionDate, date));
    }

    return await query.orderBy(desc(workoutSessions.createdAt));
  }

  async createWorkoutSession(session: InsertWorkoutSession): Promise<WorkoutSession> {
    const [newSession] = await db.insert(workoutSessions).values(session).returning();
    return newSession;
  }

  async updateWorkoutSession(id: string, session: Partial<InsertWorkoutSession>): Promise<WorkoutSession> {
    const [updatedSession] = await db
      .update(workoutSessions)
      .set({ ...session, updatedAt: new Date() })
      .where(eq(workoutSessions.id, id))
      .returning();
    return updatedSession;
  }

  async deleteWorkoutSession(id: string): Promise<void> {
    await db.delete(workoutSessions).where(eq(workoutSessions.id, id));
  }

  async getExerciseProgress(userId: string, exerciseId?: string): Promise<ExerciseProgress[]> {
    let query = db
      .select()
      .from(exerciseProgress)
      .where(eq(exerciseProgress.userId, userId));

    if (exerciseId) {
      query = query.where(eq(exerciseProgress.exerciseId, exerciseId));
    }

    return await query.orderBy(desc(exerciseProgress.date));
  }

  async createExerciseProgress(progress: InsertExerciseProgress): Promise<ExerciseProgress> {
    const [newProgress] = await db.insert(exerciseProgress).values(progress).returning();
    return newProgress;
  }

  async getBodyMeasurements(userId: string): Promise<BodyMeasurement[]> {
    return await db
      .select()
      .from(bodyMeasurements)
      .where(eq(bodyMeasurements.userId, userId))
      .orderBy(desc(bodyMeasurements.date));
  }

  async createBodyMeasurement(measurement: InsertBodyMeasurement): Promise<BodyMeasurement> {
    const [newMeasurement] = await db.insert(bodyMeasurements).values(measurement).returning();
    return newMeasurement;
  }

  async getFitnessGoals(userId: string): Promise<FitnessGoal[]> {
    return await db
      .select()
      .from(fitnessGoals)
      .where(eq(fitnessGoals.userId, userId))
      .orderBy(desc(fitnessGoals.createdAt));
  }

  async createFitnessGoal(goal: InsertFitnessGoal): Promise<FitnessGoal> {
    const [newGoal] = await db.insert(fitnessGoals).values(goal).returning();
    return newGoal;
  }

  async updateFitnessGoal(id: string, goal: Partial<InsertFitnessGoal>): Promise<FitnessGoal> {
    const [updatedGoal] = await db
      .update(fitnessGoals)
      .set({ ...goal, updatedAt: new Date() })
      .where(eq(fitnessGoals.id, id))
      .returning();
    return updatedGoal;
  }

  async deleteFitnessGoal(id: string): Promise<void> {
    await db.delete(fitnessGoals).where(eq(fitnessGoals.id, id));
  }

  async getFitnessStats(userId: string): Promise<any> {
    const sessions = await this.getWorkoutSessions(userId);
    const goals = await this.getFitnessGoals(userId);
    
    const thisWeek = sessions.filter(session => {
      const sessionDate = new Date(session.sessionDate);
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      return sessionDate >= weekStart;
    });

    return {
      workoutsCompleted: thisWeek.filter(s => s.isCompleted).length,
      totalVolume: thisWeek.reduce((sum, s) => sum + (s.totalVolume || 0), 0),
      caloriesBurned: thisWeek.reduce((sum, s) => sum + (s.caloriesBurned || 0), 0),
      avgDuration: thisWeek.length > 0 ? thisWeek.reduce((sum, s) => sum + (s.duration || 0), 0) / thisWeek.length : 0,
      activeGoals: goals.filter(g => g.status === 'active').length,
      completedGoals: goals.filter(g => g.status === 'completed').length,
    };
  }
}

export const storage = new DatabaseStorage();
