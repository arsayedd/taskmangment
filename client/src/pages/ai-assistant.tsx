import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Sidebar from "@/components/dashboard/Sidebar";
import Header from "@/components/dashboard/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Brain,
  Mic,
  FileText,
  Zap,
  CheckSquare,
  Clock,
  Users,
  Lightbulb,
  Target,
  TrendingUp,
  Download,
  Upload,
  Play,
  Pause,
  Square,
  RefreshCw,
  Sparkles,
  MessageSquare,
  Calendar,
  AlertCircle,
  CheckCircle,
  ArrowRight,
  Filter,
  Search,
  Star,
  Volume2,
  FileAudio,
  Video,
  Headphones
} from "lucide-react";
import { format, parseISO } from "date-fns";

interface TranscriptSegment {
  id: string;
  speaker: string;
  timestamp: string;
  text: string;
  confidence: number;
}

interface MeetingSummary {
  id: string;
  meetingId: string;
  keyPoints: string[];
  decisions: string[];
  actionItems: ActionItem[];
  sentiment: 'positive' | 'neutral' | 'negative';
  topics: string[];
  duration: number;
  attendeeInsights: { [key: string]: string };
}

interface ActionItem {
  id: string;
  task: string;
  assignee: string;
  priority: 'high' | 'medium' | 'low';
  dueDate?: string;
  context: string;
}

interface SmartSuggestion {
  id: string;
  type: 'task' | 'followup' | 'agenda' | 'optimization';
  title: string;
  description: string;
  confidence: number;
  action?: string;
}

