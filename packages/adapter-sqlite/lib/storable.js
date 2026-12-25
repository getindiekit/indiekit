/**
 * Name a value’s type for an error message
 * @param {unknown} value - Value
 * @returns {string} Constructor name, or the primitive type
 */
export const typeName = (value) =>
  value === null
    ? "null"
    : (/** @type {object} */ (value)?.constructor?.name ?? typeof value);

/**
 * Assert a document holds only values JSON can round-trip
 *
 * The Collection API stores documents as plain JSON and dates as ISO 8601 strings.
 * A backend that serialises to JSON cannot honour anything else: a `Date`
 * written here returns as a string, so a caller that reads it back and calls
 * `toISOString()` fails far from the cause. Throwing on write names the path
 * while the offending value is still in hand.
 * @param {unknown} document_ - Document to store
 * @returns {void}
 * @throws {TypeError} If a value cannot be stored
 */
export const assertStorable = (document_) => {
  /**
   * @param {unknown} value - Value to check
   * @param {string} path - Path walked so far, for the error message
   * @param {WeakSet<object>} seen - Objects on the current walk, to catch cycles
   * @returns {void}
   */
  const walk = (value, path, seen) => {
    if (value === undefined) {
      throw new TypeError(
        `Cannot store undefined at ‘${path}’: JSON drops it silently. Omit the property instead.`,
      );
    }

    if (value === null || typeof value !== "object") {
      if (
        typeof value === "bigint" ||
        typeof value === "function" ||
        typeof value === "symbol"
      ) {
        throw new TypeError(
          `Cannot store a ${typeName(value)} at ‘${path}’: the Collection API stores plain JSON values.`,
        );
      }

      // -0 is accepted: JSON drops its sign, but -0 === 0 and nothing tells them apart
      if (typeof value === "number" && !Number.isFinite(value)) {
        throw new TypeError(
          `Cannot store ${value} at ‘${path}’: JSON stores a non-finite number as null.`,
        );
      }

      return;
    }

    if (seen.has(value)) {
      throw new TypeError(`Cannot store a circular reference at ‘${path}’.`);
    }

    if (Array.isArray(value)) {
      seen.add(value);

      for (const [index, item] of value.entries()) {
        walk(item, `${path}[${index}]`, seen);
      }

      seen.delete(value);
      return;
    }

    const prototype = Object.getPrototypeOf(value);

    if (prototype !== null && prototype !== Object.prototype) {
      const name = typeName(value);
      const advice =
        name === "Date"
          ? " Dates are stored as ISO 8601 strings, so call toISOString() first."
          : " The Collection API stores plain JSON values.";

      throw new TypeError(`Cannot store a ${name} at ‘${path}’:${advice}`);
    }

    seen.add(value);

    for (const [key, item] of Object.entries(value)) {
      walk(item, path ? `${path}.${key}` : key, seen);
    }

    seen.delete(value);
  };

  walk(document_, "", new WeakSet());
};
