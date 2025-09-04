import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";
import { isUnauthorizedError } from "@/lib/authUtils";
import Sidebar from "@/components/dashboard/Sidebar";
import Header from "@/components/dashboard/Header";
import DailyTimeline from "@/components/dashboard/DailyTimeline";
import QuickActions from "@/components/dashboard/QuickActions";
import TodaysMeetings from "@/components/dashboard/TodaysMeetings";
import PendingTasks from "@/components/dashboard/PendingTasks";
import PrayerTimes from "@/components/dashboard/PrayerTimes";
import AIAssistant from "@/components/dashboard/AIAssistant";
import AISummary from "@/components/dashboard/AISummary";
import PomodoroTimer from "@/components/PomodoroTimer";
import ProductivityStreaks from "@/components/ProductivityStreaks";
import SmartRecommendations from "@/components/SmartRecommendations";
import UnifiedNotifications from "@/components/UnifiedNotifications";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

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

  const { data: dashboardData, isLoading: isDashboardLoading, error } = useQuery({
    queryKey: ["/api/dashboard"],
    retry: false,
    enabled: isAuthenticated,
  });

  const safeData = dashboardData || {};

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

  if (isLoading || isDashboardLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Redirect will happen in useEffect
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-auto p-6" data-testid="dashboard-main">
          {/* AI Summary Card */}
          <div className="mb-6">
            <AISummary summary={safeData.aiSummary} />
          </div>

          {/* Main Dashboard Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Timeline */}
            <div className="lg:col-span-2 space-y-6">
              <DailyTimeline 
                meetings={safeData.meetings || []}
                tasks={safeData.tasks || []}
                reminders={safeData.reminders || []}
                prayerTimes={safeData.prayerTimes}
                date={safeData.date}
              />
              <QuickActions />
            </div>

            {/* Right Column - Widgets */}
            <div className="space-y-6">
              <SmartRecommendations />
              <PomodoroTimer />
              <TodaysMeetings meetings={safeData.meetings || []} />
              <PendingTasks tasks={safeData.tasks || []} />
              <PrayerTimes prayerTimes={safeData.prayerTimes} />
              <AIAssistant />
            </div>
          </div>
          
          {/* Full Width - Productivity Stats */}
          <div className="mt-6">
            <ProductivityStreaks />
            <UnifiedNotifications />
          </div>
        </main>
      </div>

      {/* Mobile Quick Actions Floating Button */}
      <div className="fixed bottom-6 right-6 lg:hidden">
        <button 
          className="w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-lg hover:shadow-xl transition-shadow flex items-center justify-center"
          data-testid="button-mobile-quick-actions"
        >
          <i className="fas fa-plus text-xl"></i>
        </button>
      </div>
    </div>
  );
}
