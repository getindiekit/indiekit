import KeyvMongo from "@keyv/mongo";
import Keyv from "keyv";

/**
 * Get the cache this adapter offers
 *
 * The Collection API makes a cache optional: core reads `false` as ‘no cache’ and
 * `getCachedResponse` then fetches every time rather than failing. `@keyv/mongo`
 * needs the connection string, not the open client, which is why this takes a
 * URL.
 * @param {string|false} [url] - MongoDB URL
 * @returns {Keyv|false} Cache, or `false` if there is nothing to cache in
 */
export const getCache = (url) => (url ? new Keyv(new KeyvMongo(url)) : false);
