import makeDebug from "debug";

const debug = makeDebug(`indiekit:collections`);

/**
 * @import { Database } from "./database/collection.js"
 */

/**
 * Collections plug-ins have declared, resolved from the database on first use
 *
 * A plug-in declares its collections while it initialises, which is before the
 * database is connected — and, once a backend is itself a plug-in, before one
 * exists to connect to. Resolving on use rather than on declaration is what
 * lets those two happen in either order.
 *
 * A `Map`, because `collections` is part of the public shape a plug-in reads
 * (`Map<string, Collection>`) and `has` is asked before anything is resolved.
 *
 * Only `has` and `get` answer for a declaration; inherited members such as
 * `size`, `keys` and `forEach` report what has been *resolved*, so the two can
 * disagree. With a database they agree by the time anything outside core can
 * look, because `createIndexes()` resolves every declared collection before
 * `app.listen()`. **With no database they never agree**: nothing resolves, so
 * `has("posts")` stays true while `size` stays 0 and `"posts" in collections`
 * stays false. Read a declaration with `has`, never by iterating.
 */
export class Collections extends Map {
  /**
   * @type {() => Database|false|undefined}
   */
  #database;

  /**
   * @type {Map<string, unknown>}
   */
  #declared;

  /**
   * @param {() => Database|false|undefined} database - Reads the current database
   * @param {Map<string, unknown>} declared - Declarations, keyed by name
   */
  constructor(database, declared) {
    super();
    this.#database = database;
    this.#declared = declared;
  }

  /**
   * Has a collection of this name been declared?
   *
   * Answers for a declaration, not for a resolved collection, so it is true
   * from the moment a plug-in declares one.
   * @param {string} name - Collection name
   * @returns {boolean} Collection was declared
   */
  has(name) {
    return this.#declared.has(name);
  }

  /**
   * The collection of this name, resolved from the database if it has not been
   *
   * `undefined` when no database is configured, which is how every caller asks
   * whether a feature needing one is available.
   * @param {string} name - Collection name
   * @returns {Collection|undefined} Collection, or `undefined`
   */
  get(name) {
    if (super.has(name)) {
      return super.get(name);
    }

    if (!this.#declared.has(name)) {
      return undefined;
    }

    // Read the database last: the getter resolves the database name and logs
    // every time it is called, so an undeclared name should not reach it
    const database = this.#database();
    if (!database) {
      return undefined;
    }

    const collection = database.collection(name);
    super.set(name, collection);
    debug(`Resolved database collection: ${name}`);

    return collection;
  }
}
