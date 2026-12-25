import { scripts, styles } from "@indiekit/frontend";
import { sha1 } from "@indiekit/util";

import { getEndpointUrls } from "../endpoints.js";
import { getNavigation } from "../navigation.js";
import { getShortcuts } from "../shortcuts.js";
import { getBasePath, getUrl, withBasePath } from "../utils.js";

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

      // Application
      const { application } = Indiekit.config;

      application.basePath = getBasePath(Indiekit.applicationUrl);
      application.collections = Indiekit.collections;
      application.localeUsed = response.locals.getLocale();
      application.package = Indiekit.package;
      application.shortcuts = getShortcuts(
        Indiekit,
        response,
        application.basePath,
      );
      application.url = Indiekit.applicationUrl || getUrl(request);

      if (request.accepts("html")) {
        application.cssPath = withBasePath(
          `/assets/app-${cssHash}.css`,
          application.basePath,
        );
        application.jsPath = withBasePath(
          `/assets/app-${jsHash}.js`,
          application.basePath,
        );

        // Only update if serving HTML to prevent wrong session link being shown
        application.navigation = getNavigation(Indiekit, request, response);
      }

      // Configuration, with values plug-ins and this request have added
      request.app.locals.application = /** @type {IndiekitApplication} */ ({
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
