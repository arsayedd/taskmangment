import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

export default function Header() {
  const { user } = useAuth();
  const safeUser = user || {};
  const today = new Date();
  const dayName = format(today, 'EEEE');
  const formattedDate = format(today, 'MMMM d, yyyy');

  return (
    <header className="bg-card border-b border-border px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button className="lg:hidden" data-testid="button-mobile-menu">
            <i className="fas fa-bars"></i>
          </button>
          <div>
            <h1 className="text-2xl font-semibold" data-testid="text-greeting">
              Good morning, {safeUser.firstName || 'there'}!
            </h1>
            <p className="text-muted-foreground text-sm" data-testid="text-date">
              Today is {dayName}, {formattedDate}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* Quick Actions */}
          <div className="hidden md:flex items-center space-x-2">
            <Button 
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-testid="button-new-task"
            >
              <i className="fas fa-plus mr-2"></i>New Task
            </Button>
            <Button 
              variant="secondary"
              data-testid="button-schedule"
            >
              <i className="fas fa-calendar-plus mr-2"></i>Schedule
            </Button>
          </div>

          {/* Notifications */}
          <div className="relative">
            <button 
              className="relative p-2 text-muted-foreground hover:text-foreground transition-colors"
              data-testid="button-notifications"
            >
              <i className="fas fa-bell"></i>
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full text-xs"></span>
            </button>
          </div>

          {/* User Menu */}
          <div className="flex items-center space-x-2">
            {safeUser.profileImageUrl ? (
              <img 
                src={safeUser.profileImageUrl}
                alt="Profile"
                className="w-8 h-8 rounded-full object-cover"
                data-testid="img-user-avatar"
              />
            ) : (
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <span className="text-primary-foreground text-sm font-medium">
                  {safeUser.firstName?.[0] || safeUser.email?.[0] || 'U'}
                </span>
              </div>
            )}
            <button 
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              onClick={() => window.location.href = '/api/logout'}
              data-testid="button-user-menu"
            >
              <i className="fas fa-chevron-down"></i>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
