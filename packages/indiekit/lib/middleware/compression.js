import httpCompression from "http-compression";

const compress = httpCompression();

/**
 * Compress responses
 *
 * `http-compression` doesn’t set a `Vary` header, without which a cache could
 * serve a compressed response to a client that can’t decode it.
 * @type {RequestHandler}
 */
export const compression = (request, response, next) => {
  response.vary("Accept-Encoding");
  return compress(request, response, next);
};

/**
 * @import { RequestHandler } from "express"
 */
