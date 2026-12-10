import { NotFoundError, ValidationError } from "@/lib/errors";
import type { Task } from "@/types/task";

/**
 * Owns an in-memory collection of personal tasks.
 */
export class TaskService {
  private readonly tasks = new Map<string, Task>();
  private nextId = 1;

  create(title: string): Task {
    this.validateTitle(title);

    const task: Task = {
      id: this.generateId(),
      title,
      completed: false,
    };

    this.tasks.set(task.id, task);
    return task;
  }

  list(): Task[] {
    return Array.from(this.tasks.values());
  }

  rename(id: string, title: string): Task {
    this.validateTitle(title);
    const task = this.getTask(id);
    task.title = title;
    return task;
  }

  complete(id: string): Task {
    const task = this.getTask(id);
    task.completed = true;
    return task;
  }

  delete(id: string): void {
    if (!this.tasks.delete(id)) {
      throw new NotFoundError("Task");
    }
  }

  private getTask(id: string): Task {
    const task = this.tasks.get(id);
    if (!task) {
      throw new NotFoundError("Task");
    }
    return task;
  }

  private validateTitle(title: string): void {
    if (!title.trim()) {
      throw new ValidationError("Task title cannot be blank", {
        title: ["Task title cannot be blank"],
      });
    }
  }

  private generateId(): string {
    const id = `task-${this.nextId}`;
    this.nextId += 1;
    return id;
  }
}

let taskServiceInstance: TaskService | null = null;

export function getTaskService(): TaskService {
  if (!taskServiceInstance) {
    taskServiceInstance = new TaskService();
  }
  return taskServiceInstance;
}
