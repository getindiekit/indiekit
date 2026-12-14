import { strict as assert } from "node:assert";
import { after, describe, it } from "node:test";

import { mockAgent } from "@indiekit-test/mock-agent";
import { testServer } from "@indiekit-test/server";
import { testToken } from "@indiekit-test/token";
import supertest from "supertest";

await mockAgent("endpoint-micropub");
const server = await testServer();
const request = supertest.agent(server);

describe("indiekit response compression", () => {
  it("Compresses response with Brotli", async () => {
    const result = await request
      .get("/assets/app-[hash].css")
      .set("accept-encoding", "gzip, deflate, br");

    assert.equal(result.status, 200);
    assert.equal(result.headers["content-encoding"], "br");
    assert.match(result.headers.vary, /Accept-Encoding/);
  });

  it("Compresses response with gzip", async () => {
    const result = await request
      .get("/assets/app-[hash].css")
      .set("accept-encoding", "gzip");

    assert.equal(result.status, 200);
    assert.equal(result.headers["content-encoding"], "gzip");
    assert.match(result.headers.vary, /Accept-Encoding/);
  });

  it("Doesn’t compress response if client doesn’t accept it", async () => {
    const result = await request
      .get("/assets/app-[hash].css")
      .set("accept-encoding", "identity");

    assert.equal(result.status, 200);
    assert.equal(result.headers["content-encoding"], undefined);
    assert.match(result.headers.vary, /Accept-Encoding/);
  });

  it("Sets session cookie on compressed response", async () => {
    const result = await request
      .get("/micropub")
      .auth(await testToken(), { type: "bearer" })
      .set("accept", "application/json")
      .set("accept-encoding", "gzip")
      .query({ q: "config" });

    assert.equal(result.status, 200);
    assert.equal(result.headers["content-encoding"], "gzip");
    assert.ok(result.headers["set-cookie"], "No session cookie set");
  });

  after(() => server.close());
});
