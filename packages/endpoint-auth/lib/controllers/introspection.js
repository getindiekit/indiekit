import { verifyToken } from "../token.js";

export const introspectionController = {
  /**
   * Access token verification request
   *
   * Redeem verified authorization code for a profile URL.
   * @param {Request} request - Express request
   * @param {Response} response - Express response
   * @returns {Promise<Response|void>} Response
   * @see {@link https://indieauth.spec.indieweb.org/#access-token-verification}
   */
  async post(request, response) {
    try {
      let token = request.body?.token;

      if (!token) {
        // Remove ‘Bearer ’ from authorization header
        token = request.headers.authorization?.trim().split(/\s+/, 2)[1];
      }

      if (!token) {
        return response.json({ active: false });
      }

      let accessToken = await verifyToken(token);
      accessToken = {
        active: true,
        ...accessToken,
      };

      return response.json(accessToken);
    } catch {
      return response.json({
        active: false,
      });
    }
  },
};

/**
 * @import { Request, Response } from "express"
 */
