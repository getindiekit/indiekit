import { compileSqlFilter, jsonPath } from "./filter.js";
import { assertStorable } from "./storable.js";

/**
 * Quote an identifier for SQL
 * @param {string} name - Identifier
 * @returns {string} Quoted identifier
 */
const quote = (name) => `"${name.replaceAll('"', '""')}"`;

/**
 * @param {Record<string, unknown>} [filter] - Collection API filter
 * @returns {{where: string, parameters: import("node:sqlite").SQLInputValue[]}} Compiled filter
 */
const compile = (filter) => {
  const { sql, parameters } = compileSqlFilter(filter);
  // The filter compiler binds only strings, numbers and booleans-as-integers,
  // all valid `SQLInputValue`s; it types its parameters as `unknown`.
  return {
    where: sql,
    parameters: /** @type {import("node:sqlite").SQLInputValue[]} */ (
      parameters
    ),
  };
};

/**
 * @param {Record<string, unknown>} row - Row holding a `doc` column
 * @returns {Document} Document
 */
const parse = (row) => JSON.parse(String(row.doc));

/**
 * Refuse an option the Collection API does not define, as ignoring it would
 * return the wrong documents without a word
 * @param {string} method - Collection method
 * @param {object} options - Options it was given
 * @param {string[]} allowed - Options it honours
 */
const refuseOptions = (method, options, allowed) => {
  for (const option of Object.keys(options)) {
    if (!allowed.includes(option)) {
      throw new Error(
        `This database cannot honour the \`${method}\` option \`${option}\`.`,
      );
    }
  }
};

/**
 * Wrap a table as a Collection API collection
 *
 * One `STRICT` table per collection, holding each document as JSON in a single
 * `doc` column. Declared indexes are built on the `json_extract` expressions the
 * filters compile to, which is what lets a query use them.
 * @param {import("node:sqlite").DatabaseSync} database - Open SQLite database
 * @param {string} name - Collection name
 * @returns {Collection} Collection API collection
 */
