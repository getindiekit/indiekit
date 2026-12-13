import { IndiekitError } from "@indiekit/error";
import { getSecret } from "@indiekit/util";
import { jwtVerify, SignJWT } from "jose";

/**
 * Find bearer token in request
 * @param {Partial<Pick<Request, "body"|"headers"|"query">>} request - Request
 * @returns {Promise<string>} Bearer token
 */
export const findBearerToken = async (request) => {
  const signature = request.headers?.["x-webhook-signature"];
  if (typeof signature === "string" && request.body?.url) {
    const verifiedToken = await verifyToken(signature);
    const bearerToken = await signToken(verifiedToken, request.body.url);
    return bearerToken;
  }

  if (request.body?.access_token) {
    const bearerToken = request.body.access_token;
    delete request.body.access_token;
    return bearerToken;
  }

  if (typeof request.query?.token === "string") {
    const bearerToken = request.query.token;
    return bearerToken;
  }

  throw IndiekitError.invalidRequest("No bearer token provided by request");
};

/**
 * Get key used to sign or verify tokens
 * @param {string} name - Name of environment variable holding secret
 * @returns {Uint8Array} Secret key
 */
const getKey = (name) => new TextEncoder().encode(getSecret(name));

/**
 * Generate short-lived bearer token with update scope
 * @param {JWTPayload} verifiedToken - JSON Web Token
 * @param {string} url - Publication URL
 * @returns {Promise<string>} Signed JSON Web Token
 */
export const signToken = (verifiedToken, url) =>
  new SignJWT({
    me: url,
    scope: "update",
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt()
    .setExpirationTime("10m")
    .sign(getKey("SECRET"));

/**
 * Verify that token provided by signature was issued by Netlify
 * @param {string} signature - JSON Web Signature
 * @returns {Promise<JWTPayload>} JSON Web Token payload
 * @throws {JOSEError} Signature invalid
 * @see {@link https://docs.netlify.com/site-deploys/notifications/#payload-signature}
 */
export const verifyToken = async (signature) => {
  const { payload } = await jwtVerify(signature, getKey("WEBHOOK_SECRET"), {
    algorithms: ["HS256"],
    issuer: "netlify",
  });

  return payload;
};

/**
 * @import { Request } from "express"
 * @import { JWTPayload } from "jose"
 * @import { JOSEError } from "jose/errors"
 */
