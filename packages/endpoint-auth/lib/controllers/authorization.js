import { IndiekitError } from "@indiekit/error";
import { getCanonicalUrl, isSameOrigin } from "@indiekit/util";

import { getClientInformation } from "../client.js";
import { getProfileInformation } from "../profile.js";
import { createRequestUri } from "../pushed-authorization-request.js";
import { validateRedirect } from "../redirect.js";

/**
 * @param {object} [options] - Plug-in options
 * @param {object} [options.profile] - Configured profile information
 * @returns {{get: RequestHandler, post: RequestHandler}} Controller
 */
export const authorizationController = (options = {}) => ({
  /**
   * Authorization request
   *
   * Validate parameters in request before redirecting to consent form
   * where the user is prompted to authenticate themselves.
   * @param {Request} request - Express request
   * @param {Response} response - Express response
   * @param {NextFunction} next - Express next function
   * @returns {Promise<void>}
   * @see {@link https://indieauth.spec.indieweb.org/#authorization-request}
   * @see {@link https://indieauth.spec.indieweb.org/#authorization-response}
   */
  async get(request, response, next) {
    try {
      const { application } = request.app.locals;

      // If no parameters provided, show service documentation
      if (Object.entries(request.query).length === 0) {
        return next(true);
      }

      // Deprecated exception for indieauth.com
      // indieauth.com omits `response_type`, the pre-specification form of an
      // authentication-only request (`id`). Its replacement, indielogin.com,
      // sends `response_type=code` and needs none of this. `client_id` is not
      // yet known to be a URL, so it is checked before being compared.
      // @see {@link https://github.com/aaronpk/IndieAuth.com/blob/main/controllers/auth-web.rb#L518}
      const clientId = String(request.query.client_id);
      const isDeprecatedClient =
        URL.canParse(clientId) &&
        isSameOrigin(clientId, "https://indieauth.com");
      const responseType =
        request.query.response_type ?? (isDeprecatedClient ? "id" : undefined);

      // Validate presence of required parameters
      const requiredParameters = {
        client_id: request.query.client_id,
        redirect_uri: request.query.redirect_uri,
        response_type: responseType,
        state: request.query.state,
      };

      for (const [parameter, value] of Object.entries(requiredParameters)) {
        if (value === undefined) {
          throw IndiekitError.badRequest(
            response.locals.__("BadRequestError.missingParameter", parameter),
          );
        }
      }

      // `response_type` must be `code` (or deprecated `id`)
      if (!/^(code|id)$/.test(String(responseType))) {
        throw IndiekitError.badRequest(
          response.locals.__("BadRequestError.invalidValue", "response_type"),
        );
      }

      // `client_id`, `redirect_uri` and `me` (optional) must be valid URLs
      for (const parameter of ["client_id", "me", "redirect_uri"]) {
        let uri = request.query[parameter];

        // A repeated parameter arrives as an array, which is not one URL.
        // `client_id` must also have no `.` or `..` path segment, checked on
        // the raw value since parsing it as a URL would resolve them.
        // @see {@link https://indieauth.spec.indieweb.org/#client-identifier}
        if (
          Array.isArray(uri) ||
          (uri && !URL.canParse(String(uri))) ||
          (parameter === "client_id" &&
            /^[^:]+:\/\/[^/?#]*[^?#]*\/\.{1,2}(\/|[?#]|$)/.test(String(uri)))
        ) {
          throw IndiekitError.badRequest(
            response.locals.__("BadRequestError.invalidValue", parameter),
          );
        }

        // Canonicalise URLs for later comparison
        if (uri) {
          uri = getCanonicalUrl(String(uri));
        }
      }

      const { code_challenge, code_challenge_method, redirect_uri, client_id } =
        request.query;

      // PKCE is optional, but once requested needs both parameters and S256
      if (code_challenge || code_challenge_method) {
        const pkceParameters = { code_challenge, code_challenge_method };

        for (const [parameter, value] of Object.entries(pkceParameters)) {
          if (!value) {
            throw IndiekitError.badRequest(
              response.locals.__("BadRequestError.missingParameter", parameter),
            );
          }
        }

        if (code_challenge_method !== "S256") {
          throw IndiekitError.badRequest(
            response.locals.__(
              "BadRequestError.invalidValue",
              "code_challenge_method",
            ),
          );
        }
      }

      // Validate `redirect_uri`
      const validRedirect = await validateRedirect(
        String(redirect_uri),
        String(client_id),
      );
      if (!validRedirect) {
        throw IndiekitError.badRequest(
          response.locals.__("BadRequestError.invalidValue", "redirect_uri"),
        );
      }

      // Save client information and whether PKCE is used with the request, not
      // in locals shared by every request, so the consent page shows those of
      // the client that is asking
      const client = await getClientInformation(String(client_id));
      const hasPkce = Boolean(code_challenge && code_challenge_method);

      // Create Pushed Authorization Request (PAR) URI
      const requestUri = createRequestUri(request, {
        client,
        usePkce: hasPkce,
      });

      // Build authorization URL and redirect to consent form
      const consentUrl = new URL(`${request.baseUrl}/consent`, application.url);

      response.redirect(`${consentUrl.href}?request_uri=${requestUri}`);
    } catch (error) {
      return next(error);
    }
  },

  /**
   * Authorization code request
   *
   * Redeem verified authorization code for a profile URL.
   * @param {Request} request - Express request
   * @param {Response} response - Express response
   * @returns {Promise<void>}
   * @see {@link https://indieauth.spec.indieweb.org/#redeeming-the-authorization-code}
   * @see {@link https://indieauth.spec.indieweb.org/#profile-url-response}
   */
  async post(request, response) {
    const { me, scope } = request.verifiedToken;
    const profileToken = { me };

    // Include profile information if `profile` scope was granted
    const profile = scope?.split(" ").includes("profile")
      ? await getProfileInformation(me, options.profile)
      : undefined;

    if (request.accepts("application/json")) {
      return void response.json({
        ...profileToken,
        ...(profile && { profile }),
      });
    }

    response.set("content-type", "application/x-www-form-urlencoded");
    return void response.send(new URLSearchParams(profileToken).toString());
  },
});

/**
 * @import { NextFunction, Request, RequestHandler, Response } from "express"
 */
