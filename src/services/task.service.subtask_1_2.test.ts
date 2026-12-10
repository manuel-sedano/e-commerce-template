import { describe, expect, it, vi } from "vitest";

import { NotFoundError, ValidationError } from "@/lib/errors";

type Task = {
  id: string;
  title: string;
  completed: boolean;
};

type TaskServiceInstance = {
  create(title: string): Task;
  list(): Task[];
  rename(id: string, title: string): Task;
  complete(id: string): Task;
  delete(id: string): void;
};

type TaskServiceConstructor = new () => TaskServiceInstance;

async function getTaskServiceConstructor(): Promise<TaskServiceConstructor> {
  const module = await vi.importActual<{ TaskService: TaskServiceConstructor }>(
    "./task.service"
  );
  return module.TaskService;
}

describe("TaskService in-memory task collection (subtask-1-2)", () => {
  // GENERATED_TEST_CASE: task-1/subtask-1-2-01 | Fresh task collection and creation defaults
  it("task-1/subtask-1-2-01 creates tasks with defaults in a fresh collection", async () => {
    const TaskService = await getTaskServiceConstructor();
    const service = new TaskService();

    expect(service.list()).toEqual([]);

    const created = service.create("Buy groceries");

    expect(created).toMatchObject({
      title: "Buy groceries",
      completed: false,
    });
    expect(created.id).toEqual(expect.any(String));
    expect(created.id.length).toBeGreaterThan(0);
    expect(service.list()).toEqual([created]);
  });

  // GENERATED_TEST_CASE: task-1/subtask-1-2-02 | Multiple tasks are owned and listed by the service
  it("task-1/subtask-1-2-02 lists every task owned by the service", async () => {
    const TaskService = await getTaskServiceConstructor();
    const service = new TaskService();

    const first = service.create("Schedule dentist appointment");
    const second = service.create("Submit expense report");
    const third = service.create("Water plants");

    expect(new Set([first.id, second.id, third.id]).size).toBe(3);
    expect(service.list()).toEqual([
      { id: first.id, title: "Schedule dentist appointment", completed: false },
      { id: second.id, title: "Submit expense report", completed: false },
      { id: third.id, title: "Water plants", completed: false },
    ]);
  });

  // GENERATED_TEST_CASE: task-1/subtask-1-2-03 | Rename and complete an existing task by ID
  it("task-1/subtask-1-2-03 renames and completes an existing task without changing its ID", async () => {
    const TaskService = await getTaskServiceConstructor();
    const service = new TaskService();
    const created = service.create("Draft proposal");

    service.rename(created.id, "Send proposal");
    service.complete(created.id);

    expect(service.list()).toEqual([
      { id: created.id, title: "Send proposal", completed: true },
    ]);
  });

  // GENERATED_TEST_CASE: task-1/subtask-1-2-04 | Delete an existing task by ID
  it("task-1/subtask-1-2-04 deletes only the requested task", async () => {
    const TaskService = await getTaskServiceConstructor();
    const service = new TaskService();
    const deleted = service.create("Old task");
    const retained = service.create("Keep this task");

    service.delete(deleted.id);

    expect(service.list()).toEqual([retained]);
  });

  // GENERATED_TEST_CASE: task-1/subtask-1-2-05 | Unknown task IDs fail explicitly
  it("task-1/subtask-1-2-05 explicitly rejects unknown IDs without changing tasks", async () => {
    const TaskService = await getTaskServiceConstructor();
    const service = new TaskService();
    const existing = service.create("Existing task");
    const unknownId = "missing-task-id";

    expect(() => service.rename(unknownId, "Changed title")).toThrowError(NotFoundError);
    expect(() => service.complete(unknownId)).toThrowError(NotFoundError);
    expect(() => service.delete(unknownId)).toThrowError(NotFoundError);
    expect(service.list()).toEqual([existing]);
  });

  // GENERATED_TEST_CASE: task-1/subtask-1-2-06 | Blank create and rename titles are rejected
  it("task-1/subtask-1-2-06 rejects blank create and rename titles while preserving the task", async () => {
    const TaskService = await getTaskServiceConstructor();
    const service = new TaskService();

    expect(() => service.create("")).toThrowError(ValidationError);
    expect(() => service.create("   ")).toThrowError(ValidationError);

    const existing = service.create("Original title");

    expect(() => service.rename(existing.id, "")).toThrowError(ValidationError);
    expect(() => service.rename(existing.id, "\t \n")).toThrowError(ValidationError);
    expect(service.list()).toEqual([existing]);
  });
});
