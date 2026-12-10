import { NotFoundError } from "@/lib/errors";

/*
 * The task service is introduced by the task-management work. Keeping the
 * module specifier indirect lets this focused test compile before that source
 * file is added, while Bun resolves it when the test is executed.
 */
const TASK_SERVICE_MODULE = "./task.service";

type Task = {
  id: string;
  title: string;
  completed: boolean;
};

type TaskServiceLike = Record<string, unknown>;

declare function describe(name: string, fn: () => void): void;
declare function test(name: string, fn: () => void | Promise<void>): void;

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

function getMethod(
  service: TaskServiceLike,
  names: string[]
): (...args: unknown[]) => unknown {
  for (const name of names) {
    const candidate = service[name];
    if (typeof candidate === "function") {
      return candidate.bind(service) as (...args: unknown[]) => unknown;
    }
  }

  throw new Error(`Task service must implement one of: ${names.join(", ")}`);
}

async function createFreshService(): Promise<TaskServiceLike> {
  const taskModule = await import(TASK_SERVICE_MODULE) as {
    TaskService?: new () => TaskServiceLike;
  };

  assert(taskModule.TaskService, "Task service must export TaskService");
  return new taskModule.TaskService();
}

async function addTask(service: TaskServiceLike, title: string): Promise<Task> {
  const create = getMethod(service, ["addTask", "createTask"]);
  return await Promise.resolve(create(title)) as Task;
}

async function listTasks(service: TaskServiceLike): Promise<Task[]> {
  const list = getMethod(service, ["listTasks", "getTasks"]);
  return await Promise.resolve(list()) as Task[];
}

async function completeOrToggleTask(service: TaskServiceLike, taskId: string): Promise<Task> {
  const completeOrToggle = getMethod(service, [
    "completeTask",
    "toggleTaskCompletion",
    "toggleTask",
  ]);
  return await Promise.resolve(completeOrToggle(taskId)) as Task;
}

describe("TaskService completion (subtask-4-2)", () => {
  test("subtask-4-2-TC-01: completes an existing task without changing unrelated tasks", async () => {
    const service = await createFreshService();
    const taskToComplete = await addTask(service, "Finish unit tests");
    const unrelatedTask = await addTask(service, "Keep this task unchanged");

    const completedTask = await completeOrToggleTask(service, taskToComplete.id);
    const tasks = await listTasks(service);

    assert(completedTask.id === taskToComplete.id, "completed task must retain its ID");
    assert(completedTask.title === taskToComplete.title, "completed task must retain its title");
    assert(completedTask.completed === true, "completed task must be marked completed");

    const persistedCompletedTask = tasks.find((task) => task.id === taskToComplete.id);
    const persistedUnrelatedTask = tasks.find((task) => task.id === unrelatedTask.id);
    assert(persistedCompletedTask?.completed === true, "completion must persist in the task list");
    assert(persistedUnrelatedTask?.title === unrelatedTask.title, "unrelated task title must not change");
    assert(persistedUnrelatedTask?.completed === false, "unrelated task completion state must not change");
  });

  test("subtask-4-2-TC-02: rejects completion for an unknown task ID with NotFoundError", async () => {
    const service = await createFreshService();
    const unknownTaskId = "missing-task-id";

    let thrown: unknown;
    try {
      await completeOrToggleTask(service, unknownTaskId);
    } catch (error) {
      thrown = error;
    }

    assert(thrown instanceof NotFoundError, "unknown task completion must throw NotFoundError");
    assert(thrown.code === "NOT_FOUND", "not-found failure must use the NOT_FOUND code");
    assert(thrown.statusCode === 404, "not-found failure must use HTTP status 404");
  });
});
