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
          title: "Command not recognized",
          description: "I couldn't understand that command. Try being more specific.",
          variant: "destructive",
        });
        return;
      }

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
    <Card className="bg-card rounded-xl border border-border p-6">
      <h2 className="text-lg font-semibold mb-4">
        <i className="fas fa-robot mr-2 text-primary"></i>AI Assistant
      </h2>
      
      <div className="space-y-3">
        <div className="bg-muted p-3 rounded-lg">
          <p className="text-sm text-muted-foreground">Try natural language:</p>
          <p className="text-sm font-medium">"Schedule meeting with Sarah tomorrow at 3 PM"</p>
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
        <div className="border-t border-border pt-3">
          <p className="text-xs text-muted-foreground mb-2">Quick examples:</p>
          <div className="space-y-1">
            {[
              "Add high priority task to finish report by Friday",
              "Remind me about dentist appointment next week",
              "Create note about project ideas"
            ].map((example, index) => (
              <button
                key={index}
                onClick={() => setInput(example)}
                className="block text-xs text-primary hover:underline text-left w-full"
                disabled={isLoading}
                data-testid={`button-example-${index}`}
              >
                "{example}"
              </button>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