export const createSqliteCollection = (database, name) => {
  const table = quote(name);
  database.exec(
    `CREATE TABLE IF NOT EXISTS ${table}(doc TEXT NOT NULL) STRICT`,
  );

  /**
   * @type {Collection}
   */
  const collection = {
    get collectionName() {
      return name;
    },

    // Reaching for `native` ties the caller to this backend and forfeits
    // portability. It is the sanctioned way to use an operation the Collection API
    // does not cover; the Collection API promises nothing about what it returns.
    get native() {
      return database;
    },

    find(filter, options = {}) {
      refuseOptions("find", options, ["sort", "limit"]);
      const { where, parameters } = compile(filter);
      const { sort: initialSort, limit: initialLimit } =
        /** @type {{sort?: Record<string, 1|-1>, limit?: number}} */ (options);
      let order = initialSort;
      let max = initialLimit;

      /**
       * @type {Cursor & AsyncIterable<Document>}
       */
      const cursor = {
        sort(/** @type {Record<string, 1|-1>} */ sort) {
          order = sort;
          return cursor;
        },

        limit(/** @type {number} */ limit) {
          max = limit;
          return cursor;
        },

        async toArray() {
          let sql = `SELECT doc FROM ${table} WHERE ${where}`;

          if (order) {
            const terms = Object.entries(order).map(
              ([path, direction]) =>
                `json_extract(doc, '${jsonPath(path)}') ${direction === -1 ? "DESC" : "ASC"}`,
            );
            sql += ` ORDER BY ${terms.join(", ")}`;
          }

          // A non-positive or non-finite limit means "no limit", so
          // `limit: 0` lists everything rather than nothing.
          const rows = Math.trunc(Number(max));
          if (Number.isFinite(rows) && rows > 0) {
            sql += ` LIMIT ${rows}`;
          }

          return database
            .prepare(sql)
            .all(...parameters)
            .map((row) => parse(row));
        },

        async *[Symbol.asyncIterator]() {
          const documents = await cursor.toArray();
          for (const document_ of documents) {
            yield document_;
          }
        },
      };

      return cursor;
    },

    async findOne(filter, options = {}) {
      refuseOptions("findOne", options, ["sort"]);
      const { sort } = /** @type {{sort?: Record<string, 1|-1>}} */ (options);
      const documents = await collection
        // eslint-disable-next-line unicorn/no-array-callback-reference, unicorn/no-array-method-this-argument -- a Collection API filter and options, not a callback
        .find(filter, sort ? { sort } : {})
        .limit(1)
        .toArray();
      // eslint-disable-next-line unicorn/no-null -- the Collection API returns null
      return documents[0] ?? null;
    },

    async insertOne(document_) {
      assertStorable(document_);
      database
        .prepare(`INSERT INTO ${table}(doc) VALUES (?)`)
        .run(JSON.stringify(document_));
      return { acknowledged: true };
    },

    async insertMany(documents) {
      const insert = database.prepare(`INSERT INTO ${table}(doc) VALUES (?)`);
      inTransaction(() => {
        for (const document_ of documents) {
          assertStorable(document_);
          insert.run(JSON.stringify(document_));
        }
      });

      return { acknowledged: true };
    },

    async replaceOne(filter, replacement, options = {}) {
      refuseOptions("replaceOne", options, ["upsert"]);
      assertStorable(replacement);
      const { where, parameters } = compile(filter);

      inTransaction(() => {
        const existing = database
          .prepare(`SELECT rowid FROM ${table} WHERE ${where} LIMIT 1`)
          .get(...parameters);

        if (existing) {
          database
            .prepare(`UPDATE ${table} SET doc = ? WHERE rowid = ?`)
            .run(JSON.stringify(replacement), existing.rowid);
        } else if (/** @type {{upsert?: boolean}} */ (options).upsert) {
          database
            .prepare(`INSERT INTO ${table}(doc) VALUES (?)`)
            .run(JSON.stringify(replacement));
        }
      });

      return { acknowledged: true };
    },

    async updateOne(filter, update, options = {}) {
      return {
        modifiedCount: updateDocuments("updateOne", filter, update, options, 1)
          .length,
      };
    },

    async updateMany(filter, update, options = {}) {
      return {
        modifiedCount: inTransaction(
          () => updateDocuments("updateMany", filter, update, options).length,
        ),
      };
    },

    // Reads by rowid, so an update that changes a filtered field still returns
    // the document that was updated. Returns the document as it was before
    // the update unless `returnDocument` is "after", as the Collection API
    // specifies; null when nothing matched.
    async findOneAndUpdate(filter, update, options = {}) {
      const [updated] = updateDocuments(
        "findOneAndUpdate",
        filter,
        update,
        options,
        1,
      );
      if (!updated) {
        // eslint-disable-next-line unicorn/no-null -- the Collection API returns null
        return null;
      }

      return /** @type {{returnDocument?: string}} */ (options)
        .returnDocument === "after"
        ? updated.after
        : updated.before;
    },

    async deleteOne(filter) {
      const { where, parameters } = compile(filter);
      const result = database
        .prepare(
          `DELETE FROM ${table} WHERE rowid = (SELECT rowid FROM ${table} WHERE ${where} LIMIT 1)`,
        )
        .run(...parameters);

      return { deletedCount: Number(result.changes) };
    },

    async deleteMany(filter) {
      const { where, parameters } = compile(filter);
      const result = database
        .prepare(`DELETE FROM ${table} WHERE ${where}`)
        .run(...parameters);

      return { deletedCount: Number(result.changes) };
    },

    async countDocuments(filter) {
      const { where, parameters } = compile(filter);
      const row = database
        .prepare(`SELECT COUNT(*) AS count FROM ${table} WHERE ${where}`)
        .get(...parameters);

      return Number(/** @type {{count: number}} */ (row).count);
    },

    async countInDateRange({ path, start, end, filter }) {
      const { where, parameters } = compile(filter);
      // `datetime()` parses the stored offset and normalises to UTC, which is
      // what makes an offset-bearing ISO string comparable to a boundary
      // computed in the publication’s time zone.
      const row = database
        .prepare(
          `SELECT COUNT(*) AS count FROM ${table}
           WHERE ${where}
             AND datetime(json_extract(doc, '${jsonPath(path)}')) >= datetime(?)
             AND datetime(json_extract(doc, '${jsonPath(path)}')) < datetime(?)`,
        )
        .get(...parameters, start.toISOString(), end.toISOString());

      return Number(/** @type {{count: number}} */ (row).count);
    },

    async createIndex(key, options = {}) {
      // `unique` is the one index option the Collection API defines
      for (const option of Object.keys(options)) {
        if (option !== "unique") {
          throw new Error(
            `This database cannot honour the index option \`${option}\`.`,
          );
        }
      }

      const paths = Object.keys(key);
      for (const [path, direction] of Object.entries(key)) {
        if (direction !== 1) {
          throw new Error(
            `This database only supports ascending indexes, not ${JSON.stringify(direction)} on ‘${path}’.`,
          );
        }
      }

      // Indexed as the expression a filter compiles to, because an index over
      // a generated column is ignored by one.
      const expressions = paths.map(
        (path) => `json_extract(doc, '${jsonPath(path)}')`,
      );
      const indexName = `${name}.${paths.join(".")}`;
      // SQLite already treats NULLs as distinct in a unique index, so this
      // clause states the intent (constrain only documents that have the
      // fields) rather than changing behaviour.
      const partial = options.unique
        ? ` WHERE ${expressions.map((expression) => `${expression} IS NOT NULL`).join(" AND ")}`
        : "";
      const declared = `CREATE ${options.unique ? "UNIQUE " : ""}INDEX ${quote(indexName)} ON ${table}(${expressions.join(", ")})${partial}`;

      // A repeated declaration is a no-op, and a changed one replaces the
      // index. SQLite keeps the statement that created an index, so comparing
      // it with this one tells the two apart. In a transaction, so an index
      // that cannot be rebuilt, such as one made unique over values that
      // already repeat, throws and leaves the old index in place.
      const existing = /** @type {{sql?: string}|undefined} */ (
        database
          .prepare(
            `SELECT sql FROM sqlite_master WHERE type = 'index' AND name = ?`,
          )
          .get(indexName)
      );
      if (existing?.sql !== declared) {
        inTransaction(() => {
          if (existing) {
            database.exec(`DROP INDEX ${quote(indexName)}`);
          }
          database.exec(declared);
        });
      }

      // A companion index on the stored *type*, which is what lets an equality
      // filter use an index at all. Equality is also array containment, so it
      // compiles to a scalar comparison OR a search of `json_each`; SQLite's
      // OR optimisation needs every branch indexable, and this index is what
      // makes the containment branch so — it finds the array rows rather than
      // reading each document to ask. The plan becomes `MULTI-INDEX OR`, and a
      // `findOne` by uid goes from 6.4 ms over 50 000 documents to 2 µs.
      //
      // Never unique: it is only ever read by the planner, and many documents
      // share a type.
      database.exec(
        `CREATE INDEX IF NOT EXISTS ${quote(`${indexName}#type`)} ON ${table}(${paths
          .map((path) => `json_type(doc, '${jsonPath(path)}')`)
          .join(", ")})`,
      );

      return indexName;
    },
  };

  /**
   * Run synchronous work in a transaction
   * @template T
   * @param {() => T} work - Work to run
   * @returns {T} Result of the work
   */
  function inTransaction(work) {
    database.exec("BEGIN");
    try {
      const result = work();
      database.exec("COMMIT");
      return result;
    } catch (error) {
      database.exec("ROLLBACK");
      throw error;
    }
  }

  /**
   * Apply a Collection API update to matching documents
   *
   * Synchronous, so a caller can run it inside a transaction without yielding.
   * @param {"updateOne"|"updateMany"|"findOneAndUpdate"} method - Collection method, to name in an error
   * @param {Record<string, unknown>} filter - Collection API filter
   * @param {object} update - Collection API update
   * @param {{upsert?: boolean, returnDocument?: "before"|"after"}} options - Options, as any of the updating operations take them
   * @param {number} [limit] - Most documents to update
   * @returns {{rowid: number | bigint, before: Document, after: Document}[]} Updated documents
   */
  function updateDocuments(method, filter, update, options, limit) {
    if (options.upsert) {
      throw new Error(
        `This database does not support \`upsert\` on an update. Use \`replaceOne\` with \`{ upsert: true }\`, which states the whole document rather than inferring one from the filter.`,
      );
    }

    refuseOptions(
      method,
      options,
      method === "findOneAndUpdate" ? ["returnDocument"] : [],
    );

    const operations = Object.entries(
      /** @type {Record<string, Record<string, unknown>>} */ (update),
    ).flatMap(([operator, fields]) =>
      Object.entries(fields).map(([path, value]) => {
        const segments = path.split(".");
        const segment = segments.find((each) => UNSAFE_SEGMENTS.has(each));
        if (segment !== undefined) {
          throw new Error(
            `This database cannot update ‘${path}’: the path segment ‘${segment}’ is not allowed.`,
          );
        }

        return { operator, path, value };
      }),
    );

    const { where, parameters } = compile(filter);
    const rows = database
      .prepare(
        `SELECT rowid, doc FROM ${table} WHERE ${where}${limit ? ` LIMIT ${limit}` : ""}`,
      )
      .all(...parameters);

    const write = database.prepare(
      `UPDATE ${table} SET doc = ? WHERE rowid = ?`,
    );

    return rows.map((row) => {
      const before = parse(row);
      const after = parse(row);

      for (const { operator, path, value } of operations) {
        applyOperator(after, operator, path, value);
      }

      assertStorable(after);
      write.run(JSON.stringify(after), row.rowid);
      return {
        rowid: /** @type {number | bigint} */ (row.rowid),
        before,
        after,
      };
    });
  }

  return collection;
};

