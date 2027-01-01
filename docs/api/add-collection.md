---
outline: deep
---

# `Indiekit.addCollection`

This method enables plug-ins to add a new collection to the database for storing data, and to declare the indexes it needs. The collection is provided by the configured [database adapter](../plugins/adapters/index.md).

## Syntax

```js
new Indiekit.addCollection(name, indexes);
```

## Constructor

`name`
: Collection name. This cannot share the name of a collection added by another plug-in. Indiekit currently adds 2 collections: `posts` and `media`.

`indexes`
: An array of indexes to create on the collection, each an object with a `key` and any options `createIndex` accepts, such as `unique`. _Optional_. Indiekit creates them once it has connected to the database and before serving requests.

## Example

```js
Indiekit.addCollection("microsub_items", [
  { key: { channel: 1, id: 1 }, unique: true },
  { key: { channel: 1, url: 1 } },
]);
```

## The Collection API

A plug-in gets its collection from `application.collections.get(name)`. Every database adapter provides the operations below, so a plug-in that uses only these works with any adapter.

| Operation                                       | Result                                          |
| :---------------------------------------------- | :---------------------------------------------- |
| `find(filter, options)`                         | A cursor with `toArray()`, `sort()` and `limit()` |
| `findOne(filter, options)`                      | A document, or `null`                           |
| `insertOne(document)`, `insertMany(documents)`  | Insert documents                                |
| `replaceOne(filter, replacement, options)`      | Replace one document                            |
| `updateOne(filter, update)`                     | `{ modifiedCount }`                             |
| `updateMany(filter, update)`                    | `{ modifiedCount }`                             |
| `findOneAndUpdate(filter, update, options)`     | A document, or `null`                           |
| `deleteOne(filter)`, `deleteMany(filter)`       | `{ deletedCount }`                              |
| `countDocuments(filter)`                        | A number                                        |
| `countInDateRange({ path, start, end, filter })` | A number                                       |
| `createIndex(key, options)`                     | The index name                                  |

### Filter grammar

A filter is an object whose keys are dotted paths, such as `"properties.name"`.

- A plain value matches by equality. Against an array field it matches if the array contains the value. It does not match the members of an object.
- `null` matches a field that is missing or holds null, and `{ $ne: null }` matches one that holds any other value. A stored null counts as present for `$exists`. What `null` matches inside an array is not part of the Collection API, and `$in` does not take `null`.
- Operators: `$ne`, `$in`, `$gt`, `$gte`, `$lt`, `$lte`, `$exists` and `$type` (`"string"`). Several operators on one path are combined with AND.
- An ordered comparison takes a string, a number or a boolean, and only matches values of the operand’s type: `{ $lt: "zzz" }` never matches a number.
- Ordered comparisons, `$type` and sorting are defined for a field that holds a single value. What they do with an array field is not part of the Collection API; to match inside an array, use a plain value or `$in`.
- `$contains` is a literal, case-insensitive substring match. The value is characters, never a pattern. It also matches inside an array.
- `$or` takes an array of filters at the top level.

For example, to find notes and articles in the `indieweb` category, or whose title mentions it, that have not been deleted:

```js
const posts = await collection
  .find({
    "properties.post-type": { $in: ["note", "article"] },
    "properties.deleted": { $exists: false },
    $or: [
      { "properties.category": "indieweb" },
      { "properties.name": { $contains: "indieweb" } },
    ],
  })
  .toArray();
```

### Update grammar

`$set` (including dotted paths), `$addToSet` and `$pull`. One update may use several of them:

```js
await collection.updateOne(
  { "properties.uid": uid },
  {
    $set: { "properties.updated": new Date().toISOString() },
    $addToSet: { "properties.category": "indieweb" },
    $pull: { "properties.syndication": removedUrl },
  },
);
```

### `replaceOne()` options

Set `upsert` to `true` to insert the document if none matches the filter.

### `findOneAndUpdate()` options

Returns the document as it was before the update. Set `returnDocument` to `"after"` to return the updated document instead:

```js
const post = await collection.findOneAndUpdate(
  { "properties.uid": uid },
  { $set: { "properties.name": "New title" } },
  { returnDocument: "after" },
);
```

### `countInDateRange`

Counts documents whose stored date falls in the half-open range `start` (inclusive) to `end` (exclusive). The stored value is an ISO 8601 string, which may carry any offset; it is compared as an instant to the `Date` boundaries. A value that cannot be read as a date is left out of the count. `filter` confines the count.

```js
const count = await collection.countInDateRange({
  path: "properties.published",
  start: new Date("2026-10-10T00:00:00+02:00"),
  end: new Date("2026-10-11T00:00:00+02:00"),
  filter: { "properties.post-type": "note" },
});
```

### `find()` options

`options` may carry `sort` and `limit`. They do the same as calling `.sort()` and `.limit()` on the cursor, so these two return the same 10 notes, newest first:

```js
const options = { sort: { "properties.published": -1 }, limit: 10 };
const notes = await collection.find({ "properties.post-type": "note" }, options).toArray();

const same = await collection
  .find({ "properties.post-type": "note" })
  .sort({ "properties.published": -1 })
  .limit(10)
  .toArray();
```

Indiekit’s own paging uses the first form, so an adapter must support both.

`findOne()` options may carry `sort`, which picks the first document in that order. Any other option is not part of the Collection API, and an adapter that cannot honour one refuses it rather than ignoring it.

### `native`

`collection.native` and `database.native` return the backend’s own object, such as the MongoDB driver’s `Collection`. Use it for an operation the Collection API doesn’t cover. Doing so ties your plug-in to that backend.

A member the Collection API doesn’t define is absent: `collection.aggregate` is `undefined`, whichever adapter is in use. Reach the operation through `native` instead.

For example, to count posts of each type with MongoDB’s aggregation pipeline:

```js
const totals = await collection.native
  .aggregate([{ $group: { _id: "$properties.post-type", total: { $sum: 1 } } }])
  .toArray();
```
