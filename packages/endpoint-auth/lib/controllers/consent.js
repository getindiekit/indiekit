import { IndiekitError } from "@indiekit/error";
import { getCanonicalUrl } from "@indiekit/util";
import { validationResult } from "express-validator";

import { hasPasswordHash } from "../password.js";
import { getRequestUriData } from "../pushed-authorization-request.js";
import { getScopeItems } from "../scope.js";
import { signToken } from "../token.js";

export const consentController = {
  /**
   * View consent form
   * @type {RequestHandler}
   */
  get(request, response) {
    if (!request.query.request_uri) {
      throw IndiekitError.badRequest(
        response.locals.__("BadRequestError.missingParameter", "request_uri"),
      );
    }

    try {
      const { client, me, redirect_uri, scope, usePkce } =
        getRequestUriData(request);
      const authType = scope === undefined ? "authenticate" : "authorize";

      if (hasPasswordHash()) {
        return response.render("consent", {
          title: response.locals.__(`auth.consent.${authType}.title`),
          authType,
          client,
          me,
          redirect_uri,
          scopeItems: getScopeItems(scope, response),
          usePkce,
        });
      }
      return response.redirect(request.baseUrl + "/new-password?setup=true");
    } catch {
      throw IndiekitError.badRequest(
        response.locals.__("BadRequestError.invalidValue", "request_uri"),
      );
    }
  },

  /**
   * Submit consent form
   * @param {Request} request - Express request
   * @param {Response} response - Express response
   * @returns {Promise<Response|void>} Response
   * @see {@link https://indieauth.spec.indieweb.org/#authorization-response}
   */
  async post(request, response) {
    const { application } = response.locals;
    const { publication } = request.app.locals;

    let scope = request.body?.scope;
    const {
      client,
      client_id,
      code_challenge,
      code_challenge_method,
      me,
      redirect_uri,
      state,
      usePkce,
    } = getRequestUriData(request);
    const authType = scope === undefined ? "authenticate" : "authorize";

    const errors = validationResult(request);
    if (!errors.isEmpty()) {
      return response.status(422).render("consent", {
        title: response.locals.__(`auth.consent.${authType}.title`),
        authType,
        client,
        errors: errors.mapped(),
        me,
        redirect_uri,
        scopeItems: getScopeItems(scope, response),
        usePkce,
      });
    }

    // Scopes should be a space separated list
    if (scope) {
      scope = Array.isArray(scope) ? scope : [scope];
      scope = scope.join(" ");
    }

    // Always use canonical publication URL, per IndieAuth spec §5.2
    const canonicalMe = getCanonicalUrl(publication.me);

    // Create authorization code
    const code = await signToken({
      client_id,
      ...(code_challenge && { code_challenge }),
      ...(code_challenge_method && { code_challenge_method }),
      jti: crypto.randomUUID(),
      me: canonicalMe,
      redirect_uri,
      ...(scope && { scope }),
    });

    // Authorization response
    const redirect = new URL(redirect_uri);
    redirect.searchParams.set("code", code);
    redirect.searchParams.set("iss", application.url);
    redirect.searchParams.set("state", state);

    // If client sent optional `me` value  in initial authorization request,
    // add it to response. This is for backwards compatibility with clients
    // conforming to older versions of the IndieAuth spec.
    if (me) {
      redirect.searchParams.set("me", me);
    }

    response.redirect(redirect.href);
  },
};

/**
 * @import { Request, RequestHandler, Response } from "express"
 */
