import sqlite from "node:sqlite";

import { createSqliteCollection } from "./collection.js";
import { registerSqlFunctions } from "./filter.js";

// `DatabaseSync` was renamed to `Database` in Node 26 (DEP0210) and kept as a
// deprecated alias; `Database` does not exist on the 24.17 floor. Both are the
// same synchronous class — `node:sqlite` has no asynchronous API — so this
// picks the current name where it exists without raising the engine floor.
// `@types/node` does not declare `Database` yet, hence the one cast.
const SqliteDatabase = /** @type {typeof sqlite.DatabaseSync} */ (
  /** @type {{Database?: unknown}} */ (sqlite).Database ?? sqlite.DatabaseSync
);

/**
 * Open a SQLite database
 *
 * Every query executes synchronously and blocks the event loop. Measured, a
 * `findOne` by uid on a declared index costs about 11 µs at 100 documents and
 * at 50 000 alike, because `createIndex` indexes the expression a filter
 * compiles to. On a key with no declared index the same filter is a scan:
 * 22 µs over 100 documents, 122 µs over 1 000 and 5.5 ms over 50 000. Core
 * declares indexes for the collections it owns, so its own lookups are the
 * flat case; what bounds this backend is SQLite taking one writer at a time,
 * not the cost of a read.
 * ponytail: synchronous driver, blocks the event loop; a worker thread is the
 * only escape, since `node:sqlite` exposes no async API at any version.
 * @param {string} path - Database file path, or `:memory:`
 * @returns {{collection: (name: string) => Collection, close: () => void, native: import("node:sqlite").DatabaseSync}} Database
 */
export const openSqliteDatabase = (path) => {
  const database = new SqliteDatabase(path);

  // Set on every connection, as SQLite requires. `synchronous` defaults to
  // FULL, so NORMAL has to be asked for; with WAL it is the durable pairing.
  database.exec("PRAGMA journal_mode = WAL");
  database.exec("PRAGMA synchronous = NORMAL");
  database.exec("PRAGMA busy_timeout = 5000");
  database.exec("PRAGMA temp_store = MEMORY");
  database.exec("PRAGMA cache_size = -64000");

  // Set on every connection, as the pragmas are: a compiled filter calls
  // `contains_ci`, which exists only where it has been registered.
  registerSqlFunctions(database);

  /**
   * @type {Map<string, Collection>}
   */
  const collections = new Map();

  return {
    collection(name) {
      let collection = collections.get(name);
      if (!collection) {
        collection = createSqliteCollection(database, name);
        collections.set(name, collection);
      }

      return collection;
    },

    close() {
      database.close();
    },

    get native() {
      return database;
    },
  };
};

/**
 * @import { Collection } from "@indiekit/indiekit/lib/database/collection.js"
 */
