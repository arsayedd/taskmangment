import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { formatDistanceToNow } from 'date-fns';
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import NotificationSettings from "./NotificationSettings";

interface Notification {
  id: string;
  title: string;
  description: string;
  type: 'meeting' | 'task' | 'reminder' | 'deadline' | 'habit' | 'system' | 'integration';
  source: string;
  priority: 'high' | 'medium' | 'low';
  isRead: boolean;
  actionUrl?: string;
  actionText?: string;
  relatedEntityId?: string;
  relatedEntityType?: string;
  createdAt: string;
}

interface NotificationCounts {
  total: number;
  unread: number;
  urgent: number;
  byType: Record<string, number>;
}

export default function UnifiedNotifications() {
  const [selectedTab, setSelectedTab] = useState('all');
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Fetch notifications based on selected filter
  const getFilterParams = (): Record<string, string> => {
    if (selectedTab === 'unread') return { isRead: 'false' };
    if (selectedTab === 'urgent') return { priority: 'high', isRead: 'false' };
    if (selectedTab !== 'all') return { type: selectedTab };
    return {};
  };

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['/api/notifications', selectedTab],
    queryFn: async () => {
      const params = new URLSearchParams(getFilterParams());
      const url = `/api/notifications${params.toString() ? '?' + params.toString() : ''}`;
      const response = await apiRequest('GET', url);
      return Array.isArray(response) ? response : [];
    },
  });

  const { data: counts } = useQuery<NotificationCounts>({
    queryKey: ['/api/notifications/counts'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/notifications/counts');
      return response as unknown as NotificationCounts;
    },
  });

  // Mark notification as read
  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      return await apiRequest('PATCH', `/api/notifications/${notificationId}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notifications'] });
      queryClient.invalidateQueries({ queryKey: ['/api/notifications/counts'] });
    },
  });

  // Mark all as read
  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('PATCH', '/api/notifications/read-all');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notifications'] });
      queryClient.invalidateQueries({ queryKey: ['/api/notifications/counts'] });
      toast({
        title: "Success",
        description: "All notifications marked as read",
      });
    },
  });

  // Delete notification
  const deleteNotificationMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      return await apiRequest('DELETE', `/api/notifications/${notificationId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notifications'] });
      queryClient.invalidateQueries({ queryKey: ['/api/notifications/counts'] });
    },
  });

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'meeting': return 'fas fa-video';
      case 'task': return 'fas fa-tasks';
      case 'reminder': return 'fas fa-bell';
      case 'deadline': return 'fas fa-clock';
      case 'habit': return 'fas fa-check-circle';
      case 'system': return 'fas fa-info-circle';
      case 'integration': return 'fas fa-plug';
      default: return 'fas fa-info-circle';
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'meeting': return 'text-blue-600';
      case 'task': return 'text-green-600';
      case 'reminder': return 'text-yellow-600';
      case 'deadline': return 'text-red-600';
      case 'habit': return 'text-purple-600';
      case 'system': return 'text-gray-600';
      case 'integration': return 'text-indigo-600';
      default: return 'text-gray-600';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-l-red-500 bg-red-50 dark:bg-red-950/20';
      case 'medium': return 'border-l-yellow-500 bg-yellow-50 dark:bg-yellow-950/20';
      case 'low': return 'border-l-green-500 bg-green-50 dark:bg-green-950/20';
      default: return 'border-l-gray-500 bg-gray-50 dark:bg-gray-950/20';
    }
  };

  const formatTimestamp = (timestamp: string) => {
    return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
  };

  const handleActionClick = (notification: Notification) => {
    if (notification.actionUrl) {
      // Navigate to the action URL
      if (notification.actionUrl.startsWith('http')) {
        window.open(notification.actionUrl, '_blank');
      } else {
        window.location.href = notification.actionUrl;
      }
    }
    
    // Mark as read when action is taken
    if (!notification.isRead) {
      markAsReadMutation.mutate(notification.id);
    }
  };

  const handleDismiss = (notificationId: string) => {
    deleteNotificationMutation.mutate(notificationId);
  };

  const unreadCount = counts?.unread || 0;
  const urgentCount = counts?.urgent || 0;

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center">
          <i className="fas fa-bell mr-2 text-blue-500"></i>
          Notifications Center
          {unreadCount > 0 && (
            <Badge variant="destructive" className="ml-2">
              {unreadCount}
            </Badge>
          )}
        </h3>
        <div className="flex space-x-2">
          <Button 
            size="sm" 
            variant="outline" 
            className="text-xs whitespace-nowrap" 
            data-testid="button-mark-all-read"
            onClick={() => markAllAsReadMutation.mutate()}
            disabled={markAllAsReadMutation.isPending}
          >
            <i className="fas fa-check-double mr-2"></i>
            Mark All Read
          </Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" className="text-xs" data-testid="button-notification-settings">
                <i className="fas fa-cog mr-1"></i>
                Settings
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl">
              <NotificationSettings />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
          <TabsTrigger value="unread" className="text-xs">
            Unread {unreadCount > 0 && `(${unreadCount})`}
          </TabsTrigger>
          <TabsTrigger value="urgent" className="text-xs">
            Urgent {urgentCount > 0 && `(${urgentCount})`}
          </TabsTrigger>
          <TabsTrigger value="meeting" className="text-xs">Meetings</TabsTrigger>
          <TabsTrigger value="task" className="text-xs">Tasks</TabsTrigger>
          <TabsTrigger value="system" className="text-xs">System</TabsTrigger>
        </TabsList>

        <TabsContent value={selectedTab} className="mt-4">
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">
                <i className="fas fa-spinner fa-spin text-2xl mb-4"></i>
                <p>Loading notifications...</p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <i className="fas fa-inbox text-4xl mb-4 opacity-50"></i>
                <p>No notifications in this category</p>
                <p className="text-sm mt-2">You're all caught up! 🎉</p>
              </div>
            ) : (
              notifications.map((notification: Notification) => (
                <div 
                  key={notification.id}
                  className={`p-4 border-l-4 rounded-r-lg ${getPriorityColor(notification.priority)} ${
                    !notification.isRead ? 'ring-1 ring-blue-200' : ''
                  }`}
                  data-testid={`notification-${notification.id}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <i className={`${getNotificationIcon(notification.type)} ${getNotificationColor(notification.type)}`}></i>
                        <h4 className={`font-medium ${!notification.isRead ? 'text-foreground' : 'text-muted-foreground'}`}>
                          {notification.title}
                        </h4>
                        {!notification.isRead && (
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        )}
                        <Badge 
                          variant={notification.priority === 'high' ? 'destructive' : 'secondary'}
                          className="text-xs"
                        >
                          {notification.priority}
                        </Badge>
                      </div>
                      
                      <p className="text-sm text-muted-foreground mb-2">
                        {notification.description}
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3 text-xs text-muted-foreground">
                          <span className="flex items-center">
                            <i className="fas fa-building mr-1"></i>
                            {notification.source}
                          </span>
                          <span className="flex items-center">
                            <i className="fas fa-clock mr-1"></i>
                            {formatTimestamp(notification.createdAt)}
                          </span>
                        </div>
                        
                        <div className="flex space-x-2">
                          {notification.actionText && (
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="text-xs h-7"
                              data-testid={`button-action-${notification.id}`}
                              onClick={() => handleActionClick(notification)}
                            >
                              {notification.actionText}
                            </Button>
                          )}
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="text-xs h-7 w-7 p-0"
                            data-testid={`button-dismiss-${notification.id}`}
                            onClick={() => handleDismiss(notification.id)}
                            disabled={deleteNotificationMutation.isPending}
                          >
                            <i className="fas fa-times"></i>
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Integration Status */}
      <div className="mt-6 pt-4 border-t">
        <h4 className="font-medium text-sm text-muted-foreground mb-3">Notification Sources</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {[
            { name: 'System', icon: 'fas fa-cog', status: 'connected' },
            { name: 'Tasks', icon: 'fas fa-tasks', status: 'connected' },
            { name: 'Meetings', icon: 'fas fa-video', status: 'connected' },
            { name: 'Habits', icon: 'fas fa-check-circle', status: 'connected' },
          ].map((service) => (
            <div 
              key={service.name}
              className="flex items-center space-x-2 p-2 bg-muted/50 rounded"
            >
              <i className={`${service.icon} ${service.status === 'connected' ? 'text-green-600' : 'text-gray-400'}`}></i>
              <span className="text-xs">{service.name}</span>
              <div className={`w-2 h-2 rounded-full ${service.status === 'connected' ? 'bg-green-500' : 'bg-gray-400'}`}></div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}