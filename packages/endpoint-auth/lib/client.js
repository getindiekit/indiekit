import { mf2 } from "microformats-parser";

import { isFetchableOrigin, safeFetch } from "./safe-fetch.js";

const FETCH_TIMEOUT = 5000;

/**
 * Information about a client, shown when asking for consent
 * @typedef {object} ClientInformation
 * @property {string} id - Client ID
 * @property {string} name - Client name
 * @property {string} url - Client URL
 * @property {string} [logo] - Client logo URL
 */

/**
 * Get client information from application Microformat
 * @param {string} body - Response body
 * @param {ClientInformation} client - Fallback client information
 * @returns {ClientInformation} Client information
 * @deprecated since 11 July 2024
 * @see {@link https://indieauth.spec.indieweb.org/20220212/#application-information}
 */
export const getApplicationInformation = (body, client) => {
  const { items } = mf2(body, { baseUrl: client.url });
  for (const item of items) {
    const { properties, type } = item;

    if (!type || !/^h-(?:x-)?app$/.test(type[0])) {
      continue;
    }

    // If no URL property, use baseUrl
    if (!properties.url) {
      properties.url = [client.url];
    }

    // Check that URL property matches `client_id`. Note that this isn’t for
    // authentication, but to ensure only relevant client metadata is returned
    if (!properties.url?.includes(client.url)) {
      continue;
    }

    /**
     * @type {Array<"logo" | "name" | "url">}
     */
    const keys = ["logo", "name", "url"];
    for (const key of keys) {
      if (!Object.hasOwn(properties, [key][0])) {
        continue;
      }

      const property = properties[key][0];
      const value = typeof property === "string" ? property : property.value;

      // Only plain values, such as an image’s URL, describe the client
      if (typeof value === "string") {
        client[key] = value;
      }
    }
  }

  return client;
};

/**
 * Get client information from client metadata
 * @param {string} body - Response body
 * @param {ClientInformation} client - Fallback client information
 * @returns {ClientInformation} Client information
 * @see {@link https://indieauth.spec.indieweb.org/#client-metadata}
 */
export const getClientMetadata = (body, client) => {
  /**
   * @type {IndieAuthClientMetadata}
   */
  const json = JSON.parse(body);

  // Client metadata MUST include `client_id`
  if (!Object.hasOwn(json, "client_id")) {
    throw new Error("Client metadata JSON not valid");
  }

  return {
    ...client,
    logo: json.logo_uri,
    name: json.client_name || client.name,
    url: json.client_uri || client.url,
  };
};

/**
 * Get client information
 * @param {string} clientId - Client ID
 * @returns {Promise<ClientInformation>} Information about the client
 * @see {@link https://indieauth.spec.indieweb.org/#client-information-discovery}
 */
export const getClientInformation = async (clientId) => {
  let clientUrl;
  try {
    clientUrl = new URL(clientId);
  } catch {
    return { id: clientId, name: clientId, url: clientId };
  }

  const client = {
    id: clientId,
    name: clientUrl.host,
    url: clientUrl.href,
  };

  if (!isFetchableOrigin(clientUrl)) {
    return client;
  }

  let clientResponse;
  try {
    clientResponse = await safeFetch(clientId, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT),
    });
  } catch {
    // Unreachable, refused, internal address, TLS failure or timed out
    return client;
  }

  if (!clientResponse.ok) {
    // Use information derived from clientId
    return client;
  }

  const body = await clientResponse.text();

  try {
    // Use information from client JSON metadata
    return getClientMetadata(body, client);
  } catch {
    try {
      // Use information from client HTML microformats (deprecated)
      return getApplicationInformation(body, client);
    } catch {
      // Neither client metadata nor parseable HTML. `mf2()` throws on an empty
      // or non-HTML body, which would otherwise fail the whole authorization
      // request over a client that simply serves JSON
      return client;
    }
  }
};
