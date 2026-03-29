const cache = new Map<string, { expiresAt: number; value: unknown }>();

export async function withCache<T>(key: string, ttlMs: number, loader: () => Promise<T>): Promise<T> {
  const now = Date.now();
  const cached = cache.get(key);

  if (cached && cached.expiresAt > now) {
    return cached.value as T;
  }

  const value = await loader();
  cache.set(key, {
    expiresAt: now + ttlMs,
    value
  });
  return value;
}
