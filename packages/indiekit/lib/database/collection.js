/* eslint-disable jsdoc/reject-any-type -- a document’s keys are the caller’s, not the Collection API’s; `unknown` would make every caller cast before reading one */
/**
 * A stored document
 *
 * Every backend stores and returns plain objects; what the keys mean is the
 * caller’s business, not the Collection API’s.
 * @typedef {Record<string, any>} Document
 */
/* eslint-enable jsdoc/reject-any-type */

/**
 * Options for an update
 * @typedef {object} UpdateOptions
 * @property {boolean} [upsert] - Insert a document when the filter matches none
 */

/**
 * Options for an update that returns the document
 * @typedef {UpdateOptions & {returnDocument?: "before"|"after"}} FindOneAndUpdateOptions
 */

/**
 * Options for an index
 *
 * Naming one does not promise every backend can honour it: as with `upsert`,
 * a backend that cannot refuses it rather than ignoring it.
 * @typedef {object} CreateIndexesOptions
 * @property {boolean} [unique] - Reject a document that repeats an indexed value
 * @property {Record<string, unknown>} [partialFilterExpression] - Index only the documents this filter matches
 * @property {number} [expireAfterSeconds] - Remove a document this long after its indexed date
 * @property {boolean} [sparse] - Index only the documents that have the indexed keys
 */

/**
 * A lazy result cursor, as every backend must provide it
 *
 * Only these members are the Collection API, plus async iteration
 * (`[Symbol.asyncIterator]()`, yielding documents), which JSDoc cannot declare
 * as a property. Typing it as the driver’s own
 * `FindCursor` would promise a surface no other backend could satisfy.
 * @typedef {object} Cursor
 * @property {() => Promise<Document[]>} toArray - Resolve to every matching document
 * @property {(sort: Record<string, 1|-1>) => Cursor} sort - Order the results
 * @property {(limit: number) => Cursor} limit - Cap the number of results
 */

/**
 * A database collection, as every backend must provide it
 *
 * The global `Collection` alias in `typings/indiekit/index.d.ts` does not
 * point here yet: doing so type-checks every call site, which is a deliberate
 * follow-up change rather than part of this one.
 *
 * The method names are MongoDB’s, because they are the vocabulary plug-ins
 * already use; the *grammar* they accept is the Collection API, not the driver’s.
 * `aggregate` and `distinct` are absent by design: a caller reaching for one
 * fails here rather than on a backend that has no equivalent. So is
 * `bulkWrite`: its operations are the driver’s own grammar, and a caller that
 * wants many writes can make them one at a time.
 * `find()` also takes `{ limit, sort }` as its `options`, which is how the
 * paging helper passes them rather than through the cursor; an adapter must
 * honour both forms.
 * @typedef {object} Collection
 * @property {string} collectionName - Name of the collection
 * @property {unknown} native - Backend’s own collection, for operations the Collection API does not cover. Deliberately `unknown`: every backend returns something different, so the caller must cast it, which ties them to one backend and forfeits portability
 * @property {(filter?: Record<string, unknown>, options?: object) => Cursor} find - Find documents
 * @property {(filter?: Record<string, unknown>, options?: object) => Promise<Document|null>} findOne - Find one document
 * @property {(document: object) => Promise<unknown>} insertOne - Insert one document
 * @property {(documents: object[]) => Promise<unknown>} insertMany - Insert documents
 * @property {(filter: Record<string, unknown>, replacement: object, options?: object) => Promise<unknown>} replaceOne - Replace one document
 * @property {(filter: Record<string, unknown>, update: object, options?: UpdateOptions) => Promise<{modifiedCount: number}>} updateOne - Update one document
 * @property {(filter: Record<string, unknown>, update: object, options?: UpdateOptions) => Promise<{modifiedCount: number}>} updateMany - Update documents
 * @property {(filter: Record<string, unknown>, update: object, options?: FindOneAndUpdateOptions) => Promise<Document|null>} findOneAndUpdate - Update one document and return it
 * @property {(filter: Record<string, unknown>) => Promise<{deletedCount: number}>} deleteOne - Delete one document
 * @property {(filter: Record<string, unknown>) => Promise<{deletedCount: number}>} deleteMany - Delete documents
 * @property {(filter?: Record<string, unknown>) => Promise<number>} countDocuments - Count documents
 * @property {(options: {path: string, start: Date, end: Date, filter?: Record<string, unknown>}) => Promise<number>} countInDateRange - Count documents whose stored date falls in a range
 * @property {(key: Record<string, 1|-1>, options?: CreateIndexesOptions) => Promise<string>} createIndex - Create an index
 * @property {(key: Record<string, 1|-1>) => Promise<void>} dropIndex - Drop the index a key declared. Named by key rather than by index name, which every backend spells its own way. Dropping an index removes no documents
 */

/**
 * A database, as every backend must provide it
 * @typedef {object} Database
 * @property {(name: string) => Collection} collection - Get a collection by name
 * @property {unknown} native - Backend’s own database handle (the driver’s `Db` for MongoDB, `DatabaseSync` for SQLite); the caller must cast it
 */

export {};
