/**
 * Get request parameters from either query string or JSON body
 * @param {Request} request - Request
 * @returns {IndieAuthCodeRedemptionRequest} - Request parameters
 */
export const getRequestParameters = (request) => {
  return Object.entries(request.query).length === 0
    ? request.body
    : request.query;
};

/**
 * @import { Request } from "express"
 */

/**
 * Check whether a URL has a `.` or `..` path segment
 *
 * Checked on the raw value, since parsing it as a URL would resolve them.
 * @param {string} url - URL
 * @returns {boolean} URL has a `.` or `..` path segment
 * @see {@link https://indieauth.spec.indieweb.org/#client-identifier}
 */
export const hasDotPathSegment = (url) => {
  const schemeEnd = url.indexOf(":");
  if (schemeEnd < 1 || !url.startsWith("//", schemeEnd + 1)) {
    return false;
  }

  // Authority, then path, up to any query or fragment
  const rest = url.slice(schemeEnd + 3);
  const pathEnd = rest.search(/[#?]/);
  const authorityAndPath = pathEnd === -1 ? rest : rest.slice(0, pathEnd);

  return authorityAndPath
    .split("/")
    .slice(1)
    .some((segment) => segment === "." || segment === "..");
};
