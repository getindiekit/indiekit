import { getSecret } from "@indiekit/util";
import { jwtVerify, SignJWT } from "jose";

/**
 * Get key used to sign and verify tokens
 * @returns {Uint8Array} Secret key
 */
const getKey = () => new TextEncoder().encode(getSecret("SECRET"));

/**
 * Sign token
 * @param {JWTPayload} payload - JSON Web Token payload
 * @param {string} [expiresIn] - Token expiry, i.e. `10m`
 * @returns {Promise<string>} Signed JSON Web Token
 */
export const signToken = (payload, expiresIn = "10m") =>
  new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(getKey());

/**
 * Verify signed token
 * @param {string} code - Signed JSON Web Token
 * @returns {Promise<TokenPayload>} JSON Web Token payload
 * @throws {JOSEError} Token invalid
 */
export const verifyToken = async (code) => {
  const { payload } = await jwtVerify(code, getKey(), {
    algorithms: ["HS256"],
  });

  return /** @type {TokenPayload} */ (payload);
};

/**
 * @typedef {JWTPayload & {
 *   client_id?: string,
 *   code_challenge?: string,
 *   code_challenge_method?: string,
 *   me: string,
 *   redirect_uri?: string,
 *   scope?: string
 * }} TokenPayload
 */

/**
 * @import { JWTPayload } from "jose"
 * @import { JOSEError } from "jose/errors"
 */
