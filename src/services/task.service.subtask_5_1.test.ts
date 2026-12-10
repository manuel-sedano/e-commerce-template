import { describe, expect, it } from "vitest";

import { TaskService } from "./task.service";

type Task = {
  id: string;
  title: string;
  completed: boolean;
};

type TaskServiceApi = {
  create(title: string): Task | Promise<Task>;
  list(): Task[] | Promise<Task[]>;
  complete(id: string): Task | Promise<Task>;
  updateTitle(id: string, title: string): Task | Promise<Task>;
};

const settle = <T>(operation: () => T | Promise<T>): Promise<T> =>
  Promise.resolve().then(operation);

describe("TaskService updateTitle (subtask-5-1)", () => {
  it("GENERATED_TEST_CASE: subtask-5-1-01 | renames an incomplete task without changing its id or completion state", async () => {
    const service = new TaskService() as TaskServiceApi;
    const created = await service.create("Original title");

    const renamed = await service.updateTitle(created.id, "Replacement title");
    const stored = (await service.list()).find((task) => task.id === created.id);

    expect(created.id).not.toEqual("");
    expect(renamed).toMatchObject({
      id: created.id,
      title: "Replacement title",
      completed: false,
    });
    expect(stored).toMatchObject({
      id: created.id,
      title: "Replacement title",
      completed: false,
    });
  });

  it("GENERATED_TEST_CASE: subtask-5-1-02 | preserves completion when renaming a completed task", async () => {
    const service = new TaskService() as TaskServiceApi;
    const created = await service.create("Finish report");
    await service.complete(created.id);

    const renamed = await service.updateTitle(created.id, "Finish annual report");
    const stored = (await service.list()).find((task) => task.id === created.id);

    expect(renamed).toMatchObject({
      id: created.id,
      title: "Finish annual report",
      completed: true,
    });
    expect(stored).toMatchObject({
      id: created.id,
      title: "Finish annual report",
      completed: true,
    });
  });

  it("GENERATED_TEST_CASE: subtask-5-1-03 | rejects empty and whitespace-only titles without changing the task", async () => {
    const service = new TaskService() as TaskServiceApi;
    const created = await service.create("Keep this title");
    await service.complete(created.id);

    await expect(settle(() => service.updateTitle(created.id, ""))).rejects.toThrow();
    await expect(settle(() => service.updateTitle(created.id, "   "))).rejects.toThrow();

    const stored = (await service.list()).find((task) => task.id === created.id);
    expect(stored).toEqual({
      id: created.id,
      title: "Keep this title",
      completed: true,
    });
  });

  it("GENERATED_TEST_CASE: subtask-5-1-04 | explicitly fails for an unknown id without creating or changing tasks", async () => {
    const service = new TaskService() as TaskServiceApi;
    const existing = await service.create("Existing task");
    const before = await service.list();

    await expect(
      settle(() => service.updateTitle("missing-task-id", "Unexpected title"))
    ).rejects.toThrow();

    expect(await service.list()).toEqual(before);
    expect(await service.list()).toEqual([existing]);
  });
});
