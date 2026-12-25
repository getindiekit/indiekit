import MongodbAdapter from "@indiekit/adapter-mongodb";
import { MongoMemoryServer } from "mongodb-memory-server";

/**
 * Start a database for tests
 *
 * Opened through the MongoDB adapter, which is how Indiekit itself reaches a
 * database now. The keys this helper has always returned keep their meaning,
 * so that no existing suite has to change.
 * @returns {Promise<{client: MongoClient, database: Db, adapterDatabase: Database, mongoServer: MongoMemoryServer, mongoUri: string}>} Database
 */
export const testDatabase = async () => {
  const mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();

  const adapter = new MongodbAdapter({ url: mongoUri });
  // `init` is what resolves the adapter’s URL. Nothing registers here: a test
  // opens its database directly rather than through an Indiekit instance.
  await adapter.init({ addDatabaseAdapter() {} });

  const opened = await adapter.open();

  if (!opened.database) {
    throw opened.error ?? new Error("Could not connect to test database");
  }

  // The adapter also offers a cache, which holds a connection of its own. No
  // suite reads it, and each closes `client` rather than the adapter, so it is
  // disconnected here instead of being left behind the last assertion.
  const cache =
    /** @type {{disconnect: () => Promise<void>}|false|undefined} */ (
      opened.cache
    );
  if (cache) {
    await cache.disconnect();
  }

  const database = /** @type {Db} */ (opened.database.native);
  const { client } = database;

  return {
    client,
    // The same database twice, seen from either side of the abstraction:
    // `database` is the driver handle, for suites that use driver collections,
    // and `adapterDatabase` the adapter’s Collection API over it, for suites
    // exercising an operation the Collection API owns, such as `countInDateRange`
    database,
    adapterDatabase: opened.database,
    mongoServer,
    mongoUri,
  };
};

/**
 * @import { Db, MongoClient } from "mongodb"
 */
