import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";

interface Notification {
  id: string;
  title: string;
  description: string;
  type: 'meeting' | 'task' | 'reminder' | 'slack' | 'email' | 'asana' | 'trello';
  source: string;
  timestamp: string;
  isRead: boolean;
  priority: 'high' | 'medium' | 'low';
  actionUrl?: string;
  actionText?: string;
}

export default function UnifiedNotifications() {
  const [selectedTab, setSelectedTab] = useState('all');

  // Mock notifications data - in real app this would come from various APIs
  const mockNotifications: Notification[] = [
    {
      id: '1',
      title: 'Meeting in 15 minutes',
      description: 'Daily standup with the team',
      type: 'meeting',
      source: 'Google Calendar',
      timestamp: '2025-01-04T15:45:00Z',
      isRead: false,
      priority: 'high',
      actionText: 'Join Meeting',
      actionUrl: '#',
    },
    {
      id: '2',
      title: 'Task deadline approaching',
      description: 'Complete quarterly report by end of day',
      type: 'task',
      source: 'Asana',
      timestamp: '2025-01-04T14:30:00Z',
      isRead: false,
      priority: 'high',
      actionText: 'View Task',
      actionUrl: '#',
    },
    {
      id: '3',
      title: 'New message from Sarah',
      description: 'Can you review the design mockups?',
      type: 'slack',
      source: 'Slack',
      timestamp: '2025-01-04T14:15:00Z',
      isRead: true,
      priority: 'medium',
      actionText: 'Reply',
      actionUrl: '#',
    },
    {
      id: '4',
      title: 'Card moved to "In Progress"',
      description: 'Website redesign project updated',
      type: 'trello',
      source: 'Trello',
      timestamp: '2025-01-04T13:20:00Z',
      isRead: true,
      priority: 'low',
      actionText: 'View Board',
      actionUrl: '#',
    },
    {
      id: '5',
      title: 'Reminder: Take a break',
      description: "You've been working for 2 hours straight",
      type: 'reminder',
      source: 'ProductivityHub',
      timestamp: '2025-01-04T16:00:00Z',
      isRead: false,
      priority: 'medium',
      actionText: 'Snooze',
      actionUrl: '#',
    },
  ];

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'meeting': return 'fas fa-video';
      case 'task': return 'fas fa-tasks';
      case 'reminder': return 'fas fa-bell';
      case 'slack': return 'fab fa-slack';
      case 'email': return 'fas fa-envelope';
      case 'asana': return 'fas fa-project-diagram';
      case 'trello': return 'fab fa-trello';
      default: return 'fas fa-info-circle';
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'meeting': return 'text-blue-600';
      case 'task': return 'text-green-600';
      case 'reminder': return 'text-yellow-600';
      case 'slack': return 'text-purple-600';
      case 'email': return 'text-red-600';
      case 'asana': return 'text-orange-600';
      case 'trello': return 'text-indigo-600';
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
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));

    if (minutes < 60) {
      return `${minutes}m ago`;
    } else if (hours < 24) {
      return `${hours}h ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const filteredNotifications = mockNotifications.filter(notification => {
    if (selectedTab === 'all') return true;
    if (selectedTab === 'unread') return !notification.isRead;
    if (selectedTab === 'urgent') return notification.priority === 'high';
    return notification.type === selectedTab;
  });

  const unreadCount = mockNotifications.filter(n => !n.isRead).length;
  const urgentCount = mockNotifications.filter(n => n.priority === 'high' && !n.isRead).length;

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
          <Button size="sm" variant="outline" className="text-xs" data-testid="button-mark-all-read">
            <i className="fas fa-check-double mr-1"></i>
            Mark All Read
          </Button>
          <Button size="sm" variant="outline" className="text-xs" data-testid="button-notification-settings">
            <i className="fas fa-cog mr-1"></i>
            Settings
          </Button>
        </div>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
          <TabsTrigger value="unread" className="text-xs">
            Unread {unreadCount > 0 && `(${unreadCount})`}
          </TabsTrigger>
          <TabsTrigger value="urgent" className="text-xs">
            Urgent {urgentCount > 0 && `(${urgentCount})`}
          </TabsTrigger>
          <TabsTrigger value="meeting" className="text-xs">Meetings</TabsTrigger>
          <TabsTrigger value="task" className="text-xs">Tasks</TabsTrigger>
        </TabsList>

        <TabsContent value={selectedTab} className="mt-4">
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {filteredNotifications.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <i className="fas fa-inbox text-4xl mb-4 opacity-50"></i>
                <p>No notifications in this category</p>
                <p className="text-sm mt-2">You're all caught up! 🎉</p>
              </div>
            ) : (
              filteredNotifications.map((notification) => (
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
                            {formatTimestamp(notification.timestamp)}
                          </span>
                        </div>
                        
                        <div className="flex space-x-2">
                          {notification.actionText && (
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="text-xs h-7"
                              data-testid={`button-action-${notification.id}`}
                            >
                              {notification.actionText}
                            </Button>
                          )}
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="text-xs h-7 w-7 p-0"
                            data-testid={`button-dismiss-${notification.id}`}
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

      {/* Quick Integration Status */}
      <div className="mt-6 pt-4 border-t">
        <h4 className="font-medium text-sm text-muted-foreground mb-3">Connected Services</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {[
            { name: 'Slack', icon: 'fab fa-slack', status: 'connected' },
            { name: 'Asana', icon: 'fas fa-project-diagram', status: 'connected' },
            { name: 'Trello', icon: 'fab fa-trello', status: 'disconnected' },
            { name: 'Notion', icon: 'fas fa-sticky-note', status: 'connected' },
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