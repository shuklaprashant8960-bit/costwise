type CacheItem = {
  answer: string;
  createdAt: number;
};

const cache = new Map<string, CacheItem>();

export function getCachedResponse(key: string) {
  const item = cache.get(key);

  if (!item) {
    return null;
  }

  return item.answer;
}

export function saveCachedResponse(key: string, answer: string) {
  cache.set(key, {
    answer,
    createdAt: Date.now(),
  });
}