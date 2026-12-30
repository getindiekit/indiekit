import { IndiekitError } from "@indiekit/error";
import deepmerge from "deepmerge";
import express from "express";

import { actionController } from "./lib/controllers/action.js";
import { queryController } from "./lib/controllers/query.js";

const defaults = {
  imageProcessing: {
    resize: {
      fit: "outside",
      withoutEnlargement: true,
    },
  },
  mountPath: "/media",
};
const router = express.Router();

export default class MediaEndpoint {
  name = "Micropub media endpoint";

  constructor(options = {}) {
    this.options = deepmerge(defaults, options);
    this.mountPath = this.options.mountPath;
  }

  get routes() {
    router.get("/", queryController);
    router.post("/", actionController(this.options.imageProcessing));

    return router;
  }

  get routesPublic() {
    const publicRouter = express.Router();

    // Presets give uploaded files URLs under the publication, so when Indiekit
    // serves that same host a request for a file arrives here. It matches
    // neither of this endpoint’s routes, and would otherwise reach the
    // authenticated router and be answered with a redirect to the login page:
    // the page that embeds the file gets HTML where it asked for an image
    publicRouter.use((request, response, next) => {
      if (request.path === "/") {
        return next();
      }

      throw IndiekitError.notFound(response.locals.__("NotFoundError.page"));
    });

    return publicRouter;
  }

  /**
   * @param {IndiekitInstance} Indiekit - Indiekit instance
   */
  init(Indiekit) {
    // Every paginated query sorts and ranges on `properties.uid`, and MongoDB
    // abandons an unindexed sort once it needs more than 32MB
    Indiekit.addCollection("media", [{ key: { "properties.uid": 1 } }]);
    Indiekit.addEndpoint(this);

    // Only mount if media endpoint not already configured
    if (!Indiekit.config.application.mediaEndpoint) {
      Indiekit.config.application.mediaEndpoint = this.mountPath;
    }
  }
}
