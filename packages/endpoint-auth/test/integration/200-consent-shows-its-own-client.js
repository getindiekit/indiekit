import { strict as assert } from "node:assert";
import { after, before, describe, it } from "node:test";

import { testServer } from "@indiekit-test/server";
import supertest from "supertest";

import { createPasswordHash } from "../../lib/password.js";

const server = await testServer();
const request = supertest.agent(server);

/**
 * Start an authorization request
 * @param {string} origin - Client origin
 * @param {object} [pkce] - PKCE parameters
 * @returns {Promise<string>} Request URI
 */
const authorize = async (origin, pkce = {}) => {
  const response = await request
    .get("/auth")
    .query({ client_id: `${origin}/` })
    .query({ redirect_uri: `${origin}/redirect` })
    .query({ response_type: "code" })
    .query({ scope: "create" })
    .query({ state: "12345" })
    .query(pkce);

  return `urn:ietf:params:oauth:request_uri:${response.headers.location.split(":").at(-1)}`;
};

describe("endpoint-auth GET /auth/consent", () => {
  before(async () => {
    process.env.PASSWORD_SECRET = await createPasswordHash("foo");
  });

  it("Shows the client of its own request, not the latest one", async () => {
    const first = await authorize("http://127.0.0.1");

    // Another client starts an authorization request, using PKCE
    await authorize("http://127.0.0.2", {
      code_challenge: "OfYAxt8zU2dAPDWQxTAUIteRzMsoj9QBdMIVEDOErUo",
      code_challenge_method: "S256",
    });

    const result = await request
      .get("/auth/consent")
      .query({ request_uri: first });

    assert.equal(result.status, 200);
    assert.equal(result.text.includes("127.0.0.2"), false);
    assert.equal(
      result.text.includes(
        "127.0.0.1 is not using Proof of Key Code Exchange (PKCE)",
      ),
      true,
    );
  });

  after(() => server.close());
});
