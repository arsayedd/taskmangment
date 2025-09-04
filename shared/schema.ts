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
  real,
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

// Nutrition Goals table
export const nutritionGoals = pgTable("nutrition_goals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }).unique(),
  goalType: varchar("goal_type").notNull().default("maintenance"), // bulking, cutting, maintenance
  targetCalories: integer("target_calories").notNull().default(2000),
  targetProtein: integer("target_protein").notNull().default(150), // grams
  targetCarbs: integer("target_carbs").notNull().default(200), // grams
  targetFat: integer("target_fat").notNull().default(65), // grams
  currentWeight: real("current_weight"), // kg
  targetWeight: real("target_weight"), // kg
  height: real("height"), // cm
  age: integer("age"),
  gender: varchar("gender"), // male, female, other
  activityLevel: varchar("activity_level").notNull().default("moderate"), // sedentary, light, moderate, active, very_active
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Meals table
export const meals = pgTable("meals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: varchar("name").notNull(),
  description: text("description"),
  calories: integer("calories").notNull().default(0),
  protein: real("protein").notNull().default(0), // grams
  carbs: real("carbs").notNull().default(0), // grams
  fat: real("fat").notNull().default(0), // grams
  fiber: real("fiber").default(0), // grams
  sugar: real("sugar").default(0), // grams
  sodium: real("sodium").default(0), // mg
  portionSize: real("portion_size").notNull().default(100), // grams
  mealType: varchar("meal_type").notNull().default("other"), // breakfast, lunch, dinner, snack, other
  recipe: text("recipe"), // cooking instructions
  ingredients: jsonb("ingredients").default([]), // array of ingredient objects
  tags: text("tags").array().default([]),
  isFavorite: boolean("is_favorite").notNull().default(false),
  source: varchar("source").default("manual"), // manual, ai_generated, imported
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Daily Nutrition Logs table
export const nutritionLogs = pgTable("nutrition_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  mealId: varchar("meal_id").notNull().references(() => meals.id, { onDelete: 'cascade' }),
  logDate: varchar("log_date").notNull(), // YYYY-MM-DD format
  quantity: real("quantity").notNull().default(1), // multiplier for portion
  actualCalories: integer("actual_calories").notNull(),
  actualProtein: real("actual_protein").notNull(),
  actualCarbs: real("actual_carbs").notNull(),
  actualFat: real("actual_fat").notNull(),
  mealTime: varchar("meal_time"), // HH:MM format
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("nutrition_logs_user_date_idx").on(table.userId, table.logDate),
]);

// Exercise Categories table
export const exerciseCategories = pgTable("exercise_categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull().unique(),
  description: text("description"),
  color: varchar("color").default("#3b82f6"),
  icon: varchar("icon").default("dumbbell"), // icon name
  createdAt: timestamp("created_at").defaultNow(),
});

// Exercises table
export const exercises = pgTable("exercises", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  categoryId: varchar("category_id").notNull().references(() => exerciseCategories.id, { onDelete: 'cascade' }),
  muscleGroups: text("muscle_groups").array().default([]), // chest, back, legs, etc.
  equipment: text("equipment").array().default([]), // barbell, dumbbell, machine, bodyweight
  difficulty: varchar("difficulty").notNull().default("beginner"), // beginner, intermediate, advanced
  instructions: text("instructions"),
  videoUrl: text("video_url"), // YouTube or uploaded video
  imageUrl: text("image_url"), // exercise demo image
  caloriesPerMinute: real("calories_per_minute"), // average calories burned per minute
  isCardio: boolean("is_cardio").notNull().default(false),
  tags: text("tags").array().default([]),
  source: varchar("source").default("manual"), // manual, imported, ai_suggested
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Workout Templates table
export const workoutTemplates = pgTable("workout_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: varchar("name").notNull(),
  description: text("description"),
  category: varchar("category").notNull().default("strength"), // strength, cardio, mixed, stretching
  estimatedDuration: integer("estimated_duration").notNull().default(60), // minutes
  difficulty: varchar("difficulty").notNull().default("beginner"),
  muscleGroups: text("muscle_groups").array().default([]),
  exercises: jsonb("exercises").default([]), // array of exercise objects with sets/reps
  isPublic: boolean("is_public").notNull().default(false),
  usageCount: integer("usage_count").notNull().default(0),
  tags: text("tags").array().default([]),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Workout Sessions table
export const workoutSessions = pgTable("workout_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  templateId: varchar("template_id").references(() => workoutTemplates.id, { onDelete: 'set null' }),
  name: varchar("name").notNull(),
  sessionDate: varchar("session_date").notNull(), // YYYY-MM-DD format
  startTime: timestamp("start_time"),
  endTime: timestamp("end_time"),
  duration: integer("duration"), // minutes
  exercises: jsonb("exercises").default([]), // array of exercise objects with actual sets/reps/weights
  totalVolume: integer("total_volume").default(0), // total weight lifted (kg)
  caloriesBurned: integer("calories_burned").default(0),
  notes: text("notes"),
  rating: integer("rating"), // 1-5 stars for workout quality
  isCompleted: boolean("is_completed").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("workout_sessions_user_date_idx").on(table.userId, table.sessionDate),
]);

// Exercise Progress table
export const exerciseProgress = pgTable("exercise_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  exerciseId: varchar("exercise_id").notNull().references(() => exercises.id, { onDelete: 'cascade' }),
  sessionId: varchar("session_id").notNull().references(() => workoutSessions.id, { onDelete: 'cascade' }),
  setNumber: integer("set_number").notNull().default(1),
  reps: integer("reps"),
  weight: real("weight"), // kg
  distance: real("distance"), // km for cardio
  duration: integer("duration"), // seconds
  restTime: integer("rest_time"), // seconds between sets
  rpe: integer("rpe"), // rate of perceived exertion (1-10)
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("exercise_progress_user_exercise_idx").on(table.userId, table.exerciseId),
]);

