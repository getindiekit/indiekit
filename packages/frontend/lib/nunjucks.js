import path from "node:path";

import nunjucks from "nunjucks";

import * as filters from "./filters/index.js";
import * as globals from "./globals/index.js";

/**
 * @param {Application} [app] - Express
 * @returns {Environment} Nunjucks environment
 */
export const templates = (app) => {
  const appViews = app ? app.settings.views : [];
  const frontendViews = [
    path.join(import.meta.dirname, "../components"),
    path.join(import.meta.dirname, "../layouts"),
  ];
  const views = [...frontendViews, ...appViews];

  const options = {
    autoescape: true,
    express: app,
    lstripBlocks: true,
    trimBlocks: true,
  };

  const parser = nunjucks.configure(views, options);

  // Add filters
  for (const [filter, filterFunction] of Object.entries(filters)) {
    parser.addFilter(filter, filterFunction);
  }

  // Add globals
  for (const [global, globalFunction] of Object.entries(globals)) {
    parser.addGlobal(global, nunjucks.runtime.markSafe(globalFunction));
  }

  return parser;
};

/**
 * @import { Application } from "express"
 * @import { Environment } from "nunjucks"
 */
