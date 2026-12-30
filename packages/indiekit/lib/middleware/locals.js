import { scripts, styles } from "@indiekit/frontend";
import { sha1 } from "@indiekit/util";

import { getEndpointUrls } from "../endpoints.js";
import { getNavigation } from "../navigation.js";
import { getShortcuts } from "../shortcuts.js";
import { getUrl, withBasePath } from "../utils.js";

const jsHash = sha1(await scripts());
const cssHash = sha1(await styles());

/**
 * Expose configuration to frontend templates and plug-ins
 * @param {IndiekitInstance} Indiekit - Indiekit instance
 * @returns {RequestHandler} Next middleware
 */
export const locals = (Indiekit) =>
  async function (request, response, next) {
    try {
      // Display the error that stopped the database opening
      if (Indiekit.databaseError) {
        request.app.locals.error = Indiekit.databaseError;
      }

      // Configuration, with the values that depend on this request. On the
      // response, not in app locals or configuration: those are shared by every
      // request, so they would hold whichever request set them last.
      // `updateApplicationConfig()` set the values that do not depend on one
      const { application: config } = Indiekit.config;

      const application = {
        ...config,
        localeUsed: response.locals.getLocale(),
        shortcuts: getShortcuts(Indiekit, response, config.basePath),
        url: config.url || getUrl(request),
      };

      if (request.accepts("html")) {
        application.cssPath = withBasePath(
          `/assets/app-${cssHash}.css`,
          config.basePath,
        );
        application.jsPath = withBasePath(
          `/assets/app-${jsHash}.js`,
          config.basePath,
        );
        application.navigation = getNavigation(Indiekit, request, response);
      }

      response.locals.application = /** @type {IndiekitApplication} */ ({
        ...application,
        ...getEndpointUrls(application, request),
      });

      // Installed plug-ins
      request.app.locals.installedPlugins = Indiekit.installedPlugins;

      // Publication
      request.app.locals.publication = Indiekit.publication;

      // Validation schemas
      request.app.locals.validationSchemas = Indiekit.validationSchemas;

      // Scope and token of this session, for the views that show or use them.
      // Not in app locals: those are shared by every request, so they would
      // hold whichever session set them first.
      response.locals.scope = request.session?.scope;
      response.locals.token = request.session?.access_token;
      response.locals.profile = request.session?.profile;

      return next();
    } catch (error) {
      return next(error);
    }
  };

/**
 * @import { RequestHandler } from "express"
 */
