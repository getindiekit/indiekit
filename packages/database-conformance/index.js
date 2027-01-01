import { strict as assert } from "node:assert";
import { after, before, beforeEach, describe, it } from "node:test";

import { getCursor } from "@indiekit/util";

/**
 * A uid for the item created at a given position, shaped like the UUIDv7 the
 * endpoints assign and sorting the same way.
 * @param {number} index - Position in creation order
 * @returns {string} Uid
 */
const uidAt = (index) =>
  `0199c0f0-0000-7000-8000-${String(index).padStart(12, "0")}`;

/**
 * @param {{items: object[]}} cursor - Pagination cursor
 * @returns {string[]} Names of the items it holds, in order
 */
const names = (cursor) =>
  cursor.items.map(
    (item) =>
      /** @type {{properties: {name: string}}} */ (item).properties.name,
  );

/**
 * Assert an adapter honours the Collection API
 *
 * Exported rather than run here, so each adapter proves itself against the same
 * assertions. An adapter that passes this is usable by every plug-in that stays
 * within the Collection API.
 * @param {object} options - Options
 * @param {string} options.name - Adapter name, for test titles
 * @param {() => Promise<{database: import("@indiekit/indiekit/lib/database/collection.js").Database, close: () => void|Promise<void>}>} options.open - Open a database
 */
