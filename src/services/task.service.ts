/**
 * In-memory task management service.
 *
 * Tasks are identified exclusively by their IDs. Titles need only be non-blank,
 * so multiple tasks may intentionally share the same title.
 */
export interface Task {
  id: string;
  title: string;
  completed: boolean;
}

export class TaskService {
  private readonly tasks = new Map<string, Task>();
  private nextId = 1;

  async createTask(title: string): Promise<Task> {
    this.assertTitle(title);

    const task: Task = {
      id: `task-${this.nextId++}`,
      title,
      completed: false,
    };
    this.tasks.set(task.id, task);

    return this.copyTask(task);
  }

  async listTasks(): Promise<Task[]> {
    return Array.from(this.tasks.values(), (task) => this.copyTask(task));
  }

  async completeTask(id: string): Promise<Task> {
    const task = this.requireTask(id);
    task.completed = true;
    return this.copyTask(task);
  }

  async renameTask(id: string, title: string): Promise<Task> {
    this.assertTitle(title);

    const task = this.requireTask(id);
    task.title = title;
    return this.copyTask(task);
  }

  async deleteTask(id: string): Promise<void> {
    this.requireTask(id);
    this.tasks.delete(id);
  }

  private assertTitle(title: string): void {
    if (typeof title !== "string" || title.trim().length === 0) {
      throw new Error("Task title must not be blank");
    }
  }

  private requireTask(id: string): Task {
    const task = this.tasks.get(id);
    if (!task) {
      throw new Error(`Task not found: ${id}`);
    }
    return task;
  }

  private copyTask(task: Task): Task {
    return { ...task };
  }
}

let taskServiceInstance: TaskService | null = null;

export function getTaskService(): TaskService {
  if (!taskServiceInstance) {
    taskServiceInstance = new TaskService();
  }
  return taskServiceInstance;
}
