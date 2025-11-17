import { createUser, getUserById } from "../data/mockUsers";
import { LruCache } from "../lib/cache";
import { delay } from "../lib/delay";
import { RequestQueue } from "../lib/requestQueue";
import { User } from "../types/user";

const CACHE_TTL_MS = 60_000;

const cache = new LruCache<number, User>({
  ttlMs: CACHE_TTL_MS,
  maxSize: 100,
});

const requestQueue = new RequestQueue();
const pendingFetches = new Map<number, Promise<User | undefined>>();

export async function fetchUser(id: number): Promise<User | undefined> {
  const cached = cache.get(id);
  if (cached) {
    return cached;
  }

  const existing = pendingFetches.get(id);
  if (existing) {
    return existing;
  }

  const fetchPromise = requestQueue.enqueue(async () => {
    await delay(200);
    return getUserById(id);
  });

  pendingFetches.set(id, fetchPromise);

  try {
    const user = await fetchPromise;
    if (user) {
      cache.setIfAbsent(id, user);
    }
    return user;
  } finally {
    pendingFetches.delete(id);
  }
}

export function createNewUser(payload: Pick<User, "name" | "email">): User {
  const newUser = createUser(payload);
  cache.set(newUser.id, newUser);
  return newUser;
}

export function clearUserCache(): void {
  cache.clear();
  pendingFetches.clear();
}

export function getCacheStats() {
  return {
    ...cache.stats(),
    pendingRequests: pendingFetches.size,
    queueDepth: requestQueue.depth(),
  };
}

