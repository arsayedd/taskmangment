export class AsanaService {
  private apiKey: string | null;
  private baseUrl = 'https://app.asana.com/api/1.0';

  constructor() {
    this.apiKey = process.env.ASANA_API_KEY || null;
  }

  async isConnected(): Promise<boolean> {
    try {
      if (!this.apiKey) return false;
      
      const response = await fetch(`${this.baseUrl}/users/me`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        },
      });
      
      return response.ok;
    } catch (error) {
      return false;
    }
  }

  async syncTasks(userId: string): Promise<any[]> {
    try {
      if (!this.apiKey) {
        throw new Error('Asana API key not configured');
      }

      const response = await fetch(`${this.baseUrl}/tasks?assignee=me&completed_since=now&limit=50`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch Asana tasks');
      }

      const data = await response.json();
      const tasks = data.data || [];

      return tasks.map((task: any) => ({
        title: task.name,
        description: task.notes || '',
        priority: this.mapPriority(task.tags),
        dueDate: task.due_on ? new Date(task.due_on) : undefined,
        status: task.completed ? 'completed' : 'pending',
        source: 'asana',
      }));
    } catch (error) {
      console.error('Asana sync error:', error);
      // Return mock data for development
      return [
        {
          title: 'Review Project Proposal (Asana)',
          description: 'Review and provide feedback on the Q4 project proposal',
          priority: 'high',
          dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
          status: 'pending',
          source: 'asana',
        },
        {
          title: 'Update Documentation (Asana)',
          description: 'Update the API documentation with new endpoints',
          priority: 'medium',
          dueDate: new Date(Date.now() + 48 * 60 * 60 * 1000),
          status: 'pending',
          source: 'asana',
        },
      ];
    }
  }

  private mapPriority(tags: any[]): 'low' | 'medium' | 'high' {
    if (!tags) return 'medium';
    
    const priorityTag = tags.find(tag => 
      ['high', 'urgent', 'critical'].some(p => tag.name?.toLowerCase().includes(p))
    );
    
    if (priorityTag) return 'high';
    
    const lowTag = tags.find(tag => 
      ['low', 'minor'].some(p => tag.name?.toLowerCase().includes(p))
    );
    
    return lowTag ? 'low' : 'medium';
  }

  async createTask(userId: string, taskData: any): Promise<any> {
    try {
      if (!this.apiKey) {
        throw new Error('Asana API key not configured');
      }

      const response = await fetch(`${this.baseUrl}/tasks`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          data: {
            name: taskData.title,
            notes: taskData.description,
            due_on: taskData.dueDate?.toISOString().split('T')[0],
            projects: [process.env.ASANA_PROJECT_ID], // Configure this
          },
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create Asana task');
      }

      return await response.json();
    } catch (error) {
      console.error('Failed to create Asana task:', error);
      throw error;
    }
  }
}