import { compileFilter } from "./filter.js";

/**
 * Wrap a MongoDB collection as a Collection API collection
 *
 * Every filter passes through `compileFilter`, and only the Collection API’s
 * operations are exposed: `aggregate` and `distinct` are deliberately absent,
 * so a caller reaching for them fails here rather than on a backend that has
 * no equivalent. `find` returns the driver’s own cursor, which already answers
 * `sort`, `limit`, `toArray` and async iteration.
 * @param {import("mongodb").Collection} collection - MongoDB collection
 * @returns {Collection} Collection API collection
 */
export const createMongodbCollection = (collection) => {
  /**
   * @type {Collection}
   */
  const wrapped = {
    get collectionName() {
      return collection.collectionName;
    },

    /**
     * The backend’s own collection, unchanged. This is the sanctioned way to use
     * an operation the Collection API does not cover, such as full-text search or an
     * aggregation pipeline. Reaching for it ties the caller to one backend and
     * forfeits portability, and the Collection API promises nothing about what it
     * returns beyond “whatever this backend’s own API is”.
     * @returns {unknown} The driver’s collection
     */
    get native() {
      return collection;
    },

    find: (filter, options) => collection.find(compileFilter(filter), options),

    findOne: (filter, options) =>
      collection.findOne(compileFilter(filter), options),

    insertOne: (document_) => collection.insertOne(document_),

    insertMany: (documents) => collection.insertMany(documents),

    replaceOne: (filter, replacement, options) =>
      collection.replaceOne(compileFilter(filter), replacement, options),

    updateOne: (filter, update, options) =>
      collection.updateOne(compileFilter(filter), update, options),

    updateMany: (filter, update, options) =>
      collection.updateMany(compileFilter(filter), update, options),

    findOneAndUpdate: (filter, update, options = {}) =>
      collection.findOneAndUpdate(compileFilter(filter), update, options),

    deleteOne: (filter) => collection.deleteOne(compileFilter(filter)),

    deleteMany: (filter) => collection.deleteMany(compileFilter(filter)),

    countDocuments: (filter) =>
      collection.countDocuments(compileFilter(filter)),

    countInDateRange: ({ path, start, end, filter }) => {
      // The stored value is an ISO 8601 string carrying an offset, so it is cast
      // to an instant before being compared to boundaries the caller computed in
      // the publication’s time zone. `onError: null` leaves a value that cannot
      // be read out of the count, where `$toDate` failed the whole query over one
      // unreadable date — the form `51ec4152` arrived at for the callers this
      // replaced, kept here now that the operation lives behind the Collection API.
      const value = {
        $convert: {
          input: `$${path}`,
          to: "date",
          // eslint-disable-next-line unicorn/no-null -- MongoDB needs null
          onError: null,
        },
      };

      return collection.countDocuments({
        ...compileFilter(filter),
        $expr: { $and: [{ $gte: [value, start] }, { $lt: [value, end] }] },
      });
    },

    createIndex: (key, options) => collection.createIndex(key, options),

    dropIndex: async (key) => {
      // The driver types this as an index name, but the server’s `dropIndexes`
      // takes a key pattern too, which is what the Collection API names an index by
      await collection.dropIndex(
        /** @type {string} */ (/** @type {unknown} */ (key)),
      );
    },
  };

  return wrapped;
};

/**
 * @import { Collection } from "@indiekit/indiekit/lib/database/collection.js"
 */
