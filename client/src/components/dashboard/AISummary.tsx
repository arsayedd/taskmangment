import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface AISummaryData {
  summary: string;
  meetingsCount: number;
  tasksCount: number;
  highPriorityTasks: number;
  upcomingReminders: number;
  suggestions: string[];
}

interface AISummaryProps {
  summary?: AISummaryData;
}

export default function AISummary({ summary }: AISummaryProps) {
  if (!summary) {
    return (
      <div className="bg-gradient-to-r from-primary to-blue-600 rounded-xl p-6 text-primary-foreground">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h2 className="text-lg font-semibold mb-2">
              <i className="fas fa-robot mr-2"></i>AI Daily Summary
            </h2>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <p className="text-sm opacity-90">Generating your personalized daily summary...</p>
            </div>
          </div>
          <Button 
            variant="ghost" 
            size="sm"
            className="ml-4 p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
            data-testid="button-refresh-summary"
          >
            <i className="fas fa-sync-alt"></i>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-primary to-blue-600 rounded-xl p-6 text-primary-foreground">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h2 className="text-lg font-semibold mb-2">
            <i className="fas fa-robot mr-2"></i>AI Daily Summary
          </h2>
          <p className="text-sm opacity-90 leading-relaxed mb-4" data-testid="text-ai-summary">
            {summary.summary}
          </p>
          
          {/* Quick stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="text-center">
              <div className="text-2xl font-bold" data-testid="stat-meetings-count">{summary.meetingsCount}</div>
              <div className="text-xs opacity-80">Meetings</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold" data-testid="stat-tasks-count">{summary.tasksCount}</div>
              <div className="text-xs opacity-80">Tasks</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-300" data-testid="stat-high-priority-tasks">{summary.highPriorityTasks}</div>
              <div className="text-xs opacity-80">High Priority</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold" data-testid="stat-reminders-count">{summary.upcomingReminders}</div>
              <div className="text-xs opacity-80">Reminders</div>
            </div>
          </div>

          {/* AI Suggestions */}
          {summary.suggestions && summary.suggestions.length > 0 && (
            <div>
              <h3 className="text-sm font-medium mb-2">💡 AI Suggestions:</h3>
              <ul className="text-xs opacity-90 space-y-1">
                {summary.suggestions.slice(0, 3).map((suggestion, index) => (
                  <li key={index} data-testid={`suggestion-${index}`}>• {suggestion}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <Button 
          variant="ghost" 
          size="sm"
          className="ml-4 p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
          data-testid="button-refresh-summary"
        >
          <i className="fas fa-sync-alt"></i>
        </Button>
      </div>
    </div>
  );
}
