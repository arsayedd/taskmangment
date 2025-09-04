import { useIsMobile } from "@/hooks/use-mobile";
import { Link, useLocation } from "wouter";

const connections = [
  { name: "Google Calendar", status: "connected", color: "bg-green-500" },
  { name: "Notion", status: "connected", color: "bg-green-500" },
  { name: "Asana", status: "warning", color: "bg-yellow-500" },
  { name: "Trello", status: "disconnected", color: "bg-red-500" },
];

export default function Sidebar() {
  const isMobile = useIsMobile();
  const [location] = useLocation();
  
  if (isMobile) {
    return null; // Hide sidebar on mobile
  }

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-card border-r border-border">
      <div className="flex items-center justify-between p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <i className="fas fa-tachometer-alt text-primary-foreground text-sm"></i>
          </div>
          <span className="font-semibold text-lg">OneFlow</span>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        <Link
          to="/"
          className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
            location === '/' 
              ? 'bg-primary text-primary-foreground' 
              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
          }`}
          data-testid="nav-dashboard"
        >
          <i className="fas fa-home w-5"></i>
          <span>Dashboard</span>
        </Link>
        <Link 
          to="/calendar"
          className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
            location === '/calendar' 
              ? 'bg-primary text-primary-foreground' 
              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
          }`}
          data-testid="nav-calendar"
        >
          <i className="fas fa-calendar w-5"></i>
          <span>Calendar</span>
        </Link>
        <Link 
          to="/tasks"
          className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
            location === '/tasks' 
              ? 'bg-primary text-primary-foreground' 
              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
          }`}
          data-testid="nav-tasks"
        >
          <i className="fas fa-tasks w-5"></i>
          <span>Tasks</span>
        </Link>
        <Link 
          to="/reminders"
          className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
            location === '/reminders' 
              ? 'bg-primary text-primary-foreground' 
              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
          }`}
          data-testid="nav-reminders"
        >
          <i className="fas fa-bell w-5"></i>
          <span>Reminders</span>
        </Link>
        <Link 
          to="/meetings"
          className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
            location === '/meetings' 
              ? 'bg-primary text-primary-foreground' 
              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
          }`}
          data-testid="nav-meetings"
        >
          <i className="fas fa-video w-5"></i>
          <span>Meetings</span>
        </Link>
        <Link 
          to="/notes"
          className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
            location === '/notes' 
              ? 'bg-primary text-primary-foreground' 
              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
          }`}
          data-testid="nav-notes"
        >
          <i className="fas fa-sticky-note w-5"></i>
          <span>Notes</span>
        </Link>
        
        {/* AI-Powered Features Section */}
        <div className="pt-4 border-t border-border">
          <div className="px-3 mb-2">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">AI Features</span>
          </div>
          
          <Link 
            to="/kanban"
            className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
              location === '/kanban' 
                ? 'bg-primary text-primary-foreground' 
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            }`}
            data-testid="nav-kanban"
          >
            <i className="fas fa-columns w-5"></i>
            <span>Kanban Board</span>
          </Link>

          <Link 
            to="/pomodoro"
            className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
              location === '/pomodoro' 
                ? 'bg-primary text-primary-foreground' 
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            }`}
            data-testid="nav-pomodoro"
          >
            <i className="fas fa-clock w-5"></i>
            <span>Pomodoro Timer</span>
          </Link>

          <Link 
            to="/habits"
            className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
              location === '/habits' 
                ? 'bg-primary text-primary-foreground' 
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            }`}
            data-testid="nav-habits"
          >
            <i className="fas fa-chart-line w-5"></i>
            <span>Habit Tracker</span>
          </Link>

          <Link 
            to="/courses"
            className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
              location === '/courses' 
                ? 'bg-primary text-primary-foreground' 
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            }`}
            data-testid="nav-courses"
          >
            <i className="fas fa-graduation-cap w-5"></i>
            <span>Course Management</span>
          </Link>


          <Link 
            to="/pomodoro-history"
            className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
              location === '/pomodoro-history' 
                ? 'bg-primary text-primary-foreground' 
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            }`}
            data-testid="nav-pomodoro-history"
          >
            <i className="fas fa-history w-5"></i>
            <span>Focus Analytics</span>
          </Link>

          <Link 
            to="/insights"
            className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
              location === '/insights' 
                ? 'bg-primary text-primary-foreground' 
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            }`}
            data-testid="nav-insights"
          >
            <i className="fas fa-chart-bar w-5"></i>
            <span>Productivity Insights</span>
          </Link>

          <Link 
            to="/ai-assistant"
            className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
              location === '/ai-assistant' 
                ? 'bg-primary text-primary-foreground' 
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            }`}
            data-testid="nav-ai-assistant"
          >
            <i className="fas fa-microphone w-5"></i>
            <span>AI Meeting Assistant</span>
          </Link>
        </div>

        {/* Health & Wellness Section */}
        <div className="pt-4 border-t border-border">
          <div className="px-3 mb-2">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Health & Wellness</span>
          </div>
          
          <Link 
            to="/nutrition"
            className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
              location === '/nutrition' 
                ? 'bg-primary text-primary-foreground' 
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            }`}
            data-testid="nav-nutrition"
          >
            <i className="fas fa-apple-alt w-5"></i>
            <span>Diet & Nutrition</span>
          </Link>

          <Link 
            to="/fitness"
            className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
              location === '/fitness' 
                ? 'bg-primary text-primary-foreground' 
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            }`}
            data-testid="nav-fitness"
          >
            <i className="fas fa-dumbbell w-5"></i>
            <span>Exercise & Fitness</span>
          </Link>
        </div>

        {/* Financial Management Section */}
        <div className="pt-4 border-t border-border">
          <div className="px-3 mb-2">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Financial</span>
          </div>
          
          <Link 
            to="/finance"
            className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
              location === '/finance' 
                ? 'bg-primary text-primary-foreground' 
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            }`}
            data-testid="nav-finance"
          >
            <i className="fas fa-dollar-sign w-5"></i>
            <span>Finance Manager</span>
          </Link>
        </div>

        <Link 
          to="/integrations"
          className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
            location === '/integrations' 
              ? 'bg-primary text-primary-foreground' 
              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
          }`}
          data-testid="nav-integrations"
        >
          <i className="fas fa-plug w-5"></i>
          <span>Integrations</span>
        </Link>
        <Link 
          to="/settings"
          className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
            location === '/settings' 
              ? 'bg-primary text-primary-foreground' 
              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
          }`}
          data-testid="nav-settings"
        >
          <i className="fas fa-cog w-5"></i>
          <span>Settings</span>
        </Link>
      </nav>

      {/* Connected Tools */}
      <div className="p-4 border-t border-border">
        <h3 className="text-sm font-medium text-muted-foreground mb-3">Connected Tools</h3>
        <div className="space-y-2">
          {connections.map((connection) => (
            <div key={connection.name} className="flex items-center space-x-2">
              <div className={`w-2 h-2 ${connection.color} rounded-full`}></div>
              <span className="text-sm" data-testid={`connection-${connection.name.toLowerCase().replace(' ', '-')}`}>
                {connection.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
