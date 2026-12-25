import process from "node:process";

import makeDebug from "debug";

import { getCache } from "./lib/cache.js";
import { getMongodbClient } from "./lib/client.js";
import { createMongodbCollection } from "./lib/collection.js";
import { backfillUids } from "./lib/migrate-uid.js";

const debug = makeDebug(`indiekit:adapter-mongodb`);

const defaults = {
  url: process.env.MONGO_URL,
};

export default class MongodbAdapter {
  /**
   * @type {string|undefined}
   */
  #url;

  name = "MongoDB adapter";

  /**
   * @param {object} [options] - Plug-in options
   * @param {string|false} [options.url] - MongoDB connection string, or `false` for no database
   */
  constructor(options = {}) {
    this.options = { ...defaults, ...options };
  }

  /**
   * Give posts and media created before `properties.uid` existed an identifier
   *
   * The list is deliberately literal, not every registered collection: the
   * backfill’s `$set` creates a `properties` subdocument, so running it against
   * a cache, a token store or a queue would graft an unrelated field onto data
   * this migration has no business touching.
   * @param {{collection: (name: string) => object}} database - Open database
   * @returns {Promise<void>} Backfilled
   */
  async #backfillUids(database) {
    for (const name of ["posts", "media"]) {
      const updated = await backfillUids(database.collection(name));
      debug(`Checked ‘${name}’ for missing uids: ${updated} added`);
      if (updated > 0) {
        console.info(`Added a uid to ${updated} items in ‘${name}’`);
      }
    }
  }

  /**
   * Register as the database adapter, if this deployment configures one
   *
   * Presence in the plug-ins array means available, not active: this adapter is
   * installed by default, so registering unconditionally would make every
   * deployment that uses another adapter — or no database at all — carry a
   * conflict it never asked for.
   * @param {{addDatabaseAdapter: (adapter: MongodbAdapter) => void}} Indiekit - Indiekit instance
   * @returns {Promise<void>} Registered
   */
  async init(Indiekit) {
    // `false` is a deployment saying it wants no database, and so is an absent
    // option with no `MONGO_URL` in the environment
    this.#url = this.options.url || undefined;

    if (!this.#url) {
      debug("No MongoDB URL configured; not registering as the database");
      return;
    }

    Indiekit.addDatabaseAdapter(this);
  }

  /**
   * Open the database
   *
   * Returning an error rather than throwing keeps the behaviour Indiekit has
   * always had: an unreachable database degrades the features that need one and
   * leaves the rest of the server running. A uid backfill that fails is
   * reported `fatal` instead, which stops the boot, as it did before the
   * backfill moved here from `server()`.
   * @returns {Promise<{database: {collection: (name: string) => ReturnType<typeof createMongodbCollection>, native: object}|false, cache?: object|false, close: () => Promise<void>, error?: Error, fatal?: boolean}>} Database
   */
  async open() {
    const result = await getMongodbClient(this.#url);

    if (!result?.client) {
      return {
        database: false,
        async close() {},
        error: result?.error ?? new Error("Could not connect to MongoDB"),
      };
    }

    const { client } = result;

    // Use ‘indiekit’ when the connection string names no database, not the
    // driver’s ‘test’ default
    let { databaseName } = client.db();
    databaseName = databaseName === "test" ? "indiekit" : databaseName;
    const mongodbDatabase = client.db(databaseName);

    const database = {
      /**
       * @param {string} name - Collection name
       * @returns {ReturnType<typeof createMongodbCollection>} Collection API collection
       */
      collection: (name) =>
        createMongodbCollection(mongodbDatabase.collection(name)),

      get native() {
        return mongodbDatabase;
      },
    };

    try {
      await this.#backfillUids(database);
    } catch (error_) {
      // A backfill that fails after a successful connect leaves posts without
      // the uid they are looked up by, so the database would answer some
      // lookups and 404 the rest. Before this ran here it ran unguarded in
      // `server()`, where a failure stopped the boot; `fatal` keeps that.
      // Throwing instead would not: core tolerates an adapter that throws.
      try {
        await client.close();
      } catch (closeError) {
        debug("Could not close client: %O", closeError);
      }

      return {
        database: false,
        async close() {},
        error:
          error_ instanceof Error
            ? error_
            : new Error(String(error_), { cause: error_ }),
        fatal: true,
      };
    }

    const cache = getCache(this.#url);

    return {
      database,
      cache,
      async close() {
        // The cache holds a connection of its own, which would otherwise keep
        // the process alive
        if (cache) {
          try {
            await cache.disconnect();
          } catch (error) {
            debug("Could not disconnect cache: %O", error);
          }
        }

        try {
          await client.close();
        } catch (error) {
          debug("Could not close client: %O", error);
        }
      },
    };
  }
}
