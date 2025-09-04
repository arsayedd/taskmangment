import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Sidebar from "@/components/dashboard/Sidebar";
import Header from "@/components/dashboard/Header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

interface Integration {
  name: string;
  connected: boolean;
  lastSync?: Date;
  error?: string;
  description: string;
  icon: string;
  color: string;
  fields: Array<{
    name: string;
    label: string;
    type: 'text' | 'password' | 'textarea';
    placeholder: string;
    required: boolean;
  }>;
}

const AVAILABLE_INTEGRATIONS: Integration[] = [
  {
    name: 'Google Calendar',
    description: 'Sync meetings and events automatically',
    icon: 'fab fa-google',
    color: 'bg-blue-500',
    connected: false,
    fields: [
      {
        name: 'clientId',
        label: 'Google Client ID',
        type: 'text',
        placeholder: 'your-google-client-id.googleusercontent.com',
        required: true,
      },
      {
        name: 'clientSecret',
        label: 'Google Client Secret',
        type: 'password',
        placeholder: 'your-google-client-secret',
        required: true,
      },
      {
        name: 'serviceAccountKey',
        label: 'Service Account Key (JSON)',
        type: 'textarea',
        placeholder: 'Paste your service account JSON key here',
        required: false,
      },
    ],
  },
  {
    name: 'Notion',
    description: 'Import tasks and notes from your workspace',
    icon: 'fas fa-sticky-note',
    color: 'bg-black',
    connected: false,
    fields: [
      {
        name: 'integrationToken',
        label: 'Notion Integration Token',
        type: 'password',
        placeholder: 'secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
        required: true,
      },
      {
        name: 'databaseId',
        label: 'Database ID (optional)',
        type: 'text',
        placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx',
        required: false,
      },
      {
        name: 'pageUrl',
        label: 'Notion Page URL',
        type: 'text',
        placeholder: 'https://www.notion.so/your-page-id',
        required: false,
      },
    ],
  },
  {
    name: 'Asana',
    description: 'Sync project tasks and assignments',
    icon: 'fas fa-tasks',
    color: 'bg-red-500',
    connected: false,
    fields: [
      {
        name: 'apiKey',
        label: 'Asana API Key',
        type: 'password',
        placeholder: '1/xxxxxxxx:xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
        required: true,
      },
      {
        name: 'workspaceId',
        label: 'Workspace ID (optional)',
        type: 'text',
        placeholder: '1234567890',
        required: false,
      },
      {
        name: 'projectId',
        label: 'Default Project ID',
        type: 'text',
        placeholder: '1234567890',
        required: false,
      },
    ],
  },
  {
    name: 'Trello',
    description: 'Import boards and cards from Trello',
    icon: 'fab fa-trello',
    color: 'bg-blue-600',
    connected: false,
    fields: [
      {
        name: 'apiKey',
        label: 'Trello API Key',
        type: 'text',
        placeholder: 'your-trello-api-key',
        required: true,
      },
      {
        name: 'token',
        label: 'Trello Token',
        type: 'password',
        placeholder: 'your-trello-token',
        required: true,
      },
      {
        name: 'boardId',
        label: 'Default Board ID',
        type: 'text',
        placeholder: 'board-id-for-default-imports',
        required: false,
      },
    ],
  },
];

