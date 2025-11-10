import { assertEquals, assertExists } from "@std/assert";
import { initializeNotesRoutes } from "./notes.ts";
import { NotesService } from "../services/notes.ts";
import { MockDenoKv } from "../test-utils/mock-kv.ts";

// Create a mock KV instance for testing
const mockKv = new MockDenoKv();
const notesService = new NotesService(mockKv);
const router = initializeNotesRoutes(notesService);

Deno.test.beforeEach(() => {
  mockKv._clear();
});

Deno.test("Notes Router - GET /api/notes/:date returns existing note", async () => {

  const date = "2023-11-10";
  const content = "Test note content";
  
  // Create a note first
  await notesService.createOrUpdateDailyNote(date, content);

  const url = `http://localhost/api/notes/${date}`;
  const req = new Request(url, { method: "GET" });
  const res = await router.request(req);
  const data = await res.json();

  assertEquals(res.status, 200);
  assertEquals(data.date, date);
  assertEquals(data.content, content);
  assertEquals(data.synced, true);
});

Deno.test("Notes Router - GET /api/notes/:date returns 404 for non-existent note", async () => {
  const date = "2023-11-10";

  const url = `http://localhost/api/notes/${date}`;
  const req = new Request(url, { method: "GET" });
  const res = await router.request(req);
  const data = await res.json();

  assertEquals(res.status, 404);
  assertEquals(data.error, "Note not found");
});

Deno.test("Notes Router - GET /api/notes/:date returns 404 for missing date parameter", async () => {
  const url = `http://localhost/api/notes/`;
  const req = new Request(url, { method: "GET" });
  const res = await router.request(req);

  assertEquals(res.status, 404);
});

Deno.test("Notes Router - POST /api/notes/:date creates a new note", async () => {
  const date = "2023-11-10";
  const content = "Test note content";

  const url = `http://localhost/api/notes/${date}`;
  const req = new Request(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });
  const res = await router.request(req);
  const data = await res.json();

  assertEquals(res.status, 201);
  assertEquals(data.date, date);
  assertEquals(data.content, content);
  assertEquals(data.synced, true);
  assertExists(data.created);
  assertExists(data.modified);
});

Deno.test("Notes Router - POST /api/notes/:date updates an existing note", async () => {
  const date = "2023-11-10";
  const originalContent = "Original content";
  const updatedContent = "Updated content";
  
  // Create initial note
  await notesService.createOrUpdateDailyNote(date, originalContent);

  const url = `http://localhost/api/notes/${date}`;
  const req = new Request(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content: updatedContent }),
  });
  const res = await router.request(req);
  const data = await res.json();

  assertEquals(res.status, 201);
  assertEquals(data.date, date);
  assertEquals(data.content, updatedContent);
  assertEquals(data.synced, true);
});

Deno.test("Notes Router - POST /api/notes/:date returns 404 for missing date parameter", async () => {
  const content = "Test note content";

  const url = `http://localhost/api/notes/`;
  const req = new Request(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });
  const res = await router.request(req);

  assertEquals(res.status, 404); // Route not found
});

Deno.test("Notes Router - POST /api/notes/:date returns 400 for missing content", async () => {
  const date = "2023-11-10";

  const url = `http://localhost/api/notes/${date}`;
  const req = new Request(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  const res = await router.request(req);
  const data = await res.json();

  assertEquals(res.status, 400);
  assertEquals(data.error, "Content field is required and must be a string");
});

Deno.test("Notes Router - handles service errors in GET route", async () => {
  const invalidDate = "invalid-date";

  const url = `http://localhost/api/notes/${invalidDate}`;
  const req = new Request(url, { method: "GET" });
  const res = await router.request(req);
  const data = await res.json();

  assertEquals(res.status, 500);
  assertEquals(data.error, "Invalid date format. Expected YYYY-MM-DD");
});

Deno.test("Notes Router - handles service errors in POST route", async () => {
  const invalidDate = "invalid-date";
  const content = "Test note content";

  const url = `http://localhost/api/notes/${invalidDate}`;
  const req = new Request(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });
  const res = await router.request(req);
  const data = await res.json();

  assertEquals(res.status, 500);
  assertEquals(data.error, "Invalid date format. Expected YYYY-MM-DD");
});