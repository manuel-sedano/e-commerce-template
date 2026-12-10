/**
 * In-memory service for managing personal tasks.
 */
export interface Task {
  id: string;
  title: string;
  completed: boolean;
}

export class TaskService {
  private readonly tasks = new Map<string, Task>();
  private nextId = 1;

  createTask(title: string): Task {
    const normalizedTitle = this.validateTitle(title);
    const task: Task = {
      id: `task-${this.nextId++}`,
      title: normalizedTitle,
      completed: false,
    };

    this.tasks.set(task.id, task);
    return this.copy(task);
  }

  listTasks(): Task[] {
    return Array.from(this.tasks.values(), (task) => this.copy(task));
  }

  getTask(id: string): Task | undefined {
    const task = this.tasks.get(id);
    return task ? this.copy(task) : undefined;
  }

  completeTask(id: string): Task {
    const task = this.requireTask(id);
    task.completed = true;
    return this.copy(task);
  }

  renameTask(id: string, title: string): Task {
    const normalizedTitle = this.validateTitle(title);
    const task = this.requireTask(id);
    task.title = normalizedTitle;
    return this.copy(task);
  }

  deleteTask(id: string): void {
    this.requireTask(id);
    this.tasks.delete(id);
  }

  private requireTask(id: string): Task {
    const task = this.tasks.get(id);
    if (!task) {
      throw new Error(`Task not found: ${id}`);
    }
    return task;
  }

  private validateTitle(title: string): string {
    if (typeof title !== "string" || title.trim().length === 0) {
      throw new Error("Task title must not be blank");
    }
    return title;
  }

  private copy(task: Task): Task {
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
