import { strict as assert } from "node:assert";
import { after, describe, it } from "node:test";

import { testServer } from "@indiekit-test/server";
import supertest from "supertest";

const server = await testServer();
const request = supertest.agent(server);

describe("endpoint-media GET /media/<file path>", () => {
  it("Returns 404, not a redirect to the login page", async () => {
    const result = await request.get("/media/photos/2026/09/06/photo.jpg");

    assert.equal(result.status, 404);
    assert.equal(result.headers.location, undefined);
  });

  after(() => server.close());
});
