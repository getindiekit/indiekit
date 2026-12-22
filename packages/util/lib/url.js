import posix from "node:path/posix";

/**
 * Get canonical URL
 * @param {string} string - URL or path
 * @param {string} [baseUrl] - Base URL or path
 * @returns {string} Canonical URL
 * @throws {TypeError} If `string` is not a URL and no `baseUrl` is given
 * @see {@link https://indieauth.spec.indieweb.org/#url-canonicalization}
 */
export const getCanonicalUrl = (string, baseUrl) => {
  try {
    return new URL(string, baseUrl).href;
  } catch (error) {
    if (!baseUrl) {
      throw error;
    }

    return posix.join(baseUrl, string);
  }
};

/**
 * Normalise URL the same way as stored URLs, so the two can be compared
 * Percent-encodes characters that need it, i.e. `/2026/一月/` becomes
 * `/2026/%E4%B8%80%E6%9C%88/`, as `getCanonicalUrl` does.
 * @template {string|undefined} T
 * @param {T} url - URL
 * @returns {T} Normalised URL, or value given if not a URL
 */
export const normaliseUrl = (url) =>
  /** @type {T} */ ((url && URL.parse(url)?.href) || url);

/**
 * Check if a redirect stays on this site
 *
 * Allows the characters a path may contain, and rejects a second leading slash
 * (or a backslash, which browsers normalise to one): either makes a
 * protocol-relative URL that leaves the site.
 * @param {unknown} [redirect] - Redirect, i.e. /posts/12345
 * @returns {boolean} Redirect is a local path
 */
export const isValidRedirect = (redirect) =>
  typeof redirect === "string" &&
  /^\/(?![/\\])[\w&/=?.\-~:%+@#]*$/.test(redirect);

/**
 * Check if parsed URL string has given origin
 * @param {string} string - URL, i.e. https://website.example:80/path
 * @param {string} origin - Origin, i.e. https://website.example:80
 * @returns {boolean} String is a URL with same origin
 * @see {@link https://developer.mozilla.org/en-US/docs/Web/Security/Same-origin_policy}
 */
export const isSameOrigin = (string, origin) => {
  const url = new URL(string);
  const originUrl = new URL(origin);
  return url.origin === originUrl.origin;
};
