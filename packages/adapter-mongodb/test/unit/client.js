import { strict as assert } from "node:assert";
import { after, describe, it } from "node:test";

import { MongoMemoryServer } from "mongodb-memory-server";

import { getMongodbClient } from "../../lib/client.js";

const mongod = await MongoMemoryServer.create();

describe("adapter-mongodb/lib/client", async () => {
  after(async () => {
    await mongod.stop();
  });

  it("Connects to MongoDB database", async () => {
    const mongodbUrl = mongod.getUri();
    const result = await getMongodbClient(mongodbUrl);

    assert.ok(result?.client, "no MongoDB client");
    // `s` is internal to the driver, so is missing from its types
    const client = /** @type {MongoClient & { s: { url: string } }} */ (
      result.client
    );
    assert.equal(client.s.url, mongodbUrl);

    result.client.close();
  });

  it("Returns error if can’t create a MongoDB client", async () => {
    const result = await getMongodbClient("https://foo.bar");

    assert.equal(
      result?.error?.message,
      `Invalid scheme, expected connection string to start with "mongodb://" or "mongodb+srv://"`,
    );
  });

  // Uses an in-memory server with authentication enabled rather than whatever
  // happens to be listening on port 27017. The suite must not depend on a
  // service it did not start: `docs/development.md` puts MongoDB on 27018, so
  // a correctly configured machine would otherwise fail here after a
  // 30-second server-selection timeout.
  it("Returns error if can’t connect to MongoDB client", async () => {
    const authServer = await MongoMemoryServer.create({
      auth: { enable: true },
    });
    try {
      const uri = authServer
        .getUri()
        .replace("mongodb://", "mongodb://foo:bar@");
      const result = await getMongodbClient(uri);

      assert.equal(result?.error?.message, "Authentication failed.");
    } finally {
      await authServer.stop();
    }
  });
});

/**
 * @import { MongoClient } from "mongodb"
 */
