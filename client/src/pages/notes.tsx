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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { 
  Plus, 
  Search, 
  Filter,
  Edit3,
  Trash2,
  FileText,
  Mic,
  MicOff,
  Play,
  Stop,
  Link,
  Tag,
  Eye,
  EyeOff,
  Download,
  Share2,
  Calendar,
  CheckSquare,
  Zap,
  Sparkles,
  MessageSquare,
  FileDown,
  Copy
} from "lucide-react";
import { format, parseISO } from "date-fns";

// Enhanced Note interface
interface Note {
  id: string;
  title: string;
  content: string;
  contentType: 'markdown' | 'rich-text';
  linkedTaskId?: string;
  linkedMeetingId?: string;
  tags: string[];
  voiceNoteUrl?: string;
  aiSummary?: string;
  isShared: boolean;
  source: string;
  externalId?: string;
  createdAt: string;
  updatedAt: string;
}

interface Task {
  id: string;
  title: string;
}

interface Meeting {
  id: string;
  title: string;
}

export default function Notes() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  
  // State management
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [tagFilter, setTagFilter] = useState('all');
  const [contentTypeFilter, setContentTypeFilter] = useState('all');
  
  // Note form state
  const [noteForm, setNoteForm] = useState({
    title: '',
    content: '',
    contentType: 'markdown' as 'markdown' | 'rich-text',
    linkedTaskId: '',
    linkedMeetingId: '',
    tags: [] as string[],
    isShared: false,
  });

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);

  const [newTag, setNewTag] = useState('');
  const [previewMode, setPreviewMode] = useState(false);

  // Auth check
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/signin";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Fetch data
  const { data: notes = [], isLoading: notesLoading, error } = useQuery<Note[]>({
    queryKey: ["/api/notes"],
    retry: false,
    enabled: isAuthenticated,
  });

  const { data: tasks = [] } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
    retry: false,
    enabled: isAuthenticated,
  });

  const { data: meetings = [] } = useQuery<Meeting[]>({
    queryKey: ["/api/meetings"],
    retry: false,
    enabled: isAuthenticated,
  });

  // Handle unauthorized errors
  useEffect(() => {
    if (error && isUnauthorizedError(error as Error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/signin";
      }, 500);
    }
  }, [error, toast]);

  // Mutations
  const createNoteMutation = useMutation({
    mutationFn: async (data: Partial<Note>) => {
      const formData = new FormData();
      formData.append('data', JSON.stringify(data));
      if (recordedBlob) {
        formData.append('voiceNote', recordedBlob, 'voice-note.webm');
      }
      
      return await apiRequest('/api/notes', {
        method: 'POST',
        body: formData,
        // Don't set Content-Type header - let browser set it for FormData
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notes"] });
      setIsCreateDialogOpen(false);
      resetForm();
      toast({
        title: "Success",
        description: "Note created successfully with AI enhancements applied",
      });
    },
  });

  const updateNoteMutation = useMutation({
    mutationFn: async ({ id, ...data }: Partial<Note> & { id: string }) => {
      return await apiRequest(`/api/notes/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notes"] });
      setEditingNote(null);
      resetForm();
      toast({
        title: "Success",
        description: "Note updated successfully",
      });
    },
  });

  const deleteNoteMutation = useMutation({
    mutationFn: async (noteId: string) => {
      return await apiRequest(`/api/notes/${noteId}`, {
        method: 'DELETE',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notes"] });
      toast({
        title: "Success",
        description: "Note deleted successfully",
      });
    },
  });

  const generateAISummaryMutation = useMutation({
    mutationFn: async (noteId: string) => {
      return await apiRequest(`/api/notes/${noteId}/generate-summary`, {
        method: 'POST',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notes"] });
      toast({
        title: "AI Summary Generated",
        description: "Smart summary has been created for your note",
      });
    },
  });

  const syncExternalNotesMutation = useMutation({
    mutationFn: async (source: string) => {
      return await apiRequest(`/api/notes/sync/${source}`, {
        method: 'POST',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notes"] });
      toast({
        title: "Notes Synced",
        description: "External notes have been synchronized",
      });
    },
  });

  // Helper functions
  const resetForm = () => {
    setNoteForm({
      title: '',
      content: '',
      contentType: 'markdown',
      linkedTaskId: '',
      linkedMeetingId: '',
      tags: [],
      isShared: false,
    });
    setNewTag('');
    setRecordedBlob(null);
    setPreviewMode(false);
  };

  const addTag = () => {
    if (newTag.trim() && !noteForm.tags.includes(newTag.trim())) {
      setNoteForm(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()],
      }));
      setNewTag('');
    }
  };

  const removeTag = (tag: string) => {
    setNoteForm(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag),
    }));
  };

  const handleEdit = (note: Note) => {
    setEditingNote(note);
    setNoteForm({
      title: note.title,
      content: note.content,
      contentType: note.contentType,
      linkedTaskId: note.linkedTaskId || '',
      linkedMeetingId: note.linkedMeetingId || '',
      tags: note.tags || [],
      isShared: note.isShared,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const noteData = {
      ...noteForm,
      tags: noteForm.tags.filter(tag => tag.trim() !== ''),
    };

    if (editingNote) {
      updateNoteMutation.mutate({ id: editingNote.id, ...noteData });
    } else {
      createNoteMutation.mutate(noteData);
    }
  };

  // Voice recording functions
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (event) => {
        chunks.push(event.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        setRecordedBlob(blob);
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);

      toast({
        title: "Recording Started",
        description: "Speak your note content",
      });
    } catch (error) {
      toast({
        title: "Recording Failed",
        description: "Could not access microphone",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop();
      setIsRecording(false);
      setMediaRecorder(null);
      
      toast({
        title: "Recording Stopped",
        description: "Voice note saved and will be transcribed",
      });
    }
  };

  const copyNoteContent = (content: string) => {
    navigator.clipboard.writeText(content);
    toast({
      title: "Copied",
      description: "Note content copied to clipboard",
    });
  };

  // Render markdown preview
  const renderMarkdown = (content: string) => {
    // Basic markdown rendering (in production, use a proper markdown library)
    return content
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
      .replace(/\*(.*)\*/gim, '<em>$1</em>')
      .replace(/```([\s\S]*?)```/gim, '<pre><code>$1</code></pre>')
      .replace(/`(.*?)`/gim, '<code>$1</code>')
      .replace(/^\* (.*$)/gim, '<li>$1</li>')
      .replace(/\n/gim, '<br>');
  };

  // Filter notes
  const filteredNotes = notes.filter(note => {
    const matchesSearch = searchQuery === '' || 
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesTag = tagFilter === 'all' || note.tags.includes(tagFilter);
    const matchesType = contentTypeFilter === 'all' || note.contentType === contentTypeFilter;
    
    return matchesSearch && matchesTag && matchesType;
  });

  // Get unique tags from all notes
  const allTags = Array.from(new Set(notes.flatMap(note => note.tags)));

  // Statistics
  const stats = {
    total: notes.length,
    markdown: notes.filter(n => n.contentType === 'markdown').length,
    withVoice: notes.filter(n => n.voiceNoteUrl).length,
    linked: notes.filter(n => n.linkedTaskId || n.linkedMeetingId).length,
    shared: notes.filter(n => n.isShared).length,
  };

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <div className="flex h-screen bg-background" data-testid="page-notes">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-y-auto p-6">
          {/* Header */}
          <div className="mb-8">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-3xl font-bold mb-2" data-testid="title-notes">
                  Smart Notes & Knowledge Base
                </h1>
                <p className="text-muted-foreground">
                  Capture, organize, and enhance your thoughts with AI-powered tools
                </p>
              </div>
              <div className="flex gap-2">
                <Select onValueChange={syncExternalNotesMutation.mutate}>
                  <SelectTrigger className="w-40" data-testid="select-sync-source">
                    <Sparkles className="h-4 w-4 mr-2" />
                    <span>Sync Notes</span>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="google-keep">Google Keep</SelectItem>
                    <SelectItem value="notion">Notion</SelectItem>
                    <SelectItem value="evernote">Evernote</SelectItem>
                  </SelectContent>
                </Select>
                
                <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-new-note">
                      <Plus className="h-4 w-4 mr-2" />
                      New Note
                    </Button>
                  </DialogTrigger>
                </Dialog>
              </div>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center">
                    <FileText className="h-4 w-4 text-blue-500 mr-2" />
                    <div>
                      <p className="text-sm font-medium">Total</p>
                      <p className="text-2xl font-bold">{stats.total}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center">
                    <MessageSquare className="h-4 w-4 text-green-500 mr-2" />
                    <div>
                      <p className="text-sm font-medium">Markdown</p>
                      <p className="text-2xl font-bold">{stats.markdown}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center">
                    <Mic className="h-4 w-4 text-purple-500 mr-2" />
                    <div>
                      <p className="text-sm font-medium">Voice</p>
                      <p className="text-2xl font-bold">{stats.withVoice}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center">
                    <Link className="h-4 w-4 text-orange-500 mr-2" />
                    <div>
                      <p className="text-sm font-medium">Linked</p>
                      <p className="text-2xl font-bold">{stats.linked}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center">
                    <Share2 className="h-4 w-4 text-pink-500 mr-2" />
                    <div>
                      <p className="text-sm font-medium">Shared</p>
                      <p className="text-2xl font-bold">{stats.shared}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-4 mb-6">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4" />
              <Input
                placeholder="Search notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64"
                data-testid="input-search"
              />
            </div>

            <Select value={tagFilter} onValueChange={setTagFilter}>
              <SelectTrigger className="w-40" data-testid="select-tag-filter">
                <Tag className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Tags</SelectItem>
                {allTags.map(tag => (
                  <SelectItem key={tag} value={tag}>{tag}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={contentTypeFilter} onValueChange={setContentTypeFilter}>
              <SelectTrigger className="w-40" data-testid="select-type-filter">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="markdown">Markdown</SelectItem>
                <SelectItem value="rich-text">Rich Text</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Notes Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredNotes.length === 0 ? (
              <Card className="col-span-full">
                <CardContent className="p-8 text-center">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No notes found</h3>
                  <p className="text-muted-foreground mb-4">
                    {searchQuery || tagFilter !== 'all' || contentTypeFilter !== 'all' 
                      ? 'No notes match your current filters' 
                      : 'Start capturing your thoughts and ideas'}
                  </p>
                  <Button onClick={() => setIsCreateDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Note
                  </Button>
                </CardContent>
              </Card>
            ) : (
              filteredNotes.map((note) => (
                <Card key={note.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start mb-2">
                      <CardTitle className="text-lg line-clamp-2">{note.title}</CardTitle>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => copyNoteContent(note.content)}
                          data-testid={`button-copy-note-${note.id}`}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(note)}
                          data-testid={`button-edit-note-${note.id}`}
                        >
                          <Edit3 className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => deleteNoteMutation.mutate(note.id)}
                          disabled={deleteNoteMutation.isPending}
                          data-testid={`button-delete-note-${note.id}`}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-1 mb-2">
                      <Badge variant="outline" className="text-xs">
                        {note.contentType}
                      </Badge>
                      {note.isShared && (
                        <Badge variant="outline" className="text-xs text-pink-600 border-pink-200">
                          Shared
                        </Badge>
                      )}
                      {note.voiceNoteUrl && (
                        <Badge variant="outline" className="text-xs text-purple-600 border-purple-200">
                          Voice
                        </Badge>
                      )}
                    </div>

                    {note.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-2">
                        {note.tags.map(tag => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardHeader>

                  <CardContent>
                    <div className="mb-3">
                      {note.contentType === 'markdown' ? (
                        <div 
                          className="prose prose-sm max-w-none text-sm text-muted-foreground line-clamp-4"
                          dangerouslySetInnerHTML={{ __html: renderMarkdown(note.content) }}
                        />
                      ) : (
                        <p className="text-sm text-muted-foreground line-clamp-4">
                          {note.content}
                        </p>
                      )}
                    </div>

                    {/* Linked Items */}
                    {(note.linkedTaskId || note.linkedMeetingId) && (
                      <div className="mb-3 space-y-1">
                        {note.linkedTaskId && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <CheckSquare className="h-3 w-3" />
                            <span>Linked to task</span>
                          </div>
                        )}
                        {note.linkedMeetingId && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            <span>Linked to meeting</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* AI Summary */}
                    {note.aiSummary && (
                      <div className="mb-3 p-2 bg-blue-50 rounded-md">
                        <div className="flex items-center gap-1 mb-1">
                          <Sparkles className="h-3 w-3 text-blue-500" />
                          <span className="text-xs font-medium text-blue-700">AI Summary</span>
                        </div>
                        <p className="text-xs text-blue-600 line-clamp-2">
                          {note.aiSummary}
                        </p>
                      </div>
                    )}

                    <div className="flex justify-between items-center text-xs text-muted-foreground">
                      <span>
                        {format(parseISO(note.createdAt), 'MMM d, yyyy')}
                      </span>
                      {!note.aiSummary && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => generateAISummaryMutation.mutate(note.id)}
                          disabled={generateAISummaryMutation.isPending}
                          data-testid={`button-ai-summary-${note.id}`}
                        >
                          <Zap className="h-3 w-3 mr-1" />
                          AI Summary
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Note Dialog */}
          <Dialog open={isCreateDialogOpen || !!editingNote} onOpenChange={(open) => {
            if (!open) {
              setIsCreateDialogOpen(false);
              setEditingNote(null);
              resetForm();
            }
          }}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="dialog-note">
              <DialogHeader>
                <DialogTitle>{editingNote ? 'Edit Note' : 'Create New Note'}</DialogTitle>
              </DialogHeader>

              <form onSubmit={handleSubmit} className="space-y-6">
                <Tabs defaultValue="content" className="w-full">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="content">Content</TabsTrigger>
                    <TabsTrigger value="voice">Voice Note</TabsTrigger>
                    <TabsTrigger value="links">Links</TabsTrigger>
                    <TabsTrigger value="settings">Settings</TabsTrigger>
                  </TabsList>

                  <TabsContent value="content" className="space-y-4">
                    <div>
                      <Label htmlFor="title">Title *</Label>
                      <Input
                        id="title"
                        value={noteForm.title}
                        onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })}
                        required
                        data-testid="input-note-title"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <Label>Content Type</Label>
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant={previewMode ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setPreviewMode(!previewMode)}
                            disabled={noteForm.contentType !== 'markdown'}
                            data-testid="button-preview-mode"
                          >
                            {previewMode ? <EyeOff className="h-3 w-3 mr-1" /> : <Eye className="h-3 w-3 mr-1" />}
                            {previewMode ? 'Edit' : 'Preview'}
                          </Button>
                        </div>
                      </div>
                      
                      <Select 
                        value={noteForm.contentType} 
                        onValueChange={(value: 'markdown' | 'rich-text') => 
                          setNoteForm({ ...noteForm, contentType: value })
                        }
                      >
                        <SelectTrigger data-testid="select-content-type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="markdown">Markdown</SelectItem>
                          <SelectItem value="rich-text">Rich Text</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="content">Content *</Label>
                      {previewMode && noteForm.contentType === 'markdown' ? (
                        <div 
                          className="min-h-40 p-3 border rounded-md bg-muted prose prose-sm max-w-none"
                          dangerouslySetInnerHTML={{ __html: renderMarkdown(noteForm.content) }}
                        />
                      ) : (
                        <Textarea
                          id="content"
                          value={noteForm.content}
                          onChange={(e) => setNoteForm({ ...noteForm, content: e.target.value })}
                          rows={12}
                          placeholder={noteForm.contentType === 'markdown' 
                            ? '# Your Note Title\n\nWrite your **markdown** content here...\n\n- Bullet points\n- Support *formatting*\n- ```Code blocks```\n\n> Blockquotes too!'
                            : 'Write your note content here...'}
                          required
                          data-testid="textarea-note-content"
                        />
                      )}
                      {noteForm.contentType === 'markdown' && !previewMode && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Supports Markdown formatting: **bold**, *italic*, `code`, # headers, - lists, &gt; quotes
                        </p>
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="voice" className="space-y-4">
                    <div>
                      <Label>Voice Note</Label>
                      <div className="flex flex-col gap-4">
                        <div className="flex gap-2">
                          {!isRecording ? (
                            <Button
                              type="button"
                              onClick={startRecording}
                              variant="outline"
                              data-testid="button-start-recording"
                            >
                              <Mic className="h-4 w-4 mr-2" />
                              Start Recording
                            </Button>
                          ) : (
                            <Button
                              type="button"
                              onClick={stopRecording}
                              variant="outline"
                              className="text-red-600 border-red-200"
                              data-testid="button-stop-recording"
                            >
                              <MicOff className="h-4 w-4 mr-2" />
                              Stop Recording
                            </Button>
                          )}
                        </div>

                        {recordedBlob && (
                          <div className="p-3 border rounded-md bg-muted">
                            <p className="text-sm text-green-600 mb-2">✓ Voice note recorded successfully</p>
                            <p className="text-xs text-muted-foreground">
                              Voice note will be transcribed and added to your note after saving.
                            </p>
                          </div>
                        )}

                        {isRecording && (
                          <div className="p-3 border rounded-md bg-red-50 border-red-200">
                            <div className="flex items-center gap-2 text-red-600">
                              <div className="animate-pulse w-3 h-3 bg-red-500 rounded-full"></div>
                              <span className="text-sm font-medium">Recording in progress...</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="links" className="space-y-4">
                    <div>
                      <Label htmlFor="linkedTask">Link to Task</Label>
                      <Select 
                        value={noteForm.linkedTaskId} 
                        onValueChange={(value) => setNoteForm({ ...noteForm, linkedTaskId: value })}
                      >
                        <SelectTrigger data-testid="select-linked-task">
                          <SelectValue placeholder="Select a task to link" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">No task linked</SelectItem>
                          {tasks.map(task => (
                            <SelectItem key={task.id} value={task.id}>{task.title}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="linkedMeeting">Link to Meeting</Label>
                      <Select 
                        value={noteForm.linkedMeetingId} 
                        onValueChange={(value) => setNoteForm({ ...noteForm, linkedMeetingId: value })}
                      >
                        <SelectTrigger data-testid="select-linked-meeting">
                          <SelectValue placeholder="Select a meeting to link" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">No meeting linked</SelectItem>
                          {meetings.map(meeting => (
                            <SelectItem key={meeting.id} value={meeting.id}>{meeting.title}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </TabsContent>

                  <TabsContent value="settings" className="space-y-4">
                    <div>
                      <Label>Tags</Label>
                      <div className="flex gap-2 mb-2">
                        <Input
                          value={newTag}
                          onChange={(e) => setNewTag(e.target.value)}
                          placeholder="Add a tag"
                          onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                          data-testid="input-new-tag"
                        />
                        <Button type="button" onClick={addTag} data-testid="button-add-tag">
                          Add
                        </Button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {noteForm.tags.map(tag => (
                          <Badge key={tag} variant="secondary" className="flex items-center gap-1">
                            {tag}
                            <button
                              type="button"
                              onClick={() => removeTag(tag)}
                              className="ml-1 hover:text-red-500"
                              data-testid={`button-remove-tag-${tag}`}
                            >
                              ×
                            </button>
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch
                        id="isShared"
                        checked={noteForm.isShared}
                        onCheckedChange={(checked) => setNoteForm({ ...noteForm, isShared: checked })}
                        data-testid="switch-note-shared"
                      />
                      <Label htmlFor="isShared">Make note publicly shareable</Label>
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="flex justify-end gap-2 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsCreateDialogOpen(false);
                      setEditingNote(null);
                      resetForm();
                    }}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={createNoteMutation.isPending || updateNoteMutation.isPending}
                    data-testid="button-save-note"
                  >
                    {createNoteMutation.isPending || updateNoteMutation.isPending 
                      ? 'Saving...' 
                      : (editingNote ? 'Update Note' : 'Create Note')}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </main>
      </div>
    </div>
  );
}