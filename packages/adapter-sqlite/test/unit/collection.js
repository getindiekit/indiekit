import { strict as assert } from "node:assert";
import { after, before, beforeEach, describe, it } from "node:test";

import { openSqliteDatabase } from "../../lib/client.js";
import { compileSqlFilter } from "../../lib/filter.js";

describe("adapter-sqlite/lib/collection", () => {
  /**
   * @type {ReturnType<typeof openSqliteDatabase>}
   */
  let database;
  /**
   * @type {import("@indiekit/indiekit/lib/database/collection.js").Collection}
   */
  let posts;

  before(async () => {
    database = openSqliteDatabase(":memory:");
    posts = database.collection("posts");
    await posts.insertMany([
      {
        path: "a.md",
        properties: {
          uid: "0199c0f0-0000-7000-8000-000000000001",
          url: "https://website.example/a",
          "post-type": "note",
          "post-status": "published",
          published: "2026-10-10T00:30:00+02:00",
          category: ["food", "cycling"],
          name: "Cheese sandwich",
        },
      },
      {
        path: "b.md",
        properties: {
          uid: "0199c0f0-0000-7000-8000-000000000002",
          url: "https://website.example/b",
          "post-type": "note",
          "post-status": "draft",
          published: "2026-10-11T12:00:00+02:00",
          name: "Draft",
        },
      },
    ]);
  });

  after(() => database.close());

  it("Reports the name of the collection", () => {
    assert.equal(posts.collectionName, "posts");
  });

  it("Finds one document by a hyphenated path", async () => {
    const post = await posts.findOne({ "properties.post-status": "draft" });

    assert.equal(post?.properties.name, "Draft");
  });

  it("Finds documents through a chained, sorted, limited cursor", async () => {
    const found = await posts
      .find({ "properties.post-type": "note" })
      .sort({ "properties.uid": -1 })
      .limit(1)
      .toArray();

    assert.equal(found.length, 1);
    assert.equal(found[0].properties.name, "Draft");
  });

  it("Counts documents matching a filter", async () => {
    assert.equal(await posts.countDocuments({}), 2);
    assert.equal(
      await posts.countDocuments({ "properties.category": "food" }),
      1,
    );
  });

  it("Replaces a document, and upserts when none matches", async () => {
    const query = { "properties.url": "https://website.example/c" };
    await posts.replaceOne(
      query,
      {
        path: "c.md",
        properties: {
          url: "https://website.example/c",
          uid: "0199c0f0-0000-7000-8000-000000000003",
        },
      },
      { upsert: true },
    );
    assert.equal(await posts.countDocuments(query), 1);

    await posts.replaceOne(query, {
      path: "c2.md",
      properties: {
        url: "https://website.example/c",
        uid: "0199c0f0-0000-7000-8000-000000000003",
      },
    });
    const replaced = await posts.findOne(query);
    assert.equal(replaced?.path, "c2.md");
    assert.equal(await posts.countDocuments(query), 1);
  });

  it("Deletes documents and reports how many", async () => {
    const result = await posts.deleteOne({
      "properties.url": "https://website.example/c",
    });

    assert.equal(result.deletedCount, 1);
  });

  it("Refuses to store a value JSON cannot round-trip", async () => {
    await assert.rejects(
      () => posts.insertOne({ properties: { published: new Date() } }),
      /properties\.published/,
    );
  });

  it("Refuses upsert on updateOne rather than guessing its semantics", async () => {
    await assert.rejects(
      () =>
        // @ts-expect-error: The Collection API’s `updateOne` takes no options
        posts.updateOne({ path: "a.md" }, { $set: { x: 1 } }, { upsert: true }),
      /upsert/,
    );
  });

  it("Exposes the backend's own handle, and still withholds aggregate", () => {
    assert.equal(
      typeof (
        /** @type {import("node:sqlite").DatabaseSync} */ (posts.native).prepare
      ),
      "function",
    );
    assert.equal("aggregate" in posts, false);
  });

  it("Creates a declared index, and a unique one only over present values", async () => {
    const indexed = database.collection("indexed");
    await indexed.createIndex({ "properties.uid": 1 });
    await indexed.createIndex({ channel: 1, uid: 1 }, { unique: true });

    // Two documents missing `uid` are both allowed; a duplicate is not
    await indexed.insertOne({ channel: "c" });
    await indexed.insertOne({ channel: "c" });
    await indexed.insertOne({ channel: "c", uid: "u1" });
    await assert.rejects(() => indexed.insertOne({ channel: "c", uid: "u1" }));

    assert.equal(await indexed.countDocuments({}), 3);
  });

  it("Creates the same index twice without error", async () => {
    // `createIndexes()` runs on every start; the declaration must be a no-op.
    const repeated = database.collection("repeated");
    await repeated.createIndex({ "properties.uid": 1 });
    await assert.doesNotReject(() =>
      repeated.createIndex({ "properties.uid": 1 }),
    );

    // Not rejecting alone would pass however many indexes were left behind.
    // Count them: one on the value, one on the stored type, and no duplicate
    // of either.
    const indexes = /** @type {import("node:sqlite").DatabaseSync} */ (
      repeated.native
    )
      .prepare(
        `select name from sqlite_master where type = 'index' and tbl_name = ? order by name`,
      )
      .all("repeated")
      .map((/** @type {Record<string, unknown>} */ row) => String(row.name));

    assert.deepEqual(indexes, [
      "repeated.properties.uid",
      "repeated.properties.uid#type",
    ]);
  });

  it("Replaces an index whose options have changed", async () => {
    // A later release can declare the same key with other options, and the
    // index the database already has must not outlive the declaration
    const changed = database.collection("changed");

    await changed.createIndex({ "properties.name": 1 }, { unique: true });
    await changed.createIndex({ "properties.name": 1 });
    await changed.insertOne({ properties: { name: "twice" } });
    await assert.doesNotReject(
      () => changed.insertOne({ properties: { name: "twice" } }),
      "an index declared no longer unique still refused a duplicate",
    );

    await changed.deleteMany({});
    await changed.createIndex({ "properties.name": 1 }, { unique: true });
    await changed.insertOne({ properties: { name: "once" } });
    await assert.rejects(
      () => changed.insertOne({ properties: { name: "once" } }),
      "an index declared unique again accepted a duplicate",
    );
  });

  it("Keeps the old index when its replacement cannot be built", async () => {
    // Making an index unique over values that already repeat must fail
    // without leaving the collection unindexed
    const repeated = database.collection("repeated-values");
    await repeated.createIndex({ "properties.name": 1 });
    await repeated.insertMany([
      { properties: { name: "same" } },
      { properties: { name: "same" } },
    ]);

    await assert.rejects(() =>
      repeated.createIndex({ "properties.name": 1 }, { unique: true }),
    );

    const index = /** @type {import("node:sqlite").DatabaseSync} */ (
      repeated.native
    )
      .prepare(`select sql from sqlite_master where name = ?`)
      .get("repeated-values.properties.name");
    assert.match(String(index?.sql), /^CREATE INDEX /);
  });

  it("Returns the bare index name and uses it in query plans", async () => {
    const planned = database.collection("planned");
    const name = await planned.createIndex({ "properties.uid": 1 });
    assert.equal(name, "planned.properties.uid");

    const plan = /** @type {import("node:sqlite").DatabaseSync} */ (
      planned.native
    )
      .prepare(
        `EXPLAIN QUERY PLAN SELECT doc FROM "planned" WHERE json_extract(doc, '$.properties.uid') = ?`,
      )
      .all("x")
      .map((row) => String(row.detail))
      .join("\n");
    assert.match(plan, /SEARCH .* USING INDEX/);
  });

  it("Uses an index for a compiled equality filter, not only a bare one", async () => {
    // The test above hand-writes the comparison, so it shows the index is
    // usable — not that the filter a caller actually writes reaches it. A
    // Collection API equality is also array containment, and the form that gave
    // containment could use no index at all: `findOne({uid})` scanned, 6.4 ms
    // over 50 000 documents against 2 µs indexed.
    const indexed = database.collection("indexed-equality");
    await indexed.createIndex({ "properties.uid": 1 });

    const { sql, parameters } = compileSqlFilter({ "properties.uid": "u1" });
    const plan = /** @type {import("node:sqlite").DatabaseSync} */ (
      indexed.native
    )
      .prepare(
        `EXPLAIN QUERY PLAN SELECT doc FROM "indexed-equality" WHERE ${sql}`,
      )
      .all(.../** @type {import("node:sqlite").SQLInputValue[]} */ (parameters))
      .map((/** @type {Record<string, unknown>} */ row) => String(row.detail))
      .join("\n");

    assert.match(plan, /USING INDEX/);
    // A plan that searches one branch and scans the other is still a scan
    assert.doesNotMatch(plan, /^SCAN "?indexed-equality"? /m);
  });

  it("Pages through the index rather than sorting every match", async () => {
    // The three queries `getCursor()` makes. Their type conditions look
    // selective but hold for every row, and served from the type index they
    // left the order to a sort of every match: 16 ms a page over 50 000
    // documents, against 0.009 ms reading the uid index in order.
    const paged = database.collection("paged");
    await paged.createIndex({ "properties.uid": 1 });

    const pages = [
      [{ $type: "string" }, "DESC"],
      [{ $lt: "u5" }, "DESC"],
      [{ $gt: "u5" }, "ASC"],
    ];
    for (const [condition, direction] of pages) {
      const { sql, parameters } = compileSqlFilter({
        "properties.uid": condition,
      });
      const plan = /** @type {import("node:sqlite").DatabaseSync} */ (
        paged.native
      )
        .prepare(
          `EXPLAIN QUERY PLAN SELECT doc FROM "paged" WHERE ${sql} ORDER BY json_extract(doc, '$.properties.uid') ${direction} LIMIT 20`,
        )
        .all(
          .../** @type {import("node:sqlite").SQLInputValue[]} */ (parameters),
        )
        .map((/** @type {Record<string, unknown>} */ row) => String(row.detail))
        .join("\n");

      assert.match(plan, /USING INDEX "?paged\.properties\.uid"?(\s|$)/);
      assert.doesNotMatch(plan, /TEMP B-TREE/, JSON.stringify(condition));
    }
  });

  it("Refuses index options it cannot honour", async () => {
    const refused = database.collection("refused");
    await assert.rejects(
      // @ts-expect-error: Not a Collection API index option
      () => refused.createIndex({ a: 1 }, { expireAfterSeconds: 60 }),
      /expireAfterSeconds/,
    );
    await assert.rejects(
      // @ts-expect-error: Not a Collection API index option
      () => refused.createIndex({ a: 1 }, { sparse: true }),
      /sparse/,
    );
    await assert.rejects(() => refused.createIndex({ a: -1 }), /‘a’/);
    await assert.rejects(
      () =>
        refused.createIndex({
          a: /** @type {1} */ (/** @type {unknown} */ ("text")),
        }),
      /‘a’/,
    );
  });

  describe("updates", () => {
    /**
     * @type {import("@indiekit/indiekit/lib/database/collection.js").Collection}
     */
    let items;

    beforeEach(async () => {
      items = database.collection(`items${Math.random()}`.replace(".", ""));
      await items.insertMany([
        { k: "x", v: 1, tags: ["a"] },
        { k: "x", v: 2, tags: ["a"] },
        { k: "z", v: 3 },
      ]);
    });

    it("Applies $set, $addToSet and $pull with updateOne", async () => {
      await items.updateOne({ v: 1 }, { $set: { "n.deep": true } });
      await items.updateOne({ v: 1 }, { $addToSet: { tags: "b" } });
      await items.updateOne({ v: 1 }, { $addToSet: { tags: "b" } });
      assert.deepEqual(await items.findOne({ v: 1 }), {
        k: "x",
        v: 1,
        tags: ["a", "b"],
        n: { deep: true },
      });

      await items.updateOne({ v: 1 }, { $pull: { tags: "a" } });
      const first = await items.findOne({ v: 1 });
      const second = await items.findOne({ v: 2 });
      assert.deepEqual(first?.tags, ["b"]);
      assert.equal(second?.tags.length, 1);
    });

    it("Applies updateMany to every match", async () => {
      const result = await items.updateMany(
        { k: "x" },
        { $set: { seen: 1 }, $addToSet: { tags: "b" } },
      );
      assert.equal(result.modifiedCount, 2);
      assert.equal(await items.countDocuments({ seen: 1 }), 2);
      await items.updateMany({ k: "x" }, { $pull: { tags: "a" } });
      const second = await items.findOne({ v: 2 });
      assert.deepEqual(second?.tags, ["b"]);
    });

    it("Rolls back updateMany when one document throws", async () => {
      await items.insertOne({ k: "x", v: 4, tags: 5 });
      await assert.rejects(() =>
        items.updateMany({ k: "x" }, { $addToSet: { tags: "no" } }),
      );
      assert.equal(await items.countDocuments({ tags: "no" }), 0);
      assert.equal(await items.countDocuments({ v: 1 }), 1);
    });

    it("Returns the document before the update by default", async () => {
      const found = await items.findOneAndUpdate({ v: 1 }, { $set: { v: 10 } });
      assert.equal(found?.v, 1);
      assert.equal(await items.countDocuments({ v: 10 }), 1);
    });

    it("Returns the document after the update on request", async () => {
      const found = await items.findOneAndUpdate(
        { v: 1 },
        { $set: { v: 10 } },
        { returnDocument: "after" },
      );
      assert.equal(found?.v, 10);
    });

    it("Returns the updated document when the filtered field changes", async () => {
      const found = await items.findOneAndUpdate(
        { k: "z" },
        { $set: { k: "y" } },
        { returnDocument: "after" },
      );
      assert.deepEqual(found, { k: "y", v: 3 });
      const before = await items.findOneAndUpdate(
        { k: "y" },
        { $set: { k: "w" } },
      );
      assert.deepEqual(before, { k: "y", v: 3 });
      const none = await items.findOneAndUpdate({ k: "none" }, { $set: {} });
      // eslint-disable-next-line unicorn/no-null -- the Collection API returns null
      assert.equal(none, null);
    });

    it("Returns the document as it was for an explicit ‘before’", async () => {
      // Anything but `"after"` is treated as before, so the default covers the
      // same branch and this spelling — the one that regressed — went
      // unasserted. The re-read proves “before” is the document returned, not
      // an update that never happened.
      await items.insertOne({ k: "spelling", v: 41 });

      const before = await items.findOneAndUpdate(
        { k: "spelling" },
        { $set: { v: 42 } },
        { returnDocument: "before" },
      );

      assert.deepEqual(before, { k: "spelling", v: 41 });

      const stored = await items.findOne({ k: "spelling" });
      assert.equal(stored?.v, 42);
    });

    it("Rejects paths that would reach the prototype", async () => {
      for (const path of [
        "__proto__.polluted",
        "a.constructor.prototype.polluted",
        "prototype",
      ]) {
        for (const operator of ["$set", "$addToSet", "$pull"]) {
          await assert.rejects(
            () => items.updateOne({ v: 1 }, { [operator]: { [path]: "yes" } }),
            /not allowed/,
          );
        }
      }

      assert.equal(
        /** @type {Record<string, unknown>} */ ({}).polluted,
        undefined,
      );
    });
  });

  it("Deletes many documents and reports how many", async () => {
    const many = database.collection("many");
    await many.insertMany([{ k: 1 }, { k: 1 }, { k: 2 }]);
    const result = await many.deleteMany({ k: 1 });
    assert.equal(result.deletedCount, 2);
    assert.equal(await many.countDocuments({}), 1);
  });

  it("Counts documents in a date range across offsets", async () => {
    const count = await posts.countInDateRange({
      path: "properties.published",
      // 2026-10-10 00:30+02:00 is 2026-10-09T22:30Z, inside this UTC day
      start: new Date("2026-10-09T00:00:00Z"),
      end: new Date("2026-10-10T00:00:00Z"),
    });
    assert.equal(count, 1);
  });

  it("Finds with an options object the same as with a chained cursor", async () => {
    const chained = await posts
      .find({})
      .sort({ "properties.uid": -1 })
      .limit(1)
      .toArray();
    const options = await posts
      .find({}, { sort: { "properties.uid": -1 }, limit: 1 })
      .toArray();
    assert.deepEqual(options, chained);
  });

  it("Refuses find and findOne options it cannot honour", async () => {
    // Ignoring an option would return the wrong documents without a word
    assert.throws(
      // @ts-expect-error: Not a Collection API find option
      () => posts.find({}, { skip: 1 }),
      /`skip`/,
    );
    await assert.rejects(
      // @ts-expect-error: Not a Collection API findOne option
      () => posts.findOne({}, { projection: { "properties.uid": 1 } }),
      /`projection`/,
    );
    await assert.rejects(
      // @ts-expect-error: Not a Collection API findOne option
      () => posts.findOne({}, { limit: 2 }),
      /`limit`/,
    );
  });

  it("Refuses update and index options it cannot honour", async () => {
    // As for find: ignoring an option would write to the wrong documents, or
    // build a different index, without a word
    const refused = database.collection("refused-writes");
    await refused.insertMany([{ n: 1 }, { n: 2 }]);

    await assert.rejects(
      // @ts-expect-error: Not a Collection API replaceOne option
      () => refused.replaceOne({ n: 1 }, { n: 1 }, { hint: "n" }),
      /`replaceOne` option `hint`/,
    );
    await assert.rejects(
      () =>
        // @ts-expect-error: updateOne takes no options
        refused.updateOne({ n: 1 }, { $set: { n: 3 } }, { arrayFilters: [] }),
      /`updateOne` option `arrayFilters`/,
    );
    await assert.rejects(
      // @ts-expect-error: updateMany takes no options
      () => refused.updateMany({}, { $set: { n: 3 } }, { arrayFilters: [] }),
      /`updateMany` option `arrayFilters`/,
    );
    await assert.rejects(
      () =>
        refused.findOneAndUpdate(
          {},
          { $set: { n: 3 } },
          // @ts-expect-error: Not a Collection API findOneAndUpdate option
          { sort: { n: -1 } },
        ),
      /`findOneAndUpdate` option `sort`/,
    );
    await assert.rejects(
      // @ts-expect-error: Not a Collection API index option
      () => refused.createIndex({ n: 1 }, { name: "custom" }),
      /index option `name`/,
    );

    // Nothing was written by a refused call
    const stored = await refused.find({}).sort({ n: 1 }).toArray();
    assert.deepEqual(
      stored.map(({ n }) => n),
      [1, 2],
    );
  });

  it("Ignores a non-positive or non-finite limit", async () => {
    for (const limit of [0, -1, NaN]) {
      const found = await posts.find({}).limit(limit).toArray();
      assert.equal(found.length, 2);
    }
  });

  it("Iterates a cursor asynchronously", async () => {
    const paths = [];
    const cursor = /** @type {AsyncIterable<{path: string}>} */ (
      /** @type {unknown} */ (posts.find({}).sort({ path: 1 }))
    );
    for await (const document_ of cursor) {
      paths.push(document_.path);
    }

    assert.deepEqual(paths, ["a.md", "b.md"]);
  });

  it("Writes nothing when insertMany fails part way", async () => {
    const batch = database.collection("batch");
    await assert.rejects(
      () => batch.insertMany([{ k: 1 }, { k: new Date() }]),
      /k/,
    );
    assert.equal(await batch.countDocuments({}), 0);
  });
});
