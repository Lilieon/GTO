import { assertEquals, assertExists } from "@std/assert";
import { TasksService } from "./tasks.ts";
import { Task } from "@shared/models.ts";

Deno.test("TasksService - createTask", async () => {
  const kv = await Deno.openKv(":memory:");
  const service = new TasksService(kv);

  const taskData = {
    title: "Test Task",
    description: "Test Description",
    completed: false,
    calendarId: "cal-1",
  };

  const task = await service.createTask(taskData);

  assertExists(task.id);
  assertEquals(task.title, taskData.title);
  assertEquals(task.description, taskData.description);
  assertEquals(task.completed, taskData.completed);
  assertEquals(task.calendarId, taskData.calendarId);

  await kv.close();
});

Deno.test("TasksService - getTask", async () => {
  const kv = await Deno.openKv(":memory:");
  const service = new TasksService(kv);

  const taskData = {
    title: "Test Task",
    completed: false,
    calendarId: "cal-1",
  };

  const createdTask = await service.createTask(taskData);
  const retrievedTask = await service.getTask(createdTask.id);

  assertExists(retrievedTask);
  assertEquals(retrievedTask.id, createdTask.id);
  assertEquals(retrievedTask.title, createdTask.title);

  await kv.close();
});

Deno.test("TasksService - getTask returns null for non-existent task", async () => {
  const kv = await Deno.openKv(":memory:");
  const service = new TasksService(kv);

  const task = await service.getTask("non-existent-id");
  assertEquals(task, null);

  await kv.close();
});

Deno.test("TasksService - getAllTasks", async () => {
  const kv = await Deno.openKv(":memory:");
  const service = new TasksService(kv);

  await service.createTask({ title: "Task 1", completed: false, calendarId: "cal-1" });
  await service.createTask({ title: "Task 2", completed: true, calendarId: "cal-1" });
  await service.createTask({ title: "Task 3", completed: false, calendarId: "cal-2" });

  const tasks = await service.getAllTasks();
  assertEquals(tasks.length, 3);

  await kv.close();
});

Deno.test("TasksService - getTasksByDate", async () => {
  const kv = await Deno.openKv(":memory:");
  const service = new TasksService(kv);

  const today = new Date("2026-01-04");
  const tomorrow = new Date("2026-01-05");

  await service.createTask({ 
    title: "Task Today", 
    completed: false, 
    calendarId: "cal-1",
    due: today
  });
  await service.createTask({ 
    title: "Task Tomorrow", 
    completed: false, 
    calendarId: "cal-1",
    due: tomorrow
  });
  await service.createTask({ 
    title: "Task No Due Date", 
    completed: false, 
    calendarId: "cal-1"
  });

  const todayTasks = await service.getTasksByDate("2026-01-04");
  assertEquals(todayTasks.length, 1);
  assertEquals(todayTasks[0].title, "Task Today");

  const tomorrowTasks = await service.getTasksByDate("2026-01-05");
  assertEquals(tomorrowTasks.length, 1);
  assertEquals(tomorrowTasks[0].title, "Task Tomorrow");

  await kv.close();
});

Deno.test("TasksService - updateTask", async () => {
  const kv = await Deno.openKv(":memory:");
  const service = new TasksService(kv);

  const task = await service.createTask({
    title: "Original Title",
    completed: false,
    calendarId: "cal-1",
  });

  const updatedTask = await service.updateTask(task.id, {
    title: "Updated Title",
    completed: true,
  });

  assertExists(updatedTask);
  assertEquals(updatedTask.id, task.id);
  assertEquals(updatedTask.title, "Updated Title");
  assertEquals(updatedTask.completed, true);
  assertEquals(updatedTask.calendarId, "cal-1");

  await kv.close();
});

Deno.test("TasksService - updateTask returns null for non-existent task", async () => {
  const kv = await Deno.openKv(":memory:");
  const service = new TasksService(kv);

  const result = await service.updateTask("non-existent-id", { title: "New Title" });
  assertEquals(result, null);

  await kv.close();
});

Deno.test("TasksService - deleteTask", async () => {
  const kv = await Deno.openKv(":memory:");
  const service = new TasksService(kv);

  const task = await service.createTask({
    title: "Task to Delete",
    completed: false,
    calendarId: "cal-1",
  });

  const deleted = await service.deleteTask(task.id);
  assertEquals(deleted, true);

  const retrievedTask = await service.getTask(task.id);
  assertEquals(retrievedTask, null);

  await kv.close();
});

Deno.test("TasksService - deleteTask returns false for non-existent task", async () => {
  const kv = await Deno.openKv(":memory:");
  const service = new TasksService(kv);

  const deleted = await service.deleteTask("non-existent-id");
  assertEquals(deleted, false);

  await kv.close();
});
