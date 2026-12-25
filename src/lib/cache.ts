export type CacheItem = {
  answer: string;
  provider: string;
  model: string;
  routingReason: string;
  createdAt: number;
};

const cache = new Map<string, CacheItem>();

export function getCachedResponse(key: string): CacheItem | null {
  const item = cache.get(key);

  if (!item) {
    return null;
  }

  return item;
}

export function saveCachedResponse(
  key: string,
  answer: string,
  provider: string,
  model: string,
  routingReason: string
) {
  cache.set(key, {
    answer,
    provider,
    model,
    routingReason,
    createdAt: Date.now(),
  });
}