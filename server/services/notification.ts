import { db } from "../db";
import { notifications, notificationPreferences } from "@shared/schema";
import { eq, and, desc, gte, lte, isNull, or } from "drizzle-orm";
import type { InsertNotification, Notification, NotificationPreferences } from "@shared/schema";

export interface NotificationTrigger {
  type: 'meeting' | 'task' | 'reminder' | 'deadline' | 'habit' | 'system' | 'integration';
  title: string;
  description: string;
  userId: string;
  priority?: 'high' | 'medium' | 'low';
  actionUrl?: string;
  actionText?: string;
  relatedEntityId?: string;
  relatedEntityType?: string;
  scheduledFor?: Date;
  expiresAt?: Date;
  metadata?: Record<string, any>;
  source?: string;
}

export class NotificationService {
  
  async createNotification(trigger: NotificationTrigger): Promise<Notification> {
    const notificationData: InsertNotification = {
      userId: trigger.userId,
      title: trigger.title,
      description: trigger.description,
      type: trigger.type,
      priority: trigger.priority || 'medium',
      source: trigger.source || 'system',
      actionUrl: trigger.actionUrl,
      actionText: trigger.actionText,
      relatedEntityId: trigger.relatedEntityId,
      relatedEntityType: trigger.relatedEntityType,
      scheduledFor: trigger.scheduledFor,
      expiresAt: trigger.expiresAt,
      metadata: trigger.metadata || {},
    };

    const [notification] = await db
      .insert(notifications)
      .values(notificationData)
      .returning();

    return notification;
  }

  async getNotifications(
    userId: string,
    filters?: {
      isRead?: boolean;
      type?: string;
      priority?: 'high' | 'medium' | 'low';
      limit?: number;
    }
  ): Promise<Notification[]> {
    const conditions = [eq(notifications.userId, userId)];

    // Apply filters
    if (filters?.isRead !== undefined) {
      conditions.push(eq(notifications.isRead, filters.isRead));
    }

    if (filters?.type) {
      conditions.push(eq(notifications.type, filters.type as any));
    }

    if (filters?.priority) {
      conditions.push(eq(notifications.priority, filters.priority));
    }

    const query = db
      .select()
      .from(notifications)
      .where(and(...conditions))
      .orderBy(desc(notifications.createdAt))
      .limit(filters?.limit || 50);

    return await query;
  }

