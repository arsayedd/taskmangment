import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import Header from "@/components/dashboard/Header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";

export default function Settings() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading settings...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const safeUser = user || {};

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-auto p-6" data-testid="settings-main">
          <div className="max-w-4xl mx-auto">
            {/* Settings Header */}
            <div className="mb-6">
              <h1 className="text-2xl font-semibold">Settings</h1>
              <p className="text-muted-foreground">Manage your account and preferences</p>
            </div>

            <div className="space-y-6">
              {/* Profile Section */}
              <Card className="p-6">
                <h2 className="text-lg font-semibold mb-4">Profile Information</h2>
                <div className="flex items-center space-x-4 mb-6">
                  {safeUser.profileImageUrl ? (
                    <img 
                      src={safeUser.profileImageUrl}
                      alt="Profile"
                      className="w-16 h-16 rounded-full object-cover"
                      data-testid="img-profile-avatar"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center">
                      <span className="text-primary-foreground text-xl font-medium">
                        {safeUser.firstName?.[0] || safeUser.email?.[0] || 'U'}
                      </span>
                    </div>
                  )}
                  <div>
                    <h3 className="font-medium" data-testid="text-user-name">
                      {safeUser.firstName || 'User'} {safeUser.lastName || ''}
                    </h3>
                    <p className="text-muted-foreground" data-testid="text-user-email">
                      {safeUser.email || 'No email provided'}
                    </p>
                  </div>
                </div>
                <Button variant="outline" data-testid="button-edit-profile">
                  <i className="fas fa-edit mr-2"></i>Edit Profile
                </Button>
              </Card>

              {/* Integrations Section */}
              <Card className="p-6">
                <h2 className="text-lg font-semibold mb-4">Connected Integrations</h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <i className="fas fa-calendar text-red-500"></i>
                      <div>
                        <p className="font-medium">Google Calendar</p>
                        <p className="text-sm text-muted-foreground">Sync meetings and events</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline" className="text-yellow-600">Pending</Badge>
                      <Button variant="outline" size="sm" data-testid="button-connect-google-calendar">
                        Connect
                      </Button>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <i className="fas fa-sticky-note text-red-500"></i>
                      <div>
                        <p className="font-medium">Notion</p>
                        <p className="text-sm text-muted-foreground">Import tasks and notes</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className="bg-green-500 text-white">Connected</Badge>
                      <Button variant="outline" size="sm" data-testid="button-disconnect-notion">
                        Disconnect
                      </Button>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <i className="fas fa-tasks text-purple-500"></i>
                      <div>
                        <p className="font-medium">Asana</p>
                        <p className="text-sm text-muted-foreground">Sync project tasks</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline" className="text-yellow-600">Partial</Badge>
                      <Button variant="outline" size="sm" data-testid="button-fix-asana">
                        Fix Connection
                      </Button>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <i className="fas fa-trello text-blue-500"></i>
                      <div>
                        <p className="font-medium">Trello</p>
                        <p className="text-sm text-muted-foreground">Import boards and cards</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline" className="text-red-600">Disconnected</Badge>
                      <Button variant="outline" size="sm" data-testid="button-connect-trello">
                        Connect
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Notification Settings */}
              <Card className="p-6">
                <h2 className="text-lg font-semibold mb-4">Notification Preferences</h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Meeting Reminders</p>
                      <p className="text-sm text-muted-foreground">Get notified before meetings start</p>
                    </div>
                    <Switch defaultChecked data-testid="switch-meeting-reminders" />
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Task Due Dates</p>
                      <p className="text-sm text-muted-foreground">Reminders for approaching deadlines</p>
                    </div>
                    <Switch defaultChecked data-testid="switch-task-reminders" />
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Prayer Time Notifications</p>
                      <p className="text-sm text-muted-foreground">Prayer time reminders (Egypt timezone)</p>
                    </div>
                    <Switch defaultChecked data-testid="switch-prayer-notifications" />
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Daily AI Summary</p>
                      <p className="text-sm text-muted-foreground">Morning summary of your day</p>
                    </div>
                    <Switch defaultChecked data-testid="switch-ai-summary" />
                  </div>
                </div>
              </Card>

              {/* AI Settings */}
              <Card className="p-6">
                <h2 className="text-lg font-semibold mb-4">AI Assistant Settings</h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Natural Language Processing</p>
                      <p className="text-sm text-muted-foreground">Enable AI command parsing</p>
                    </div>
                    <Switch defaultChecked data-testid="switch-ai-nlp" />
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Smart Suggestions</p>
                      <p className="text-sm text-muted-foreground">AI-powered productivity tips</p>
                    </div>
                    <Switch defaultChecked data-testid="switch-ai-suggestions" />
                  </div>
                </div>
              </Card>

              {/* Location Settings */}
              <Card className="p-6">
                <h2 className="text-lg font-semibold mb-4">Location & Time</h2>
                <div className="space-y-4">
                  <div>
                    <p className="font-medium mb-2">Prayer Times Location</p>
                    <p className="text-sm text-muted-foreground mb-3">Currently set to Cairo, Egypt</p>
                    <Button variant="outline" data-testid="button-change-location">
                      <i className="fas fa-map-marker-alt mr-2"></i>Change Location
                    </Button>
                  </div>

                  <Separator />

                  <div>
                    <p className="font-medium mb-2">Timezone</p>
                    <p className="text-sm text-muted-foreground">Africa/Cairo (GMT+2)</p>
                  </div>
                </div>
              </Card>

              {/* Account Actions */}
              <Card className="p-6">
                <h2 className="text-lg font-semibold mb-4">Account</h2>
                <div className="space-y-4">
                  <Button
                    variant="outline"
                    onClick={() => window.location.href = '/api/logout'}
                    data-testid="button-logout"
                  >
                    <i className="fas fa-sign-out-alt mr-2"></i>Sign Out
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}