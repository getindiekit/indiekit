import { strict as assert } from "node:assert";
import { createServer } from "node:net";
import { after, before, describe, it } from "node:test";

import { MongoMemoryServer } from "mongodb-memory-server";

import MongodbAdapter from "../../index.js";

/**
 * @returns {{registered: object[], addDatabaseAdapter: (adapter: object) => void}} Minimal Indiekit stand-in recording registrations
 */
const fakeIndiekit = () => {
  /**
  @type {object[]}
   */
  const registered = [];

  return {
    registered,
    addDatabaseAdapter(/** @type {object} */ adapter) {
      registered.push(adapter);
    },
  };
};

describe("adapter-mongodb", async () => {
  /**
  @type {MongoMemoryServer}
   */
  let mongoServer;
  /**
  @type {string}
   */
  let mongoUri;

  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    mongoUri = mongoServer.getUri();
  });

  after(async () => {
    await mongoServer.stop();
  });

  it("Registers when a URL is given in its own options", async () => {
    const Indiekit = fakeIndiekit();
    const adapter = new MongodbAdapter({ url: mongoUri });

    await adapter.init(Indiekit);

    assert.equal(Indiekit.registered.length, 1);
    assert.equal(Indiekit.registered[0], adapter);
  });

  it("Does not register when no URL is configured", async () => {
    const Indiekit = fakeIndiekit();
    const adapter = new MongodbAdapter({ url: undefined });

    await adapter.init(Indiekit);

    assert.deepEqual(Indiekit.registered, []);
  });

  it("Treats an explicit url of false as ‘no database’", async () => {
    const Indiekit = fakeIndiekit();
    const adapter = new MongodbAdapter({ url: false });

    await adapter.init(Indiekit);

    assert.deepEqual(Indiekit.registered, []);
  });

  it("Opens a database whose collections honour the Collection API", async () => {
    const adapter = new MongodbAdapter({ url: mongoUri });
    await adapter.init(fakeIndiekit());

    const { database, cache, close } = await adapter.open();

    assert.ok(database);
    const collection = database.collection("test-check");
    await collection.insertOne({ properties: { uid: "a" } });
    assert.equal(await collection.countDocuments(), 1);
    assert.equal(collection.collectionName, "test-check");
    assert.ok(cache, "MongoDB offers a cache");

    await close();
  });

  it("Reports a uid backfill it cannot finish as fatal", async () => {
    // A server of its own: the document below would fail the backfill in every
    // later test that opens the shared one
    const server = await MongoMemoryServer.create();

    // `finally`, so a failed assertion still stops the server: an abandoned
    // one keeps its `/tmp/mongo-mem-*` directory, which is tmpfs, and holds
    // the test process open
    try {
      const adapter = new MongodbAdapter({ url: server.getUri() });
      await adapter.init(fakeIndiekit());

      const { database, close } = await adapter.open();
      assert.ok(database);

      // `$set: { "properties.uid": … }` cannot create a field inside a
      // scalar, so a post whose `properties` is a number fails the backfill
      const native = /** @type {import("mongodb").Db} */ (database.native);
      await native.collection("posts").insertOne({ properties: 5 });
      await close();

      const reopened = await adapter.open();

      assert.equal(reopened.database, false);
      assert.equal(reopened.fatal, true);
      assert.ok(reopened.error instanceof Error);
    } finally {
      await server.stop();
    }
  });

  it("Reports a connection it cannot open, without throwing", async () => {
    // A port that *refuses*, not one that hangs: the driver waits
    // `serverSelectionTimeoutMS` (30 seconds by default) for a host that
    // silently drops the connection, and `127.0.0.1:1` does exactly that on
    // some hosts. Binding port 0 and closing it again yields a port nothing is
    // listening on, so the connection is refused at once.
    const server = createServer();
    await new Promise((resolve) => {
      server.listen({ host: "127.0.0.1", port: 0 }, () => resolve(undefined));
    });
    const { port } = /** @type {import("node:net").AddressInfo} */ (
      server.address()
    );
    await new Promise((resolve) => {
      server.close(() => resolve(undefined));
    });

    const adapter = new MongodbAdapter({
      // `serverSelectionTimeoutMS` in the URL, not in the client: the driver
      // retries server selection for 30 seconds by default even against a
      // refused port. Shortening the default would also shorten it for a real
      // replica set mid-election, so this asks only for this connection.
      url: `mongodb://127.0.0.1:${port}/indiekit?serverSelectionTimeoutMS=100`,
    });
    await adapter.init(fakeIndiekit());

    const { database, error } = await adapter.open();

    assert.equal(database, false);
    assert.ok(error);
  });
});
