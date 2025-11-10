import { Hono } from "@hono";

export const router = new Hono();

export const initializeHealthRoute = () => {
  router.get("/api/health", (c) => {
    return c.json({ status: "ok", timestamp: new Date() });
  });

  return router;
};