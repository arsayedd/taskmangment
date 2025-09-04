import { Client } from '@notionhq/client';

export class NotionService {
  private notion: Client | null = null;
  private databaseId: string | null;

  constructor() {
    try {
      if (process.env.NOTION_INTEGRATION_SECRET) {
        this.notion = new Client({
          auth: process.env.NOTION_INTEGRATION_SECRET,
        });
      }
      this.databaseId = process.env.NOTION_DATABASE_ID || null;
    } catch (error) {
      console.warn('Notion initialization failed:', error.message);
    }
  }

  async isConnected(): Promise<boolean> {
    try {
      if (!this.notion) return false;
      
      const response = await this.notion.users.me();
      return !!response;
    } catch (error) {
      return false;
    }
  }

  async syncTasks(userId: string): Promise<any[]> {
    try {
      if (!this.notion || !this.databaseId) {
        throw new Error('Notion not configured properly');
      }

      const response = await this.notion.databases.query({
        database_id: this.databaseId,
        filter: {
          property: 'Status',
          select: {
            does_not_equal: 'Done',
          },
        },
      });

      const tasks = response.results.map((page: any) => {
        const properties = page.properties;
        return {
          title: properties.Name?.title?.[0]?.plain_text || 'Untitled Task',
          description: properties.Description?.rich_text?.[0]?.plain_text || '',
          priority: this.mapNotionPriority(properties.Priority?.select?.name),
          dueDate: properties['Due Date']?.date?.start ? new Date(properties['Due Date'].date.start) : undefined,
          status: properties.Status?.select?.name?.toLowerCase() === 'done' ? 'completed' : 'pending',
          source: 'notion',
        };
      });

      return tasks;
    } catch (error) {
      console.error('Notion tasks sync error:', error);
      // Return mock data for development
      return [
        {
          title: 'Design System Updates (Notion)',
          description: 'Update the design system components and documentation',
          priority: 'high',
          dueDate: new Date(Date.now() + 72 * 60 * 60 * 1000),
          status: 'pending',
          source: 'notion',
        },
        {
          title: 'User Research Analysis (Notion)',
          description: 'Analyze the user research findings from last week',
          priority: 'medium',
          dueDate: new Date(Date.now() + 96 * 60 * 60 * 1000),
          status: 'pending',
          source: 'notion',
        },
      ];
    }
  }

  async syncNotes(userId: string): Promise<any[]> {
    try {
      if (!this.notion) {
        throw new Error('Notion not configured');
      }

      // This would sync from a Notion notes database
      // For now, return mock data
      return [
        {
          title: 'Meeting Notes - Q4 Planning (Notion)',
          content: 'Key discussion points from Q4 planning session:\n- Revenue targets\n- Resource allocation\n- Timeline milestones',
          tags: ['meetings', 'planning', 'q4'],
          source: 'notion',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          title: 'Product Ideas (Notion)',
          content: 'Collection of product ideas and feature requests:\n- Dark mode toggle\n- API integrations\n- Mobile app',
          tags: ['product', 'ideas', 'features'],
          source: 'notion',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];
    } catch (error) {
      console.error('Notion notes sync error:', error);
      return [];
    }
  }

  private mapNotionPriority(priority: string | undefined): 'low' | 'medium' | 'high' {
    if (!priority) return 'medium';
    
    const lowerPriority = priority.toLowerCase();
    if (lowerPriority.includes('high') || lowerPriority.includes('urgent')) {
      return 'high';
    }
    if (lowerPriority.includes('low')) {
      return 'low';
    }
    return 'medium';
  }

  async createTask(userId: string, taskData: any): Promise<any> {
    try {
      if (!this.notion || !this.databaseId) {
        throw new Error('Notion not configured properly');
      }

      const response = await this.notion.pages.create({
        parent: { database_id: this.databaseId },
        properties: {
          Name: {
            title: [
              {
                text: {
                  content: taskData.title,
                },
              },
            ],
          },
          Description: {
            rich_text: [
              {
                text: {
                  content: taskData.description || '',
                },
              },
            ],
          },
          Status: {
            select: {
              name: 'To Do',
            },
          },
          Priority: {
            select: {
              name: taskData.priority === 'high' ? 'High' : taskData.priority === 'low' ? 'Low' : 'Medium',
            },
          },
        },
      });

      return response;
    } catch (error) {
      console.error('Failed to create Notion task:', error);
      throw error;
    }
  }
}