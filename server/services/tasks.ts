import { Task } from "@shared/models.ts";

export class TasksService {
  private kv: Deno.Kv;

  constructor(kv: Deno.Kv) {
    this.kv = kv;
  }

  async createTask(task: Omit<Task, "id">): Promise<Task> {
    const id = crypto.randomUUID();
    const newTask: Task = {
      ...task,
      id,
    };

    const taskKey = ["tasks", id];
    await this.kv.set(taskKey, newTask);

    return newTask;
  }

  async getTask(id: string): Promise<Task | null> {
    const taskKey = ["tasks", id];
    const result = await this.kv.get<Task>(taskKey);
    return result.value;
  }

  async getAllTasks(): Promise<Task[]> {
    const tasks: Task[] = [];
    const iter = this.kv.list<Task>({ prefix: ["tasks"] });
    
    for await (const entry of iter) {
      tasks.push(entry.value);
    }

    return tasks;
  }

  async getTasksByDate(date: string): Promise<Task[]> {
    if (!this.isValidDate(date)) {
      throw new Error("Invalid date format. Expected YYYY-MM-DD");
    }

    const tasks = await this.getAllTasks();
    return tasks.filter(task => {
      if (!task.due) return false;
      const taskDate = new Date(task.due).toISOString().split('T')[0];
      return taskDate === date;
    });
  }

  async updateTask(id: string, updates: Partial<Omit<Task, "id">>): Promise<Task | null> {
    const existingTask = await this.getTask(id);
    if (!existingTask) {
      return null;
    }

    const updatedTask: Task = {
      ...existingTask,
      ...updates,
      id,
    };

    const taskKey = ["tasks", id];
    await this.kv.set(taskKey, updatedTask);

    return updatedTask;
  }

  async deleteTask(id: string): Promise<boolean> {
    const taskKey = ["tasks", id];
    
    const existingTask = await this.kv.get<Task>(taskKey);
    if (!existingTask.value) {
      return false;
    }
    
    await this.kv.delete(taskKey);
    return true;
  }

  private isValidDate(date: string): boolean {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(date)) return false;
    
    const parsed = new Date(date);
    return !isNaN(parsed.getTime()) && date === parsed.toISOString().split('T')[0];
  }
}
