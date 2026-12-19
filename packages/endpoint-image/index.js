import express from "express";
import {
  createIPX,
  ipxFSStorage,
  ipxHttpStorage,
  createIPXNodeHandler,
} from "ipx";

const defaults = { domains: [], mountPath: "/image" };

export default class ImageEndpoint {
  /**
   * @type {IndiekitInstance|undefined}
   */
  #indiekit;

  name = "Image resizing endpoint";

  /**
   * @param {object} [options] - Plugin options
   * @param {string|string[]} [options.domains] - Domains to allow remote image resizing for
   * @param {string} [options.mountPath] - Path to mount image endpoint
   */
  constructor(options = {}) {
    this.options = { ...defaults, ...options };
    this.domains = this.options.domains;
    this.mountPath = this.options.mountPath;
  }

  /**
   * @param {IndiekitInstance} Indiekit - Indiekit instance
   */
  init(Indiekit) {
    this.#indiekit = Indiekit;
    Indiekit.addEndpoint(this);
    Indiekit.config.application.imageEndpoint = this.options.mountPath;
  }

  get routesPublic() {
    if (!this.#indiekit) {
      throw new Error("Image endpoint routes requested before `init()`");
    }

    const router = express.Router();
    const domains = Array.isArray(this.domains) ? this.domains : [this.domains];

    const ipx = createIPX({
      storage: ipxFSStorage({ dir: "./public" }),
      httpStorage: ipxHttpStorage({
        domains: [this.#indiekit.publication.me, ...domains],
      }),
    });

    const handler = /** @type {RequestHandler} */ (createIPXNodeHandler(ipx));

    router.use(handler);

    return router;
  }
}

/**
 * @import { RequestHandler, Router } from "express"
 */
