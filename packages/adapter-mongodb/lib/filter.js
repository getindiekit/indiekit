/**
 * Does a filter value hold the Collection API’s `$contains` operator?
 * @param {unknown} value - Filter value
 * @returns {value is {$contains: unknown}} Value holds `$contains`
 */
const isContains = (value) =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  Object.hasOwn(value, "$contains");

/**
 * Compile a Collection API filter into a MongoDB query document
 *
 * Every operator the Collection API defines is MongoDB’s own, with one exception.
 * `$contains` is a literal, case-insensitive substring match: the value is
 * escaped, so what is searched for is the characters given and never a pattern
 * they happen to spell. Anything else is passed through, which is why this
 * backend’s compiler is small — the Collection API was written to its strengths.
 *
 * The grammar admits several operators on one path, combined with AND, so
 * `$contains` is rewritten in place rather than replacing the object it sits
 * in: a bare `RegExp` as the whole value would discard every sibling operator
 * silently. `$regex` takes the same pattern and composes with them.
 * @param {Record<string, unknown>} [filter] - Collection API filter
 * @returns {Record<string, unknown>} MongoDB query document
 */
export const compileFilter = (filter = {}) => {
  /**
   * @type {Record<string, unknown>}
   */
  const query = {};

  for (const [path, value] of Object.entries(filter)) {
    if (path === "$or" && Array.isArray(value)) {
      query.$or = value.map((each) => compileFilter(each));
      continue;
    }

    if (!isContains(value)) {
      query[path] = value;
      continue;
    }

    const { $contains: substring, ...siblings } = value;
    const pattern = new RegExp(RegExp.escape(String(substring)), "i");

    // Alone, the pattern is the whole value — the shape this compiler has
    // always emitted. Beside another operator it has to be an operator too.
    query[path] =
      Object.keys(siblings).length > 0
        ? { $regex: pattern, ...siblings }
        : pattern;
  }

  return query;
};