export default function AIAssistant() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  
  const [selectedTab, setSelectedTab] = useState('transcript');
  const [isRecording, setIsRecording] = useState(false);
  const [transcriptText, setTranscriptText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState<string>('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  // Auth check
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

  // Fetch meetings for selection
  const { data: meetings } = useQuery({
    queryKey: ["/api/meetings"],
    retry: false,
    enabled: isAuthenticated,
  });

  // Fetch AI analysis data
  const { data: aiAnalysis, isLoading: analysisLoading } = useQuery({
    queryKey: ["/api/ai/meeting-analysis", selectedMeeting],
    retry: false,
    enabled: isAuthenticated && !!selectedMeeting,
  });

  // Generate AI Summary Mutation
  const generateSummaryMutation = useMutation({
    mutationFn: async (data: { meetingId?: string; transcript?: string; audioFile?: File }) => {
      const formData = new FormData();
      if (data.meetingId) formData.append('meetingId', data.meetingId);
      if (data.transcript) formData.append('transcript', data.transcript);
      if (data.audioFile) formData.append('audioFile', data.audioFile);
      
      const response = await apiRequest(`/api/ai/generate-meeting-summary`, {
        method: 'POST',
        body: formData,
      });
      return response;
    },
    onSuccess: () => {
      toast({
        title: "AI Analysis Complete",
        description: "Meeting summary and action items have been generated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/ai/meeting-analysis"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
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
        title: "Analysis Failed",
        description: "Failed to generate AI summary. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Mock data for demonstration
  const mockTranscript: TranscriptSegment[] = [
    {
      id: '1',
      speaker: 'John Smith',
      timestamp: '00:00:15',
      text: 'Good morning everyone, let\'s start with our weekly planning session. We have several items to discuss today.',
      confidence: 0.95
    },
    {
      id: '2',
      speaker: 'Sarah Johnson',
      timestamp: '00:00:32',
      text: 'Thanks John. I wanted to update everyone on the marketing campaign progress. We\'re seeing great engagement rates.',
      confidence: 0.92
    },
    {
      id: '3',
      speaker: 'Mike Chen',
      timestamp: '00:01:05',
      text: 'That\'s fantastic Sarah. I think we should prioritize the Q2 budget review. Can we schedule that for next week?',
      confidence: 0.88
    },
    {
      id: '4',
      speaker: 'John Smith',
      timestamp: '00:01:28',
      text: 'Absolutely Mike. Sarah, can you take the lead on preparing the Q2 budget presentation? We need it by Friday.',
      confidence: 0.94
    }
  ];

  const mockSummary: MeetingSummary = {
    id: '1',
    meetingId: 'meeting-1',
    keyPoints: [
      'Marketing campaign showing strong engagement rates',
      'Q2 budget review scheduled for next week',
      'Weekly planning session completed successfully',
      'Team alignment on upcoming priorities'
    ],
    decisions: [
      'Q2 budget review meeting scheduled for next week',
      'Sarah to lead budget presentation preparation',
      'Friday deadline set for budget presentation'
    ],
    actionItems: [
      {
        id: '1',
        task: 'Prepare Q2 budget presentation',
        assignee: 'Sarah Johnson',
        priority: 'high',
        dueDate: '2024-01-12',
        context: 'Required for next week\'s budget review meeting'
      },
      {
        id: '2',
        task: 'Schedule Q2 budget review meeting',
        assignee: 'Mike Chen',
        priority: 'medium',
        dueDate: '2024-01-10',
        context: 'Follow up from weekly planning discussion'
      }
    ],
    sentiment: 'positive',
    topics: ['Budget Planning', 'Marketing Performance', 'Team Coordination'],
    duration: 45,
    attendeeInsights: {
      'John Smith': 'Meeting facilitator, decision maker',
      'Sarah Johnson': 'Marketing lead, action item owner',
      'Mike Chen': 'Financial planning focus, proactive scheduler'
    }
  };

  const mockSuggestions: SmartSuggestion[] = [
    {
      id: '1',
      type: 'task',
      title: 'Create follow-up meeting',
      description: 'Schedule Q2 budget review meeting as discussed',
      confidence: 0.92,
      action: 'Create Calendar Event'
    },
    {
      id: '2',
      type: 'followup',
      title: 'Send meeting recap',
      description: 'Share action items and decisions with all attendees',
      confidence: 0.87,
      action: 'Send Email'
    },
    {
      id: '3',
      type: 'optimization',
      title: 'Agenda suggestion',
      description: 'Consider adding time allocation for each topic in future meetings',
      confidence: 0.75,
      action: 'Update Template'
    }
  ];

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      toast({
        title: "File Uploaded",
        description: `${file.name} is ready for AI analysis.`,
      });
    }
  };

  const handleStartRecording = async () => {
    try {
      // In a real implementation, this would use the Web Audio API
      setIsRecording(true);
      toast({
        title: "Recording Started",
        description: "AI is now transcribing the meeting in real-time.",
      });
      
      // Simulate real-time transcription
      setTimeout(() => {
        setTranscriptText("Real-time transcription would appear here...");
      }, 2000);
    } catch (error) {
      toast({
        title: "Recording Failed",
        description: "Unable to start recording. Please check microphone permissions.",
        variant: "destructive",
      });
    }
  };

  const handleStopRecording = () => {
    setIsRecording(false);
    toast({
      title: "Recording Stopped",
      description: "Processing transcript for AI analysis...",
    });
    setIsProcessing(true);
    
    // Simulate processing
    setTimeout(() => {
      setIsProcessing(false);
      generateSummaryMutation.mutate({ transcript: transcriptText });
    }, 3000);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'negative': return <AlertCircle className="h-4 w-4 text-red-600" />;
      default: return <Clock className="h-4 w-4 text-yellow-600" />;
    }
  };

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <div className="flex h-screen bg-background" data-testid="page-ai-assistant">
      <Sidebar />
      <div className="flex-1 overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-y-auto p-6">
          {/* Header */}
          <div className="mb-8">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-3xl font-bold mb-2" data-testid="title-ai-assistant">
                  🧠 AI Meeting Assistant
                </h1>
                <p className="text-muted-foreground">
                  Real-time transcription, AI-powered summaries, and automatic action item generation
                </p>
              </div>
              <div className="flex gap-2">
                <Button 
                  variant="outline"
                  onClick={isRecording ? handleStopRecording : handleStartRecording}
                  disabled={isProcessing}
                  data-testid="button-toggle-recording"
                >
                  {isRecording ? (
                    <>
                      <Square className="h-4 w-4 mr-2" />
                      Stop Recording
                    </>
                  ) : (
                    <>
                      <Mic className="h-4 w-4 mr-2" />
                      Start Recording
                    </>
                  )}
                </Button>
                
                <Button 
                  variant="outline"
                  onClick={() => document.getElementById('audio-upload')?.click()}
                  data-testid="button-upload-audio"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Audio
                </Button>
                <input
                  id="audio-upload"
                  type="file"
                  accept="audio/*,video/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>
            </div>
          </div>

          {/* Recording Status */}
          {(isRecording || isProcessing) && (
            <Card className="mb-6">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {isRecording ? (
                      <>
                        <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                        <span className="font-medium">Recording in progress...</span>
                      </>
                    ) : (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        <span className="font-medium">Processing transcript...</span>
                      </>
                    )}
                  </div>
                  <Badge className="bg-blue-50 text-blue-600">
                    AI Analysis Active
                  </Badge>
                </div>
                {isRecording && (
                  <div className="mt-3">
                    <div className="text-sm text-muted-foreground mb-2">Live Transcript:</div>
                    <div className="bg-muted p-3 rounded text-sm min-h-[60px]">
                      {transcriptText || "Listening..."}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Meeting Selection */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Select Meeting to Analyze
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4 items-end">
                <div className="flex-1">
                  <Label>Meeting</Label>
                  <Select value={selectedMeeting} onValueChange={setSelectedMeeting}>
                    <SelectTrigger data-testid="select-meeting">
                      <SelectValue placeholder="Choose a meeting for AI analysis" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="meeting-1">Weekly Planning - Jan 8, 2024</SelectItem>
                      <SelectItem value="meeting-2">Project Kickoff - Jan 5, 2024</SelectItem>
                      <SelectItem value="meeting-3">Budget Review - Jan 3, 2024</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button 
                  onClick={() => selectedMeeting && generateSummaryMutation.mutate({ meetingId: selectedMeeting })}
                  disabled={!selectedMeeting || generateSummaryMutation.isPending}
                  data-testid="button-analyze-meeting"
                >
                  <Brain className="h-4 w-4 mr-2" />
                  Analyze Meeting
                </Button>
              </div>
            </CardContent>
          </Card>

          <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="transcript">Live Transcript</TabsTrigger>
              <TabsTrigger value="summary">AI Summary</TabsTrigger>
              <TabsTrigger value="actions">Action Items</TabsTrigger>
              <TabsTrigger value="insights">Insights</TabsTrigger>
              <TabsTrigger value="suggestions">Smart Suggestions</TabsTrigger>
            </TabsList>

            <TabsContent value="transcript" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Volume2 className="h-5 w-5" />
                    Meeting Transcript
                  </CardTitle>
                  <CardDescription>
                    Real-time AI-powered transcription with speaker identification
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-96">
                    <div className="space-y-4">
                      {mockTranscript.map((segment) => (
                        <div key={segment.id} className="border rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Badge variant="outline">{segment.speaker}</Badge>
                              <span className="text-sm text-muted-foreground">{segment.timestamp}</span>
                            </div>
                            <Badge className={`${segment.confidence > 0.9 ? 'bg-green-50 text-green-600' : segment.confidence > 0.8 ? 'bg-yellow-50 text-yellow-600' : 'bg-red-50 text-red-600'}`}>
                              {Math.round(segment.confidence * 100)}% confidence
                            </Badge>
                          </div>
                          <p className="text-sm">{segment.text}</p>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="summary" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      Key Points
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {mockSummary.keyPoints.map((point, index) => (
                        <div key={index} className="flex items-start gap-3">
                          <CheckCircle className="h-4 w-4 mt-0.5 text-green-600" />
                          <span className="text-sm">{point}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="h-5 w-5" />
                      Decisions Made
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {mockSummary.decisions.map((decision, index) => (
                        <div key={index} className="flex items-start gap-3">
                          <ArrowRight className="h-4 w-4 mt-0.5 text-blue-600" />
                          <span className="text-sm">{decision}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      Meeting Sentiment
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2 mb-4">
                      {getSentimentIcon(mockSummary.sentiment)}
                      <span className="font-medium capitalize">{mockSummary.sentiment}</span>
                    </div>
                    <div className="space-y-2">
                      <div className="text-sm font-medium">Topics Discussed:</div>
                      <div className="flex flex-wrap gap-2">
                        {mockSummary.topics.map((topic, index) => (
                          <Badge key={index} variant="outline">{topic}</Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="h-5 w-5" />
                      Meeting Stats
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm">
                          <span>Duration</span>
                          <span>{mockSummary.duration} minutes</span>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm">
                          <span>Action Items</span>
                          <span>{mockSummary.actionItems.length} created</span>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm">
                          <span>Key Decisions</span>
                          <span>{mockSummary.decisions.length} made</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="actions" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckSquare className="h-5 w-5" />
                    AI-Generated Action Items
                  </CardTitle>
                  <CardDescription>
                    Automatically extracted tasks and assignments from the meeting
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {mockSummary.actionItems.map((item) => (
                      <div key={item.id} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <h4 className="font-medium mb-1">{item.task}</h4>
                            <p className="text-sm text-muted-foreground">{item.context}</p>
                          </div>
                          <Badge className={getPriorityColor(item.priority)}>
                            {item.priority} priority
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 text-sm">
                            <div className="flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              <span>{item.assignee}</span>
                            </div>
                            {item.dueDate && (
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                <span>{format(parseISO(item.dueDate), 'MMM d, yyyy')}</span>
                              </div>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" data-testid={`button-create-task-${item.id}`}>
                              Create Task
                            </Button>
                            <Button size="sm" variant="outline" data-testid={`button-schedule-${item.id}`}>
                              Schedule
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="insights" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5" />
                      Attendee Insights
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {Object.entries(mockSummary.attendeeInsights).map(([attendee, insight]) => (
                        <div key={attendee} className="border rounded-lg p-3">
                          <div className="font-medium text-sm mb-1">{attendee}</div>
                          <div className="text-sm text-muted-foreground">{insight}</div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MessageSquare className="h-5 w-5" />
                      Speaking Time Analysis
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {Object.keys(mockSummary.attendeeInsights).map((attendee, index) => {
                        const percentage = Math.floor(Math.random() * 40) + 20;
                        return (
                          <div key={attendee}>
                            <div className="flex justify-between text-sm mb-1">
                              <span>{attendee}</span>
                              <span>{percentage}%</span>
                            </div>
                            <Progress value={percentage} className="h-2" />
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="suggestions" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5" />
                    AI Smart Suggestions
                  </CardTitle>
                  <CardDescription>
                    Intelligent recommendations to improve meeting effectiveness
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {mockSuggestions.map((suggestion) => (
                      <div key={suggestion.id} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">
                              {suggestion.type}
                            </Badge>
                            <span className="font-medium">{suggestion.title}</span>
                          </div>
                          <Badge className="bg-purple-50 text-purple-600">
                            {Math.round(suggestion.confidence * 100)}% confidence
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{suggestion.description}</p>
                        {suggestion.action && (
                          <Button size="sm" variant="outline" data-testid={`button-suggestion-${suggestion.id}`}>
                            {suggestion.action}
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}