import { strict as assert } from "node:assert";
import { after, before, describe, it } from "node:test";

import { testDatabase } from "@indiekit-test/database";
import { mockAgent } from "@indiekit-test/mock-agent";
import { testServer } from "@indiekit-test/server";
import { testToken } from "@indiekit-test/token";
import supertest from "supertest";

// Posts are created through the Micropub endpoint, so this test needs the
// mocks for the store that endpoint publishes to
await mockAgent("endpoint-micropub");
const { client, mongoServer, mongoUri } = await testDatabase();
const server = await testServer({
  "@indiekit/adapter-mongodb": { url: mongoUri },
});
const request = supertest.agent(server);

describe("indiekit GET /feed.jf2", () => {
  /**
   * @type {string}
   */
  let publishedUrl;

  before(async () => {
    const published = await request
      .post("/micropub")
      .auth(await testToken(), { type: "bearer" })
      .send({ type: ["h-entry"], properties: { name: ["Published"] } });

    publishedUrl = published.header.location;

    const deleted = await request
      .post("/micropub")
      .auth(await testToken(), { type: "bearer" })
      .send({ type: ["h-entry"], properties: { name: ["Deleted"] } });

    await request
      .post("/micropub")
      .auth(await testToken(), { type: "bearer" })
      .send({ action: "delete", url: deleted.header.location });
  });

  it("Omits deleted post from JF2 Feed", async () => {
    const result = await request.get("/feed.jf2");

    assert.equal(result.status, 200);
    assert.deepEqual(
      result.body.children.map(
        (/** @type {Jf2Properties} */ child) => child.url,
      ),
      [publishedUrl],
    );
  });

  after(async () => {
    await client.close();
    await mongoServer.stop();
    server.close((error) => process.exit(error ? 1 : 0));
  });
});