  async markAsRead(notificationId: string, userId: string): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true, updatedAt: new Date() })
      .where(
        and(
          eq(notifications.id, notificationId),
          eq(notifications.userId, userId)
        )
      );
  }

  async markAllAsRead(userId: string): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true, updatedAt: new Date() })
      .where(eq(notifications.userId, userId));
  }

  async deleteNotification(notificationId: string, userId: string): Promise<void> {
    await db
      .delete(notifications)
      .where(
        and(
          eq(notifications.id, notificationId),
          eq(notifications.userId, userId)
        )
      );
  }

  async getNotificationCounts(userId: string): Promise<{
    total: number;
    unread: number;
    urgent: number;
    byType: Record<string, number>;
  }> {
    const allNotifications = await this.getNotifications(userId, { limit: 1000 });
    
    const counts = {
      total: allNotifications.length,
      unread: allNotifications.filter(n => !n.isRead).length,
      urgent: allNotifications.filter(n => n.priority === 'high' && !n.isRead).length,
      byType: {} as Record<string, number>
    };

    // Count by type
    allNotifications.forEach(notification => {
      counts.byType[notification.type] = (counts.byType[notification.type] || 0) + 1;
    });

    return counts;
  }

  async getUserPreferences(userId: string): Promise<NotificationPreferences> {
    const [preferences] = await db
      .select()
      .from(notificationPreferences)
      .where(eq(notificationPreferences.userId, userId));

    if (!preferences) {
      // Create default preferences
      return this.createDefaultPreferences(userId);
    }

    return preferences;
  }

  async createDefaultPreferences(userId: string): Promise<NotificationPreferences> {
    const [preferences] = await db
      .insert(notificationPreferences)
      .values({
        userId,
        emailNotifications: true,
        pushNotifications: true,
        meetingReminders: true,
        taskDeadlines: true,
        habitReminders: true,
        weeklyDigest: true,
        quietHoursStart: "22:00",
        quietHoursEnd: "08:00",
        timezone: "UTC"
      })
      .returning();

    return preferences;
  }

  async updatePreferences(
    userId: string, 
    updates: Partial<NotificationPreferences>
  ): Promise<NotificationPreferences> {
    const [preferences] = await db
      .update(notificationPreferences)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(notificationPreferences.userId, userId))
      .returning();

    return preferences;
  }

  // Scheduled notification processing
  async processPendingNotifications(): Promise<void> {
    const now = new Date();
    
    const pendingNotifications = await db
      .select()
      .from(notifications)
      .where(
        and(
          lte(notifications.scheduledFor, now),
          or(
            isNull(notifications.expiresAt),
            gte(notifications.expiresAt, now)
          )
        )
      );

    // Process each pending notification
    for (const notification of pendingNotifications) {
      // Clear the scheduledFor to mark as processed
      await db
        .update(notifications)
        .set({ scheduledFor: null, updatedAt: new Date() })
        .where(eq(notifications.id, notification.id));
    }
  }

  // Clean up expired notifications
  async cleanupExpiredNotifications(): Promise<number> {
    const now = new Date();
    
    const result = await db
      .delete(notifications)
      .where(
        and(
          lte(notifications.expiresAt, now)
        )
      );

    return result.rowCount || 0;
  }

  // Helper methods for creating specific notification types
  async createMeetingReminder(
    userId: string,
    meetingId: string,
    meetingTitle: string,
    startTime: Date,
    minutesBefore = 15
  ): Promise<Notification> {
    const reminderTime = new Date(startTime.getTime() - minutesBefore * 60 * 1000);
    
    return this.createNotification({
      type: 'meeting',
      title: `Meeting in ${minutesBefore} minutes`,
      description: meetingTitle,
      userId,
      priority: 'high',
      actionUrl: `/meetings?id=${meetingId}`,
      actionText: 'Join Meeting',
      relatedEntityId: meetingId,
      relatedEntityType: 'meeting',
      scheduledFor: reminderTime,
      source: 'system'
    });
  }

  async createTaskDeadlineReminder(
    userId: string,
    taskId: string,
    taskTitle: string,
    dueDate: Date,
    hoursBefore = 24
  ): Promise<Notification> {
    const reminderTime = new Date(dueDate.getTime() - hoursBefore * 60 * 60 * 1000);
    
    return this.createNotification({
      type: 'deadline',
      title: `Task due in ${hoursBefore} hours`,
      description: taskTitle,
      userId,
      priority: 'high',
      actionUrl: `/tasks?id=${taskId}`,
      actionText: 'View Task',
      relatedEntityId: taskId,
      relatedEntityType: 'task',
      scheduledFor: reminderTime,
      source: 'system'
    });
  }

  async createHabitReminder(
    userId: string,
    habitId: string,
    habitName: string,
    scheduledTime?: Date
  ): Promise<Notification> {
    return this.createNotification({
      type: 'habit',
      title: 'Habit Reminder',
      description: `Time to complete: ${habitName}`,
      userId,
      priority: 'medium',
      actionUrl: `/habits?id=${habitId}`,
      actionText: 'Mark Complete',
      relatedEntityId: habitId,
      relatedEntityType: 'habit',
      scheduledFor: scheduledTime,
      source: 'system'
    });
  }

  async createSystemNotification(
    userId: string,
    title: string,
    description: string,
    priority: 'high' | 'medium' | 'low' = 'medium'
  ): Promise<Notification> {
    return this.createNotification({
      type: 'system',
      title,
      description,
      userId,
      priority,
      source: 'system'
    });
  }
}

export const notificationService = new NotificationService();