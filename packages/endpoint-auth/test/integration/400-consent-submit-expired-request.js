import { strict as assert } from "node:assert";
import { after, before, describe, it } from "node:test";

import { testServer } from "@indiekit-test/server";
import supertest from "supertest";

import { createPasswordHash } from "../../lib/password.js";

const server = await testServer();
const request = supertest.agent(server);

describe("endpoint-auth POST /auth/consent", () => {
  before(async () => {
    process.env.PASSWORD_SECRET = await createPasswordHash("foo");
  });

  it("Returns 400 if server no longer has the request", async () => {
    const result = await request
      .post("/auth/consent")
      .type("form")
      .query({ request_uri: "urn:ietf:params:oauth:request_uri:foobar" })
      .send({ password: "foo" });

    assert.equal(result.status, 400);
    assert.equal(result.text.includes("This request has expired"), true);
  });

  after(() => server.close());
});
