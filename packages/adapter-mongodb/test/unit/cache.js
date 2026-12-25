import { strict as assert } from "node:assert";
import { after, before, describe, it } from "node:test";

import { MongoMemoryServer } from "mongodb-memory-server";

import { getCache } from "../../lib/cache.js";

describe("adapter-mongodb/lib/cache", () => {
  /**
   * @type {MongoMemoryServer}
   */
  let mongoServer;

  /**
   * @type {string}
   */
  let mongoUri;

  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    mongoUri = mongoServer.getUri();
  });

  after(async () => {
    await mongoServer.stop();
  });

  it("Returns a store for a URL", async () => {
    const cache = getCache(mongoUri);

    assert.ok(cache);
    assert.equal(typeof cache.get, "function");
    assert.equal(typeof cache.set, "function");

    // A real server, not a made-up address: `@keyv/mongo` opens its own
    // connection, and `disconnect` has to reach the server to close it
    // cleanly. Pointed at nothing, the test passes in milliseconds and then
    // the process hangs for 30 seconds on the open handle.
    await cache.set("probe", "stored");
    assert.equal(await cache.get("probe"), "stored");

    await cache.disconnect();
  });

  it("Returns false without a URL, which is how core reads ‘no cache’", () => {
    assert.equal(getCache(), false);
    assert.equal(getCache(""), false);
    assert.equal(getCache(false), false);
  });
});
