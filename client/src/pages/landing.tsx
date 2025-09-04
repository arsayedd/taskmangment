import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-background"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <div className="flex items-center justify-center mb-8">
              <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center">
                <i className="fas fa-tachometer-alt text-primary-foreground text-2xl"></i>
              </div>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
              ProductivityHub
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto">
              Centralize your tasks, meetings, and reminders in one intelligent dashboard. 
              Never miss important events again with AI-powered organization.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                onClick={() => window.location.href = '/api/login'}
                data-testid="button-get-started"
                className="text-lg px-8 py-3 bg-primary hover:bg-primary/90"
              >
                Get Started
                <i className="fas fa-arrow-right ml-2"></i>
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                onClick={() => window.location.href = '/api/login'}
                data-testid="button-sign-in"
                className="text-lg px-8 py-3"
              >
                Sign In
                <i className="fas fa-sign-in-alt ml-2"></i>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything You Need</h2>
            <p className="text-xl text-muted-foreground">
              Powerful productivity features designed for modern professionals
            </p>
          </div>
          
          {/* Core Productivity Features */}
          <div className="mb-16">
            <h3 className="text-2xl font-bold text-center mb-8 text-primary">📋 Core Productivity</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="border-border hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                    <i className="fas fa-calendar-alt text-primary text-xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">📅 Unified Calendar</h3>
                  <p className="text-muted-foreground">
                    Sync with Google Calendar and manage all your meetings, appointments, and events in one place.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center mb-4">
                    <i className="fas fa-tasks text-green-600 text-xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">✅ Smart Task Management</h3>
                  <p className="text-muted-foreground">
                    Advanced task tracking with priorities, categories, due dates, and integration with Asana, Notion, and Trello.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center mb-4">
                    <i className="fas fa-video text-blue-600 text-xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">🎥 Meeting Management</h3>
                  <p className="text-muted-foreground">
                    Schedule meetings, manage agendas, track action items, and get AI-powered meeting summaries.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-yellow-500/10 rounded-lg flex items-center justify-center mb-4">
                    <i className="fas fa-bell text-yellow-600 text-xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">🔔 Smart Reminders</h3>
                  <p className="text-muted-foreground">
                    Intelligent reminders for tasks, meetings, and personal events with customizable notification preferences.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center mb-4">
                    <i className="fas fa-sticky-note text-purple-600 text-xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">📝 Advanced Notes</h3>
                  <p className="text-muted-foreground">
                    Rich text notes with Markdown support, voice recordings, AI summaries, and linking to tasks and meetings.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-indigo-500/10 rounded-lg flex items-center justify-center mb-4">
                    <i className="fas fa-columns text-indigo-600 text-xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">📊 Kanban Board</h3>
                  <p className="text-muted-foreground">
                    Visual task management with drag-and-drop functionality and customizable workflow columns.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* AI-Powered Features */}
          <div className="mb-16">
            <h3 className="text-2xl font-bold text-center mb-8 text-purple-600">🤖 AI-Powered Features</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="border-border hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center mb-4">
                    <i className="fas fa-robot text-purple-600 text-xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">🤖 AI Assistant</h3>
                  <p className="text-muted-foreground">
                    Natural language commands to create tasks, schedule meetings, and get intelligent daily summaries.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-emerald-500/10 rounded-lg flex items-center justify-center mb-4">
                    <i className="fas fa-lightbulb text-emerald-600 text-xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">💡 Smart Recommendations</h3>
                  <p className="text-muted-foreground">
                    AI-driven suggestions for priority tasks, optimal meeting times, and productivity improvements.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-orange-500/10 rounded-lg flex items-center justify-center mb-4">
                    <i className="fas fa-chart-bar text-orange-600 text-xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">📈 Productivity Insights</h3>
                  <p className="text-muted-foreground">
                    Advanced analytics and insights into your productivity patterns and performance trends.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Time & Focus Management */}
          <div className="mb-16">
            <h3 className="text-2xl font-bold text-center mb-8 text-orange-600">⏰ Time & Focus</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="border-border hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-red-500/10 rounded-lg flex items-center justify-center mb-4">
                    <i className="fas fa-clock text-red-600 text-xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">🍅 Pomodoro Timer</h3>
                  <p className="text-muted-foreground">
                    Focus sessions with customizable durations, break reminders, and productivity analytics.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-teal-500/10 rounded-lg flex items-center justify-center mb-4">
                    <i className="fas fa-history text-teal-600 text-xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">📊 Focus Analytics</h3>
                  <p className="text-muted-foreground">
                    Detailed history and analytics of your focus sessions with performance insights.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-cyan-500/10 rounded-lg flex items-center justify-center mb-4">
                    <i className="fas fa-chart-line text-cyan-600 text-xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">🏆 Habit Tracker</h3>
                  <p className="text-muted-foreground">
                    Build and maintain habits with streak tracking, progress visualization, and achievement rewards.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Health & Wellness */}
          <div className="mb-16">
            <h3 className="text-2xl font-bold text-center mb-8 text-green-600">🌱 Health & Wellness</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="border-border hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center mb-4">
                    <i className="fas fa-apple-alt text-green-600 text-xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">🍎 Nutrition Tracking</h3>
                  <p className="text-muted-foreground">
                    Track meals, calories, macros, and nutrition goals with AI-powered meal suggestions.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center mb-4">
                    <i className="fas fa-dumbbell text-blue-600 text-xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">💪 Fitness Management</h3>
                  <p className="text-muted-foreground">
                    Workout templates, exercise library, progress tracking, and fitness goal management.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-indigo-500/10 rounded-lg flex items-center justify-center mb-4">
                    <i className="fas fa-moon text-indigo-600 text-xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">🕌 Prayer Times</h3>
                  <p className="text-muted-foreground">
                    Integrated Islamic prayer time reminders to help maintain your spiritual routine.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Financial Management */}
          <div className="mb-16">
            <h3 className="text-2xl font-bold text-center mb-8 text-emerald-600">💰 Financial Management</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="border-border hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-emerald-500/10 rounded-lg flex items-center justify-center mb-4">
                    <i className="fas fa-wallet text-emerald-600 text-xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">💳 Account Management</h3>
                  <p className="text-muted-foreground">
                    Track multiple accounts, balances, and transactions with privacy controls and bank integrations.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-yellow-500/10 rounded-lg flex items-center justify-center mb-4">
                    <i className="fas fa-chart-pie text-yellow-600 text-xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">📊 Budget Tracking</h3>
                  <p className="text-muted-foreground">
                    Set budgets by category, track spending, get alerts, and analyze financial patterns.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center mb-4">
                    <i className="fas fa-piggy-bank text-purple-600 text-xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">🎯 Financial Goals</h3>
                  <p className="text-muted-foreground">
                    Set savings targets, debt payoff goals, and investment objectives with progress tracking.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center mb-4">
                    <i className="fas fa-chart-line text-blue-600 text-xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">📈 Investment Portfolio</h3>
                  <p className="text-muted-foreground">
                    Track stocks, bonds, crypto, and other investments with performance analytics.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Learning & Development */}
          <div className="mb-16">
            <h3 className="text-2xl font-bold text-center mb-8 text-blue-600">📚 Learning & Development</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="border-border hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center mb-4">
                    <i className="fas fa-graduation-cap text-blue-600 text-xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">🎓 Course Management</h3>
                  <p className="text-muted-foreground">
                    Organize courses, track topics, manage study sessions, and monitor learning progress.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center mb-4">
                    <i className="fas fa-book text-purple-600 text-xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">📖 Study Analytics</h3>
                  <p className="text-muted-foreground">
                    Track study time, analyze learning patterns, and get insights on your educational progress.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Integration & Customization */}
          <div className="mb-16">
            <h3 className="text-2xl font-bold text-center mb-8 text-red-600">🔗 Integration & Customization</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="border-border hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-red-500/10 rounded-lg flex items-center justify-center mb-4">
                    <i className="fas fa-link text-red-600 text-xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">🔌 External Integrations</h3>
                  <p className="text-muted-foreground">
                    Connect with Google Calendar, Asana, Notion, Trello, and other productivity platforms.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-gray-500/10 rounded-lg flex items-center justify-center mb-4">
                    <i className="fas fa-cog text-gray-600 text-xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">⚙️ Customizable Settings</h3>
                  <p className="text-muted-foreground">
                    Personalize notifications, themes, workflows, and preferences to match your style.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-indigo-500/10 rounded-lg flex items-center justify-center mb-4">
                    <i className="fas fa-search text-indigo-600 text-xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">🔍 Universal Search</h3>
                  <p className="text-muted-foreground">
                    Find anything instantly across tasks, meetings, notes, and all integrated tools.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-24 bg-gradient-to-r from-primary to-blue-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to Transform Your Productivity?
          </h2>
          <p className="text-xl text-white/90 mb-8">
            Join thousands of professionals who've streamlined their workflow with ProductivityHub.
          </p>
          <Button 
            size="lg" 
            variant="secondary"
            onClick={() => window.location.href = '/signin'}
            data-testid="button-get-started-cta"
            className="text-lg px-8 py-3 bg-white text-primary hover:bg-white/90"
          >
            Start Your Free Account
            <i className="fas fa-arrow-right ml-2"></i>
          </Button>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-12 bg-card border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-3 mb-4 md:mb-0">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <i className="fas fa-tachometer-alt text-primary-foreground text-sm"></i>
              </div>
              <span className="font-semibold text-lg">ProductivityHub</span>
            </div>
            <div className="text-sm text-muted-foreground">
              © 2024 ProductivityHub. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
