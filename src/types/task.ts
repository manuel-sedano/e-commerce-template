/**
 * A personal task.
 */
export interface Task {
  id: string;
  title: string;
  completed: boolean;
}

/**
 * Values used to create a task.
 */
export interface CreateTaskInput {
  id: string;
  title: string;
  completed?: boolean;
}

/**
 * Creates a task with an incomplete status by default.
 */
export function createTask({
  id,
  title,
  completed = false,
}: CreateTaskInput): Task {
  return { id, title, completed };
}
