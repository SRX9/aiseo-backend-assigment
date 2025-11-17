import cors from "cors";
import express from "express";

import { responseTimerMiddleware, responseMetrics } from "./lib/metrics";
import { createRateLimiter } from "./lib/rateLimiter";
import {
  clearUserCache,
  createNewUser,
  fetchUser,
  getCacheStats,
} from "./services/userService";

const app = express();

app.use(cors());
app.use(express.json());
app.use(responseTimerMiddleware);

const rateLimiter = createRateLimiter({
  maxPerMinute: 10,
  burstLimit: 5,
  burstWindowMs: 10_000,
});

app.get("/", (_req, res) => {
  res.json({
    message: "Express User API is running",
  });
});

app.get("/users/:id", rateLimiter, async (req, res, next) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ message: "User ID must be a number." });
  }

  try {
    const user = await fetchUser(id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.json(user);
  } catch (error) {
    return next(error);
  }
});

app.post("/users", rateLimiter, (req, res) => {
  const { name, email } = req.body ?? {};
  if (!name || !email) {
    return res
      .status(400)
      .json({ message: "Both name and email are required." });
  }

  const user = createNewUser({ name, email });
  return res.status(201).json(user);
});

app.delete("/cache", rateLimiter, (_req, res) => {
  clearUserCache();
  return res.json({ message: "Cache cleared." });
});

app.get("/cache-status", rateLimiter, (_req, res) => {
  const cacheStats = getCacheStats();
  const timingStats = responseMetrics.snapshot();

  return res.json({
    ...cacheStats,
    ...timingStats,
  });
});

app.use((error: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(error);
  res.status(500).json({ message: "Unexpected server error." });
});

export { app };

