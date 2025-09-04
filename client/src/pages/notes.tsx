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
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format } from "date-fns";

interface Note {
  id: string;
  title: string;
  content: string;
  tags?: string[];
  source: string;
  createdAt: string;
  updatedAt: string;
}

export default function Notes() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTag, setSelectedTag] = useState("all");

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

  const { data: notes, isLoading: notesLoading, error } = useQuery({
    queryKey: ["/api/notes"],
    retry: false,
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (error && isUnauthorizedError(error as Error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [error, toast]);

  const createNoteMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest('POST', '/api/notes', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notes'] });
      toast({ 
        title: "✅ Success", 
        description: "Note created successfully!",
      });
      setIsCreateDialogOpen(false);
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
        description: "Failed to create note", 
        variant: "destructive" 
      });
    },
  });

  const updateNoteMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      return await apiRequest('PATCH', `/api/notes/${id}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notes'] });
      toast({ 
        title: "✅ Success", 
        description: "Note updated successfully!",
      });
      setIsEditDialogOpen(false);
      setEditingNote(null);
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
        description: "Failed to update note", 
        variant: "destructive" 
      });
    },
  });

  const deleteNoteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest('DELETE', `/api/notes/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notes'] });
      toast({ 
        title: "✅ Success", 
        description: "Note deleted successfully!",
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
        description: "Failed to delete note", 
        variant: "destructive" 
      });
    },
  });

  if (isLoading || notesLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading notes...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const handleEditNote = (note: Note) => {
    setEditingNote(note);
    setIsEditDialogOpen(true);
  };

  // Get all unique tags
  const allTags = Array.from(
    new Set((notes as Note[] || []).flatMap((note: Note) => note.tags || []))
  );

  // Filter notes based on search and selected tag
  const filteredNotes = (notes as Note[] || []).filter((note: Note) => {
    const matchesSearch = note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         note.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTag = selectedTag === "all" || 
                      (note.tags && note.tags.includes(selectedTag));
    return matchesSearch && matchesTag;
  });

  const NoteForm = ({ note, onSubmit, isLoading }: { note?: Note; onSubmit: (data: any) => void; isLoading: boolean }) => (
    <form onSubmit={(e) => {
      e.preventDefault();
      const formData = new FormData(e.target as HTMLFormElement);
      const tags = (formData.get('tags') as string)?.split(',')
        .map(tag => tag.trim())
        .filter(Boolean) || [];
      
      onSubmit({
        title: formData.get('title'),
        content: formData.get('content'),
        tags: tags.length > 0 ? tags : undefined,
      });
    }}>
      <div className="space-y-4">
        <Input 
          name="title" 
          placeholder="Note title" 
          required 
          defaultValue={note?.title}
          data-testid="input-note-title" 
        />
        <Textarea 
          name="content" 
          placeholder="Write your note here..." 
          required
          rows={8}
          defaultValue={note?.content}
          data-testid="textarea-note-content" 
        />
        <Input 
          name="tags" 
          placeholder="Tags (comma-separated, e.g., work, important, project)" 
          defaultValue={note?.tags?.join(', ')}
          data-testid="input-note-tags" 
        />
        <Button type="submit" disabled={isLoading} className="w-full" data-testid="button-submit-note">
          {isLoading ? (
            <>
              <i className="fas fa-spinner animate-spin mr-2"></i>
              {note ? 'Updating...' : 'Creating...'}
            </>
          ) : (
            <>
              <i className={`fas ${note ? 'fa-edit' : 'fa-plus'} mr-2`}></i>
              {note ? 'Update Note' : 'Create Note'}
            </>
          )}
        </Button>
      </div>
    </form>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-auto p-6" data-testid="notes-main">
          <div className="max-w-7xl mx-auto">
            {/* Notes Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold flex items-center">
                  <i className="fas fa-sticky-note mr-3 text-yellow-500"></i>
                  Notes
                </h1>
                <p className="text-muted-foreground">Capture and organize your thoughts and ideas</p>
              </div>
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-yellow-500 hover:bg-yellow-600" data-testid="button-create-note">
                    <i className="fas fa-plus mr-2"></i>New Note
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>
                      <i className="fas fa-sticky-note mr-2 text-yellow-500"></i>
                      Create New Note
                    </DialogTitle>
                  </DialogHeader>
                  <NoteForm onSubmit={createNoteMutation.mutate} isLoading={createNoteMutation.isPending} />
                </DialogContent>
              </Dialog>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                    <i className="fas fa-sticky-note text-yellow-500"></i>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Notes</p>
                    <p className="text-2xl font-bold">{Array.isArray(notes) ? notes.length : 0}</p>
                  </div>
                </div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                    <i className="fas fa-tags text-blue-500"></i>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Tags</p>
                    <p className="text-2xl font-bold">{allTags.length}</p>
                  </div>
                </div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                    <i className="fas fa-search text-green-500"></i>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Filtered</p>
                    <p className="text-2xl font-bold">{filteredNotes.length}</p>
                  </div>
                </div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                    <i className="fas fa-sync text-purple-500"></i>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Synced Sources</p>
                    <p className="text-2xl font-bold">2</p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Search and Filter */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="flex-1">
                <div className="relative">
                  <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"></i>
                  <Input
                    placeholder="Search notes..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                    data-testid="input-search-notes"
                  />
                </div>
              </div>
              <Select value={selectedTag} onValueChange={setSelectedTag}>
                <SelectTrigger className="w-full sm:w-48" data-testid="select-filter-tags">
                  <i className="fas fa-filter mr-2"></i>
                  <SelectValue placeholder="Filter by tag" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Tags</SelectItem>
                  {allTags.map((tag) => (
                    <SelectItem key={tag} value={tag}>
                      {tag}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Notes Grid */}
            {filteredNotes.length === 0 ? (
              <Card className="p-12 text-center">
                {!notes || !Array.isArray(notes) || notes.length === 0 ? (
                  <>
                    <i className="fas fa-sticky-note text-6xl text-muted-foreground mb-4"></i>
                    <h3 className="text-xl font-semibold mb-2">No notes yet</h3>
                    <p className="text-muted-foreground mb-6">Create your first note to start organizing your thoughts!</p>
                    <Button onClick={() => setIsCreateDialogOpen(true)} className="bg-yellow-500 hover:bg-yellow-600">
                      <i className="fas fa-plus mr-2"></i>Create Note
                    </Button>
                  </>
                ) : (
                  <>
                    <i className="fas fa-search text-6xl text-muted-foreground mb-4"></i>
                    <h3 className="text-xl font-semibold mb-2">No notes found</h3>
                    <p className="text-muted-foreground">Try adjusting your search or filter criteria.</p>
                  </>
                )}
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredNotes.map((note: Note) => (
                  <Card 
                    key={note.id} 
                    className="p-4 hover:shadow-lg transition-all duration-200 cursor-pointer group"
                    onClick={() => handleEditNote(note)}
                    data-testid={`note-card-${note.id}`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-semibold text-lg line-clamp-2 group-hover:text-primary transition-colors">
                        {note.title}
                      </h3>
                      <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditNote(note);
                          }}
                          data-testid={`button-edit-note-${note.id}`}
                        >
                          <i className="fas fa-edit text-blue-500"></i>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteNoteMutation.mutate(note.id);
                          }}
                          disabled={deleteNoteMutation.isPending}
                          data-testid={`button-delete-note-${note.id}`}
                        >
                          <i className="fas fa-trash text-red-500"></i>
                        </Button>
                      </div>
                    </div>
                    
                    <p className="text-muted-foreground text-sm line-clamp-3 mb-4">
                      {note.content}
                    </p>
                    
                    <div className="flex flex-wrap gap-2 mb-3">
                      {note.tags?.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          <i className="fas fa-tag mr-1"></i>
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    
                    <div className="flex items-center justify-between text-xs text-muted-foreground border-t border-border pt-3">
                      <div className="flex items-center space-x-2">
                        <i className="fas fa-clock"></i>
                        <span>{format(new Date(note.updatedAt), 'MMM d, yyyy')}</span>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        <i className="fas fa-sync mr-1"></i>
                        {note.source}
                      </Badge>
                    </div>
                  </Card>
                ))}
              </div>
            )}

            {/* Edit Dialog */}
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>
                    <i className="fas fa-edit mr-2 text-yellow-500"></i>
                    Edit Note
                  </DialogTitle>
                </DialogHeader>
                {editingNote && (
                  <NoteForm 
                    note={editingNote}
                    onSubmit={(updates) => updateNoteMutation.mutate({ id: editingNote.id, updates })}
                    isLoading={updateNoteMutation.isPending}
                  />
                )}
              </DialogContent>
            </Dialog>
          </div>
        </main>
      </div>
    </div>
  );
}