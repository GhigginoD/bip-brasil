export interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

let cache: CacheEntry<any> | null = null;

export function getCache<T>(): T | null {
  if (!cache) return null;
  if (Date.now() > cache.expiresAt) {
    cache = null;
    return null;
  }
  return cache.data as T;
}

export function setCache<T>(data: T, ttlMs: number) {
  cache = {
    data,
    expiresAt: Date.now() + ttlMs,
  };
}
