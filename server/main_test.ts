import { assertEquals, assertExists } from "@std/assert";
import { app } from "./main.ts";

Deno.test("/api/health route returns correct response", async () => {
  // Create a mock request for the /api/health endpoint
  const request = new Request("http://localhost:8000/api/health");
  
  // Call the app with the mock request
  const response = await app.fetch(request);
  
  // Verify the response status is 200 OK
  assertEquals(response.status, 200);
  
  // Parse the JSON response body
  const body = await response.json();
  
  // Verify the response structure
  assertExists(body.status);
  assertEquals(body.status, "ok");
  assertExists(body.timestamp);
  
  // Verify timestamp is a valid date string or number
  const timestamp = new Date(body.timestamp);
  assertEquals(!isNaN(timestamp.getTime()), true);
});