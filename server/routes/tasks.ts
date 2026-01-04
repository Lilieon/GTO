import { Hono } from "@hono";
import { TasksService } from "../services/tasks.ts";

export const initializeTasksRoutes = (tasksService: TasksService) => {
  const router = new Hono();

  // GET /api/tasks - Get all tasks
  router.get("/api/tasks", async (c) => {
    try {
      const tasks = await tasksService.getAllTasks();
      return c.json(tasks);
    } catch (error) {
      console.error("Error getting tasks:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
      return c.json({ error: errorMessage }, 500);
    }
  });

  // GET /api/tasks/date/:date - Get tasks for a specific date
  router.get("/api/tasks/date/:date", async (c) => {
    try {
      const date = c.req.param("date");
      if (!date) {
        return c.json({ error: "Date parameter is required" }, 400);
      }

      const tasks = await tasksService.getTasksByDate(date);
      return c.json(tasks);
    } catch (error) {
      console.error("Error getting tasks by date:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
      return c.json({ error: errorMessage }, 500);
    }
  });

  // GET /api/tasks/:id - Get a specific task
  router.get("/api/tasks/:id", async (c) => {
    try {
      const id = c.req.param("id");
      if (!id) {
        return c.json({ error: "Task ID is required" }, 400);
      }

      const task = await tasksService.getTask(id);
      if (!task) {
        return c.json({ error: "Task not found" }, 404);
      }

      return c.json(task);
    } catch (error) {
      console.error("Error getting task:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
      return c.json({ error: errorMessage }, 500);
    }
  });

  // POST /api/tasks - Create a new task
  router.post("/api/tasks", async (c) => {
    try {
      const body = await c.req.json();

      if (!body || typeof body.title !== "string") {
        return c.json({ error: "Title field is required and must be a string" }, 400);
      }

      if (typeof body.completed !== "boolean") {
        return c.json({ error: "Completed field is required and must be a boolean" }, 400);
      }

      if (!body.calendarId || typeof body.calendarId !== "string") {
        return c.json({ error: "CalendarId field is required and must be a string" }, 400);
      }

      const taskData = {
        title: body.title,
        description: body.description,
        due: body.due ? new Date(body.due) : undefined,
        completed: body.completed,
        calendarId: body.calendarId,
        caldavUid: body.caldavUid,
      };

      const task = await tasksService.createTask(taskData);
      return c.json(task, 201);
    } catch (error) {
      console.error("Error creating task:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
      return c.json({ error: errorMessage }, 500);
    }
  });

  // PUT /api/tasks/:id - Update a task
  router.put("/api/tasks/:id", async (c) => {
    try {
      const id = c.req.param("id");
      if (!id) {
        return c.json({ error: "Task ID is required" }, 400);
      }

      const body = await c.req.json();
      if (!body) {
        return c.json({ error: "Request body is required" }, 400);
      }

      const updates: any = {};
      if (body.title !== undefined) updates.title = body.title;
      if (body.description !== undefined) updates.description = body.description;
      if (body.due !== undefined) updates.due = body.due ? new Date(body.due) : undefined;
      if (body.completed !== undefined) updates.completed = body.completed;
      if (body.calendarId !== undefined) updates.calendarId = body.calendarId;
      if (body.caldavUid !== undefined) updates.caldavUid = body.caldavUid;

      const task = await tasksService.updateTask(id, updates);
      if (!task) {
        return c.json({ error: "Task not found" }, 404);
      }

      return c.json(task);
    } catch (error) {
      console.error("Error updating task:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
      return c.json({ error: errorMessage }, 500);
    }
  });

  // DELETE /api/tasks/:id - Delete a task
  router.delete("/api/tasks/:id", async (c) => {
    try {
      const id = c.req.param("id");
      if (!id) {
        return c.json({ error: "Task ID is required" }, 400);
      }

      const deleted = await tasksService.deleteTask(id);
      if (!deleted) {
        return c.json({ error: "Task not found" }, 404);
      }

      return c.json({ success: true, message: "Task deleted successfully" });
    } catch (error) {
      console.error("Error deleting task:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
      return c.json({ error: errorMessage }, 500);
    }
  });

  return router;
};