export const runConformance = ({ name, open }) => {
  describe(`${name} honours the Collection API`, () => {
    /**
    @type {import("@indiekit/indiekit/lib/database/collection.js").Database}
     */
    let database;
    /**
    @type {() => void|Promise<void>}
     */
    let close;
    /**
    @type {import("@indiekit/indiekit/lib/database/collection.js").Collection}
     */
    let items;

    before(async () => {
      ({ database, close } = await open());
      items = database.collection("conformance-items");
    });

    after(async () => {
      await close();
    });

    beforeEach(async () => {
      await items.deleteMany({});
    });

    /**
     * @param {number} count - Number of items to insert
     * @returns {Promise<void>}
     */
    const seed = async (count) => {
      await items.insertMany(
        Array.from({ length: count }, (_, index) => ({
          properties: { name: `item-${index}`, uid: uidAt(index) },
        })),
      );
    };

    it("Lists items newest first", async () => {
      await seed(5);

      const result = await getCursor(items, undefined, undefined, 3);

      assert.deepEqual(names(result), ["item-4", "item-3", "item-2"]);
      assert.equal(result.hasNext, true);
      assert.equal(result.hasPrev, false);
    });

    it("Pages forwards from an item", async () => {
      await seed(9);

      const result = await getCursor(items, uidAt(6), undefined, 3);

      assert.deepEqual(names(result), ["item-5", "item-4", "item-3"]);
      assert.equal(result.hasNext, true);
      assert.equal(result.hasPrev, true);
    });

    it("Pages backwards to the items adjacent to one", async () => {
      await seed(9);

      const result = await getCursor(items, undefined, uidAt(2), 3);

      assert.deepEqual(names(result), ["item-5", "item-4", "item-3"]);
    });

    it("Returns to the page it came from", async () => {
      await seed(9);

      let page = await getCursor(items, undefined, undefined, 3);
      page = await getCursor(items, page.lastItem, undefined, 3);
      const forwards = names(page);

      page = await getCursor(items, page.lastItem, undefined, 3);
      page = await getCursor(items, undefined, page.firstItem, 3);

      assert.deepEqual(names(page), forwards);
    });

    it("Omits items that have no uid", async () => {
      await seed(3);
      await items.insertOne({ properties: { name: "item-x" } });

      const result = await getCursor(items);

      assert.deepEqual(names(result), ["item-2", "item-1", "item-0"]);
    });

    it("Pages within a filter", async () => {
      await seed(5);
      const filter = {
        "properties.name": { $in: ["item-1", "item-3"] },
      };

      const page = await getCursor(items, undefined, undefined, 1, { filter });
      assert.deepEqual(names(page), ["item-3"]);
      assert.equal(page.hasNext, true);
    });

    it("Counts documents whose stored date falls in a half-open range", async () => {
      await items.insertMany([
        { properties: { published: "2026-10-10T00:00:00+02:00", kind: "a" } },
        { properties: { published: "2026-10-10T00:30:00+02:00", kind: "a" } },
        { properties: { published: "2026-10-09T19:00:00-04:00", kind: "a" } },
        { properties: { published: "2026-10-11T00:00:00+02:00", kind: "a" } },
        { properties: { published: "2026-10-10T12:00:00+02:00", kind: "b" } },
      ]);

      assert.equal(
        await items.countInDateRange({
          path: "properties.published",
          start: new Date("2026-10-10T00:00:00+02:00"),
          end: new Date("2026-10-11T00:00:00+02:00"),
          filter: { "properties.kind": "a" },
        }),
        3,
      );
    });

    it("Matches $contains as characters, including inside an array", async () => {
      await items.insertMany([
        { properties: { name: "Alpha a.b", category: ["food"] } },
        { properties: { name: "Beta axb", category: ["a.b blue"] } },
      ]);

      const literal = await items
        .find({ "properties.name": { $contains: "A.B" } })
        .toArray();
      assert.equal(literal.length, 1);

      const inArray = await items
        .find({ "properties.category": { $contains: "A.B" } })
        .toArray();
      assert.equal(inArray.length, 1);
    });

    it("Refuses a duplicate of a value indexed as unique", async () => {
      // A collection of its own, as the index outlives this test
      const indexed = database.collection("conformance-indexed");
      await indexed.deleteMany({});
      await indexed.createIndex({ "properties.name": 1 }, { unique: true });
      await indexed.insertOne({ properties: { name: "once" } });

      await assert.rejects(
        async () => indexed.insertOne({ properties: { name: "once" } }),
        "a unique index did not refuse a duplicate",
      );
    });

    it("Replaces the document a filter matches", async () => {
      await seed(2);

      await items.replaceOne(
        { "properties.uid": uidAt(0) },
        { properties: { name: "replaced", uid: uidAt(0) } },
      );

      const replaced = await items.findOne({ "properties.uid": uidAt(0) });
      assert.equal(replaced?.properties.name, "replaced");
      assert.equal(await items.countDocuments(), 2);
    });

    it("Inserts nothing when a replacement matches no document", async () => {
      await items.replaceOne(
        { "properties.uid": uidAt(0) },
        { properties: { name: "missing" } },
      );

      assert.equal(await items.countDocuments(), 0);
    });

    it("Inserts a replacement with upsert when it matches no document", async () => {
      // How the media and Micropub endpoints save a record they may not
      // have stored before
      await items.replaceOne(
        { "properties.uid": uidAt(0) },
        { properties: { name: "upserted", uid: uidAt(0) } },
        { upsert: true },
      );

      const upserted = await items.findOne({ "properties.uid": uidAt(0) });
      assert.equal(upserted?.properties.name, "upserted");
    });

    it("Deletes one matching document and reports it", async () => {
      await items.insertMany([{ kind: "a" }, { kind: "a" }, { kind: "b" }]);

      const result = await items.deleteOne({ kind: "a" });

      assert.equal(result.deletedCount, 1);
      assert.equal(await items.countDocuments({ kind: "a" }), 1);
      assert.equal(await items.countDocuments({ kind: "b" }), 1);
    });

    it("Updates every matching document and counts them", async () => {
      await items.insertMany([{ kind: "a" }, { kind: "a" }, { kind: "b" }]);

      const result = await items.updateMany(
        { kind: "a" },
        { $set: { seen: true } },
      );

      assert.equal(result.modifiedCount, 2);
      assert.equal(await items.countDocuments({ seen: true }), 2);
    });

    it("Returns the updated document from findOneAndUpdate", async () => {
      await items.insertOne({ kind: "a", order: 1 });

      const after = await items.findOneAndUpdate(
        { kind: "a" },
        { $set: { order: 2 } },
        { returnDocument: "after" },
      );
      const missing = await items.findOneAndUpdate(
        { kind: "z" },
        { $set: { order: 3 } },
        { returnDocument: "after" },
      );

      assert.equal(after?.order, 2);
      // eslint-disable-next-line unicorn/no-null -- the Collection API returns null, as findOne does
      assert.equal(missing, null);
    });

    it("Tells a boolean from a number", async () => {
      // A boolean is not a number in the Collection API, whatever a backend
      // stores it as: SQLite, for one, reads both as integers
      await items.insertMany([
        { v: true },
        { v: 1 },
        { v: false },
        { v: 0 },
        { v: [true] },
        { v: [1] },
      ]);

      assert.equal(await items.countDocuments({ v: true }), 2);
      assert.equal(await items.countDocuments({ v: 1 }), 2);
      assert.equal(await items.countDocuments({ v: false }), 1);
      assert.equal(await items.countDocuments({ v: 0 }), 1);
      assert.equal(await items.countDocuments({ v: { $in: [true, 0] } }), 3);
      assert.equal(await items.countDocuments({ v: { $ne: true } }), 4);
      assert.equal(await items.countDocuments({ v: { $lt: true } }), 1);
    });

    it("Sorts and limits a chained cursor", async () => {
      // The second form `find()` must honour, as the Microsub channels use it
      await items.insertMany([{ order: 2 }, { order: 3 }, { order: 1 }]);

      const documents = await items
        .find({})
        .sort({ order: -1 })
        .limit(2)
        .toArray();

      assert.deepEqual(
        documents.map((document) => document.order),
        [3, 2],
      );
    });

    it("Returns the first document by findOne’s sort", async () => {
      await items.insertMany([{ order: 2 }, { order: 3 }, { order: 1 }]);

      const document = await items.findOne(
        { order: { $gt: 0 } },
        { sort: { order: -1 } },
      );

      assert.equal(document?.order, 3);
    });

    describe("filter and update grammar", () => {
      /**
      @type {import("@indiekit/indiekit/lib/database/collection.js").Collection}
       */
      let grammar;

      /**
       * @param {Record<string, unknown>} query - Collection API filter
       * @returns {Promise<number>} Number of matching documents
       */
      const count = async (query) => {
        // eslint-disable-next-line unicorn/no-array-callback-reference -- a filter, not a callback
        const documents = await grammar.find(query).toArray();
        return documents.length;
      };

      beforeEach(async () => {
        grammar = database.collection("conformance-grammar");
        await grammar.deleteMany({});
        await grammar.insertMany([
          { n: 1, s: "one", tags: ["red", "blue"], who: { name: "ann" } },
          { n: 5, s: "five", tags: ["blue"], who: { name: "bob" } },
          { n: 9, s: "nine", tags: [], who: { name: "cat" } },
          { n: 3, s: "three", who: { name: "dee" } },
        ]);
      });

      it("Matches $ne against every document without that value", async () => {
        assert.equal(await count({ n: { $ne: 5 } }), 3);
      });

      it("Matches $exists true only where the field is present", async () => {
        assert.equal(await count({ tags: { $exists: true } }), 3);
      });

      it("Matches $exists false only where the field is missing", async () => {
        assert.equal(await count({ tags: { $exists: false } }), 1);
      });

      it("Matches null where a field is missing or null", async () => {
        // eslint-disable-next-line unicorn/no-null -- a stored null is the case under test
        await grammar.insertMany([{ n: 20, s: null }, { n: 21 }]);

        // eslint-disable-next-line unicorn/no-null -- the Collection API filter under test
        assert.equal(await count({ s: null }), 2);
        // eslint-disable-next-line unicorn/no-null -- the Collection API filter under test
        assert.equal(await count({ s: { $ne: null } }), 4);
        assert.equal(await count({ s: { $exists: true } }), 5);
        assert.equal(await count({ s: { $exists: false } }), 1);
      });

      it("Matches $type string only for string values", async () => {
        // Every seeded row has a string `s`, so without a row that breaks the
        // pattern this test passes whether or not `$type` is applied at all.
        // `beforeEach` wipes it, so no other count shifts.
        await grammar.insertOne({ n: 7, s: 7 });

        assert.equal(await count({ s: { $type: "string" } }), 4);
        // Proves the non-string row is really there, so the 4 above means
        // "four of five" rather than "all of them"
        assert.equal(await count({}), 5);
      });

      it("Brackets an ordered comparison by the operand’s type", async () => {
        // An ordered comparison matches only within the operand’s type:
        // `$lt: "zzz"` never matches a number, however a backend sorts the
        // types against each other. `getCursor` depends on this: on a bounded
        // page it replaces its `$type: "string"` guard with the comparison and
        // relies on bracketing alone to drop a uid that is not a string.
        await grammar.insertOne({ n: 7, s: 7 });

        assert.equal(await count({ s: { $lt: "zzz" } }), 4);
        // Proves the non-string row is really there, so the 4 above means
        // "four of five" rather than "all of them"
        assert.equal(await count({}), 5);
      });

      it("Folds case in $contains beyond ASCII", async () => {
        // A backend that folds case for ASCII only would not match `école`
        // against `ÉCOLE`, and a publication writing in French searches its
        // own posts either way round.
        await grammar.insertMany([
          { n: 11, s: "école buissonnière" },
          { n: 12, s: "ÉCOLE NORMALE" },
        ]);

        assert.equal(await count({ s: { $contains: "école" } }), 2);
        assert.equal(await count({ s: { $contains: "ÉCOLE" } }), 2);
      });

      it("Folds case in $contains across final and medial sigma", async () => {
        // Beyond Latin, case folds part company: the reference matches a final
        // sigma against a medial one and vice versa, which
        // `String.prototype.toLowerCase` does not. A backend that folds "its
        // own way" answers the same Collection API query differently.
        await grammar.insertMany([
          { n: 21, s: "ΟΔΟΣ ΕΡΜΟΥ" },
          { n: 22, s: "οδος ερμου" },
        ]);

        assert.equal(await count({ s: { $contains: "Σ" } }), 2);
        assert.equal(await count({ s: { $contains: "οδος" } }), 2);
      });

      it("Combines $contains with another operator on the same path", async () => {
        // The grammar admits several operators on one path, combined with AND.
        // All four seeded rows contain an "e"; one of them is "one".
        assert.equal(
          await count({ s: { $contains: "e", $ne: "one" } }),
          3,
          "a $contains beside another operator must not discard it",
        );
      });

      it("Does not match an object’s members against a scalar", async () => {
        // Containment is the array rule. An object’s member values must not
        // match a scalar, so `{who: "ann"}` does not match a stored
        // `{name: "ann"}`. All four seeded rows hold a `who` object, so `$ne`
        // must keep every one of them: a member matching is not the document
        // matching.
        assert.equal(await count({ who: "ann" }), 0);
        assert.equal(await count({ who: { $contains: "an" } }), 0);
        assert.equal(await count({ who: { $in: ["ann"] } }), 0);
        assert.equal(await count({ who: { $ne: "ann" } }), 4);
      });

      it("Treats equality against an array field as containment", async () => {
        assert.equal(await count({ tags: "blue" }), 2);
      });

      it("Matches a top-level $or if either branch matches", async () => {
        assert.equal(await count({ $or: [{ n: 1 }, { s: "nine" }] }), 2);
      });

      it("Matches a nested dotted path", async () => {
        assert.equal(await count({ "who.name": "bob" }), 1);
      });

      it("Matches a range of two operators on one path", async () => {
        assert.equal(await count({ n: { $gte: 3, $lt: 9 } }), 2);
      });

      it("Adds to a set once, ignoring a duplicate", async () => {
        await grammar.insertOne({ n: 100, tags: ["red"] });
        await grammar.updateOne({ n: 100 }, { $addToSet: { tags: "blue" } });
        await grammar.updateOne({ n: 100 }, { $addToSet: { tags: "blue" } });
        await grammar.updateOne({ n: 100 }, { $addToSet: { tags: "green" } });

        const document_ = await grammar.findOne({ n: 100 });
        assert.deepEqual(document_?.tags, ["red", "blue", "green"]);
      });

      it("Pulls a present element out of an array", async () => {
        await grammar.updateOne({ n: 5 }, { $pull: { tags: "blue" } });

        const document_ = await grammar.findOne({ n: 5 });
        assert.deepEqual(document_?.tags, []);
      });

      it("Sets a nested dotted path", async () => {
        await grammar.updateOne({ n: 5 }, { $set: { "who.name": "zed" } });

        const document_ = await grammar.findOne({ n: 5 });
        assert.deepEqual(document_?.who, { name: "zed" });
      });
    });
  });
};
