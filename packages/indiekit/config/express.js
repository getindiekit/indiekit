import { templates } from "@indiekit/frontend";
import cookieSession from "cookie-session";
import makeDebug from "debug";
import express from "express";
import fileUpload from "express-fileupload";

import { basePath } from "../lib/middleware/base-path.js";
import { compression } from "../lib/middleware/compression.js";
import * as error from "../lib/middleware/error.js";
import { forceHttps } from "../lib/middleware/force-https.js";
import { internationalisation } from "../lib/middleware/internationalisation.js";
import { locals } from "../lib/middleware/locals.js";
import { logging } from "../lib/middleware/logging.js";
import { routes } from "../lib/routes.js";
import { getBasePath } from "../lib/utils.js";
import { views } from "../lib/views.js";

const debug = makeDebug(`indiekit:express`);

/**
 * @param {IndiekitInstance} Indiekit - Indiekit instance
 * @returns {Application} Express application
 */
export const expressConfig = (Indiekit) => {
  debug(`Create Express app`);
  const app = express();

  // Enable reversed proxy connections
  app.enable("trust proxy");

  // Don’t advertise server details
  app.set("x-powered-by", false);

  debug(`Add middlewares`);

  // Body parsers
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(fileUpload());

  // Session
  app.use(
    cookieSession({
      name: Indiekit.config.application.name,
      secret: process.env.SECRET || crypto.randomUUID(),
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days,
    }),
  );

  // Compression
  // Must come after `cookie-session` as `http-compression` sends headers using
  // the `writeHead` it found when added, skipping any `on-headers` hooks added
  // later, such as the one `cookie-session` uses to set its cookie
  app.use(compression);

  // Force HTTPS
  app.use(forceHttps);

  // Internationalisation
  app.use(internationalisation(Indiekit));

  // Locals
  app.use(locals(Indiekit));

  // Log requests
  app.use(logging);

  // Prefix root-relative URLs if served from a subpath
  app.use(basePath);

  // Views
  debug(`Add view engine and templates`);
  app.set("views", views(Indiekit));
  app.engine("njk", templates(app).render);
  app.set("view engine", "njk");

  // Routes, mounted at the path of the application URL, if it has one
  app.use(getBasePath(Indiekit.applicationUrl) || "/", routes(Indiekit));

  // Handle errors
  debug(`Add error handling middlewares`);
  app.use(error.notFound, error.internalServer);

  return app;
};

/**
 * @import { Application } from "express"
 */
