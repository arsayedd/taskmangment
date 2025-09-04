import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface Recommendation {
  id: string;
  title: string;
  reason: string;
}

interface RecommendationData {
  priorityTasks: Recommendation[];
  bestMeetingTimes: Array<{ time: string; reason: string }>;
  suggestedBreaks: Array<{ time: string; duration: string; reason: string }>;
  productivityTips: string[];
}

export default function SmartRecommendations() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: recommendations, isLoading } = useQuery({
    queryKey: ['/api/smart-recommendations'],
    enabled: true,
  });

  const safeData: RecommendationData = recommendations || {
    priorityTasks: [],
    bestMeetingTimes: [],
    suggestedBreaks: [],
    productivityTips: [],
  };

  const completeTaskMutation = useMutation({
    mutationFn: async (taskId: string) => {
      return await apiRequest(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'completed' }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      queryClient.invalidateQueries({ queryKey: ['/api/smart-recommendations'] });
      queryClient.invalidateQueries({ queryKey: ['/api/productivity-stats'] });
      toast({
        title: "Task Completed!",
        description: "Great job! Your productivity stats have been updated.",
      });
    },
  });

  const handleCompleteTask = (taskId: string) => {
    completeTaskMutation.mutate(taskId);
  };

  if (isLoading) {
    return (
      <Card className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-muted rounded w-1/2"></div>
          <div className="space-y-2">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-3 bg-muted rounded w-full"></div>
            ))}
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center">
          <i className="fas fa-brain mr-2 text-purple-500"></i>
          Smart Recommendations
        </h3>
        <Badge variant="outline" className="text-purple-600 border-purple-200">
          AI-Powered
        </Badge>
      </div>

      <div className="space-y-6">
        {/* Priority Tasks */}
        {safeData.priorityTasks.length > 0 && (
          <div>
            <h4 className="font-medium text-sm text-muted-foreground mb-3 flex items-center">
              <i className="fas fa-exclamation-triangle mr-2 text-red-500"></i>
              Priority Tasks to Focus On
            </h4>
            <div className="space-y-2">
              {safeData.priorityTasks.map((task) => (
                <div 
                  key={task.id}
                  className="p-3 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-800"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-red-900 dark:text-red-100">
                        {task.title}
                      </p>
                      <p className="text-xs text-red-700 dark:text-red-300">
                        {task.reason}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleCompleteTask(task.id)}
                      disabled={completeTaskMutation.isPending}
                      className="border-red-300 hover:bg-red-100"
                      data-testid={`button-complete-task-${task.id}`}
                    >
                      <i className="fas fa-check mr-1 text-xs"></i>
                      Complete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Best Meeting Times */}
        <div>
          <h4 className="font-medium text-sm text-muted-foreground mb-3 flex items-center">
            <i className="fas fa-clock mr-2 text-blue-500"></i>
            Best Times for Meetings Today
          </h4>
          <div className="grid grid-cols-1 gap-2">
            {safeData.bestMeetingTimes.map((time, index) => (
              <div 
                key={index}
                className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-blue-900 dark:text-blue-100">
                      {time.time}
                    </p>
                    <p className="text-xs text-blue-700 dark:text-blue-300">
                      {time.reason}
                    </p>
                  </div>
                  <Badge variant="outline" className="text-blue-600 border-blue-300">
                    Available
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Suggested Breaks */}
        <div>
          <h4 className="font-medium text-sm text-muted-foreground mb-3 flex items-center">
            <i className="fas fa-coffee mr-2 text-green-500"></i>
            Suggested Break Times
          </h4>
          <div className="grid grid-cols-1 gap-2">
            {safeData.suggestedBreaks.map((breakTime, index) => (
              <div 
                key={index}
                className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-green-900 dark:text-green-100">
                      {breakTime.time} • {breakTime.duration}
                    </p>
                    <p className="text-xs text-green-700 dark:text-green-300">
                      {breakTime.reason}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-green-300 hover:bg-green-100 text-green-700"
                    data-testid={`button-schedule-break-${index}`}
                  >
                    <i className="fas fa-calendar-plus mr-1 text-xs"></i>
                    Schedule
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Productivity Tips */}
        <div>
          <h4 className="font-medium text-sm text-muted-foreground mb-3 flex items-center">
            <i className="fas fa-lightbulb mr-2 text-yellow-500"></i>
            Today's Productivity Tips
          </h4>
          <div className="space-y-2">
            {safeData.productivityTips.map((tip, index) => (
              <div 
                key={index}
                className="p-3 bg-yellow-50 dark:bg-yellow-950/20 rounded-lg border border-yellow-200 dark:border-yellow-800"
              >
                <p className="text-yellow-900 dark:text-yellow-100 text-sm flex items-start">
                  <i className="fas fa-star mr-2 text-yellow-600 mt-0.5 flex-shrink-0"></i>
                  {tip}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="pt-4 border-t border-muted">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" className="text-xs" data-testid="button-refresh-recommendations">
              <i className="fas fa-refresh mr-1"></i>
              Refresh
            </Button>
            <Button size="sm" variant="outline" className="text-xs" data-testid="button-customize-recommendations">
              <i className="fas fa-cog mr-1"></i>
              Customize
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}