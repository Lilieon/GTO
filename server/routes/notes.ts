import { Hono } from "@hono";
import { NotesService } from "../services/notes.ts";

export const router = new Hono();

/**
 * Initialize notes router with NotesService
 * @param notesService Instance of NotesService
 */
export const initializeNotesRoutes = (notesService: NotesService) => {
  // GET /api/notes/:date - Retrieve note for specific date
  router.get("/api/notes/:date", async (c) => {
    try {
      const date = c.req.param("date");
      if (!date) {
        return c.json({ error: "Date parameter is required" }, 400);
      }

      const note = await notesService.getDailyNote(date);
      if (!note) {
        return c.json({ error: "Note not found" }, 404);
      }

      return c.json(note);
    } catch (error) {
      console.error("Error getting note:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
      return c.json({ error: errorMessage }, 500);
    }
  });

  // POST /api/notes/:date - Create or update note for date
  router.post("/api/notes/:date", async (c) => {
    try {
      const date = c.req.param("date");
      const body = await c.req.json();

      if (!date) {
        return c.json({ error: "Date parameter is required" }, 400);
      }

      if (!body || typeof body.content !== "string") {
        return c.json({ error: "Content field is required and must be a string" }, 400);
      }

      const note = await notesService.createOrUpdateDailyNote(date, body.content);
      return c.json(note, 201);
    } catch (error) {
      console.error("Error creating/updating note:", error);
      
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
      return c.json({ error: errorMessage }, 500);
    }
  });

  return router;
};