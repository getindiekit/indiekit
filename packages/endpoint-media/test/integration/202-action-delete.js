import { strict as assert } from "node:assert";
import { before, after, describe, it } from "node:test";

import { testDatabase } from "@indiekit-test/database";
import { getFixture } from "@indiekit-test/fixtures";
import { mockAgent } from "@indiekit-test/mock-agent";
import { testServer } from "@indiekit-test/server";
import { testToken } from "@indiekit-test/token";
import supertest from "supertest";

await mockAgent("endpoint-media");
const { client, mongoServer, mongoUri } = await testDatabase();
const server = await testServer({
  "@indiekit/adapter-mongodb": { url: mongoUri },
});
const request = supertest.agent(server);

describe("endpoint-media POST /media", () => {
  /**
   * @type {Response}
   */
  let response;

  before(async () => {
    response = await request
      .post("/media")
      .auth(await testToken(), { type: "bearer" })
      .set("accept", "application/json")
      .attach("file", getFixture("file-types/photo.jpg", false), "photo.jpg");
  });

  it("Deletes file", async () => {
    const result = await request
      .post("/media")
      .auth(await testToken(), { type: "bearer" })
      .send({
        action: "delete",
        url: response.header.location,
      });

    assert.equal(result.status, 200);
    assert.equal(result.header.location, undefined);
    assert.match(result.body.success_description, /\bFile deleted\b/);
  });

  after(async () => {
    await client.close();
    await mongoServer.stop();
    server.close((error) => process.exit(error ? 1 : 0));
  });
});

/**
 * @import { Response } from "supertest"
 */
