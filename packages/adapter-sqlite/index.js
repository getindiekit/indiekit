import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

import makeDebug from "debug";

import { openSqliteDatabase } from "./lib/client.js";

const debug = makeDebug(`indiekit:adapter-sqlite`);

const defaults = {
  // Not `DATABASE_URL`: many hosts set that to another database’s address
  file: process.env.SQLITE_FILE,
};

export default class SqliteAdapter {
  /**
   * @type {string|undefined}
   */
  #file;

  name = "SQLite adapter";

  /**
   * @param {object} [options] - Plug-in options
   * @param {string|false} [options.file] - Path to the database file, `:memory:`, or `false` for no database
   */
  constructor(options = {}) {
    this.options = { ...defaults, ...options };
  }

  /**
   * Resolve the file this adapter should open
   *
   * A `file:` address is accepted alongside a plain path. A relative one, such
   * as `file:./indiekit.db`, is a URL with no root to resolve against, so it is
   * taken from the working directory, as a plain relative path is.
   * @returns {string|undefined} Database file path
   */
  #configuredFile() {
    const { file } = this.options;

    if (!file) {
      return undefined;
    }

    if (!file.startsWith("file:")) {
      return file;
    }

    const address = file.slice("file:".length);
    // Taken as a path, a query such as `?mode=ro` would name the file rather
    // than set how it is opened
    const query = /[?#].*$/.exec(address)?.[0];
    if (query) {
      throw new Error(
        `This adapter cannot honour \`${query}\` in a \`file:\` address. Give the path alone.`,
      );
    }

    return address.startsWith("/")
      ? fileURLToPath(new URL(file))
      : path.resolve(address);
  }

  /**
   * Register as the database adapter, if this deployment configures one
   *
   * Presence in the plug-ins array means available, not active, as it does
   * for every database adapter: a deployment that installs this plug-in but
   * configures no file wants no database from it.
   * @param {{addDatabaseAdapter: (adapter: SqliteAdapter) => void}} Indiekit - Indiekit instance
   * @returns {Promise<void>} Registered
   */
  async init(Indiekit) {
    this.#file = this.#configuredFile();

    if (!this.#file) {
      debug("No SQLite file configured; not registering as the database");
      return;
    }

    Indiekit.addDatabaseAdapter(this);
  }

  /**
   * Open the database
   *
   * Returning an error rather than throwing keeps the behaviour Indiekit has
   * always had: a database it cannot open degrades the features that need one
   * and leaves the rest of the server running. Opening a SQLite file fails for
   * ordinary reasons — a directory that does not exist, a file the process may
   * not write — so this is not a theoretical branch.
   * @returns {Promise<{database: ReturnType<typeof openSqliteDatabase>|false, close: () => Promise<void>, error?: Error}>} Database
   */
  async open() {
    try {
      const database = openSqliteDatabase(/** @type {string} */ (this.#file));

      debug(`Opened ${this.#file}`);

      return {
        database,
        async close() {
          database.close();
        },
      };
    } catch (error_) {
      return {
        database: false,
        async close() {},
        error:
          error_ instanceof Error
            ? error_
            : new Error(String(error_), { cause: error_ }),
      };
    }
  }
}
