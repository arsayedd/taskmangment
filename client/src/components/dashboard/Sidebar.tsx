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
          <span className="font-semibold text-lg">ProductivityHub</span>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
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
