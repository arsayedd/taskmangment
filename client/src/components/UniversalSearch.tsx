import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";

interface SearchResult {
  id: string;
  title: string;
  description?: string;
  type: 'task' | 'meeting' | 'reminder' | 'note' | 'integration';
  source: string;
  url?: string;
  priority?: string;
  date?: string;
}

interface UniversalSearchProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function UniversalSearch({ isOpen, onClose }: UniversalSearchProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);

  // Fetch data for search
  const { data: tasks } = useQuery({ queryKey: ['/api/tasks'], enabled: isOpen });
  const { data: meetings } = useQuery({ queryKey: ['/api/meetings'], enabled: isOpen });
  const { data: reminders } = useQuery({ queryKey: ['/api/reminders'], enabled: isOpen });

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const results: SearchResult[] = [];
    const query = searchQuery.toLowerCase();

    // Search tasks
    if (tasks && (selectedFilter === 'all' || selectedFilter === 'tasks')) {
      tasks.forEach((task: any) => {
        if (
          task.title.toLowerCase().includes(query) ||
          task.description?.toLowerCase().includes(query)
        ) {
          results.push({
            id: task.id,
            title: task.title,
            description: task.description,
            type: 'task',
            source: 'Tasks',
            priority: task.priority,
            date: task.dueDate,
          });
        }
      });
    }

    // Search meetings
    if (meetings && (selectedFilter === 'all' || selectedFilter === 'meetings')) {
      meetings.forEach((meeting: any) => {
        if (
          meeting.title.toLowerCase().includes(query) ||
          meeting.description?.toLowerCase().includes(query)
        ) {
          results.push({
            id: meeting.id,
            title: meeting.title,
            description: meeting.description,
            type: 'meeting',
            source: 'Calendar',
            date: meeting.startTime,
          });
        }
      });
    }

    // Search reminders
    if (reminders && (selectedFilter === 'all' || selectedFilter === 'reminders')) {
      reminders.forEach((reminder: any) => {
        if (
          reminder.title.toLowerCase().includes(query) ||
          reminder.description?.toLowerCase().includes(query)
        ) {
          results.push({
            id: reminder.id,
            title: reminder.title,
            description: reminder.description,
            type: 'reminder',
            source: 'Reminders',
            date: reminder.reminderTime,
          });
        }
      });
    }

    // Mock integration results (would be real in production)
    if (selectedFilter === 'all' || selectedFilter === 'integrations') {
      if (query.includes('notion') || query.includes('doc')) {
        results.push({
          id: 'notion-1',
          title: `${searchQuery} - Notion Document`,
          description: 'Found in Notion workspace',
          type: 'integration',
          source: 'Notion',
          url: '#',
        });
      }
      
      if (query.includes('slack') || query.includes('message')) {
        results.push({
          id: 'slack-1',
          title: `Message about "${searchQuery}"`,
          description: 'Found in Slack conversations',
          type: 'integration',
          source: 'Slack',
          url: '#',
        });
      }

      if (query.includes('asana') || query.includes('project')) {
        results.push({
          id: 'asana-1',
          title: `Project: ${searchQuery}`,
          description: 'Found in Asana workspace',
          type: 'integration',
          source: 'Asana',
          url: '#',
        });
      }
    }

    setSearchResults(results.slice(0, 10)); // Limit to 10 results
  }, [searchQuery, selectedFilter, tasks, meetings, reminders]);

  const getResultIcon = (type: string) => {
    switch (type) {
      case 'task': return 'fas fa-check-square';
      case 'meeting': return 'fas fa-calendar';
      case 'reminder': return 'fas fa-bell';
      case 'note': return 'fas fa-sticky-note';
      case 'integration': return 'fas fa-link';
      default: return 'fas fa-file';
    }
  };

  const getResultColor = (type: string) => {
    switch (type) {
      case 'task': return 'text-blue-600';
      case 'meeting': return 'text-green-600';
      case 'reminder': return 'text-yellow-600';
      case 'note': return 'text-purple-600';
      case 'integration': return 'text-indigo-600';
      default: return 'text-gray-600';
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center pt-20">
      <Card className="w-full max-w-2xl mx-4 max-h-[80vh] overflow-hidden">
        <div className="p-6">
          {/* Search Header */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center">
              <i className="fas fa-search mr-2 text-purple-500"></i>
              Universal Search
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              data-testid="button-close-search"
            >
              <i className="fas fa-times"></i>
            </Button>
          </div>

          {/* Search Input & Filters */}
          <div className="space-y-3 mb-4">
            <Input
              placeholder="Search across all your connected tools..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full"
              data-testid="input-universal-search"
              autoFocus
            />
            
            <div className="flex items-center space-x-3">
              <Select value={selectedFilter} onValueChange={setSelectedFilter}>
                <SelectTrigger className="w-48" data-testid="select-search-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sources</SelectItem>
                  <SelectItem value="tasks">Tasks Only</SelectItem>
                  <SelectItem value="meetings">Meetings Only</SelectItem>
                  <SelectItem value="reminders">Reminders Only</SelectItem>
                  <SelectItem value="integrations">External Tools</SelectItem>
                </SelectContent>
              </Select>
              
              <Badge variant="outline" className="text-xs">
                {searchResults.length} results
              </Badge>
            </div>
          </div>

          {/* Search Results */}
          <div className="max-h-96 overflow-y-auto space-y-2">
            {!searchQuery.trim() ? (
              <div className="text-center py-8 text-muted-foreground">
                <i className="fas fa-search text-4xl mb-4 opacity-50"></i>
                <p>Start typing to search across all your tools</p>
                <p className="text-sm mt-2">
                  Search in tasks, meetings, reminders, Notion, Slack, Asana, and more
                </p>
              </div>
            ) : searchResults.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <i className="fas fa-search text-4xl mb-4 opacity-50"></i>
                <p>No results found for "{searchQuery}"</p>
                <p className="text-sm mt-2">Try different keywords or check your connected integrations</p>
              </div>
            ) : (
              searchResults.map((result) => (
                <div 
                  key={`${result.type}-${result.id}`}
                  className="p-4 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                  data-testid={`search-result-${result.type}-${result.id}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <i className={`${getResultIcon(result.type)} ${getResultColor(result.type)}`}></i>
                        <h4 className="font-medium">{result.title}</h4>
                        {result.priority && (
                          <Badge 
                            variant={result.priority === 'high' ? 'destructive' : 'secondary'}
                            className="text-xs"
                          >
                            {result.priority}
                          </Badge>
                        )}
                      </div>
                      
                      {result.description && (
                        <p className="text-sm text-muted-foreground mb-2">
                          {result.description.length > 100 
                            ? result.description.substring(0, 100) + '...'
                            : result.description
                          }
                        </p>
                      )}
                      
                      <div className="flex items-center space-x-3 text-xs text-muted-foreground">
                        <span className="flex items-center">
                          <i className="fas fa-folder mr-1"></i>
                          {result.source}
                        </span>
                        {result.date && (
                          <span className="flex items-center">
                            <i className="fas fa-clock mr-1"></i>
                            {formatDate(result.date)}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <Button variant="ghost" size="sm" className="opacity-60 hover:opacity-100">
                      <i className="fas fa-external-link-alt text-xs"></i>
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Quick Actions */}
          {searchQuery.trim() && (
            <div className="mt-4 pt-4 border-t">
              <div className="flex items-center justify-between">
                <div className="text-xs text-muted-foreground">
                  Tip: Use keyboard shortcuts ⌘K to quickly open search
                </div>
                <div className="flex space-x-2">
                  <Button size="sm" variant="outline" className="text-xs">
                    <i className="fas fa-filter mr-1"></i>
                    Advanced Filter
                  </Button>
                  <Button size="sm" variant="outline" className="text-xs">
                    <i className="fas fa-save mr-1"></i>
                    Save Search
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}