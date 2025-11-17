import { NextFunction, Request, Response } from "express";
import { performance } from "node:perf_hooks";

class ResponseMetrics {
  private totalResponseTime = 0;
  private completedRequests = 0;

  record(durationMs: number): void {
    this.totalResponseTime += durationMs;
    this.completedRequests += 1;
  }

  snapshot() {
    return {
      averageResponseTimeMs:
        this.completedRequests === 0
          ? 0
          : Number((this.totalResponseTime / this.completedRequests).toFixed(2)),
      requestCount: this.completedRequests,
    };
  }

  reset(): void {
    this.totalResponseTime = 0;
    this.completedRequests = 0;
  }
}

export const responseMetrics = new ResponseMetrics();

export function responseTimerMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const start = performance.now();
  res.on("finish", () => {
    const duration = performance.now() - start;
    responseMetrics.record(duration);
  });
  next();
}

