import { typeName } from "./storable.js";

/**
 * Comparison operators that map to a scalar SQL comparison
 *
 * `json_extract` returns the value itself, so these compare directly — but
 * the Collection API matches an ordered comparison only against a value of
 * the operand’s own type: `{$lt: "zzz"}` never matches a number. SQLite has a
 * single order across all types (INTEGER before TEXT), so an unguarded
 * `7 < 'zzz'` is true. `getCursor` relies on the rule: on a bounded page it
 * replaces its `{$type: "string"}` guard with the comparison, and the type
 * rule alone drops a uid that is not a string. `typeBracket` enforces it.
 */
const COMPARISONS = { $lt: "<", $lte: "<=", $gt: ">", $gte: ">=" };

/**
 * A value’s JSON type, written so the planner cannot answer it from an index
 *
 * `createIndex` declares an index on each key’s `json_type` for equality,
 * which needs it. A *type guard* is different: it holds for nearly every row,
 * but SQLite has no statistics to know that and prefers the equality on the
 * type index over a range on the value index. A page then sorted every
 * match, 16 ms over 50 000 documents against 0.009 ms reading the value index
 * in order. The unary plus changes no value, but the term no longer matches
 * the indexed expression, so the value index is the only one left to use.
 * @param {string} target - SQLite JSON path
 * @returns {string} SQL expression
 */
const unindexedType = (target) => `+json_type(doc, '${target}')`;

/**
 * A guard restricting an ordered comparison to the operand’s own JSON type
 *
 * A missing value needs no guard: `json_extract` yields NULL and every SQL
 * comparison against NULL is NULL, which `WHERE` treats as no match, as a
 * missing value should. Only a *present* value of another type has to be
 * excluded.
 * @param {string} target - SQLite JSON path
 * @param {unknown} operand - Value being compared against
 * @returns {string|undefined} SQL guard, or undefined when the Collection API does
 *   not define an ordered comparison for the operand’s type
 */
const typeBracket = (target, operand) => {
  // A guard, so kept off the type index
  const type = unindexedType(target);
  switch (typeof operand) {
    case "string": {
      return `${type} = 'text'`;
    }

    case "number": {
      return `${type} IN ('integer', 'real')`;
    }

    case "boolean": {
      return `${type} IN ('true', 'false')`;
    }

    default: {
      return undefined;
    }
  }
};

/**
 * Register the SQL functions the compiled filters call
 *
 * `contains_ci` implements the Collection API’s `$contains`: a literal,
 * case-insensitive substring match. SQLite’s `LIKE` folds ASCII only, so
 * `école` would not match `ÉCOLE`, and no pragma or collation changes that
 * without ICU.
 *
 * Case-insensitive needs one definition, and this uses JavaScript’s:
 * `RegExp.escape(value)` with the `i` flag, so any adapter written in
 * JavaScript can fold case the same way by construction rather than by
 * assertion. Lower-casing both sides is not equivalent:
 * `String.prototype.toLowerCase` applies Unicode’s final-sigma rule, so
 * `"ΟΔΟΣ".toLowerCase()` ends in `ς` and a needle of `σ` stops matching,
 * where the `i` flag matches either sigma.
 * Escaping keeps the value matched as characters, never as a pattern, and a
 * non-text value matches nothing, as under the regular expression.
 *
 * The pattern is cached for the needle last seen: SQLite calls this once per
 * candidate row with the same needle, and a filter is a full scan.
 *
 * It lives beside the compiler that emits the call so the two cannot drift,
 * and is exported so a test exercising a compiled filter runs the same
 * function the backend does. `function` is available from Node 22.13, below
 * this package’s 24.17 floor.
 * @param {import("node:sqlite").DatabaseSync} database - Open database
 * @returns {void}
 */
export const registerSqlFunctions = (database) => {
  /**
   * @type {string|undefined}
   */
  let cachedNeedle;
  /**
   * @type {RegExp}
   */
  let cachedPattern;

  database.function(
    "contains_ci",
    { deterministic: true },
    (haystack, needle) => {
      if (typeof haystack !== "string") {
        return 0;
      }

      const term = String(needle);
      if (term !== cachedNeedle) {
        cachedNeedle = term;
        cachedPattern = new RegExp(RegExp.escape(term), "i");
      }

      return cachedPattern.test(haystack) ? 1 : 0;
    },
  );
};

