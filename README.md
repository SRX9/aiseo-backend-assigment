# Express User API (Backend AISEO Assignment)

TypeScript Express API showcasing advanced caching, burst-friendly rate limiting, and queued asynchronous processing for serving mock user data.

## Getting Started

```bash
npm install
npm run dev // To run the server
```

## How to Test
- Run the server
- Open Postman or Install VSCode extension HttpYac
- Go to file `test.http`
- There all potential Endpoints are given to fire and test
- If you have httpyak extension installed, you will be able to directly click on button above api to fire it
- Else Open Postman and paste the given URLs

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/users/:id` | Fetch user by ID with LRU caching and async queue backed “DB” call |
| `POST` | `/users` | Create a new mock user (`{ name, email }`) and cache immediately |
| `DELETE` | `/cache` | Manually clear cache & pending lookups |
| `GET` | `/cache-status` | View cache stats (size, hits, misses, pending, queue depth, avg response time) |

Responses use JSON with helpful error messages (400, 404, 429, 500).

## Architecture Highlights

- **LRU cache with TTL** (`src/lib/cache.ts`): 60s lifetime, hit/miss tracking, background cleanup, and `setIfAbsent` to avoid redundant writes.
- **Async request queue** (`src/lib/requestQueue.ts` + `src/services/userService.ts`): All cache misses enqueue a 200 ms simulated database call; concurrent requests for the same ID share a single promise via `pendingFetches`.
- **Rate limiting** (`src/lib/rateLimiter.ts`): Token-bucket limiter allowing 10 req/min plus a 5-request burst in any 10-second window. Returns HTTP 429 when exceeded.
- **Metrics middleware** (`src/lib/metrics.ts`): Captures average response time for exposure via `/cache-status`.

Mock users live in `src/data/mockUsers.ts` and can be extended via the POST endpoint.

## Testing Tips

1. **Cache behavior**: hit `GET /users/1` twice; the first call takes ~200 ms (simulated DB), the second returns immediately from cache. Use `/cache-status` to inspect hit/miss counters.
2. **Rate limiting**: send >5 requests within 10 s (e.g., with Postman runner or `hey`). Expect HTTP 429 with a descriptive message once limits are exceeded.
3. **Manual cache reset**: call `DELETE /cache`, then re-fetch a user to watch the cache miss counter increment again.
4. **User creation**: `POST /users` with `{ "name": "New User", "email": "new@example.com" }`, then fetch via `GET /users/:id`.

For consistent measurements, prefer running `npm run build && npm start` so the TypeScript compiler doesn’t add overhead. Use any API tool (Postman, curl, HTTPie) to simulate load and observe metrics.***
