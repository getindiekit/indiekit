import { strict as assert } from "node:assert";
import { after, before, describe, it } from "node:test";

import { testDatabase } from "@indiekit-test/database";

import { createMongodbCollection } from "../../lib/collection.js";

const { client, database, mongoServer } = await testDatabase();

describe("adapter-mongodb/lib/collection", () => {
  const items = createMongodbCollection(database.collection("test-items"));

  before(async () => {
    await items.insertMany([
      {
        properties: {
          name: "Hello a.b",
          "post-status": "published",
          category: ["red", "a.b blue"],
        },
      },
      { properties: { name: "Nothing", "post-status": "draft" } },
    ]);
  });

  after(async () => {
    await client.close();
    await mongoServer.stop();
  });

  it("Reports the name of the collection it wraps", () => {
    assert.equal(items.collectionName, "test-items");
  });

  it("Finds one document by equality", async () => {
    const item = await items.findOne({ "properties.name": "Nothing" });

    assert.equal(item?.properties["post-status"], "draft");
  });

  it("Finds documents through a chained cursor", async () => {
    const found = await items
      .find({ "properties.post-status": { $ne: "draft" } })
      .toArray();

    assert.equal(found.length, 1);
    assert.equal(found[0].properties.name, "Hello a.b");
  });

  it("Counts documents matching a filter", async () => {
    assert.equal(await items.countDocuments({}), 2);
    assert.equal(
      await items.countDocuments({ "properties.post-status": "draft" }),
      1,
    );
  });

  it("Matches $contains as characters, not as a pattern", async () => {
    // `a.b` as a pattern would also match `axb`; only the literal must match
    const matched = await items
      .find({ "properties.name": { $contains: "A.B" } })
      .toArray();
    assert.equal(matched.length, 1);

    const unmatched = await items
      .find({ "properties.name": { $contains: "axb" } })
      .toArray();
    assert.equal(unmatched.length, 0);
  });

  it("Matches $contains against the elements of a stored array", async () => {
    // Every scalar-shaped operator in the Collection API distributes over a stored
    // array's elements, and `properties.category` is an array — so a substring
    // of one element must match the document
    const matched = await items
      .find({ "properties.category": { $contains: "A.B BL" } })
      .toArray();
    assert.equal(matched.length, 1);
    assert.equal(matched[0].properties.name, "Hello a.b");

    const unmatched = await items
      .find({ "properties.category": { $contains: "green" } })
      .toArray();
    assert.equal(unmatched.length, 0);
  });

  it("Counts documents whose stored date falls in a range", async () => {
    const dated = createMongodbCollection(database.collection("test-dated"));
    await dated.insertMany([
      // Exactly at `start`: counts, because the range is inclusive there
      { properties: { published: "2026-10-10T00:00:00+02:00", kind: "a" } },
      // Both inside the day, and on different UTC dates (22:30Z on the 9th and
      // 21:30Z on the 10th), so a window computed in the server's own zone
      // would split them apart
      { properties: { published: "2026-10-10T00:30:00+02:00", kind: "a" } },
      { properties: { published: "2026-10-10T23:30:00+02:00", kind: "a" } },
      // Inside the range ONLY because its offset is honoured: this is 23:00Z
      // on the 9th, within [22:00Z Oct 9, 22:00Z Oct 10). Read as bare digits
      // it would be 19:00Z on the 9th, i.e. outside. A backend that ignored
      // the offset, or parsed only `+02:00`, fails here and nowhere else.
      { properties: { published: "2026-10-09T19:00:00-04:00", kind: "a" } },
      // Exactly at `end`: must NOT count, because the range is half-open
      { properties: { published: "2026-10-11T00:00:00+02:00", kind: "a" } },
      // Outside the day
      { properties: { published: "2026-10-11T12:00:00+02:00", kind: "a" } },
      // Inside the day but excluded by the caller's filter
      { properties: { published: "2026-10-10T12:00:00+02:00", kind: "b" } },
    ]);

    const start = new Date("2026-10-10T00:00:00+02:00");
    const end = new Date("2026-10-11T00:00:00+02:00");

    // Both boundaries are populated on purpose, so this one assertion fails if
    // `$gte` becomes `$gt` (→ 3), if `$lt` becomes `$lte` (→ 5), if the
    // caller's filter is dropped (→ 5 or more), or if the stored offset is
    // ignored (→ 3)
    assert.equal(
      await dated.countInDateRange({
        path: "properties.published",
        start,
        end,
        filter: { "properties.kind": "a" },
      }),
      4,
    );
  });

  it("Counts zero when nothing falls in the range", async () => {
    const empty = createMongodbCollection(database.collection("test-empty"));

    assert.equal(
      await empty.countInDateRange({
        path: "properties.published",
        start: new Date("2026-10-10T00:00:00Z"),
        end: new Date("2026-10-11T00:00:00Z"),
        filter: {},
      }),
      0,
    );
  });

  it("Does not answer an operation outside the Collection API", () => {
    const outside = /** @type {Record<string, unknown>} */ (
      /** @type {unknown} */ (items)
    );

    assert.equal("aggregate" in items, false);
    assert.equal(outside.aggregate, undefined);
    assert.equal("distinct" in items, false);
    assert.equal(outside.distinct, undefined);
  });

  it("Exposes the backend's own collection for operations outside the Collection API", () => {
    // The hatch exists because a plug-in needing `$text` or `$group` must be
    // able to opt out deliberately, rather than meet a TypeError at runtime
    const native = /** @type {import("mongodb").Collection} */ (items.native);

    assert.equal(typeof native.aggregate, "function");
    assert.equal(native.collectionName, "test-items");
  });

  it("Reaches MongoDB’s own aggregate through `native`", async () => {
    await items.insertMany([
      { properties: { "post-type": "note" } },
      { properties: { "post-type": "note" } },
      { properties: { "post-type": "photo" } },
    ]);

    const counts = await /** @type {import("mongodb").Collection} */ (
      items.native
    )
      .aggregate([
        { $match: { "properties.post-type": { $exists: true } } },
        { $group: { _id: "$properties.post-type", n: { $sum: 1 } } },
      ])
      .toArray();

    assert.deepEqual(
      counts
        .map((count) => [count._id, count.n])
        .toSorted((a, b) => String(a[0]).localeCompare(String(b[0]))),
      [
        ["note", 2],
        ["photo", 1],
      ],
    );
  });

  it("Replaces an index whose options have changed", async () => {
    // A collection of its own, as the index outlives this test
    const indexed = createMongodbCollection(
      database.collection("test-indexed"),
    );

    await indexed.createIndex({ "properties.name": 1 }, { unique: true });

    // What a later release asks for: the same key, narrowed to the documents
    // that have the field. MongoDB names an index after its key, so this
    // arrives as a name conflict rather than as anything about the options.
    await indexed.createIndex(
      { "properties.name": 1 },
      {
        unique: true,
        partialFilterExpression: { "properties.name": { $exists: true } },
      },
    );

    const indexes = await /** @type {import("mongodb").Collection} */ (
      indexed.native
    ).indexes();

    assert.deepEqual(
      indexes.find((candidate) => candidate.name === "properties.name_1")
        ?.partialFilterExpression,
      { "properties.name": { $exists: true } },
    );
  });
});
