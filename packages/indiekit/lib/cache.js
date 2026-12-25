/**
 * Get cached response value
 * @param {IndiekitCache|false} cache - Application cache (`false` if the adapter offers none)
 * @param {number|undefined} ttl - Time to live
 * @param {string} url - URL to fetch and cache (used as key)
 * @returns {Promise<unknown>} Cached response value
 */
export const getCachedResponse = async (cache, ttl, url) => {
  let cachedResponse = cache && (await cache.get(url));

  if (!cachedResponse) {
    try {
      const response = await fetch(url);

      if (!response.ok) {
        console.error(url, response.statusText);
        return;
      }

      cachedResponse = await response.json();
    } catch (error) {
      console.error(error);
    }

    if (cache) {
      await cache.set(url, cachedResponse, ttl);
    }
  }

  return cachedResponse;
};
