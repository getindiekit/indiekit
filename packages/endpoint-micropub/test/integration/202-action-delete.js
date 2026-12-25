import { strict as assert } from "node:assert";
import { after, before, describe, it } from "node:test";

import { testDatabase } from "@indiekit-test/database";
import { mockAgent } from "@indiekit-test/mock-agent";
import { testServer } from "@indiekit-test/server";
import { testToken } from "@indiekit-test/token";
import supertest from "supertest";

await mockAgent("endpoint-micropub");
const { client, mongoServer, mongoUri } = await testDatabase();
const server = await testServer({
  "@indiekit/adapter-mongodb": { url: mongoUri },
});
const request = supertest.agent(server);

describe("endpoint-micropub POST /micropub", () => {
  /**
   * @type {Response}
   */
  let response;

  before(async () => {
    response = await request
      .post("/micropub")
      .auth(await testToken(), { type: "bearer" })
      .send({
        type: ["h-entry"],
        properties: {
          name: ["Foobar"],
          category: ["test1", "test2"],
        },
      });
  });

  it("Deletes post", async () => {
    const result = await request
      .post("/micropub")
      .auth(await testToken(), { type: "bearer" })
      .send({
        action: "delete",
        url: response.header.location,
      });

    assert.equal(result.status, 200);
    assert.equal(result.header.location, undefined);
    assert.match(result.body.success_description, /\bPost deleted\b/);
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
