import { strict as assert } from "node:assert";
import { after, before, describe, it } from "node:test";

import { testDatabase } from "@indiekit-test/database";
import { mockAgent } from "@indiekit-test/mock-agent";
import { testServer } from "@indiekit-test/server";
import { testToken } from "@indiekit-test/token";
import supertest from "supertest";

await mockAgent("endpoint-syndicate");
const { client, mongoServer, mongoUri } = await testDatabase();
const server = await testServer({
  "@indiekit/adapter-mongodb": { url: mongoUri },
  plugins: ["@indiekit/syndicator-mastodon"],
});
const request = supertest.agent(server);

describe("endpoint-syndicate POST /syndicate", () => {
  before(async () => {
    await request
      .post("/micropub")
      .auth(await testToken(), { type: "bearer" })
      .set("accept", "application/json")
      .send("h=entry")
      .send("name=foobar")
      .send("mp-syndicate-to=https://mastodon.example/@username");
  });

  // `//website.example` begins with a slash, so a check for a leading slash
  // accepts it, but a browser reads it as a protocol-relative URL and leaves
  // the site.
  it("Doesn’t redirect to a protocol-relative URL", async () => {
    const result = await request
      .post("/syndicate")
      .set("accept", "application/json")
      .send({
        syndication: {
          source_url: "https://website.example/notes/foobar/",
          redirect_uri: "//website.example",
        },
        access_token: await testToken(),
      });

    assert.equal(result.status, 403);
    assert.equal(result.headers.location, undefined);
  });

  after(async () => {
    await client.close();
    await mongoServer.stop();
    server.close((error) => process.exit(error ? 1 : 0));
  });
});
