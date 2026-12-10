import { describe, expect, it } from "vitest";

import { TaskService } from "./task.service";

async function expectOperationToFail(operation: () => unknown): Promise<void> {
  await expect(Promise.resolve().then(operation)).rejects.toThrow();
}

describe("TaskService duplicate-title policy (subtask-8-2)", () => {
  it("subtask-8-2-01: creates distinct incomplete tasks for duplicate non-blank titles", async () => {
    const service = new TaskService();

    const first = await service.createTask("Review invoice");
    const second = await service.createTask("Review invoice");

    expect(first).toMatchObject({ title: "Review invoice", completed: false });
    expect(second).toMatchObject({ title: "Review invoice", completed: false });
    expect(first.id).toEqual(expect.any(String));
    expect(second.id).toEqual(expect.any(String));
    expect(first.id).not.toBe("");
    expect(second.id).not.toBe("");
    expect(first.id).not.toBe(second.id);
  });

  it("subtask-8-2-02: lists both tasks created with the same title", async () => {
    const service = new TaskService();
    const first = await service.createTask("Plan sprint");
    const second = await service.createTask("Plan sprint");

    const tasks = await service.listTasks();

    expect(tasks).toHaveLength(2);
    expect(tasks).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: first.id, title: "Plan sprint" }),
        expect.objectContaining({ id: second.id, title: "Plan sprint" }),
      ])
    );
  });

  it("subtask-8-2-03: mutates only the duplicate-title task selected by id", async () => {
    const service = new TaskService();
    const targeted = await service.createTask("Submit report");
    const sibling = await service.createTask("Submit report");

    await service.completeTask(targeted.id);
    await service.renameTask(targeted.id, "Submit final report");

    const tasks = await service.listTasks();
    expect(tasks).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: targeted.id,
          title: "Submit final report",
          completed: true,
        }),
        expect.objectContaining({
          id: sibling.id,
          title: "Submit report",
          completed: false,
        }),
      ])
    );
  });

  it("subtask-8-2-04: deletes only the duplicate-title task selected by id", async () => {
    const service = new TaskService();
    const deleted = await service.createTask("Book dentist appointment");
    const remaining = await service.createTask("Book dentist appointment");

    await service.deleteTask(deleted.id);

    const tasks = await service.listTasks();
    expect(tasks).toEqual([expect.objectContaining({ id: remaining.id, title: "Book dentist appointment" })]);
    expect(tasks).not.toEqual(expect.arrayContaining([expect.objectContaining({ id: deleted.id })]));
  });

  it("subtask-8-2-05: rejects blank titles independently of allowing duplicate titles", async () => {
    const service = new TaskService();
    const existing = await service.createTask("Prepare presentation");
    await service.createTask("Prepare presentation");

    await expectOperationToFail(() => service.createTask("   "));
    await expectOperationToFail(() => service.renameTask(existing.id, "\t\n"));
  });
});