// Body Measurements table
export const bodyMeasurements = pgTable("body_measurements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  measurementDate: varchar("measurement_date").notNull(), // YYYY-MM-DD format
  weight: real("weight"), // kg
  bodyFatPercentage: real("body_fat_percentage"), // %
  muscleMass: real("muscle_mass"), // kg
  bodyWater: real("body_water"), // %
  visceralFat: real("visceral_fat"), // level
  bmr: integer("bmr"), // basal metabolic rate
  chest: real("chest"), // cm
  waist: real("waist"), // cm
  hips: real("hips"), // cm
  bicep: real("bicep"), // cm
  thigh: real("thigh"), // cm
  neck: real("neck"), // cm
  photoUrls: text("photo_urls").array().default([]), // progress photos
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("body_measurements_user_date_idx").on(table.userId, table.measurementDate),
]);

// Fitness Goals table
export const fitnessGoals = pgTable("fitness_goals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  goalType: varchar("goal_type").notNull(), // strength, endurance, weight_loss, muscle_gain, general_fitness
  title: varchar("title").notNull(),
  description: text("description"),
  targetValue: real("target_value"), // target weight, reps, time, etc.
  currentValue: real("current_value").default(0),
  unit: varchar("unit"), // kg, reps, minutes, km, etc.
  targetDate: varchar("target_date"), // YYYY-MM-DD format
  isAchieved: boolean("is_achieved").notNull().default(false),
  achievedDate: varchar("achieved_date"), // YYYY-MM-DD format
  priority: varchar("priority").notNull().default("medium"), // low, medium, high
  category: varchar("category"), // strength, cardio, flexibility, nutrition
  exerciseId: varchar("exercise_id").references(() => exercises.id, { onDelete: 'set null' }),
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

// Nutrition & Fitness Insert Schemas
export const insertNutritionGoalsSchema = createInsertSchema(nutritionGoals).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMealSchema = createInsertSchema(meals).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertNutritionLogSchema = createInsertSchema(nutritionLogs).omit({
  id: true,
  createdAt: true,
});

export const insertExerciseCategorySchema = createInsertSchema(exerciseCategories).omit({
  id: true,
  createdAt: true,
});

export const insertExerciseSchema = createInsertSchema(exercises).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertWorkoutTemplateSchema = createInsertSchema(workoutTemplates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertWorkoutSessionSchema = createInsertSchema(workoutSessions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertExerciseProgressSchema = createInsertSchema(exerciseProgress).omit({
  id: true,
  createdAt: true,
});

export const insertBodyMeasurementSchema = createInsertSchema(bodyMeasurements).omit({
  id: true,
  createdAt: true,
});

export const insertFitnessGoalSchema = createInsertSchema(fitnessGoals).omit({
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

// Nutrition & Fitness Types
export type NutritionGoals = typeof nutritionGoals.$inferSelect;
export type InsertNutritionGoals = z.infer<typeof insertNutritionGoalsSchema>;
export type Meal = typeof meals.$inferSelect;
export type InsertMeal = z.infer<typeof insertMealSchema>;
export type NutritionLog = typeof nutritionLogs.$inferSelect;
export type InsertNutritionLog = z.infer<typeof insertNutritionLogSchema>;
export type ExerciseCategory = typeof exerciseCategories.$inferSelect;
export type InsertExerciseCategory = z.infer<typeof insertExerciseCategorySchema>;
export type Exercise = typeof exercises.$inferSelect;
export type InsertExercise = z.infer<typeof insertExerciseSchema>;
export type WorkoutTemplate = typeof workoutTemplates.$inferSelect;
export type InsertWorkoutTemplate = z.infer<typeof insertWorkoutTemplateSchema>;
export type WorkoutSession = typeof workoutSessions.$inferSelect;
export type InsertWorkoutSession = z.infer<typeof insertWorkoutSessionSchema>;
export type ExerciseProgress = typeof exerciseProgress.$inferSelect;
export type InsertExerciseProgress = z.infer<typeof insertExerciseProgressSchema>;
export type BodyMeasurement = typeof bodyMeasurements.$inferSelect;
export type InsertBodyMeasurement = z.infer<typeof insertBodyMeasurementSchema>;
export type FitnessGoal = typeof fitnessGoals.$inferSelect;
export type InsertFitnessGoal = z.infer<typeof insertFitnessGoalSchema>;