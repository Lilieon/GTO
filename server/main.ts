// Testing different import approaches
console.log("Testing imports...");

// Try importing from separate modules
import { Hono } from "@hono";
import { cors } from "@hono/cors";
import { serveStatic } from "@hono/serve-static";

console.log("Imports successful!");

// Log the serveStatic function to understand its API
console.log("serveStatic function:", serveStatic);
console.log("serveStatic length:", serveStatic.length);

const app = new Hono();

// CORS pour le développement
app.use('/*', cors({
  origin: "http://localhost:4200" // Angular dev server
}));

// Routes API
app.get("/api/health", (c) => {
  return c.json({ status: "ok", timestamp: new Date() });
});

app.get("/api/notes", async (c) => {
  // TODO: Implémenter avec DB
  return c.json({ notes: [] });
});

// Servir les fichiers statiques Angular en production
const frontendPath = "./backend/static";

// Create a proper getContent function for Deno
const createServeStatic = (root: string) => {
  return serveStatic({
    root: root,
    getContent: async (path: string) => {
      try {
        const fullPath = `${root}${path}`;
        console.log(`Attempting to serve file: ${fullPath}`);
        
        // Check if file exists
        const fileInfo = await Deno.stat(fullPath);
        if (fileInfo.isFile) {
          // Read and return file content
          const content = await Deno.readFile(fullPath);
          console.log(`Successfully served file: ${fullPath}`);
          return content;
        }
        
        console.log(`File not found: ${fullPath}`);
        return null;
      } catch (error) {
        console.error(`Error serving file ${path}:`, error);
        return null;
      }
    }
  });
};

app.use('/*', createServeStatic(frontendPath));

// Fallback to index.html for SPA routing
app.get('*', async (c) => {
  try {
    const indexPath = `${frontendPath}/index.html`;
    console.log(`SPA fallback - serving: ${indexPath}`);
    
    const content = await Deno.readFile(indexPath);
    return c.html(new TextDecoder().decode(content));
  } catch (error) {
    console.error(`Error serving index.html:`, error);
    return c.text('Not Found', 404);
  }
});

console.log("🚀 Server running on http://localhost:8000");
Deno.serve({ port: 8000 }, app.fetch);