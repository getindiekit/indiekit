import { strict as assert } from "node:assert";
import { after, before, describe, it, mock } from "node:test";

import { testAdapter } from "@indiekit-test/adapter";
import { testConfig } from "@indiekit-test/config";
import { testDatabase } from "@indiekit-test/database";
import TestStore from "@indiekit-test/store";

import { Indiekit } from "../index.js";

describe("indiekit", async () => {
  /**
   * @type {IndiekitInstance}
   */
  let indiekit;
  const { client, mongoServer, mongoUri } = await testDatabase();

  before(async () => {
    mock.method(console, "info", () => {});
    mock.method(console, "warn", () => {});
    const config = await testConfig({
      "@indiekit/adapter-mongodb": { url: mongoUri },
    });
    indiekit = await Indiekit.initialize({ config });

    // Plug-ins first, as `server()` does: the MongoDB adapter is one of them,
    // and nothing registers a database until it has run
    await indiekit.installPlugins();
    await indiekit.connectDatabase();
  });

  after(async () => {
    // The adapter first: it holds a cache whose own connection outlives the
    // client, and disconnecting it after the server has stopped leaves it
    // reconnecting to nothing
    await indiekit.closeDatabase();
    await client.close();
    await mongoServer.stop();
  });

  it("Adds database collection", async () => {
    indiekit.addCollection("test");

    assert.equal(indiekit.collections.has("test"), true);
  });

  it("Creates the indexes a collection declares", async () => {
    indiekit.addCollection("indexed", [
      { key: { "properties.uid": 1 } },
      { key: { channel: 1, id: 1 }, unique: true },
    ]);

    await indiekit.createIndexes();

    // Listing indexes is the driver’s own operation, not the Collection API’s
    const native = /** @type {import("mongodb").Collection} */ (
      indiekit.collections.get("indexed")?.native
    );

    /**
     * @type {Array<{ key: object, unique?: boolean }>}
     */
    const indexes = await native.indexes();
    const keys = new Map(
      indexes.map((index) => [JSON.stringify(index.key), index]),
    );
    assert.ok(keys.has(JSON.stringify({ "properties.uid": 1 })));
    assert.equal(keys.get(JSON.stringify({ channel: 1, id: 1 }))?.unique, true);
  });

  it("Declares a collection with no indexes by default", async () => {
    indiekit.addCollection("plain");

    assert.deepEqual(indiekit.collectionIndexes.get("plain"), []);
    await assert.doesNotReject(() => indiekit.createIndexes());
  });

  it("Doesn’t allow duplicate database collections", async () => {
    const consoleWarn = mock.method(console, "warn", () => {});

    indiekit.addCollection("test");
    const result = consoleWarn.mock.calls[0].arguments[0];

    assert.equal(result.includes(`Collection ‘test’ already added`), true);
  });

  it("Records a collection declared before a database is connected", async () => {
    const config = await testConfig();
    const offline = await Indiekit.initialize({ config });

    offline.addCollection("deferred", [{ key: { a: 1 } }]);

    // Declared, so `has` answers for it, but there is nothing to resolve yet
    assert.equal(offline.collections.has("deferred"), true);
    assert.equal(offline.collections.get("deferred"), undefined);
    assert.deepEqual(offline.collectionIndexes.get("deferred"), [
      { key: { a: 1 } },
    ]);

    // A declaration with nothing behind it is skipped, not indexed
    await assert.doesNotReject(() => offline.createIndexes());
  });

  it("Resolves a declared collection once a database is connected", async () => {
    indiekit.addCollection("resolved-later");

    const collection = indiekit.collections.get("resolved-later");

    assert.ok(collection);
    assert.equal(collection.collectionName, "resolved-later");
  });

  it("Resolves a collection once, returning the same one each time", async () => {
    indiekit.addCollection("resolved-once");

    assert.equal(
      indiekit.collections.get("resolved-once"),
      indiekit.collections.get("resolved-once"),
    );
  });

  it("Has nothing for a name no plug-in declared", async () => {
    assert.equal(indiekit.collections.has("never-declared"), false);
    assert.equal(indiekit.collections.get("never-declared"), undefined);
  });

  it("Resolves a collection a plug-in declared before the database connected", async () => {
    const config = await testConfig({
      "@indiekit/adapter-mongodb": { url: mongoUri },
    });
    const ordered = await Indiekit.initialize({ config });

    // The order `server()` uses after this change: plug-ins first, so every
    // `addCollection` in an `init()` runs with no database to resolve from
    await ordered.installPlugins();
    await ordered.connectDatabase();

    try {
      const posts = ordered.collections.get("posts");

      assert.ok(
        posts,
        "a collection declared before the database must still resolve",
      );
      assert.equal(posts.collectionName, "posts");
    } finally {
      // Close even if an assertion throws: an open client keeps the event loop
      // alive, turning a failed assertion into a hung test run
      await ordered.closeDatabase();
    }
  });

  it("Adds endpoint", () => {
    const TestEndpoint = class {
      name = "Test endpoint";

      init() {}
    };

    const testEndpoint = new TestEndpoint();
    indiekit.addEndpoint(testEndpoint);

    assert.equal([...indiekit.endpoints].at(-1)?.name, "Test endpoint");
  });

  it("Adds publication preset", () => {
    const TestPreset = class {
      name = "Test preset";

      get info() {
        return { name: "Test" };
      }

      init() {}
    };

    const testPreset = new TestPreset();
    indiekit.addPreset(testPreset);

    assert.ok(indiekit.publication.preset);
    assert.equal(indiekit.publication.preset.info.name, "Test");
  });

  it("Adds content store", () => {
    const testStore = new TestStore();
    indiekit.addStore(testStore);

    assert.equal([...indiekit.stores][0].info.name, "Test store");
  });

  it("Runs with no database when no adapter registers", async () => {
    const config = await testConfig();
    const indiekit = await Indiekit.initialize({ config });

    await testAdapter({ configured: false }).init(indiekit);
    await indiekit.connectDatabase();

    assert.equal(indiekit.database, false);
    assert.equal(indiekit.cache, false);
  });

  it("Opens the database the registered adapter provides", async () => {
    const config = await testConfig();
    const indiekit = await Indiekit.initialize({ config });
    const database = /** @type {Database} */ ({
      /**
       * @param {string} name - Collection name
       * @returns {Collection} Collection
       */
      collection: (name) =>
        /** @type {Collection} */ ({ collectionName: name }),
      native: {},
    });

    const cache = {
      async get() {},
      async set() {},
    };

    await testAdapter({ database, cache }).init(indiekit);
    await indiekit.connectDatabase();

    assert.equal(indiekit.database, database);
    assert.ok(indiekit.cache);
    assert.equal(typeof indiekit.cache.get, "function");
  });

  it("Refuses a second configured adapter", async () => {
    const config = await testConfig();
    const indiekit = await Indiekit.initialize({ config });

    await testAdapter({ name: "First" }).init(indiekit);

    // `init` is async, so the configuration error arrives as a rejection
    await assert.rejects(
      async () => testAdapter({ name: "Second" }).init(indiekit),
      { message: /First(.|\n)*Second|Second(.|\n)*First/ },
    );
  });

  it("Refuses a configuration that sets `application.mongodbUrl`", async () => {
    const config = await testConfig();
    Object.assign(config.application ?? {}, {
      mongodbUrl: "mongodb://localhost:27017/indiekit",
    });

    await assert.rejects(Indiekit.initialize({ config }), {
      message: /application\.mongodbUrl(.|\n)*@indiekit\/adapter-mongodb/,
    });
  });

  it("Refuses a configuration that sets `application.mongodbUrl` to false", async () => {
    const config = await testConfig();
    Object.assign(config.application ?? {}, { mongodbUrl: false });

    await assert.rejects(Indiekit.initialize({ config }), {
      message: /application\.mongodbUrl/,
    });
  });

  it("Accepts `application.mongodbUrl` that is undefined", async () => {
    const config = await testConfig();
    Object.assign(config.application ?? {}, { mongodbUrl: undefined });

    await assert.doesNotReject(Indiekit.initialize({ config }));
  });

  it("Keeps serving when the adapter cannot open its database", async () => {
    const config = await testConfig();
    const indiekit = await Indiekit.initialize({ config });

    await testAdapter({ error: new Error("unreachable") }).init(indiekit);
    await indiekit.connectDatabase();

    assert.equal(indiekit.database, false);
    assert.ok(indiekit.databaseError);
  });

  it("Keeps serving when the adapter's open() returns nothing", async () => {
    const config = await testConfig();
    const indiekit = await Indiekit.initialize({ config });

    indiekit.addDatabaseAdapter({
      name: "Silent adapter",
      async init() {},
      // @ts-expect-error: deliberately breaks the Collection API
      async open() {},
    });
    await indiekit.connectDatabase();

    assert.equal(indiekit.database, false);
  });

  it("Keeps serving when the adapter throws something that is not an Error", async () => {
    const config = await testConfig();
    const indiekit = await Indiekit.initialize({ config });

    indiekit.addDatabaseAdapter({
      name: "Throwing adapter",
      async init() {},
      async open() {
        throw "boom";
      },
    });
    await indiekit.connectDatabase();

    assert.equal(indiekit.database, false);
    assert.ok(indiekit.databaseError instanceof Error);
    assert.equal(indiekit.databaseError.message, "boom");
  });

  it("Stops rather than serve a database the adapter could not migrate", async () => {
    const config = await testConfig();
    const indiekit = await Indiekit.initialize({ config });

    indiekit.addDatabaseAdapter({
      name: "Half-migrated adapter",
      async init() {},
      async open() {
        return {
          database: false,
          async close() {},
          error: new Error("Could not add a uid to every post"),
          fatal: true,
        };
      },
    });

    await assert.rejects(() => indiekit.connectDatabase(), {
      message: "Could not add a uid to every post",
    });
  });

  it("Round-trips a post’s categories through the Collection API", async () => {
    const collection = indiekit.collections.get("posts");
    assert.ok(collection);

    await collection.insertOne({
      properties: { uid: "t6", category: ["indieweb", "testing"] },
    });

    const post = await collection.findOne({ "properties.uid": "t6" });

    assert.deepEqual(post?.properties.category, ["indieweb", "testing"]);
  });

  it("Resolves remote categories with a cache and without one", async () => {
    const { getCategories } = await import("../lib/categories.js");
    const config = {
      application: { ttl: 1 },
      publication: { categories: "https://example.test/categories.json" },
    };

    let fetches = 0;
    mock.method(globalThis, "fetch", async () => {
      fetches += 1;

      return {
        ok: true,
        async json() {
          return ["beta", "alpha"];
        },
      };
    });

    try {
      // No cache: `getCachedResponse` fetches rather than failing, which is what
      // a deployment with no database and a cache-less adapter both do
      const uncached = await getCategories({ cache: false, config });
      assert.deepEqual(uncached, ["alpha", "beta"]);
      assert.equal(fetches, 1);

      // A cache holding the value serves it without fetching again
      const cached = await getCategories({
        cache: {
          async get() {
            return ["beta", "alpha"];
          },
          async set() {},
        },
        config,
      });
      assert.deepEqual(cached, ["alpha", "beta"], "sorted, from the cache");
      assert.equal(fetches, 1, "the cached read must not fetch");
    } finally {
      mock.restoreAll();
    }
  });
});
