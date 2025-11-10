import { assertEquals, assertExists } from "@std/assert";
import { initializeHealthRoute } from "./health.ts";

const router = initializeHealthRoute();

Deno.test("/api/health route returns correct response", async () => {

  const req = new Request("http://localhost:8000/api/health", { method: "GET" });
  const res = await router.request(req);
  
  assertEquals(res.status, 200);
  
  const body = await res.json();
  
  assertExists(body.status);
  assertEquals(body.status, "ok");
  assertExists(body.timestamp);
  
  const timestamp = new Date(body.timestamp);
  assertEquals(!isNaN(timestamp.getTime()), true);
});