import { compileFilter } from "./filter.js";

/**
 * MongoDB names an index after its key unless a name is given, so a release
 * that changes an index’s options asks for an index whose name is taken. The
 * server reports that as a name conflict, not as anything about the options.
 */
const INDEX_KEY_SPECS_CONFLICT = 86;

/**
 * Whether an error is the database refusing to change an existing index
 * @param {unknown} error - Thrown value
 * @returns {boolean} An index with this key exists with different options
 */
const isIndexKeySpecsConflict = (error) =>
  error instanceof Error &&
  /** @type {{code?: unknown}} */ (error).code === INDEX_KEY_SPECS_CONFLICT;

/**
 * Wrap a MongoDB collection as a Collection API collection
 *
 * Every filter passes through `compileFilter`, and only the Collection API’s
 * operations are exposed: `aggregate` and `distinct` are deliberately absent,
 * so a caller reaching for them fails here rather than on a backend that has
 * no equivalent. `find` returns the driver’s own cursor, which already answers
 * `sort`, `limit` and `toArray`.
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

    updateOne: (filter, update) =>
      collection.updateOne(compileFilter(filter), update),

    updateMany: (filter, update) =>
      collection.updateMany(compileFilter(filter), update),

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
      // be read out of the count, where `$toDate` would fail the whole query.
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

    createIndex: async (key, options = {}) => {
      // A unique index constrains only the documents that have every indexed
      // field. MongoDB indexes a missing field as null, so say so explicitly.
      const indexOptions = options.unique
        ? {
            ...options,
            partialFilterExpression: Object.fromEntries(
              Object.keys(key).map((path) => [path, { $exists: true }]),
            ),
          }
        : options;

      try {
        return await collection.createIndex(key, indexOptions);
      } catch (error) {
        if (!isIndexKeySpecsConflict(error)) {
          throw error;
        }

        // Nothing else reconciles an index whose options have changed, and
        // indexes are created before the server listens, so leaving the
        // conflict would stop an upgraded deployment from starting at all.
        // Dropping an index removes no documents, and the collection is not
        // yet being served.
        //
        // The driver types `dropIndex` as an index name, but the server’s
        // `dropIndexes` takes a key pattern too.
        await collection.dropIndex(
          /** @type {string} */ (/** @type {unknown} */ (key)),
        );

        return collection.createIndex(key, indexOptions);
      }
    },
  };

  return wrapped;
};
