import { describe, expect, it } from "vitest";

// @ts-ignore -- The task model is introduced by the implementation phase.
import { createTask } from "./task";

describe("task model (subtask-1-1)", () => {
  it("GENERATED_TEST_CASE: subtask-1-1-01 | preserves supplied identity and title", () => {
    const task = createTask({
      id: "task-123",
      title: "Buy groceries",
    });

    expect(task.id).toBe("task-123");
    expect(task.title).toBe("Buy groceries");
  });

  it("GENERATED_TEST_CASE: subtask-1-1-02 | defaults completed to false", () => {
    const task = createTask({
      id: "task-456",
      title: "Schedule appointment",
    });

    expect(task.completed).toBe(false);
  });

  it("GENERATED_TEST_CASE: subtask-1-1-03 | preserves an explicitly completed task", () => {
    const task = createTask({
      id: "task-789",
      title: "Submit report",
      completed: true,
    });

    expect(task.completed).toBe(true);
  });
});
