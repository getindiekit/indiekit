import process from "node:process";

import makeDebug from "debug";

import { expressConfig } from "./config/express.js";
import { locales } from "./config/locales.js";
import { getCategories } from "./lib/categories.js";
import { Collections } from "./lib/collections.js";
import { getIndiekitConfig } from "./lib/config.js";
import { getLocaleCatalog } from "./lib/locale-catalog.js";
import { getInstalledPlugins } from "./lib/plugins.js";
import { getPostTemplate } from "./lib/post-template.js";
import { getPostTypes } from "./lib/post-types.js";
import { getMediaStore, getStore } from "./lib/store.js";
import { getBasePath } from "./lib/utils.js";
import package_ from "./package.json" with { type: "json" };

const debug = makeDebug(`indiekit:index`);

export const Indiekit = class {
  /**
   * Create an Indiekit instance from configuration
   * @param {object} [options] - Options
   * @param {IndiekitConfig} [options.config] - Configuration object
   * @param {string} [options.configFilePath] - Configuration file path
   * @returns {Promise<Indiekit>} Indiekit instance
   */
  static async initialize(options = {}) {
    const config = await getIndiekitConfig({
      config: options.config,
      configFilePath: options.configFilePath,
    });

    return new Indiekit(config);
  }

  /**
   * @type {IndiekitDatabaseAdapter|undefined}
   */
  #adapter;

  /**
   * @type {Database|false}
   */
  #database = false;

  /**
   * @type {IndiekitCache|false}
   */
  #cache = false;

  /**
   * @type {() => Promise<void>}
   */
  #closeDatabase = async () => {};

  /**
   * Why the adapter could not open its database, if it could not
   *
   * Read by the `locals` middleware, which shows it in the interface: the
   * features needing a database are unavailable and saying why is the only
   * clue a deployment gets.
   * @type {Error|undefined}
   */
  databaseError;

  /**
   * @private
   * @param {IndiekitResolvedConfig} config - Indiekit configuration
   */
  constructor(config) {
    // A removed option fails the boot rather than leaving the database it
    // names silently unconnected. It is no longer typed, so read it as the
    // leftover it is
    const { mongodbUrl } = /** @type {{ mongodbUrl?: unknown }} */ (
      config.application ?? {}
    );
    if (mongodbUrl !== undefined) {
      throw new Error(
        "`application.mongodbUrl` was removed in v1.0.0-beta.33. Set `url` on `@indiekit/adapter-mongodb` instead. See https://getindiekit.com/configuration/application#mongodburl",
      );
    }

    this.config = config;
    this.package = package_;

    // Captured before any request is served: `locals` middleware assigns to
    // `config.application.url`, so the configured value has to be read here to
    // stay distinguishable from one derived from a request.
    this.applicationUrl = config.application?.url;
    // Path Indiekit is served from, if not the root of a domain
    this.basePath = getBasePath(this.applicationUrl);
    this.collectionIndexes = new Map();
    this.collections = new Collections(
      () => this.database,
      this.collectionIndexes,
    );
    this.endpoints = new Set();
    this.installedPlugins = new Set();
    this.locale = config.application?.locale;
    this.locales = locales;
    this.postTypes = new Map();
    // The same object as `config.publication`, which holds configuration until
    // `updatePublicationConfig()` completes it, before any request is served
    this.publication = /** @type {IndiekitPublication} */ (config.publication);
    this.stores = new Set();
    this.validationSchemas = new Map();
  }

  /**
   * Add a database collection
   * @param {string} name - Collection name
   * @param {Array<{key: Record<string, 1|-1>, unique?: boolean}>} [indexes] - Indexes to create on it, each
   *   a `key` plus any `createIndex` options, such as `unique`
   */
  addCollection(name, indexes = []) {
    if (this.collectionIndexes.has(name)) {
      console.warn(`Collection ‘${name}’ already added`);
      return;
    }

    this.collectionIndexes.set(name, indexes);
    debug(`Added database collection: ${name}`);
  }

  /**
   * Create the indexes collections declared
   *
   * Creating an index that already exists is a no-op, so this runs on every
   * start. A plug-in declares its indexes where it adds the collection; the
   * core creates them once the database is connected and before serving.
   * @returns {Promise<void>}
   */
  async createIndexes() {
    for (const [name, indexes] of this.collectionIndexes) {
      const collection = this.collections.get(name);

      // A collection is declared whether or not a database is configured, so
      // there may be nothing to index.
      if (!collection) {
        continue;
      }

      for (const { key, ...options } of indexes) {
        await collection.createIndex(key, options);
        debug(`Indexed ${JSON.stringify(key)} on ‘${name}’`);
      }
    }
  }

  /**
   * Add the database adapter
   *
   * One deployment has one database, so a second configured adapter is a
   * configuration error rather than a precedence puzzle: there is no sensible
   * winner, and guessing one degrades silently.
   * @param {IndiekitDatabaseAdapter} adapter - Database adapter plug-in
   */
  addDatabaseAdapter(adapter) {
    if (this.#adapter) {
      throw new Error(
        `Cannot use database adapter ‘${adapter.name}’: ‘${this.#adapter.name}’ is already configured. Configure only one.`,
      );
    }

    this.#adapter = adapter;
    debug(`Added database adapter: ${adapter.name}`);
  }

  /**
   * Add an endpoint
   * @param {IndiekitEndpoint} endpoint - Endpoint plug-in
   */
  addEndpoint(endpoint) {
    this.endpoints.add(endpoint);
    debug(`Added endpoint: ${endpoint.name}`);
  }

  /**
   * Add a post type
   *
   * A plug-in that only adds validation schemas passes `false` as the type.
   * @param {string|false} type - Post type
   * @param {IndiekitPostTypePlugin} postType - Post type plug-in
   */
  addPostType(type, postType) {
    if (postType.config) {
      this.postTypes.set(type, {
        ...this.postTypes.get(type),
        ...postType.config,
      });
    }

    if (postType.validationSchemas) {
      for (const [field, schema] of Object.entries(
        postType.validationSchemas,
      )) {
        this.validationSchemas.set(field, schema);
      }
    }
  }

  /**
   * Add a publication preset
   * @param {IndiekitPreset} preset - Preset plug-in
   */
  addPreset(preset) {
    this.publication.preset = preset;
    debug(`Added publication preset: ${preset.name}`);
  }

  /**
   * Add a content store
   * @param {IndiekitStore} store - Content store plug-in
   */
  addStore(store) {
    this.stores.add(store);
    debug(`Added content store: ${store.name}`);
  }

  /**
   * Add one or more syndication targets
   * @param {IndiekitSyndicationTarget|IndiekitSyndicationTarget[]} syndicator - Syndicator plug-in(s)
   */
  addSyndicator(syndicator) {
    const syndicationTargets = [
      ...this.publication.syndicationTargets,
      ...(Array.isArray(syndicator) ? syndicator : [syndicator]),
    ];
    this.publication.syndicationTargets = syndicationTargets;
    const names = syndicationTargets.map((target) => target.name);
    debug(`Added ${names.length} syndication target/s: ${names.join(", ")}`);
  }

  /**
   * Open the database the registered adapter provides
   *
   * No adapter is not a failure: Indiekit runs without a database, writing posts
   * through the content store while the features that need one stay unavailable.
   * @returns {Promise<void>} Connected
   */
  async connectDatabase() {
    if (!this.#adapter) {
      debug("No database adapter configured");
      return;
    }

    // An adapter is third-party code: one that throws is a database that could
    // not be opened, not a reason to stop booting
    /**
     * @type {Awaited<ReturnType<IndiekitDatabaseAdapter["open"]>>}
     */
    let opened;
    try {
      opened = await this.#adapter.open();
    } catch (error) {
      opened = {
        database: false,
        async close() {},
        error:
          error instanceof Error
            ? error
            : new Error(String(error), { cause: error }),
      };
    }

    // An adapter that forgets to return anything has not opened a database
    const {
      database,
      cache = false,
      close = async () => {},
      error,
      fatal = false,
    } = opened ?? { database: false };

    if (error) {
      // A database that could not be opened leaves the features needing one
      // unavailable, and the rest of the server runs. A database the adapter
      // opened but could not bring up to date is a different failure: serving
      // it would answer some lookups and 404 others, so an adapter can mark
      // its failure fatal and stop the boot instead. An adapter that throws
      // reaches here without the flag, and is tolerated as before
      if (fatal) {
        throw error;
      }

      this.databaseError = error;
      console.warn(error.message);
    }

    this.#database = database;
    this.#cache = cache;
    this.#closeDatabase = close;
  }

  /**
   * Close the database
   * @returns {Promise<void>} Closed
   */
  async closeDatabase() {
    const close = this.#closeDatabase;
    this.#closeDatabase = async () => {};
    return close();
  }

  /**
   * Cache the registered adapter offers, if it offers one
   * @returns {IndiekitCache|false} Cache
   */
  get cache() {
    return this.#cache;
  }

  /**
   * Database the registered adapter opened
   * @returns {Database|false} Database
   */
  get database() {
    return this.#database;
  }

  get localeCatalog() {
    return getLocaleCatalog(this);
  }

  async installPlugins() {
    await getInstalledPlugins(this);
  }

  /**
   * Complete the application configuration
   *
   * Sets the values that do not depend on a request, before the first one is
   * served, so plug-ins that work in the background can read them too. The
   * `locals` middleware adds the values that do.
   */
  updateApplicationConfig() {
    const { application } = this.config;

    application.basePath = this.basePath;
    application.collections = this.collections;
    application.package = this.package;
  }

  async updatePublicationConfig() {
    if (!this.publication.me) {
      throw new Error(
        "No publication URL in configuration. See https://getindiekit.com/configuration/publication#me",
      );
    }

    // A publication can start without a content store, but can’t save posts
    this.publication.categories = await getCategories(this);
    this.publication.mediaStore = /** @type {IndiekitStore} */ (
      getMediaStore(this)
    );
    this.publication.postTemplate = getPostTemplate(this.publication);
    this.publication.postTypes = getPostTypes(this);
    this.publication.store = /** @type {IndiekitStore} */ (getStore(this));
  }

  /**
   * Stop server and close database connection
   * @param {Server} server - HTTP server
   * @param {string} [name] - Application name
   */
  stop(server, name) {
    server.close(async () => {
      console.info(`Stopping ${name}`);
      await this.closeDatabase();

      // eslint-disable-next-line unicorn/no-process-exit
      process.exit(0);
    });
  }

  /**
   * Start server
   * @param {object} [options] - Options
   * @param {string|number} [options.port] - Port to listen on
   * @returns {Promise<Server>} HTTP server
   */
  async server(options = {}) {
    await this.installPlugins();
    await this.connectDatabase();

    await this.createIndexes();

    this.updateApplicationConfig();
    await this.updatePublicationConfig();

    const app = expressConfig(this);
    let { name, port } = this.config.application;
    const { version } = this.package;
    // Port 0 asks the operating system for a port, so an explicit port is
    // used where one is given, rather than where it is truthy
    port = options.port ?? port;

    const server = app.listen(port, () => {
      debug(`Start ${name} (v${version}) on port ${port}`);
      console.info(`Starting ${name} (v${version}) on port ${port}`);
    });

    debug(`Attach SIGINT handler`);
    process.on("SIGINT", () => this.stop(server, name));
    debug(`Attach SIGTERM handler`);
    process.on("SIGTERM", () => this.stop(server, name));

    return server;
  }
};

/**
 * @import { Server } from "node:http"
 */
