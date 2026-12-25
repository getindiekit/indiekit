import { strict as assert } from "node:assert";
import { after, before, describe, it, mock } from "node:test";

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
    const config = await testConfig({ application: { mongodbUrl: mongoUri } });
    indiekit = await Indiekit.initialize({ config });
    await indiekit.connectMongodbClient();
  });

  after(async () => {
    await client.close();
    await mongoServer.stop();
    indiekit.closeMongodbClient();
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

    /**
     * @type {Array<{ key: object, unique?: boolean }>}
     */
    const indexes =
      (await indiekit.collections.get("indexed")?.indexes()) ?? [];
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
    const config = await testConfig({ application: { mongodbUrl: mongoUri } });
    const ordered = await Indiekit.initialize({ config });

    // The order `server()` uses after this change: plug-ins first, so every
    // `addCollection` in an `init()` runs with no database to resolve from
    await ordered.installPlugins();
    await ordered.connectMongodbClient();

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
      ordered.closeMongodbClient();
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
});
