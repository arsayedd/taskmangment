import { useIsMobile } from "@/hooks/use-mobile";

const connections = [
  { name: "Google Calendar", status: "connected", color: "bg-green-500" },
  { name: "Notion", status: "connected", color: "bg-green-500" },
  { name: "Asana", status: "warning", color: "bg-yellow-500" },
  { name: "Trello", status: "disconnected", color: "bg-red-500" },
];

export default function Sidebar() {
  const isMobile = useIsMobile();
  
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
        <a 
          href="/" 
          className="flex items-center space-x-3 px-3 py-2 rounded-lg bg-primary text-primary-foreground"
          data-testid="nav-dashboard"
        >
          <i className="fas fa-home w-5"></i>
          <span>Dashboard</span>
        </a>
        <a 
          href="/calendar" 
          className="flex items-center space-x-3 px-3 py-2 rounded-lg text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
          data-testid="nav-calendar"
        >
          <i className="fas fa-calendar w-5"></i>
          <span>Calendar</span>
        </a>
        <a 
          href="/tasks" 
          className="flex items-center space-x-3 px-3 py-2 rounded-lg text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
          data-testid="nav-tasks"
        >
          <i className="fas fa-tasks w-5"></i>
          <span>Tasks</span>
        </a>
        <a 
          href="/reminders" 
          className="flex items-center space-x-3 px-3 py-2 rounded-lg text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
          data-testid="nav-reminders"
        >
          <i className="fas fa-bell w-5"></i>
          <span>Reminders</span>
        </a>
        <a 
          href="/settings" 
          className="flex items-center space-x-3 px-3 py-2 rounded-lg text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
          data-testid="nav-settings"
        >
          <i className="fas fa-cog w-5"></i>
          <span>Settings</span>
        </a>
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
