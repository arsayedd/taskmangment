import {
  users,
  tasks,
  meetings,
  reminders,
  prayerTimes,
  notes,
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
}

export const storage = new DatabaseStorage();
