import OpenAI from "openai";

const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export interface DailySummary {
  summary: string;
  meetingsCount: number;
  tasksCount: number;
  highPriorityTasks: number;
  upcomingReminders: number;
  suggestions: string[];
}

export interface ParsedCommand {
  action: 'create_task' | 'schedule_meeting' | 'create_reminder' | 'create_note' | 'unknown';
  title: string;
  description?: string;
  datetime?: string;
  priority?: 'high' | 'medium' | 'low';
  attendees?: string[];
  location?: string;
}

export class OpenAIService {
  async generateDailySummary(data: {
    meetings: any[];
    tasks: any[];
    reminders: any[];
    userName: string;
  }): Promise<DailySummary> {
    try {
      const prompt = `Generate a personalized daily summary for ${data.userName}. 
      
      Today's meetings: ${JSON.stringify(data.meetings)}
      Today's tasks: ${JSON.stringify(data.tasks)}
      Today's reminders: ${JSON.stringify(data.reminders)}
      
      Create a friendly, motivational summary that highlights:
      1. Key meetings and their importance
      2. High-priority tasks that need attention
      3. Important reminders
      4. Helpful suggestions for the day
      
      Respond with JSON in this format: {
        "summary": "A friendly 2-3 sentence summary",
        "meetingsCount": number,
        "tasksCount": number,
        "highPriorityTasks": number,
        "upcomingReminders": number,
        "suggestions": ["suggestion1", "suggestion2", "suggestion3"]
      }`;

      const response = await openai.chat.completions.create({
        model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: "You are a helpful productivity assistant that creates daily summaries for busy professionals. Be encouraging and actionable."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 300,
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      
      return {
        summary: result.summary || "You have a productive day ahead!",
        meetingsCount: result.meetingsCount || data.meetings.length,
        tasksCount: result.tasksCount || data.tasks.length,
        highPriorityTasks: result.highPriorityTasks || data.tasks.filter(t => t.priority === 'high').length,
        upcomingReminders: result.upcomingReminders || data.reminders.length,
        suggestions: result.suggestions || ["Stay focused on your priorities", "Take breaks between meetings", "Review your tasks regularly"]
      };
    } catch (error) {
      console.error("Error generating daily summary:", error);
      
      // Enhanced fallback summary with better messaging
      const totalItems = data.meetings.length + data.tasks.length + data.reminders.length;
      let summary = "";
      
      if (totalItems === 0) {
        summary = "Good morning! 🌅 Your schedule looks clear today - perfect time to plan ahead and tackle personal goals.";
      } else {
        const summaryParts = [];
        if (data.meetings.length > 0) summaryParts.push(`${data.meetings.length} meeting${data.meetings.length > 1 ? 's' : ''}`);
        if (data.tasks.length > 0) summaryParts.push(`${data.tasks.length} task${data.tasks.length > 1 ? 's' : ''}`);
        if (data.reminders.length > 0) summaryParts.push(`${data.reminders.length} reminder${data.reminders.length > 1 ? 's' : ''}`);
        
        summary = `Good morning! You have ${summaryParts.join(', ')} scheduled for today. Stay organized and make it count! 💪`;
      }
      
      return {
        summary,
        meetingsCount: data.meetings.length,
        tasksCount: data.tasks.length,
        highPriorityTasks: data.tasks.filter(t => t.priority === 'high').length,
        upcomingReminders: data.reminders.length,
        suggestions: [
          "Start with your highest priority tasks",
          "Take regular breaks to stay focused", 
          "Review upcoming deadlines"
        ]
      };
    }
  }

  async parseNaturalLanguageCommand(input: string): Promise<ParsedCommand> {
    try {
      const prompt = `Parse this natural language input into a structured command: "${input}"
      
      Identify the action type (create_task, schedule_meeting, create_reminder, create_note, or unknown) and extract relevant details.
      
      Examples:
      - "Schedule meeting with Ahmed tomorrow at 3 PM" → action: schedule_meeting, title: "Meeting with Ahmed", datetime: "tomorrow 3:00 PM"
      - "Add high priority task to finish the report by Friday" → action: create_task, title: "Finish the report", priority: "high", datetime: "Friday"
      - "Remind me about doctor appointment next Tuesday" → action: create_reminder, title: "Doctor appointment", datetime: "next Tuesday"
      
      Respond with JSON in this format: {
        "action": "create_task|schedule_meeting|create_reminder|create_note|unknown",
        "title": "extracted title",
        "description": "optional description",
        "datetime": "extracted date/time if mentioned",
        "priority": "high|medium|low if mentioned",
        "attendees": ["list of people mentioned"],
        "location": "location if mentioned"
      }`;

      const response = await openai.chat.completions.create({
        model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: "You are an expert at parsing natural language commands for productivity apps. Extract structured data accurately."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      
      return {
        action: result.action || 'unknown',
        title: result.title || input,
        description: result.description,
        datetime: result.datetime,
        priority: result.priority,
        attendees: result.attendees,
        location: result.location
      };
    } catch (error) {
      console.error("Error parsing natural language command:", error);
      
      // Enhanced fallback with better pattern matching
      const inputLower = input.toLowerCase();
      
      if (inputLower.includes('meeting') || inputLower.includes('schedule') || inputLower.includes('call')) {
        return {
          action: 'schedule_meeting',
          title: input.replace(/schedule|meeting|call/gi, '').trim() || 'New Meeting',
          description: `Scheduled via AI: ${input}`
        };
      } else if (inputLower.includes('task') || inputLower.includes('todo') || inputLower.includes('do')) {
        return {
          action: 'create_task',
          title: input.replace(/task|todo|do/gi, '').trim() || 'New Task',
          priority: inputLower.includes('urgent') || inputLower.includes('important') ? 'high' : 'medium'
        };
      } else if (inputLower.includes('remind') || inputLower.includes('reminder')) {
        return {
          action: 'create_reminder',
          title: input.replace(/remind|reminder/gi, '').trim() || 'New Reminder'
        };
      } else if (inputLower.includes('note') || inputLower.includes('write')) {
        return {
          action: 'create_note',
          title: input.replace(/note|write/gi, '').trim() || 'New Note'
        };
      }
      
      return {
        action: 'unknown',
        title: input,
      };
    }
  }
}

export const openAIService = new OpenAIService();
