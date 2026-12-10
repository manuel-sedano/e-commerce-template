// @ts-expect-error Bun's test module types are not included in the application TypeScript configuration.
import { describe, expect, test } from "bun:test";
import * as services from "./index";

type Task = {
  id: string;
  title: string;
  completed: boolean;
};

type TaskService = {
  addTask?: (title: string) => Task | Promise<Task>;
  createTask?: (title: string) => Task | Promise<Task>;
  listTasks?: () => Task[] | Promise<Task[]>;
  getTasks?: () => Task[] | Promise<Task[]>;
  completeTask?: (id: string) => Task | Promise<Task>;
  toggleTask?: (id: string) => Task | Promise<Task>;
};

type TaskServiceConstructor = new () => TaskService;
type TaskServiceFactory = () => TaskService;

function createTaskService(): TaskService {
  const TaskService = (services as Record<string, unknown>).TaskService;
  expect(TaskService).toBeTypeOf("function");
  return new (TaskService as TaskServiceConstructor)();
}

function getCreateTask(service: TaskService): (title: string) => Task | Promise<Task> {
  const createTask = service.createTask ?? service.addTask;
  expect(createTask).toBeTypeOf("function");
  return (title: string) => (createTask as (title: string) => Task | Promise<Task>).call(service, title);
}

function getListTasks(service: TaskService): () => Task[] | Promise<Task[]> {
  const listTasks = service.listTasks ?? service.getTasks;
  expect(listTasks).toBeTypeOf("function");
  return () => (listTasks as () => Task[] | Promise<Task[]>).call(service);
}

function getCompletionOperation(service: TaskService): (id: string) => Task | Promise<Task> {
  const operation = service.completeTask ?? service.toggleTask;
  expect(operation).toBeTypeOf("function");
  return (id: string) => (operation as (id: string) => Task | Promise<Task>).call(service, id);
}

async function expectNotFound(operation: () => Task | Promise<Task>): Promise<void> {
  let caughtError: unknown;

  try {
    await operation();
  } catch (error) {
    caughtError = error;
  }

  expect(caughtError).toBeInstanceOf(Error);
  expect((caughtError as Error).message).toMatch(/not found/i);
}

describe("TaskService completion (subtask-4-1)", () => {
  test("subtask-4-1-T1: completes an existing incomplete task by id and persists the completed state", async () => {
    const service = createTaskService();
    const created = await getCreateTask(service)("Pay utility bill");

    const completed = await getCompletionOperation(service)(created.id);

    expect(completed).toEqual({
      id: created.id,
      title: "Pay utility bill",
      completed: true,
    });
    expect(await getListTasks(service)()).toContainEqual(completed);
  });

  test("subtask-4-1-T2: completing an already completed task is idempotent and preserves unrelated tasks", async () => {
    const service = createTaskService();
    const target = await getCreateTask(service)("Submit report");
    const unrelated = await getCreateTask(service)("Buy groceries");
    const completeTask = getCompletionOperation(service);

    await completeTask(target.id);
    const completedAgain = await completeTask(target.id);
    const tasks = await getListTasks(service)();

    expect(completedAgain).toEqual({ ...target, completed: true });
    expect(tasks).toHaveLength(2);
    expect(tasks).toContainEqual({ ...target, completed: true });
    expect(tasks).toContainEqual({ ...unrelated, completed: false });
  });

  test("subtask-4-1-T3: toggles an existing task twice when toggleTask is exposed", async () => {
    const service = createTaskService();

    if (typeof service.toggleTask !== "function") {
      return;
    }

    const created = await getCreateTask(service)("Review pull request");
    const completed = await service.toggleTask(created.id);
    const incompleteAgain = await service.toggleTask(created.id);

    expect(completed).toEqual({ ...created, completed: true });
    expect(incompleteAgain).toEqual({ ...created, completed: false });
  });

  test("subtask-4-1-T4: rejects an unknown task id without changing existing task state", async () => {
    const service = createTaskService();
    const existing = await getCreateTask(service)("Keep this task");
    const operation = getCompletionOperation(service);

    await expectNotFound(() => operation("unknown-task-id"));

    expect(await getListTasks(service)()).toEqual([existing]);
  });

  test("subtask-4-1-T5: exposes the task service factory from the service barrel", async () => {
    const getTaskService = (services as Record<string, unknown>).getTaskService;

    expect(getTaskService).toBeTypeOf("function");
    const service = (getTaskService as TaskServiceFactory)();
    const created = await getCreateTask(service)("Complete from barrel");
    const completed = await getCompletionOperation(service)(created.id);

    expect(completed).toEqual({ ...created, completed: true });
  });
});
