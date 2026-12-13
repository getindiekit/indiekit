import { strict as assert } from "node:assert";
import { after, before, describe, it } from "node:test";

import { mockAgent } from "@indiekit-test/mock-agent";
import { testServer } from "@indiekit-test/server";
import supertest from "supertest";

import { signToken } from "../../lib/token.js";

await mockAgent("endpoint-auth");
const server = await testServer();
const request = supertest.agent(server);

describe("endpoint-auth POST /auth/token", () => {
  before(async () => {
    await request
      .get("/auth")
      .query({ client_id: "https://auth-endpoint.example" })
      .query({ redirect_uri: "https://auth-endpoint.example/redirect" })
      .query({ response_type: "code" })
      .query({ state: "12345" });
  });

  it("Returns profile information with access token", async () => {
    const code = await signToken({
      access_token: "token",
      client_id: "https://auth-endpoint.example",
      me: "https://website.example",
      redirect_uri: "https://auth-endpoint.example/redirect",
      scope: "profile create",
      token_type: "Bearer",
    });
    const result = await request
      .post("/auth/token")
      .set("accept", "application/json")
      .query({ client_id: "https://auth-endpoint.example" })
      .query({ code })
      .query({ grant_type: "authorization_code" })
      .query({ redirect_uri: "https://auth-endpoint.example/redirect" });

    assert.equal(result.status, 200);
    assert.equal(result.body.me, "https://website.example");
    assert.equal(result.body.profile.name, "Jane Example");
    assert.equal(
      result.body.profile.photo,
      "https://website.example/photo.jpg",
    );
  });

  after(() => server.close());
});
