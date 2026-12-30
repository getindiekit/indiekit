/**
 * Mimic a Pushed Authorization Request (PAR)
 *
 * Ordinarily a PAR would make a request to endpoint. Instead, we will use a
 * request URI to look up data in locals.
 * @see {@link https://datatracker.ietf.org/doc/html/rfc9126}
 * @see {@link https://www.jvt.me/posts/2020/12/09/personal-indieauth-server/#pushed-authorization-requests-par}
 */

import { IndiekitError } from "@indiekit/error";

/**
 * An authorization request together with what the consent page needs to show
 * about it, which belongs to the request rather than to locals shared by all
 * of them
 * @typedef {IndieAuthAuthorizationRequest & SavedConsentData} SavedAuthorizationRequest
 */

/**
 * @typedef {object} SavedConsentData
 * @property {ClientInformation} [client] - Client that made the request
 * @property {boolean} [usePkce] - Whether the request uses PKCE
 */

/**
 * Create a PAR URI
 * @param {Request} request - Request
 * @param {SavedConsentData} [data] - Data to save with the request
 * @returns {string} OAuth request URI
 */
export const createRequestUri = (request, data = {}) => {
  const reference = crypto.randomUUID();
  request.app.locals[reference] = { ...request.query, ...data };

  return "urn:ietf:params:oauth:request_uri:" + reference;
};

/**
 * Get data from PAR URI
 *
 * Requests are kept in memory, so are lost when the server restarts.
 * @param {Request} request - Request
 * @param {Response} response - Response
 * @returns {SavedAuthorizationRequest} Saved authorization request
 */
export const getRequestUriData = (request, response) => {
  const { request_uri } = request.query;
  const reference = String(request_uri).split(":", 6)[5];

  const data = request.app.locals[reference];
  if (!data) {
    throw IndiekitError.badRequest(
      response.locals.__("auth.error.request.expired"),
    );
  }

  return data;
};

/**
 * @import { Request, Response } from "express"
 * @import { ClientInformation } from "./client.js"
 */
