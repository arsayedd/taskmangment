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
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <Card className="border-border hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <i className="fas fa-calendar-alt text-primary text-xl"></i>
                </div>
                <h3 className="text-xl font-semibold mb-3">Unified Calendar</h3>
                <p className="text-muted-foreground">
                  Sync with Google Calendar, Outlook, and other platforms for a complete view of your schedule.
                </p>
              </CardContent>
            </Card>

            {/* Feature 2 */}
            <Card className="border-border hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center mb-4">
                  <i className="fas fa-tasks text-green-600 text-xl"></i>
                </div>
                <h3 className="text-xl font-semibold mb-3">Smart Task Management</h3>
                <p className="text-muted-foreground">
                  Connect Asana, Notion, and Trello to see all your tasks in one organized timeline.
                </p>
              </CardContent>
            </Card>

            {/* Feature 3 */}
            <Card className="border-border hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center mb-4">
                  <i className="fas fa-robot text-purple-600 text-xl"></i>
                </div>
                <h3 className="text-xl font-semibold mb-3">AI Assistant</h3>
                <p className="text-muted-foreground">
                  Use natural language to create tasks, schedule meetings, and get intelligent daily summaries.
                </p>
              </CardContent>
            </Card>

            {/* Feature 4 */}
            <Card className="border-border hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-yellow-500/10 rounded-lg flex items-center justify-center mb-4">
                  <i className="fas fa-bell text-yellow-600 text-xl"></i>
                </div>
                <h3 className="text-xl font-semibold mb-3">Smart Reminders</h3>
                <p className="text-muted-foreground">
                  Never forget appointments, deadlines, or personal events with intelligent notifications.
                </p>
              </CardContent>
            </Card>

            {/* Feature 5 */}
            <Card className="border-border hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center mb-4">
                  <i className="fas fa-moon text-blue-600 text-xl"></i>
                </div>
                <h3 className="text-xl font-semibold mb-3">Prayer Times</h3>
                <p className="text-muted-foreground">
                  Integrated prayer time reminders to help you maintain your spiritual routine.
                </p>
              </CardContent>
            </Card>

            {/* Feature 6 */}
            <Card className="border-border hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-red-500/10 rounded-lg flex items-center justify-center mb-4">
                  <i className="fas fa-link text-red-600 text-xl"></i>
                </div>
                <h3 className="text-xl font-semibold mb-3">Tool Integration</h3>
                <p className="text-muted-foreground">
                  Connect all your favorite productivity tools and platforms in one central hub.
                </p>
              </CardContent>
            </Card>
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
            onClick={() => window.location.href = '/api/login'}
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
