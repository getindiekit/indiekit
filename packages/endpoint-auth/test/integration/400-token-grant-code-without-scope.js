import { strict as assert } from "node:assert";
import { after, before, describe, it } from "node:test";

import { mockAgent } from "@indiekit-test/mock-agent";
import { testServer } from "@indiekit-test/server";
import supertest from "supertest";

import { signToken } from "../../lib/token.js";

await mockAgent("endpoint-auth");
const server = await testServer();
const request = supertest.agent(server);

const client_id = "https://auth-endpoint.example";
const redirect_uri = "https://auth-endpoint.example/redirect";

/**
 * A code issued for authentication only, i.e. without `scope`
 * @returns {Promise<string>} Signed authorization code
 */
const codeWithoutScope = () =>
  signToken({
    client_id,
    jti: crypto.randomUUID(),
    me: "https://website.example",
    redirect_uri,
  });

describe("endpoint-auth code issued without scope", () => {
  before(async () => {
    await request
      .get("/auth")
      .query({ client_id, redirect_uri })
      .query({ response_type: "code" })
      .query({ state: "12345" });
  });

  it("Returns 400 error exchanging it for an access token", async () => {
    const code = await codeWithoutScope();

    const result = await request
      .post("/auth/token")
      .set("accept", "application/json")
      .query({ client_id, code, redirect_uri })
      .query({ grant_type: "authorization_code" });

    assert.equal(result.status, 400);
    assert.equal(result.body.access_token, undefined);
    assert.equal(
      result.body.error_description,
      "Invalid value provided for: `code`",
    );
  });

  it("Can still be exchanged for a profile URL", async () => {
    const code = await codeWithoutScope();

    const result = await request
      .post("/auth")
      .set("accept", "application/json")
      .query({ client_id, code, redirect_uri })
      .query({ grant_type: "authorization_code" });

    assert.equal(result.status, 200);
    assert.equal(result.body.me, "https://website.example");
  });

  after(() => server.close());
});
