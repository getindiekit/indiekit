import process from "node:process";
import { fileURLToPath } from "node:url";

import makeDebug from "debug";

import { openSqliteDatabase } from "./lib/client.js";

const debug = makeDebug(`indiekit:adapter-sqlite`);

const defaults = {
  file: process.env.DATABASE_URL,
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
   * A deployment configures the database with an environment variable as often
   * as with a value, and `DATABASE_URL` is conventionally a URL, so a
   * `file:` address is accepted alongside a plain path.
   * @returns {string|undefined} Database file path
   */
  #configuredFile() {
    const { file } = this.options;

    if (!file) {
      return undefined;
    }

    return file.startsWith("file:") ? fileURLToPath(new URL(file)) : file;
  }

  /**
   * Register as the database adapter, if this deployment configures one
   *
   * Presence in the plug-ins array means available, not active, exactly as it
   * does for the MongoDB adapter: a deployment that installs this plug-in but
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
   * reasons MongoDB has no equivalent of — a directory that does not exist, a
   * file the process may not write — so this is not a theoretical branch.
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
