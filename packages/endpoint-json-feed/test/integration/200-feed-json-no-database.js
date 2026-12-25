import { strict as assert } from "node:assert";
import { after, describe, it } from "node:test";

import { testServer } from "@indiekit-test/server";
import supertest from "supertest";

const server = await testServer({
  plugins: ["@indiekit/endpoint-json-feed"],
});
const request = supertest.agent(server);

describe("endpoint-json-feed GET /feed.json", () => {
  it("Returns empty JSON Feed if no database", async () => {
    const result = await request.get("/feed.json");

    assert.equal(result.status, 200);
    assert.deepEqual(result.body.items, []);
  });

  after(() => {
    server.close();
  });
});
