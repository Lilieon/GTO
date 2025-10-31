// Testing different import approaches
console.log("Testing imports...");

// Try importing from separate modules
import { Hono } from "@hono";

export const app = new Hono();

// Routes API
app.get("/api/health", (c) => {
  return c.json({ status: "ok", timestamp: new Date() });
});

app.get("/api/notes", async (c) => {
  // TODO: Implémenter avec DB
  return c.json({ notes: [] });
});

// Only start the server when this file is run directly
if (import.meta.main) {
  console.log("🚀 Server running on http://localhost:8000");
  Deno.serve({ port: 8000 }, app.fetch);
}