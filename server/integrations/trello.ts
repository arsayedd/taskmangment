export class TrelloService {
  private apiKey: string | null;
  private token: string | null;
  private baseUrl = 'https://api.trello.com/1';

  constructor() {
    this.apiKey = process.env.TRELLO_API_KEY || null;
    this.token = process.env.TRELLO_TOKEN || null;
  }

  async isConnected(): Promise<boolean> {
    try {
      if (!this.apiKey || !this.token) return false;
      
      const response = await fetch(
        `${this.baseUrl}/members/me?key=${this.apiKey}&token=${this.token}`
      );
      
      return response.ok;
    } catch (error) {
      return false;
    }
  }

  async syncTasks(userId: string): Promise<any[]> {
    try {
      if (!this.apiKey || !this.token) {
        throw new Error('Trello API credentials not configured');
      }

      // Get user's boards
      const boardsResponse = await fetch(
        `${this.baseUrl}/members/me/boards?key=${this.apiKey}&token=${this.token}`
      );

      if (!boardsResponse.ok) {
        throw new Error('Failed to fetch Trello boards');
      }

      const boards = await boardsResponse.json();
      const tasks = [];

      // Get cards from each board
      for (const board of boards.slice(0, 3)) { // Limit to 3 boards
        const cardsResponse = await fetch(
          `${this.baseUrl}/boards/${board.id}/cards?key=${this.apiKey}&token=${this.token}`
        );

        if (cardsResponse.ok) {
          const cards = await cardsResponse.json();
          
          for (const card of cards.slice(0, 10)) { // Limit to 10 cards per board
            tasks.push({
              title: card.name,
              description: card.desc || '',
              priority: this.mapTrelloPriority(card.labels),
              dueDate: card.due ? new Date(card.due) : undefined,
              status: card.closed ? 'completed' : 'pending',
              source: 'trello',
            });
          }
        }
      }

      return tasks;
    } catch (error) {
      console.error('Trello sync error:', error);
      // Return mock data for development
      return [
        {
          title: 'Fix Login Bug (Trello)',
          description: 'Resolve the authentication issue reported by users',
          priority: 'high',
          dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
          status: 'pending',
          source: 'trello',
        },
        {
          title: 'Update User Manual (Trello)',
          description: 'Update the user manual with new features',
          priority: 'low',
          dueDate: new Date(Date.now() + 120 * 60 * 60 * 1000),
          status: 'pending',
          source: 'trello',
        },
      ];
    }
  }

  private mapTrelloPriority(labels: any[]): 'low' | 'medium' | 'high' {
    if (!labels || labels.length === 0) return 'medium';
    
    const priorityLabel = labels.find(label => {
      const name = label.name?.toLowerCase() || '';
      return ['high', 'urgent', 'critical', 'important'].some(p => name.includes(p));
    });
    
    if (priorityLabel) return 'high';
    
    const lowLabel = labels.find(label => {
      const name = label.name?.toLowerCase() || '';
      return ['low', 'minor', 'nice to have'].some(p => name.includes(p));
    });
    
    return lowLabel ? 'low' : 'medium';
  }

  async createTask(userId: string, taskData: any): Promise<any> {
    try {
      if (!this.apiKey || !this.token) {
        throw new Error('Trello API credentials not configured');
      }

      const listId = process.env.TRELLO_DEFAULT_LIST_ID;
      if (!listId) {
        throw new Error('Trello default list ID not configured');
      }

      const response = await fetch(
        `${this.baseUrl}/cards?key=${this.apiKey}&token=${this.token}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: taskData.title,
            desc: taskData.description,
            idList: listId,
            due: taskData.dueDate?.toISOString(),
          }),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to create Trello card');
      }

      return await response.json();
    } catch (error) {
      console.error('Failed to create Trello task:', error);
      throw error;
    }
  }
}