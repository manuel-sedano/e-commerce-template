import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { TaskService } from "./task.service";

describe("TaskService rename (subtask-5-2)", () => {
  it("subtask-5-2-01: renames an existing task and retains its ID", () => {
    const service = new TaskService();
    const created = service.createTask("Original title");

    const renamed = service.renameTask(created.id, "Renamed title");
    const stored = service.getTask(created.id);

    assert.equal(renamed.title, "Renamed title");
    assert.equal(stored?.title, "Renamed title");
    assert.equal(renamed.id, created.id);
    assert.notEqual(renamed.id.trim(), "");
    assert.equal(stored?.id, created.id);
  });

  it("subtask-5-2-02: preserves completion when renaming a completed task", () => {
    const service = new TaskService();
    const created = service.createTask("Complete me");
    service.completeTask(created.id);

    const renamed = service.renameTask(created.id, "Completed and renamed");
    const stored = service.getTask(created.id);

    assert.equal(renamed.title, "Completed and renamed");
    assert.equal(renamed.completed, true);
    assert.equal(stored?.title, "Completed and renamed");
    assert.equal(stored?.completed, true);
  });

  it("subtask-5-2-03: fails to rename an unknown ID without changing existing tasks", () => {
    const service = new TaskService();
    const existing = service.createTask("Unchanged task");

    assert.throws(() => service.renameTask("missing-task-id", "New title"), Error);

    assert.deepEqual(service.getTask(existing.id), existing);
  });

  it("subtask-5-2-04: rejects empty and whitespace-only replacement titles without changing the task", () => {
    const service = new TaskService();
    const existing = service.createTask("Original title");
    service.completeTask(existing.id);

    assert.throws(() => service.renameTask(existing.id, ""), Error);
    assert.throws(() => service.renameTask(existing.id, "   \t  "), Error);

    assert.deepEqual(service.getTask(existing.id), {
      ...existing,
      completed: true,
    });
  });
});