export default function Integrations() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null);
  const [isConfigureDialogOpen, setIsConfigureDialogOpen] = useState(false);
  const [credentials, setCredentials] = useState<Record<string, string>>({});
  const [autoSync, setAutoSync] = useState(true);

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

  const { data: integrationStatuses, isLoading: statusLoading } = useQuery({
    queryKey: ["/api/integrations/status"],
    retry: false,
    enabled: isAuthenticated,
  });

  const connectMutation = useMutation({
    mutationFn: async (data: { integration: string; credentials: Record<string, string> }) => {
      return await apiRequest('POST', '/api/integrations/connect', data);
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/integrations/status'] });
      toast({ 
        title: "✅ Connected!", 
        description: `Successfully connected to ${variables.integration}`,
      });
      setIsConfigureDialogOpen(false);
      setCredentials({});
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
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
      toast({ 
        title: "❌ Connection Failed", 
        description: "Please check your credentials and try again", 
        variant: "destructive" 
      });
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: async (integration: string) => {
      return await apiRequest('DELETE', `/api/integrations/${integration}`);
    },
    onSuccess: (data, integration) => {
      queryClient.invalidateQueries({ queryKey: ['/api/integrations/status'] });
      toast({ 
        title: "✅ Disconnected", 
        description: `Successfully disconnected from ${integration}`,
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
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
      toast({ 
        title: "❌ Error", 
        description: "Failed to disconnect integration", 
        variant: "destructive" 
      });
    },
  });

  const syncMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('POST', '/api/integrations/sync');
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard'] });
      toast({ 
        title: "✅ Sync Complete!", 
        description: `Synced ${data.synced?.tasks || 0} tasks, ${data.synced?.meetings || 0} meetings, ${data.synced?.notes || 0} notes`,
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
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
      toast({ 
        title: "❌ Sync Failed", 
        description: "Failed to sync data from integrations", 
        variant: "destructive" 
      });
    },
  });

  if (isLoading || statusLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading integrations...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const handleConnect = (integration: Integration) => {
    setSelectedIntegration(integration);
    setCredentials({});
    setIsConfigureDialogOpen(true);
  };

  const handleSubmitCredentials = () => {
    if (!selectedIntegration) return;
    
    const requiredFields = selectedIntegration.fields.filter(field => field.required);
    const missingFields = requiredFields.filter(field => !credentials[field.name]);
    
    if (missingFields.length > 0) {
      toast({
        title: "Missing Information",
        description: `Please fill in all required fields: ${missingFields.map(f => f.label).join(', ')}`,
        variant: "destructive",
      });
      return;
    }

    connectMutation.mutate({
      integration: selectedIntegration.name,
      credentials,
    });
  };

  const getIntegrationStatus = (integrationName: string) => {
    if (!integrationStatuses) return { connected: false, error: 'Loading...' };
    return integrationStatuses.find((status: any) => status.name === integrationName) || { connected: false };
  };

  const getStatusBadge = (status: any) => {
    if (status.connected) {
      return <Badge className="bg-green-500 text-white">Connected</Badge>;
    } else if (status.error?.includes('partial') || status.error?.includes('Partial')) {
      return <Badge className="bg-yellow-500 text-white">Partial</Badge>;
    } else if (status.error?.includes('pending') || status.error?.includes('Pending')) {
      return <Badge className="bg-blue-500 text-white">Pending</Badge>;
    } else {
      return <Badge variant="outline" className="text-muted-foreground">Disconnected</Badge>;
    }
  };

  const connectedCount = integrationStatuses?.filter((status: any) => status.connected).length || 0;

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-auto p-6" data-testid="integrations-main">
          <div className="max-w-6xl mx-auto">
            {/* Integrations Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold flex items-center">
                  <i className="fas fa-plug mr-3 text-purple-500"></i>
                  Integrations
                </h1>
                <p className="text-muted-foreground">Connect your favorite tools to centralize your workflow</p>
              </div>
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={autoSync}
                    onCheckedChange={setAutoSync}
                    data-testid="switch-auto-sync"
                  />
                  <Label>Auto Sync</Label>
                </div>
                <Button 
                  onClick={() => syncMutation.mutate()}
                  disabled={syncMutation.isPending}
                  className="bg-purple-500 hover:bg-purple-600"
                  data-testid="button-sync-all"
                >
                  {syncMutation.isPending ? (
                    <>
                      <i className="fas fa-spinner animate-spin mr-2"></i>
                      Syncing...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-sync mr-2"></i>
                      Sync All
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                    <i className="fas fa-check-circle text-green-500"></i>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Connected</p>
                    <p className="text-2xl font-bold">{connectedCount}</p>
                  </div>
                </div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                    <i className="fas fa-tools text-blue-500"></i>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Available</p>
                    <p className="text-2xl font-bold">{AVAILABLE_INTEGRATIONS.length}</p>
                  </div>
                </div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                    <i className="fas fa-sync-alt text-purple-500"></i>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Last Sync</p>
                    <p className="text-sm font-medium">Just now</p>
                  </div>
                </div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-lg">
                    <i className="fas fa-bolt text-orange-500"></i>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Auto Sync</p>
                    <p className="text-sm font-medium">{autoSync ? 'Enabled' : 'Disabled'}</p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Integration Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {AVAILABLE_INTEGRATIONS.map((integration) => {
                const status = getIntegrationStatus(integration.name);
                
                return (
                  <Card key={integration.name} className="p-6 hover:shadow-lg transition-all duration-200" data-testid={`integration-card-${integration.name.toLowerCase().replace(' ', '-')}`}>
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className={`p-3 ${integration.color} rounded-lg text-white`}>
                          <i className={`${integration.icon} text-xl`}></i>
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">{integration.name}</h3>
                          <p className="text-sm text-muted-foreground">{integration.description}</p>
                        </div>
                      </div>
                      {getStatusBadge(status)}
                    </div>

                    {status.error && !status.connected && (
                      <div className="mb-4 p-3 bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                        <p className="text-sm text-yellow-700 dark:text-yellow-300">
                          <i className="fas fa-exclamation-triangle mr-2"></i>
                          {status.error}
                        </p>
                      </div>
                    )}

                    {status.connected && status.lastSync && (
                      <div className="mb-4 p-3 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg">
                        <p className="text-sm text-green-700 dark:text-green-300">
                          <i className="fas fa-check-circle mr-2"></i>
                          Last synced: {new Date(status.lastSync).toLocaleString()}
                        </p>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      {status.connected ? (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => disconnectMutation.mutate(integration.name)}
                            disabled={disconnectMutation.isPending}
                            className="text-red-500 hover:text-red-700"
                            data-testid={`button-disconnect-${integration.name.toLowerCase().replace(' ', '-')}`}
                          >
                            <i className="fas fa-unlink mr-2"></i>
                            Disconnect
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleConnect(integration)}
                            data-testid={`button-reconfigure-${integration.name.toLowerCase().replace(' ', '-')}`}
                          >
                            <i className="fas fa-cog mr-2"></i>
                            Reconfigure
                          </Button>
                        </>
                      ) : (
                        <Button
                          onClick={() => handleConnect(integration)}
                          className="w-full bg-primary hover:bg-primary/90"
                          data-testid={`button-connect-${integration.name.toLowerCase().replace(' ', '-')}`}
                        >
                          <i className="fas fa-plug mr-2"></i>
                          Connect
                        </Button>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>

            {/* Configure Integration Dialog */}
            <Dialog open={isConfigureDialogOpen} onOpenChange={setIsConfigureDialogOpen}>
              <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {selectedIntegration && (
                      <>
                        <i className={`${selectedIntegration.icon} mr-2 text-purple-500`}></i>
                        Configure {selectedIntegration.name}
                      </>
                    )}
                  </DialogTitle>
                </DialogHeader>
                {selectedIntegration && (
                  <div className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      {selectedIntegration.description}
                    </p>
                    
                    {selectedIntegration.fields.map((field) => (
                      <div key={field.name} className="space-y-2">
                        <Label htmlFor={field.name}>
                          {field.label}
                          {field.required && <span className="text-red-500 ml-1">*</span>}
                        </Label>
                        {field.type === 'textarea' ? (
                          <Textarea
                            id={field.name}
                            placeholder={field.placeholder}
                            value={credentials[field.name] || ''}
                            onChange={(e) => setCredentials(prev => ({
                              ...prev,
                              [field.name]: e.target.value
                            }))}
                            rows={4}
                            data-testid={`input-${field.name}`}
                          />
                        ) : (
                          <Input
                            id={field.name}
                            type={field.type}
                            placeholder={field.placeholder}
                            value={credentials[field.name] || ''}
                            onChange={(e) => setCredentials(prev => ({
                              ...prev,
                              [field.name]: e.target.value
                            }))}
                            data-testid={`input-${field.name}`}
                          />
                        )}
                      </div>
                    ))}
                    
                    <div className="flex justify-end space-x-2 pt-4">
                      <Button
                        variant="outline"
                        onClick={() => setIsConfigureDialogOpen(false)}
                        data-testid="button-cancel-configure"
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleSubmitCredentials}
                        disabled={connectMutation.isPending}
                        className="bg-purple-500 hover:bg-purple-600"
                        data-testid="button-save-configure"
                      >
                        {connectMutation.isPending ? (
                          <>
                            <i className="fas fa-spinner animate-spin mr-2"></i>
                            Connecting...
                          </>
                        ) : (
                          <>
                            <i className="fas fa-save mr-2"></i>
                            Connect
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </main>
      </div>
    </div>
  );
}