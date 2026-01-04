import { assertEquals } from "@std/assert";
import { Hono } from "@hono";
import { TasksService } from "../services/tasks.ts";
import { initializeTasksRoutes } from "./tasks.ts";

Deno.test("Tasks Routes - GET /api/tasks", async () => {
  const kv = await Deno.openKv(":memory:");
  try {
    const service = new TasksService(kv);
    const app = new Hono();
    
    app.route("/", initializeTasksRoutes(service));

    await service.createTask({ title: "Task 1", completed: false, calendarId: "cal-1" });
    await service.createTask({ title: "Task 2", completed: true, calendarId: "cal-1" });

    const res = await app.request("/api/tasks");
    assertEquals(res.status, 200);

    const tasks = await res.json();
    assertEquals(tasks.length, 2);
  } finally {
    await kv.close();
  }
});

Deno.test("Tasks Routes - GET /api/tasks/:id", async () => {
  const kv = await Deno.openKv(":memory:");
  try {
    const service = new TasksService(kv);
    const app = new Hono();
    
    app.route("/", initializeTasksRoutes(service));

    const task = await service.createTask({ 
      title: "Test Task", 
      completed: false, 
      calendarId: "cal-1" 
    });

    const res = await app.request(`/api/tasks/${task.id}`);
    assertEquals(res.status, 200);

    const retrievedTask = await res.json();
    assertEquals(retrievedTask.id, task.id);
    assertEquals(retrievedTask.title, "Test Task");
  } finally {
    await kv.close();
  }
});

Deno.test("Tasks Routes - GET /api/tasks/:id returns 404 for non-existent task", async () => {
  const kv = await Deno.openKv(":memory:");
  try {
    const service = new TasksService(kv);
    const app = new Hono();
    
    app.route("/", initializeTasksRoutes(service));

    const res = await app.request("/api/tasks/non-existent-id");
    assertEquals(res.status, 404);
  } finally {
    await kv.close();
  }
});

Deno.test("Tasks Routes - GET /api/tasks/date/:date", async () => {
  const kv = await Deno.openKv(":memory:");
  try {
    const service = new TasksService(kv);
    const app = new Hono();
    
    app.route("/", initializeTasksRoutes(service));

    await service.createTask({ 
      title: "Task Today", 
      completed: false, 
      calendarId: "cal-1",
      due: new Date("2026-01-04")
    });
    await service.createTask({ 
      title: "Task Tomorrow", 
      completed: false, 
      calendarId: "cal-1",
      due: new Date("2026-01-05")
    });

    const res = await app.request("/api/tasks/date/2026-01-04");
    assertEquals(res.status, 200);

    const tasks = await res.json();
    assertEquals(tasks.length, 1);
    assertEquals(tasks[0].title, "Task Today");
  } finally {
    await kv.close();
  }
});

Deno.test("Tasks Routes - POST /api/tasks", async () => {
  const kv = await Deno.openKv(":memory:");
  try {
    const service = new TasksService(kv);
    const app = new Hono();
    
    app.route("/", initializeTasksRoutes(service));

    const taskData = {
      title: "New Task",
      description: "Task description",
      completed: false,
      calendarId: "cal-1",
    };

    const res = await app.request("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(taskData),
    });

    assertEquals(res.status, 201);

    const task = await res.json();
    assertEquals(task.title, taskData.title);
    assertEquals(task.description, taskData.description);
  } finally {
    await kv.close();
  }
});

Deno.test("Tasks Routes - POST /api/tasks validates required fields", async () => {
  const kv = await Deno.openKv(":memory:");
  try {
    const service = new TasksService(kv);
    const app = new Hono();
    
    app.route("/", initializeTasksRoutes(service));

    const res = await app.request("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: false }),
    });

    assertEquals(res.status, 400);
  } finally {
    await kv.close();
  }
});

Deno.test("Tasks Routes - PUT /api/tasks/:id", async () => {
  const kv = await Deno.openKv(":memory:");
  try {
    const service = new TasksService(kv);
    const app = new Hono();
    
    app.route("/", initializeTasksRoutes(service));

    const task = await service.createTask({ 
      title: "Original Title", 
      completed: false, 
      calendarId: "cal-1" 
    });

    const updates = {
      title: "Updated Title",
      completed: true,
    };

    const res = await app.request(`/api/tasks/${task.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });

    assertEquals(res.status, 200);

    const updatedTask = await res.json();
    assertEquals(updatedTask.title, "Updated Title");
    assertEquals(updatedTask.completed, true);
  } finally {
    await kv.close();
  }
});

Deno.test("Tasks Routes - PUT /api/tasks/:id returns 404 for non-existent task", async () => {
  const kv = await Deno.openKv(":memory:");
  try {
    const service = new TasksService(kv);
    const app = new Hono();
    
    app.route("/", initializeTasksRoutes(service));

    const res = await app.request("/api/tasks/non-existent-id", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Updated Title" }),
    });

    assertEquals(res.status, 404);
  } finally {
    await kv.close();
  }
});

Deno.test("Tasks Routes - DELETE /api/tasks/:id", async () => {
  const kv = await Deno.openKv(":memory:");
  try {
    const service = new TasksService(kv);
    const app = new Hono();
    
    app.route("/", initializeTasksRoutes(service));

    const task = await service.createTask({ 
      title: "Task to Delete", 
      completed: false, 
      calendarId: "cal-1" 
    });

    const res = await app.request(`/api/tasks/${task.id}`, {
      method: "DELETE",
    });

    assertEquals(res.status, 200);

    const result = await res.json();
    assertEquals(result.success, true);

    const getRes = await app.request(`/api/tasks/${task.id}`);
    assertEquals(getRes.status, 404);
  } finally {
    await kv.close();
  }
});

Deno.test("Tasks Routes - DELETE /api/tasks/:id returns 404 for non-existent task", async () => {
  const kv = await Deno.openKv(":memory:");
  try {
    const service = new TasksService(kv);
    const app = new Hono();
    
    app.route("/", initializeTasksRoutes(service));

    const res = await app.request("/api/tasks/non-existent-id", {
      method: "DELETE",
    });

    assertEquals(res.status, 404);
  } finally {
    await kv.close();
  }
});