/**
 * Path segments that reach an object’s prototype rather than its own data
 */
const UNSAFE_SEGMENTS = new Set(["__proto__", "constructor", "prototype"]);

/**
 * Apply one update operator to a document, in place
 * @param {Document} document_ - Document
 * @param {string} operator - Collection API update operator
 * @param {string} path - Dotted path
 * @param {unknown} value - Operand
 * @returns {void}
 */
const applyOperator = (document_, operator, path, value) => {
  const segments = path.split(".");
  const last = /** @type {string} */ (segments.pop());
  let target = document_;

  for (const segment of segments) {
    target[segment] ??= {};
    target = target[segment];
  }

  switch (operator) {
    case "$set": {
      target[last] = value;
      break;
    }

    case "$addToSet": {
      target[last] ??= [];
      if (!target[last].includes(value)) {
        target[last].push(value);
      }

      break;
    }

    case "$pull": {
      target[last] = (target[last] ?? []).filter(
        (/** @type {unknown} */ each) => each !== value,
      );
      break;
    }

    default: {
      throw new Error(
        `This database cannot apply the update operator ${operator} at ‘${path}’. The Collection API specifies $set, $addToSet and $pull.`,
      );
    }
  }
};

/**
 * @import { Collection, Cursor, Document } from "@indiekit/indiekit/lib/database/collection.js"
 */
