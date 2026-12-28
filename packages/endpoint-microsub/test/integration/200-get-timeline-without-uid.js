import { strict as assert } from "node:assert";
import { after, before, describe, it } from "node:test";

import { uuidv7At } from "@indiekit/util";
import { testDatabase } from "@indiekit-test/database";
import { testServer } from "@indiekit-test/server";
import { testCookie } from "@indiekit-test/session";
import supertest from "supertest";

const { client, mongoServer, mongoUri } = await testDatabase();

// Indiekit uses ‘indiekit’ as its default database, not ‘test’
const database = client.db("indiekit");

// A database an earlier release indexed: the same key, without the partial
// filter. Starting the server has to replace it, or the deployment keeps the
// constraint that this fixes.
await database
  .collection("microsub_items")
  .createIndex({ channel: 1, uid: 1 }, { unique: true });

const server = await testServer({
  "@indiekit/adapter-mongodb": { url: mongoUri },
  plugins: ["@indiekit/endpoint-microsub"],
});
const request = supertest.agent(server);
const cookie = await testCookie();

/**
 * @type {{ channelUid?: string }}
 */
const fixture = {};

describe("endpoint-microsub GET /microsub?action=timeline", () => {
  before(async () => {
    const created = await request
      .post("/microsub")
      .type("form")
      .set("cookie", cookie)
      .send({ action: "channels", name: "Tech News" });

    fixture.channelUid = created.body.uid;
  });

  it("Narrows the index an earlier release created", async () => {
    /**
     * @type {Array<{ name?: string, partialFilterExpression?: object }>}
     */
    const indexes = await database.collection("microsub_items").indexes();
    const index = indexes.find(
      (candidate) => candidate.name === "channel_1_uid_1",
    );

    assert.deepEqual(index?.partialFilterExpression, {
      channel: { $exists: true },
      uid: { $exists: true },
    });
  });

  it("Stores items from a feed that identifies none of them", async () => {
    // `uid` is a feed’s own identifier for an item, and a feed need not give
    // one. Two such items in the same channel have to be able to coexist.
    await database.collection("microsub_items").insertMany(
      Array.from({ length: 2 }, (_, index) => {
        const published = new Date(Date.UTC(2026, 0, index + 1));

        return {
          channel: fixture.channelUid,
          id: uuidv7At(published.getTime()),
          type: "entry",
          url: `https://website.example/${index}`,
          name: `Item ${index}`,
          published,
          readBy: [],
        };
      }),
    );

    const response = await request
      .get(`/microsub?action=timeline&channel=${fixture.channelUid}`)
      .set("cookie", cookie);

    assert.equal(response.status, 200);
    assert.deepEqual(
      response.body.items.map((/** @type {MicrosubPost} */ item) => item.name),
      ["Item 1", "Item 0"],
    );
  });

  after(async () => {
    await client.close();
    await mongoServer.stop();
    server.close((error) => process.exit(error ? 1 : 0));
  });
});
