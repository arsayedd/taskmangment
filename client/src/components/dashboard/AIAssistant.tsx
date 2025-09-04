import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function AIAssistant() {
  const [input, setInput] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const parseCommandMutation = useMutation({
    mutationFn: async (input: string) => {
      const response = await apiRequest('POST', '/api/ai/parse-command', { input });
      return response.json();
    },
    onSuccess: async (parsedCommand) => {
      if (parsedCommand.action === 'unknown') {
        toast({
          title: "🤔 Command not recognized",
          description: "I couldn't understand that command. Try using keywords like 'task', 'meeting', 'reminder', or 'note'.",
          variant: "destructive",
        });
        return;
      }

      // Show immediate feedback
      toast({
        title: "🧠 Processing command...",
        description: `Creating ${parsedCommand.action.replace('_', ' ')}: ${parsedCommand.title}`,
      });

      // Execute the parsed command
      executeCommandMutation.mutate(parsedCommand);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to process your command. Please try again.",
        variant: "destructive",
      });
    },
  });

  const executeCommandMutation = useMutation({
    mutationFn: async (command: any) => {
      const response = await apiRequest('POST', '/api/ai/execute-command', { command });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard'] });
      toast({
        title: "Success",
        description: `${data.command?.action?.replace('_', ' ')} completed successfully!`,
      });
      setInput("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to execute command. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      parseCommandMutation.mutate(input.trim());
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      handleSubmit(e);
    }
  };

  const isLoading = parseCommandMutation.isPending || executeCommandMutation.isPending;

  return (
    <Card className="bg-gradient-to-br from-card to-card/80 rounded-xl border border-border p-6 shadow-lg">
      <div className="flex items-center space-x-3 mb-4">
        <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full">
          <i className="fas fa-robot text-white"></i>
        </div>
        <div>
          <h2 className="text-lg font-semibold">AI Assistant</h2>
          <p className="text-xs text-muted-foreground">Natural language commands</p>
        </div>
        <div className="ml-auto">
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs text-green-600 font-medium">Online</span>
          </div>
        </div>
      </div>
      
      <div className="space-y-4">
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/30 dark:to-purple-950/30 p-3 rounded-lg border border-blue-200 dark:border-blue-800">
          <div className="flex items-center space-x-2 mb-1">
            <i className="fas fa-lightbulb text-yellow-500"></i>
            <p className="text-sm font-medium text-blue-900 dark:text-blue-100">Try saying:</p>
          </div>
          <p className="text-sm text-blue-700 dark:text-blue-300 italic">"Schedule meeting with Sarah tomorrow at 3 PM"</p>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="space-y-3">
            <Input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="What would you like me to help with?"
              className="w-full"
              disabled={isLoading}
              data-testid="input-ai-command"
            />
            <Button 
              type="submit"
              className="w-full"
              disabled={isLoading || !input.trim()}
              data-testid="button-send-ai-command"
            >
              {isLoading ? (
                <>
                  <i className="fas fa-spinner animate-spin mr-2"></i>
                  Processing...
                </>
              ) : (
                <>
                  <i className="fas fa-paper-plane mr-2"></i>
                  Send
                </>
              )}
            </Button>
          </div>
        </form>

        {/* Example commands */}
        <div className="border-t border-border pt-4">
          <div className="flex items-center space-x-2 mb-3">
            <i className="fas fa-magic text-purple-500"></i>
            <p className="text-sm font-medium">Quick examples:</p>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {[
              { icon: "fas fa-tasks", text: "Add high priority task to finish report by Friday", color: "bg-green-50 hover:bg-green-100 dark:bg-green-950/30" },
              { icon: "fas fa-bell", text: "Remind me about dentist appointment next week", color: "bg-yellow-50 hover:bg-yellow-100 dark:bg-yellow-950/30" },
              { icon: "fas fa-sticky-note", text: "Create note about project ideas", color: "bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/30" }
            ].map((example, index) => (
              <button
                key={index}
                onClick={() => setInput(example.text)}
                className={`p-2 rounded-lg text-left w-full transition-colors ${example.color} border border-transparent hover:border-gray-200 dark:hover:border-gray-700`}
                disabled={isLoading}
                data-testid={`button-example-${index}`}
              >
                <div className="flex items-start space-x-2">
                  <i className={`${example.icon} text-gray-500 mt-0.5 text-xs`}></i>
                  <span className="text-xs text-gray-700 dark:text-gray-300">"{example.text}"</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