/**
 * Turn a dotted document path into a SQLite JSON path
 *
 * A segment that is not a bare word is quoted, so `properties.post-type`
 * becomes `$.properties."post-type"` rather than silently failing to match.
 * @param {string} path - Dotted path
 * @returns {string} SQLite JSON path
 */
export const jsonPath = (path) => {
  // The result is interpolated into a SQL string literal, so a segment holding
  // a quote would end that literal and break the statement — verified: a path
  // containing `'` is a syntax error. Paths come from call sites rather than
  // from requests, but a guard here costs one line and the alternative is a
  // failure mode that looks like a typo.
  if (path.includes("'")) {
    throw new Error(
      `A document path may not contain a single quote: ${JSON.stringify(path)}.`,
    );
  }

  return `$.${path
    .split(".")
    .map((segment) =>
      /^\w+$/.test(segment)
        ? segment
        : `"${segment.replaceAll('"', String.raw`\"`)}"`,
    )
    .join(".")}`;
};

/**
 * Compile one `path: value` clause
 * @param {string} path - Document path
 * @param {unknown} value - Collection API filter value
 * @returns {{sql: string, parameters: unknown[]}} Clause and its parameters
 */
const compileClause = (path, value) => {
  const target = jsonPath(path);

  // `= NULL` is never true in SQL, so comparing a null through `json_each`
  // matches nothing — verified. A caller asking for `null` means “no value”,
  // so a stored null and a missing field both match.
  if (value === null) {
    return {
      sql: `(json_type(doc, '${target}') IS NULL OR json_type(doc, '${target}') = 'null')`,
      parameters: [],
    };
  }

  if (Array.isArray(value)) {
    // A bound array throws `Unknown named parameter '0'` — verified. The
    // Collection API defines no whole-array equality and no call site wants
    // one; guessing at a comparison (minified JSON text? key order?) is how a
    // backend diverges silently. Refuse it and name the alternatives.
    throw new TypeError(
      `This database cannot compare a whole array at ‘${path}’. Use $in to match any of several values, or $contains to match within one.`,
    );
  }

  // `json_each` over a scalar yields that scalar as one row and over a missing
  // path yields none, so one expression covers both halves of the Collection API’s
  // overloaded operators: equality is also containment, and `$ne` is also
  // non-containment.
  //
  // It yields an *object’s* member values too, which the Collection API does not ask
  // for — containment is the array rule, and the grammar says an object does
  // not match a scalar. Objects are excluded rather than arrays required, so a
  // scalar keeps covering both halves in the one expression. Without this,
  // `{who: "ann"}` matched a stored `{name: "ann"}`, and `$ne` excluded that
  // document because one member matched; the grammar allows neither.
  /**
   * @param {string} predicate - Condition on `value`
   * @returns {string} EXISTS expression
   */
  const exists = (predicate) =>
    `EXISTS (SELECT 1 FROM json_each(doc, '${target}') WHERE json_type(doc, '${target}') != 'object' AND ${predicate})`;

  /**
   * Match the stored scalar, or an element of the stored array
   *
   * The same overloaded meaning as `exists`, written so that each branch can
   * use an index: a comparison against the extracted value, or — only for a
   * stored array — a search of its elements. SQLite's OR optimisation needs
   * every branch indexable, and `createIndex` declares an index on the stored
   * type for exactly this, so the plan becomes `MULTI-INDEX OR` instead of a
   * table scan. An object matches neither branch, as the grammar requires.
   *
   * Each `?` appears in both branches, so a caller passes its parameters twice.
   * @param {string} stored - Condition on the stored value
   * @param {string} predicate - Condition on an element, named `value`
   * @returns {string} SQL expression
   */
  const scalarOrElement = (stored, predicate) =>
    `(${stored} OR (json_type(doc, '${target}') = 'array' AND EXISTS (SELECT 1 FROM json_each(doc, '${target}') WHERE ${predicate})))`;

  /**
   * Conditions matching any of `values`, by JSON type as well as by value
   *
   * SQLite has no boolean: `json_extract` reads `true` as 1, so a bare
   * comparison matched `true` and `1` alike, and `node:sqlite` before Node 26
   * refuses to bind a boolean at all. A boolean is matched by its JSON type
   * instead, never bound, and every other value is kept from matching one.
   * The type condition is what `createIndex`’s companion index covers.
   * @param {unknown[]} values - Scalars to match
   * @returns {{stored: string, element: string, parameters: unknown[]}} Condition on the stored value, condition on an element (`value` and `type` from `json_each`), and the values each binds
   */
  const matchAny = (values) => {
    const bound = values.filter((each) => typeof each !== "boolean");
    const booleans = [
      ...new Set(values.filter((each) => typeof each === "boolean")),
    ];
    const placeholders = bound.map(() => "?").join(", ");
    const type = `json_type(doc, '${target}')`;

    const stored = booleans.map((each) => `${type} = '${each}'`);
    const element = booleans.map((each) => `type = '${each}'`);
    if (bound.length > 0) {
      stored.unshift(
        `(json_extract(doc, '${target}') IN (${placeholders}) AND ${type} NOT IN ('true', 'false'))`,
      );
      element.unshift(
        `(value IN (${placeholders}) AND type NOT IN ('true', 'false'))`,
      );
    }

    return {
      stored: stored.join(" OR "),
      element: `(${element.join(" OR ")})`,
      parameters: bound,
    };
  };

  if (typeof value !== "object") {
    const match = matchAny([value]);
    return {
      sql: scalarOrElement(match.stored, match.element),
      parameters: [...match.parameters, ...match.parameters],
    };
  }

  const entries = Object.entries(/** @type {object} */ (value));

  if (entries.length === 0) {
    // `{path: {}}` is an empty object compared whole, not an operator
    return {
      sql: `json_extract(doc, '${target}') = json(?)`,
      parameters: ["{}"],
    };
  }

  const [operator, operand] = entries[0];

  const operatorKeys = entries
    .map(([key]) => key)
    .filter((key) => key.startsWith("$"));

  if (operatorKeys.length > 0 && entries.length > 1) {
    // Operators and plain keys together are malformed; falling through to
    // whole-object equality would match nothing, silently.
    if (operatorKeys.length !== entries.length) {
      throw new Error(
        `This database cannot mix operators and plain keys at ‘${path}’: ${entries.map(([key]) => key).join(", ")}.`,
      );
    }

    // Several operators are a range (`$gte` with `$lt`): each is its own
    // clause on the path, all of which must hold.
    const clauses = entries.map(([key, operand_]) =>
      compileClause(path, { [key]: operand_ }),
    );
    return {
      sql: clauses.map((clause) => `(${clause.sql})`).join(" AND "),
      parameters: clauses.flatMap((clause) => clause.parameters),
    };
  }

  if (operatorKeys.length === 0) {
    // A plain object compared whole: JSON equality on the extracted value
    return {
      sql: `json_extract(doc, '${target}') = json(?)`,
      parameters: [JSON.stringify(value)],
    };
  }

  switch (operator) {
    case "$in": {
      if (!Array.isArray(operand)) {
        throw new TypeError(
          `The $in operator at ‘${path}’ needs an array of values.`,
        );
      }

      const list = /** @type {unknown[]} */ (operand);
      // eslint-disable-next-line unicorn/no-null -- the Collection API excludes null
      if (list.includes(null)) {
        throw new TypeError(
          `The $in operator at ‘${path}’ cannot contain null; the Collection API does not define it.`,
        );
      }

      if (list.length === 0) {
        return { sql: "0", parameters: [] };
      }

      const match = matchAny(list);
      return {
        sql: scalarOrElement(match.stored, match.element),
        parameters: [...match.parameters, ...match.parameters],
      };
    }

    case "$ne": {
      // `value = NULL` is never true, so `NOT EXISTS` would match every row.
      // `$ne: null` is the inverse of matching `null`: present and not null.
      if (operand === null) {
        return {
          sql: `(json_type(doc, '${target}') IS NOT NULL AND json_type(doc, '${target}') != 'null')`,
          parameters: [],
        };
      }

      const match = matchAny([operand]);
      return {
        sql: `NOT ${exists(match.element)}`,
        parameters: match.parameters,
      };
    }

    case "$contains": {
      // `contains_ci` is registered on every connection by `openSqliteDatabase`
      // and folds case as JavaScript’s `i` flag does, for every alphabet
      // rather than ASCII alone. It compares characters, so the value is never
      // read as a pattern and needs no escaping; a non-text value matches
      // nothing, as under the regular expression.
      return {
        sql: exists("contains_ci(value, ?)"),
        parameters: [String(operand)],
      };
    }

    case "$exists": {
      return {
        sql: operand
          ? `json_type(doc, '${target}') IS NOT NULL`
          : `json_type(doc, '${target}') IS NULL`,
        parameters: [],
      };
    }

    case "$type": {
      if (operand !== "string") {
        throw new Error(
          `This database cannot test for the type ${JSON.stringify(operand)} at ‘${path}’. The Collection API specifies only "string".`,
        );
      }

      // A guard, so kept off the type index: `getCursor()` lists its first
      // page with this alone
      return { sql: `${unindexedType(target)} = 'text'`, parameters: [] };
    }

    default: {
      if (Object.hasOwn(COMPARISONS, operator)) {
        const bracket = typeBracket(target, operand);
        if (!bracket) {
          throw new TypeError(
            `The ${operator} operator at ‘${path}’ cannot compare with ${typeName(operand)}; the Collection API orders only strings, numbers and booleans.`,
          );
        }

        const comparison = `json_extract(doc, '${target}') ${COMPARISONS[/** @type {keyof typeof COMPARISONS} */ (operator)]} ?`;

        return {
          sql: `(${bracket} AND ${comparison})`,
          // The bracket keeps a boolean to booleans, which `json_extract`
          // reads as 1 and 0; bind that, as Node 24 cannot bind a boolean
          parameters: [
            typeof operand === "boolean" ? Number(operand) : operand,
          ],
        };
      }

      throw new Error(
        `This database cannot compile the operator ${operator} at ‘${path}’. It is not part of the Collection API, so the query would not be portable; use the collection’s \`native\` handle if this backend’s own API is required.`,
      );
    }
  }
};

