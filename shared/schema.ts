import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table.
// Updated to support both custom authentication and external auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique().notNull(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  passwordHash: varchar("password_hash"), // for custom authentication
  authProvider: varchar("auth_provider").default("email"), // email, google, github, replit
  externalId: varchar("external_id"), // ID from external provider
  isEmailVerified: boolean("is_email_verified").default(false),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: text("title").notNull(),
  description: text("description"),
  priority: varchar("priority", { enum: ["high", "medium", "low"] }).notNull().default("medium"),
  status: varchar("status", { enum: ["pending", "completed", "in_progress"] }).notNull().default("pending"),
  category: varchar("category").default("general"), // work, personal, study, health, etc.
  project: varchar("project"), // project grouping
  tags: text("tags").array().default([]), // flexible tagging system
  dueDate: timestamp("due_date"),
  estimatedDuration: integer("estimated_duration"), // minutes
  actualDuration: integer("actual_duration"), // minutes
  sortOrder: integer("sort_order").default(0), // for drag-drop ordering
  source: varchar("source").notNull().default("manual"), // manual, asana, notion, trello
  externalId: varchar("external_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const meetings = pgTable("meetings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: text("title").notNull(),
  description: text("description"),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  location: text("location"),
  meetingUrl: text("meeting_url"),
  attendees: text("attendees").array(),
  agenda: jsonb("agenda").default([]), // structured agenda items
  smartNotes: text("smart_notes"), // AI-generated notes
  actionItems: jsonb("action_items").default([]), // follow-up tasks
  reminderSent: boolean("reminder_sent").default(false),
  reminderTime: timestamp("reminder_time"), // custom reminder time
  source: varchar("source").notNull().default("manual"), // manual, google_calendar, zoom, teams
  externalId: varchar("external_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const reminders = pgTable("reminders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: text("title").notNull(),
  description: text("description"),
  reminderTime: timestamp("reminder_time").notNull(),
  type: varchar("type").notNull().default("general"), // general, appointment, personal, etc.
  isCompleted: boolean("is_completed").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const prayerTimes = pgTable("prayer_times", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  date: varchar("date").notNull(), // YYYY-MM-DD format
  fajr: varchar("fajr").notNull(),
  dhuhr: varchar("dhuhr").notNull(),
  asr: varchar("asr").notNull(),
  maghrib: varchar("maghrib").notNull(),
  isha: varchar("isha").notNull(),
  location: text("location"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("prayer_times_user_date_idx").on(table.userId, table.date),
]);

export const notes = pgTable("notes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: text("title").notNull(),
  content: text("content").notNull(), // supports Markdown
  contentType: varchar("content_type").default("markdown"), // markdown, rich-text
  linkedTaskId: varchar("linked_task_id").references(() => tasks.id, { onDelete: 'set null' }),
  linkedMeetingId: varchar("linked_meeting_id").references(() => meetings.id, { onDelete: 'set null' }),
  tags: text("tags").array().default([]),
  voiceNoteUrl: text("voice_note_url"), // URL to voice recording
  aiSummary: text("ai_summary"), // AI-generated summary
  isShared: boolean("is_shared").default(false),
  source: varchar("source").default("manual"), // manual, google_keep, notion
  externalId: varchar("external_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Pomodoro Sessions table
export const pomodoroSessions = pgTable("pomodoro_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  taskId: varchar("task_id").references(() => tasks.id, { onDelete: 'set null' }),
  duration: integer("duration").notNull().default(25), // minutes
  actualDuration: integer("actual_duration"), // minutes actually worked
  category: varchar("category").notNull().default("work"), // work, study, reading, deep-work
  isCompleted: boolean("is_completed").notNull().default(false),
  wasInterrupted: boolean("was_interrupted").notNull().default(false),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Courses table
export const courses = pgTable("courses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: varchar("name").notNull(),
  description: text("description"),
  targetHours: integer("target_hours").notNull().default(0),
  hoursStudied: integer("hours_studied").notNull().default(0),
  color: varchar("color").notNull().default("#3b82f6"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Course Topics/Modules table
export const courseTopics = pgTable("course_topics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  courseId: varchar("course_id").notNull().references(() => courses.id, { onDelete: 'cascade' }),
  name: varchar("name").notNull(),
  description: text("description"),
  estimatedHours: integer("estimated_hours").notNull().default(1),
  actualHours: integer("actual_hours").notNull().default(0),
  isCompleted: boolean("is_completed").notNull().default(false),
  orderIndex: integer("order_index").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Study Sessions table
export const studySessions = pgTable("study_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  courseId: varchar("course_id").notNull().references(() => courses.id, { onDelete: 'cascade' }),
  topicId: varchar("topic_id").references(() => courseTopics.id, { onDelete: 'set null' }),
  scheduledDate: timestamp("scheduled_date").notNull(),
  scheduledDuration: integer("scheduled_duration").notNull().default(60), // minutes
  actualDuration: integer("actual_duration"), // minutes actually studied
  isCompleted: boolean("is_completed").notNull().default(false),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Habits table
export const habits = pgTable("habits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: varchar("name").notNull(),
  description: text("description"),
  category: varchar("category").notNull().default("personal"), // personal, health, learning, work
  targetFrequency: varchar("target_frequency").notNull().default("daily"), // daily, weekly, monthly
  color: varchar("color").notNull().default("#10b981"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Habit Logs table
export const habitLogs = pgTable("habit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  habitId: varchar("habit_id").notNull().references(() => habits.id, { onDelete: 'cascade' }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  date: timestamp("date").notNull(),
  isCompleted: boolean("is_completed").notNull().default(true),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Journal Entries table
export const journalEntries = pgTable("journal_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  date: timestamp("date").notNull(),
  content: text("content").notNull(),
  mood: varchar("mood"), // happy, neutral, sad, excited, stressed
  productivity: integer("productivity"), // 1-10 scale
  tags: text("tags").array(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Notifications table
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  type: varchar("type", { 
    enum: ["meeting", "task", "reminder", "deadline", "habit", "system", "integration"] 
  }).notNull(),
  source: varchar("source").notNull().default("system"), // system, google_calendar, asana, etc.
  priority: varchar("priority", { enum: ["high", "medium", "low"] }).notNull().default("medium"),
  isRead: boolean("is_read").notNull().default(false),
  actionUrl: text("action_url"), // deep link to relevant page
  actionText: text("action_text"), // button text
  relatedEntityId: varchar("related_entity_id"), // ID of related task/meeting/etc
  relatedEntityType: varchar("related_entity_type"), // task, meeting, reminder, etc
  metadata: jsonb("metadata").default({}), // flexible data storage
  scheduledFor: timestamp("scheduled_for"), // for future notifications
  expiresAt: timestamp("expires_at"), // auto-cleanup old notifications
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("notifications_user_read_idx").on(table.userId, table.isRead),
  index("notifications_scheduled_idx").on(table.scheduledFor),
]);

// Notification preferences table
export const notificationPreferences = pgTable("notification_preferences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }).unique(),
  emailNotifications: boolean("email_notifications").notNull().default(true),
  pushNotifications: boolean("push_notifications").notNull().default(true),
  meetingReminders: boolean("meeting_reminders").notNull().default(true),
  taskDeadlines: boolean("task_deadlines").notNull().default(true),
  habitReminders: boolean("habit_reminders").notNull().default(true),
  weeklyDigest: boolean("weekly_digest").notNull().default(true),
  quietHoursStart: varchar("quiet_hours_start").default("22:00"), // 24h format
  quietHoursEnd: varchar("quiet_hours_end").default("08:00"),
  timezone: varchar("timezone").default("UTC"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  tasks: many(tasks),
  meetings: many(meetings),
  reminders: many(reminders),
  prayerTimes: many(prayerTimes),
  notes: many(notes),
  pomodoroSessions: many(pomodoroSessions),
  courses: many(courses),
  studySessions: many(studySessions),
  habits: many(habits),
  habitLogs: many(habitLogs),
  journalEntries: many(journalEntries),
  notifications: many(notifications),
  notificationPreferences: one(notificationPreferences),
}));

export const tasksRelations = relations(tasks, ({ one, many }) => ({
  user: one(users, { fields: [tasks.userId], references: [users.id] }),
  pomodoroSessions: many(pomodoroSessions),
}));

export const meetingsRelations = relations(meetings, ({ one }) => ({
  user: one(users, { fields: [meetings.userId], references: [users.id] }),
}));

export const remindersRelations = relations(reminders, ({ one }) => ({
  user: one(users, { fields: [reminders.userId], references: [users.id] }),
}));

export const prayerTimesRelations = relations(prayerTimes, ({ one }) => ({
  user: one(users, { fields: [prayerTimes.userId], references: [users.id] }),
}));

export const notesRelations = relations(notes, ({ one }) => ({
  user: one(users, { fields: [notes.userId], references: [users.id] }),
}));

export const pomodoroSessionsRelations = relations(pomodoroSessions, ({ one }) => ({
  user: one(users, { fields: [pomodoroSessions.userId], references: [users.id] }),
  task: one(tasks, { fields: [pomodoroSessions.taskId], references: [tasks.id] }),
}));

export const coursesRelations = relations(courses, ({ one, many }) => ({
  user: one(users, { fields: [courses.userId], references: [users.id] }),
  topics: many(courseTopics),
  studySessions: many(studySessions),
}));

export const courseTopicsRelations = relations(courseTopics, ({ one }) => ({
  course: one(courses, { fields: [courseTopics.courseId], references: [courses.id] }),
}));

export const studySessionsRelations = relations(studySessions, ({ one }) => ({
  user: one(users, { fields: [studySessions.userId], references: [users.id] }),
  course: one(courses, { fields: [studySessions.courseId], references: [courses.id] }),
  topic: one(courseTopics, { fields: [studySessions.topicId], references: [courseTopics.id] }),
}));

export const habitsRelations = relations(habits, ({ one, many }) => ({
  user: one(users, { fields: [habits.userId], references: [users.id] }),
  logs: many(habitLogs),
}));

export const habitLogsRelations = relations(habitLogs, ({ one }) => ({
  user: one(users, { fields: [habitLogs.userId], references: [users.id] }),
  habit: one(habits, { fields: [habitLogs.habitId], references: [habits.id] }),
}));

export const journalEntriesRelations = relations(journalEntries, ({ one }) => ({
  user: one(users, { fields: [journalEntries.userId], references: [users.id] }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, { fields: [notifications.userId], references: [users.id] }),
}));

export const notificationPreferencesRelations = relations(notificationPreferences, ({ one }) => ({
  user: one(users, { fields: [notificationPreferences.userId], references: [users.id] }),
}));

// Insert schemas
export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMeetingSchema = createInsertSchema(meetings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertReminderSchema = createInsertSchema(reminders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertNoteSchema = createInsertSchema(notes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPomodoroSessionSchema = createInsertSchema(pomodoroSessions).omit({
  id: true,
  createdAt: true,
});

export const insertCourseSchema = createInsertSchema(courses).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCourseTopicSchema = createInsertSchema(courseTopics).omit({
  id: true,
  createdAt: true,
});

export const insertStudySessionSchema = createInsertSchema(studySessions).omit({
  id: true,
  createdAt: true,
});

export const insertHabitSchema = createInsertSchema(habits).omit({
  id: true,
  createdAt: true,
});

export const insertHabitLogSchema = createInsertSchema(habitLogs).omit({
  id: true,
  createdAt: true,
});

export const insertJournalEntrySchema = createInsertSchema(journalEntries).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertNotificationPreferencesSchema = createInsertSchema(notificationPreferences).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;
export type Meeting = typeof meetings.$inferSelect;
export type InsertMeeting = z.infer<typeof insertMeetingSchema>;
export type Reminder = typeof reminders.$inferSelect;
export type InsertReminder = z.infer<typeof insertReminderSchema>;
export type PrayerTime = typeof prayerTimes.$inferSelect;
export type Note = typeof notes.$inferSelect;
export type InsertNote = z.infer<typeof insertNoteSchema>;

// Types for new tables
export type PomodoroSession = typeof pomodoroSessions.$inferSelect;
export type InsertPomodoroSession = z.infer<typeof insertPomodoroSessionSchema>;
export type Course = typeof courses.$inferSelect;
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type CourseTopic = typeof courseTopics.$inferSelect;
export type InsertCourseTopic = z.infer<typeof insertCourseTopicSchema>;
export type StudySession = typeof studySessions.$inferSelect;
export type InsertStudySession = z.infer<typeof insertStudySessionSchema>;
export type Habit = typeof habits.$inferSelect;
export type InsertHabit = z.infer<typeof insertHabitSchema>;
export type HabitLog = typeof habitLogs.$inferSelect;
export type InsertHabitLog = z.infer<typeof insertHabitLogSchema>;
export type JournalEntry = typeof journalEntries.$inferSelect;
export type InsertJournalEntry = z.infer<typeof insertJournalEntrySchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type NotificationPreferences = typeof notificationPreferences.$inferSelect;
export type InsertNotificationPreferences = z.infer<typeof insertNotificationPreferencesSchema>;