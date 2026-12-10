import assert from "node:assert/strict";
import { test } from "node:test";

import { NotFoundError, ValidationError } from "@/lib/errors";

const taskServiceModulePath = "./task.service";
const { TaskService } = await import(taskServiceModulePath);

async function expectExplicitFailure(
  operation: () => unknown | Promise<unknown>,
  ErrorType: new (...args: never[]) => Error
): Promise<void> {
  let result: unknown;

  try {
    result = operation();
  } catch (error) {
    assert.ok(error instanceof ErrorType);
    return;
  }

  if (result instanceof Promise) {
    await assert.rejects(result, ErrorType);
    return;
  }

  assert.fail("Expected operation to throw an explicit error");
}

test("subtask-1-2-TC-01: creates tasks with defaults and lists insertion-visible state", async () => {
  const service = new TaskService();

  const first = await service.createTask("Buy groceries");
  const second = await service.createTask("Call the dentist");

  assert.equal(typeof first.id, "string");
  assert.notEqual(first.id.trim(), "");
  assert.equal(first.title, "Buy groceries");
  assert.equal(first.completed, false);

  assert.deepEqual(await service.listTasks(), [first, second]);
});

test("subtask-1-2-TC-02: renames and completes an existing task", async () => {
  const service = new TaskService();
  const created = await service.createTask("Draft proposal");

  const renamed = await service.renameTask(created.id, "Send proposal");
  assert.equal(renamed.id, created.id);
  assert.equal(renamed.title, "Send proposal");
  assert.equal(renamed.completed, false);

  const completed = await service.completeTask(created.id);
  assert.equal(completed.id, created.id);
  assert.equal(completed.title, "Send proposal");
  assert.equal(completed.completed, true);

  assert.deepEqual(await service.getTask(created.id), completed);
  assert.deepEqual(await service.listTasks(), [completed]);
});

test("subtask-1-2-TC-03: deletes an existing task from the owned collection", async () => {
  const service = new TaskService();
  const removable = await service.createTask("Remove me");
  const retained = await service.createTask("Keep me");

  await service.deleteTask(removable.id);

  const tasks = await service.listTasks();
  assert.deepEqual(tasks, [retained]);
  assert.equal(tasks.some((task) => task.id === removable.id), false);
});

test("subtask-1-2-TC-04: rejects empty and whitespace-only titles without changing tasks", async () => {
  const service = new TaskService();
  const existing = await service.createTask("Original title");

  await expectExplicitFailure(() => service.createTask(""), ValidationError);
  await expectExplicitFailure(() => service.createTask("   \t\n  "), ValidationError);
  await expectExplicitFailure(() => service.renameTask(existing.id, ""), ValidationError);
  await expectExplicitFailure(() => service.renameTask(existing.id, "  \n\t "), ValidationError);

  assert.deepEqual(await service.listTasks(), [existing]);
  assert.deepEqual(await service.getTask(existing.id), existing);
});

test("subtask-1-2-TC-05: reports unknown task ids without altering known tasks", async () => {
  const service = new TaskService();
  const known = await service.createTask("Known task");
  const unknownId = "unknown-task-id";

  await expectExplicitFailure(() => service.completeTask(unknownId), NotFoundError);
  await expectExplicitFailure(() => service.renameTask(unknownId, "Changed title"), NotFoundError);
  await expectExplicitFailure(() => service.deleteTask(unknownId), NotFoundError);

  assert.deepEqual(await service.listTasks(), [known]);
  assert.deepEqual(await service.getTask(known.id), known);
});
