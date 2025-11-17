import { NextFunction, Request, Response } from "express";

export interface RateLimiterOptions {
  maxPerMinute: number;
  burstLimit: number;
  burstWindowMs: number;
  keyGenerator?: (req: Request) => string;
}

interface ClientState {
  tokens: number;
  lastRefill: number;
  burstTimestamps: number[];
}

export function createRateLimiter(options: RateLimiterOptions) {
  const {
    maxPerMinute,
    burstLimit,
    burstWindowMs,
    keyGenerator = (req: Request) => req.ip ?? "global",
  } = options;

  const clients = new Map<string, ClientState>();
  const refillPerMs = maxPerMinute / 60_000;

  return function rateLimiter(req: Request, res: Response, next: NextFunction) {
    const key = keyGenerator(req);
    const state = clients.get(key) ?? {
      tokens: maxPerMinute,
      lastRefill: Date.now(),
      burstTimestamps: [],
    };

    const now = Date.now();
    const elapsed = now - state.lastRefill;
    state.tokens = Math.min(maxPerMinute, state.tokens + elapsed * refillPerMs);
    state.lastRefill = now;

    state.burstTimestamps = state.burstTimestamps.filter(
      (timestamp) => now - timestamp < burstWindowMs,
    );

    if (state.tokens < 1 || state.burstTimestamps.length >= burstLimit) {
      clients.set(key, state);
      return res
        .status(429)
        .json({ message: "Rate limit exceeded. Please try again later." });
    }

    state.tokens -= 1;
    state.burstTimestamps.push(now);
    clients.set(key, state);

    return next();
  };
}

