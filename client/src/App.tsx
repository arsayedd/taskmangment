import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import SignIn from "@/pages/signin";
import Register from "@/pages/register";
import Dashboard from "@/pages/dashboard";
import Calendar from "@/pages/calendar";
import Tasks from "@/pages/tasks";
import Reminders from "@/pages/reminders";
import Settings from "@/pages/settings";
import Meetings from "@/pages/meetings";
import Notes from "@/pages/notes";
import Integrations from "@/pages/integrations";
import PomodoroHistory from "@/pages/pomodoro-history";
import Pomodoro from "@/pages/pomodoro";
import Courses from "@/pages/courses";
import Kanban from "@/pages/kanban";
import Habits from "@/pages/habits";
import Insights from "@/pages/insights";
import AIAssistant from "@/pages/ai-assistant";
import Nutrition from "@/pages/nutrition";
import Fitness from "@/pages/fitness";
import Finance from "@/pages/finance";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      {/* Always accessible auth routes */}
      <Route path="/signin" component={SignIn} />
      <Route path="/register" component={Register} />
      
      {/* Protected routes - only show for authenticated users */}
      {isAuthenticated ? (
        <>
          <Route path="/" component={Dashboard} />
          <Route path="/dashboard" component={Dashboard} />
          <Route path="/calendar" component={Calendar} />
          <Route path="/tasks" component={Tasks} />
          <Route path="/reminders" component={Reminders} />
          <Route path="/meetings" component={Meetings} />
          <Route path="/notes" component={Notes} />
          <Route path="/integrations" component={Integrations} />
          <Route path="/pomodoro" component={Pomodoro} />
          <Route path="/pomodoro-history" component={PomodoroHistory} />
          <Route path="/courses" component={Courses} />
          <Route path="/kanban" component={Kanban} />
          <Route path="/habits" component={Habits} />
          <Route path="/insights" component={Insights} />
          <Route path="/ai-assistant" component={AIAssistant} />
          <Route path="/nutrition" component={Nutrition} />
          <Route path="/fitness" component={Fitness} />
          <Route path="/finance" component={Finance} />
          <Route path="/settings" component={Settings} />
        </>
      ) : (
        <>
          {/* Landing page for unauthenticated users */}
          <Route path="/" component={Landing} />
          {/* Redirect any other paths to landing for unauthenticated users */}
          <Route path="/dashboard" component={Landing} />
        </>
      )}
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
