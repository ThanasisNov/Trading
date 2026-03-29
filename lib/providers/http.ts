import { withCache } from "@/lib/providers/cache";

export async function fetchJsonWithCache<T>(input: {
  url: string;
  cacheKey: string;
  ttlMs: number;
  init?: RequestInit;
}): Promise<T> {
  return withCache(input.cacheKey, input.ttlMs, async () => {
    const response = await fetch(input.url, {
      ...input.init,
      headers: {
        "Content-Type": "application/json",
        ...(input.init?.headers ?? {})
      },
      next: { revalidate: Math.max(1, Math.floor(input.ttlMs / 1000)) }
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} for ${input.url}`);
    }

    return (await response.json()) as T;
  });
}
