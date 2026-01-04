import { Hono } from "@hono";
import { NotesService } from "./services/notes.ts";
import { TasksService } from "./services/tasks.ts";
import { initializeNotesRoutes } from "./routes/notes.ts";
import { initializeTasksRoutes } from "./routes/tasks.ts";
import { initializeHealthRoute } from "./routes/health.ts";

export const app = new Hono();

// Initialize Deno KV
let kv: Deno.Kv;

if (Deno.env.get("DB_KV_PATH")) {
  try {
    const dataDir = Deno.env.get("DB_KV_PATH")!;
    const dir = await Deno.stat(dataDir);
    if (!dir.isDirectory) {
      await Deno.mkdir(dataDir, { recursive: true });
    }
  } catch (error) {
      throw error;
  }
}

try {
  const kvPath = `${Deno.env.get("DB_KV_PATH")}${Deno.env.get('DB_KV_NAME')}`;
  kv = await Deno.openKv(kvPath || ":memory:");
  console.log("Deno KV initialized at:", kvPath);
} catch (error) {
  console.error("Failed to initialize Deno KV:", error);
  Deno.exit(1);
}

// Initialize services
const notesService = new NotesService(kv);
const tasksService = new TasksService(kv);

// Register routes
app.route("/", initializeHealthRoute())
app.route("/", initializeNotesRoutes(notesService));
app.route("/", initializeTasksRoutes(tasksService));

// Only start the server when this file is run directly
if (import.meta.main) {
  Deno.serve({ port: parseInt(Deno.env.get("PORT")!) || 8000 }, app.fetch);
}