/**
 * Compile a Collection API filter into a SQL `WHERE` fragment
 *
 * Returns `1` for an empty filter, so callers can always interpolate it after
 * `WHERE` without a special case.
 * @param {Record<string, unknown>} [filter] - Collection API filter
 * @param {boolean} [isNested] - Inside an `$or`, where `$or` is not allowed
 * @returns {{sql: string, parameters: unknown[]}} Fragment and its parameters
 */
export const compileSqlFilter = (filter = {}, isNested = false) => {
  /**
   * @type {string[]}
   */
  const clauses = [];
  /**
   * @type {unknown[]}
   */
  const parameters = [];

  for (const [path, value] of Object.entries(filter)) {
    if (path.startsWith("$")) {
      if (path !== "$or") {
        throw new Error(
          `This database cannot compile the operator ${path}. It is not part of the Collection API.`,
        );
      }

      if (isNested) {
        throw new Error("The $or operator is only valid at the top level.");
      }

      if (!Array.isArray(value)) {
        throw new TypeError("The $or operator needs an array of filters.");
      }

      // An empty `$or` would compile to `()`, a SQL syntax error — verified.
      // The Collection API gives it no meaning, so refuse it rather than
      // invent one here.
      if (value.length === 0) {
        throw new Error(
          "An $or filter must hold at least one clause; an empty one has no meaning.",
        );
      }

      // A default parameter turns `undefined` into `{}`, which compiles to `1`
      // and matches every row; `Object.entries` of a string yields its
      // characters as field names. Both would be silently wrong, so refuse
      // anything that is not a plain object before it reaches the recursion.
      for (const each of value) {
        if (typeof each !== "object" || each === null || Array.isArray(each)) {
          throw new TypeError(
            "Each element of an $or filter must be a filter object, not null, undefined, an array or a primitive.",
          );
        }
      }

      const compiled = value.map((each) => compileSqlFilter(each, true));
      clauses.push(`(${compiled.map((each) => each.sql).join(" OR ")})`);
      parameters.push(...compiled.flatMap((each) => each.parameters));
      continue;
    }

    const clause = compileClause(path, value);
    clauses.push(clause.sql);
    parameters.push(...clause.parameters);
  }

  return {
    sql: clauses.length > 0 ? clauses.join(" AND ") : "1",
    parameters,
  };
};
