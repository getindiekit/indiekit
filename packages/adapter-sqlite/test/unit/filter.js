import { strict as assert } from "node:assert";
import { DatabaseSync } from "node:sqlite";
import { before, describe, it } from "node:test";

import {
  compileSqlFilter,
  jsonPath,
  registerSqlFunctions,
} from "../../lib/filter.js";

/**
 * @typedef {import("node:sqlite").SQLInputValue} SQLInputValue
 */

describe("adapter-sqlite/lib/filter", () => {
  /**
  @type {DatabaseSync}
   */
  let database;

  /**
   * @param {Record<string, unknown>} [filter] - Collection API filter
   * @returns {string[]} Names of the matching documents
   */
  const matches = (filter) => {
    const { sql, parameters } = compileSqlFilter(filter);
    return database
      .prepare(
        `select json_extract(doc,'$.name') n from items where ${sql} order by n`,
      )
      .all(.../** @type {SQLInputValue[]} */ (parameters))
      .map((row) => String(row.n));
  };

  before(() => {
    database = new DatabaseSync(":memory:");
    registerSqlFunctions(database);
    database.exec("create table items(doc text not null) strict");
    const insert = database.prepare("insert into items(doc) values(?)");
    for (const document_ of [
      { name: "scalar", p: "red", "post-type": "note" },
      { name: "array", p: ["red", "blue"], "post-type": "photo" },
      { name: "empty", p: [] },
      { name: "missing" },
      { name: "number", p: 42 },
    ]) {
      insert.run(JSON.stringify(document_));
    }
  });

  it("Matches everything when given nothing", () => {
    assert.deepEqual(matches(), [
      "array",
      "empty",
      "missing",
      "number",
      "scalar",
    ]);
  });

  it("Quotes a path segment that is not a bare word", () => {
    assert.equal(jsonPath("properties.post-type"), '$.properties."post-type"');
    assert.equal(jsonPath("uid"), "$.uid");
  });

  it("Treats equality as equality or array containment", () => {
    assert.deepEqual(matches({ p: "red" }), ["array", "scalar"]);
  });

  it("Treats $ne as not-equal and not-containing", () => {
    assert.deepEqual(matches({ p: { $ne: "red" } }), [
      "empty",
      "missing",
      "number",
    ]);
  });

  it("Matches $in against scalars and array elements", () => {
    assert.deepEqual(matches({ p: { $in: ["blue", "green"] } }), ["array"]);
  });

  it("Matches $contains case-insensitively, as characters not a pattern", () => {
    assert.deepEqual(matches({ p: { $contains: "ED" } }), ["array", "scalar"]);
    assert.deepEqual(matches({ p: { $contains: "r_d" } }), []);
  });

  it("Matches $exists on presence, not truthiness", () => {
    assert.deepEqual(matches({ p: { $exists: true } }), [
      "array",
      "empty",
      "number",
      "scalar",
    ]);
  });

  it("Matches $type string only for strings", () => {
    assert.deepEqual(matches({ p: { $type: "string" } }), ["scalar"]);
  });

  it("Compares with $lt and $gt", () => {
    assert.deepEqual(matches({ name: { $gt: "n" } }), ["number", "scalar"]);
  });

  it("Combines clauses with AND, and $or with OR", () => {
    assert.deepEqual(matches({ p: "red", "post-type": "note" }), ["scalar"]);
    assert.deepEqual(
      matches({ $or: [{ name: "empty" }, { p: { $in: ["blue"] } }] }),
      ["array", "empty"],
    );
  });

  it("Throws on an operator outside the Collection API, naming it", () => {
    assert.throws(
      () => compileSqlFilter({ p: { $regex: "r.d" } }),
      (/** @type {Error} */ error) => {
        assert.match(error.message, /\$regex/);
        assert.match(error.message, /\bp\b/);
        return true;
      },
    );
  });

  it("Matches a stored null or a missing field when asked for null", () => {
    // Its own table, so adding a null row cannot change what the assertions
    // above expect from the shared seed
    database.exec("create table nulls(doc text not null) strict");
    const insert = database.prepare("insert into nulls(doc) values(?)");
    // eslint-disable-next-line unicorn/no-null -- seeding a stored JSON null
    insert.run(JSON.stringify({ name: "null-value", p: null }));
    insert.run(JSON.stringify({ name: "missing" }));
    insert.run(JSON.stringify({ name: "scalar", p: "red" }));

    // `= NULL` is never true in SQL, so a naive compilation matches nothing
    // eslint-disable-next-line unicorn/no-null -- asking for a stored JSON null
    const { sql, parameters } = compileSqlFilter({ p: null });
    const found = database
      .prepare(
        `select json_extract(doc,'$.name') n from nulls where ${sql} order by n`,
      )
      .all(.../** @type {SQLInputValue[]} */ (parameters))
      .map((row) => String(row.n));

    assert.deepEqual(found, ["missing", "null-value"]);
  });

  /**
   * Run a filter against a throwaway table
   * @param {unknown[]} documents - Documents to seed
   * @param {Record<string, unknown>} filter - Collection API filter
   * @returns {string[]} Names of the matching documents
   */
  const matchesIn = (documents, filter) => {
    const table = `t${Math.random().toString(36).slice(2)}`;
    database.exec(`create table ${table}(doc text not null) strict`);
    const insert = database.prepare(`insert into ${table}(doc) values(?)`);
    for (const document_ of documents) {
      insert.run(JSON.stringify(document_));
    }

    const { sql, parameters } = compileSqlFilter(filter);
    return database
      .prepare(
        `select json_extract(doc,'$.name') n from ${table} where ${sql} order by n`,
      )
      .all(.../** @type {SQLInputValue[]} */ (parameters))
      .map((row) => String(row.n));
  };

  // `_` and `%` are `LIKE` wildcards. `$contains` no longer compiles to `LIKE`,
  // so nothing has to escape them, but the guarantee they stood for — the value
  // is matched as characters, never as a pattern — is the Collection API’s and is
  // still asserted here.
  it("Matches literal _ and % in $contains", () => {
    const documents = [
      { name: "underscore", p: "r_d" },
      { name: "percent", p: "100%" },
      { name: "plain", p: "red" },
    ];
    assert.deepEqual(matchesIn(documents, { p: { $contains: "r_d" } }), [
      "underscore",
    ]);
    assert.deepEqual(matchesIn(documents, { p: { $contains: "%" } }), [
      "percent",
    ]);
  });

  it("Does not let $contains match a number", () => {
    assert.deepEqual(matches({ p: { $contains: "4" } }), []);
  });

  it("Combines several operators on one path as a range", () => {
    assert.deepEqual(matches({ name: { $gte: "m", $lt: "o" } }), [
      "missing",
      "number",
    ]);
    assert.deepEqual(matches({ name: { $gt: "a", $lt: "e" } }), ["array"]);
  });

  it("Refuses operators mixed with plain keys on one path", () => {
    assert.throws(
      () => compileSqlFilter({ p: { $gte: 1, plain: 2 } }),
      /\$gte, plain/,
    );
    assert.throws(
      () => compileSqlFilter({ p: { $gte: 1, $regex: "x" } }),
      /\$regex/,
    );
  });

  it("Still compares a plain object whole", () => {
    assert.deepEqual(
      matchesIn(
        [
          { name: "a", p: { x: 1 } },
          { name: "b", p: { x: 2 } },
        ],
        {
          p: { x: 1 },
        },
      ),
      ["a"],
    );
  });

  it("Refuses an unlisted top-level $ key, naming it", () => {
    assert.throws(
      () => compileSqlFilter({ $and: [{ name: "five" }] }),
      (/** @type {Error} */ error) => {
        assert.match(error.message, /\$and/);
        assert.doesNotMatch(error.message, /whole array/);
        return true;
      },
    );
  });

  it("Refuses a non-array $or and a nested $or", () => {
    assert.throws(() => compileSqlFilter({ $or: 1 }), /\$or/);
    assert.throws(
      () => compileSqlFilter({ $or: [{ $or: [{ name: "a" }] }] }),
      /\$or.*top level/,
    );
  });

  it("Matches $ne null only when the field is present and not null", () => {
    const documents = [
      // eslint-disable-next-line unicorn/no-null -- seeding a stored JSON null
      { name: "null-value", p: null },
      { name: "missing" },
      { name: "scalar", p: "red" },
      { name: "array", p: ["red"] },
    ];
    assert.deepEqual(
      // eslint-disable-next-line unicorn/no-null -- asking for $ne null
      matchesIn(documents, { p: { $ne: null } }),
      ["array", "scalar"],
    );
  });

  it("Refuses a null operand on $in and the ordered comparisons", () => {
    for (const filter of [
      // eslint-disable-next-line unicorn/no-null -- the case under test
      { p: { $in: ["a", null] } },
      // eslint-disable-next-line unicorn/no-null -- the case under test
      { p: { $lt: null } },
      // eslint-disable-next-line unicorn/no-null -- the case under test
      { p: { $gte: null } },
    ]) {
      const [[operator]] = Object.entries(Object.values(filter)[0]);
      assert.throws(
        () => compileSqlFilter(filter),
        (/** @type {Error} */ error) => {
          assert.ok(error.message.includes(operator), error.message);
          assert.match(error.message, /\bp\b/);
          return true;
        },
      );
    }
  });

  it("Refuses an ordered comparison with an array or an object", () => {
    // The Collection API orders strings, numbers and booleans only. Binding
    // anything else failed inside the driver, naming neither operator nor path.
    for (const filter of [
      { p: { $gt: [1] } },
      { p: { $lte: { a: 1 } } },
      { p: { $lt: new Date(0) } },
    ]) {
      const [[operator]] = Object.entries(Object.values(filter)[0]);
      assert.throws(
        () => compileSqlFilter(filter),
        (/** @type {Error} */ error) => {
          assert.ok(error.message.includes(operator), error.message);
          assert.match(error.message, /\bp\b/);
          assert.match(error.message, /Collection API/);
          return true;
        },
      );
    }
  });

  it("Names $in and the path when the operand is not an array", () => {
    assert.throws(
      () => compileSqlFilter({ p: { $in: "red" } }),
      (/** @type {Error} */ error) => {
        assert.match(error.message, /\$in/);
        assert.match(error.message, /\bp\b/);
        return true;
      },
    );
  });

  it("Refuses to compare a whole array, naming the alternatives", () => {
    assert.throws(
      () => compileSqlFilter({ p: ["red", "blue"] }),
      (/** @type {Error} */ error) => {
        assert.match(error.message, /\$in|\$contains/);
        return true;
      },
    );
  });

  it("Refuses an $or element that is not a filter object, naming $or", () => {
    // `undefined` would take the default parameter and match every row
    assert.throws(
      () => compileSqlFilter({ $or: [undefined] }),
      (/** @type {Error} */ error) => {
        assert.match(error.message, /\$or/);
        assert.match(error.message, /filter object/);
        return true;
      },
    );
    // eslint-disable-next-line unicorn/no-null -- the case under test
    assert.throws(() => compileSqlFilter({ $or: [null] }), /\$or/);
    // A string would be split into characters and read as field names
    assert.throws(() => compileSqlFilter({ $or: ["ab"] }), /\$or/);
    assert.throws(() => compileSqlFilter({ $or: [[{ name: "a" }]] }), /\$or/);
  });

  it("Refuses an empty $or rather than emitting invalid SQL", () => {
    assert.throws(() => compileSqlFilter({ $or: [] }), /at least one clause/);
  });

  it("Refuses a path that would break the SQL statement", () => {
    assert.throws(() => jsonPath("properties.it's"), /single quote/);
  });
});
