import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface NotificationPreferences {
  id: string;
  userId: string;
  emailNotifications: boolean;
  pushNotifications: boolean;
  meetingReminders: boolean;
  taskDeadlines: boolean;
  habitReminders: boolean;
  weeklyDigest: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  timezone: string;
}

export default function NotificationSettings() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Fetch current preferences
  const { data: preferences, isLoading } = useQuery<NotificationPreferences>({
    queryKey: ['/api/notifications/preferences'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/notifications/preferences');
      return response as unknown as NotificationPreferences;
    },
  });

  // Update preferences
  const updatePreferencesMutation = useMutation({
    mutationFn: async (updates: Partial<NotificationPreferences>) => {
      return await apiRequest('PATCH', '/api/notifications/preferences', updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notifications/preferences'] });
      toast({
        title: 'Settings Updated',
        description: 'Your notification preferences have been saved.',
      });
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to update notification preferences.',
        variant: 'destructive',
      });
    },
  });

  const handleToggle = (key: keyof NotificationPreferences, value: boolean) => {
    updatePreferencesMutation.mutate({ [key]: value });
  };

  const handleTimeChange = (key: 'quietHoursStart' | 'quietHoursEnd', value: string) => {
    updatePreferencesMutation.mutate({ [key]: value });
  };

  if (isLoading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center py-8">
          <i className="fas fa-spinner fa-spin text-2xl text-muted-foreground"></i>
          <span className="ml-2 text-muted-foreground">Loading settings...</span>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 max-w-2xl">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold flex items-center mb-2">
            <i className="fas fa-cog mr-2 text-blue-500"></i>
            Notification Settings
          </h3>
          <p className="text-sm text-muted-foreground">
            Configure how and when you receive notifications from OneFlow.
          </p>
        </div>

        <Separator />

        {/* Delivery Methods */}
        <div className="space-y-4">
          <h4 className="font-medium">Delivery Methods</h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="push-notifications">Push Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Receive notifications in your browser
                </p>
              </div>
              <Switch
                id="push-notifications"
                checked={preferences?.pushNotifications || false}
                onCheckedChange={(checked) => handleToggle('pushNotifications', checked)}
                disabled={updatePreferencesMutation.isPending}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="email-notifications">Email Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Receive important notifications via email
                </p>
              </div>
              <Switch
                id="email-notifications"
                checked={preferences?.emailNotifications || false}
                onCheckedChange={(checked) => handleToggle('emailNotifications', checked)}
                disabled={updatePreferencesMutation.isPending}
              />
            </div>
          </div>
        </div>

        <Separator />

        {/* Notification Types */}
        <div className="space-y-4">
          <h4 className="font-medium">Notification Types</h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="meeting-reminders">Meeting Reminders</Label>
                <p className="text-sm text-muted-foreground">
                  Get notified before meetings start
                </p>
              </div>
              <Switch
                id="meeting-reminders"
                checked={preferences?.meetingReminders || false}
                onCheckedChange={(checked) => handleToggle('meetingReminders', checked)}
                disabled={updatePreferencesMutation.isPending}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="task-deadlines">Task Deadlines</Label>
                <p className="text-sm text-muted-foreground">
                  Reminders for approaching task deadlines
                </p>
              </div>
              <Switch
                id="task-deadlines"
                checked={preferences?.taskDeadlines || false}
                onCheckedChange={(checked) => handleToggle('taskDeadlines', checked)}
                disabled={updatePreferencesMutation.isPending}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="habit-reminders">Habit Reminders</Label>
                <p className="text-sm text-muted-foreground">
                  Daily reminders for your habits
                </p>
              </div>
              <Switch
                id="habit-reminders"
                checked={preferences?.habitReminders || false}
                onCheckedChange={(checked) => handleToggle('habitReminders', checked)}
                disabled={updatePreferencesMutation.isPending}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="weekly-digest">Weekly Digest</Label>
                <p className="text-sm text-muted-foreground">
                  Weekly summary of your productivity
                </p>
              </div>
              <Switch
                id="weekly-digest"
                checked={preferences?.weeklyDigest || false}
                onCheckedChange={(checked) => handleToggle('weeklyDigest', checked)}
                disabled={updatePreferencesMutation.isPending}
              />
            </div>
          </div>
        </div>

        <Separator />

        {/* Quiet Hours */}
        <div className="space-y-4">
          <h4 className="font-medium">Quiet Hours</h4>
          <p className="text-sm text-muted-foreground">
            Set hours when you don't want to receive notifications
          </p>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Label htmlFor="quiet-start">From:</Label>
              <input
                id="quiet-start"
                type="time"
                value={preferences?.quietHoursStart || '22:00'}
                onChange={(e) => handleTimeChange('quietHoursStart', e.target.value)}
                className="px-3 py-1 border rounded-md text-sm"
                disabled={updatePreferencesMutation.isPending}
              />
            </div>
            <div className="flex items-center space-x-2">
              <Label htmlFor="quiet-end">To:</Label>
              <input
                id="quiet-end"
                type="time"
                value={preferences?.quietHoursEnd || '08:00'}
                onChange={(e) => handleTimeChange('quietHoursEnd', e.target.value)}
                className="px-3 py-1 border rounded-md text-sm"
                disabled={updatePreferencesMutation.isPending}
              />
            </div>
          </div>
        </div>

        <Separator />

        {/* Actions */}
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={() => {
              // Reset to defaults
              const defaults = {
                emailNotifications: true,
                pushNotifications: true,
                meetingReminders: true,
                taskDeadlines: true,
                habitReminders: true,
                weeklyDigest: true,
                quietHoursStart: '22:00',
                quietHoursEnd: '08:00',
              };
              updatePreferencesMutation.mutate(defaults);
            }}
            disabled={updatePreferencesMutation.isPending}
          >
            Reset to Defaults
          </Button>
          
          <div className="text-sm text-muted-foreground">
            Settings are automatically saved
          </div>
        </div>
      </div>
    </Card>
  );
}