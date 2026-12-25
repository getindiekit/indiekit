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

describe("endpoint-micropub GET /micropub?q=source&uid=*", () => {
  before(async () => {
    await request
      .post("/micropub")
      .auth(await testToken(), { type: "bearer" })
      .set("accept", "application/json")
      .send("h=entry")
      .send("name=Foobar");
  });

  it("Returns 404 error uid not found", async () => {
    const result = await request
      .get("/micropub")
      .auth("JWT", { type: "bearer" })
      .set("accept", "application/json")
      .query({ q: "source" })
      .query({ uid: "unknown-uid" });

    assert.equal(result.status, 404);
    assert.equal(
      result.body.error_description,
      "No database record found for post",
    );
  });

  after(async () => {
    await client.close();
    await mongoServer.stop();
    server.close((error) => process.exit(error ? 1 : 0));
  });
});
