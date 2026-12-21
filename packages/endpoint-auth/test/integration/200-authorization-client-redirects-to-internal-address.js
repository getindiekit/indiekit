import { strict as assert } from "node:assert";
import { after, before, describe, it } from "node:test";

import { testServer } from "@indiekit-test/server";
import { MockAgent, setGlobalDispatcher } from "@indiekit-test/undici";
import supertest from "supertest";

import { createPasswordHash } from "../../lib/password.js";

// Clients whose pages redirect, to an internal address or to another client
const internal = { requests: 0 };
const agent = new MockAgent();
agent.disableNetConnect();
agent.enableNetConnect(/(?:127\.0\.0\.1:\d{5})/);
for (const origin of [
  "https://redirects.example",
  "https://declares.example",
]) {
  agent
    .get(origin)
    .intercept({ path: "/" })
    .reply(302, "", { headers: { location: "http://127.0.0.1:8080/" } })
    .persist();
}
agent
  .get("http://127.0.0.1:8080")
  .intercept({ path: "/" })
  .reply(() => {
    internal.requests++;
    return {
      statusCode: 200,
      data: { client_id: "http://127.0.0.1:8080/", client_name: "Internal" },
    };
  })
  .persist();
setGlobalDispatcher(agent);

const server = await testServer();
const request = supertest.agent(server);

/**
 * Start authorization and return the consent page
 * @param {string} client_id - Client identifier
 * @param {string} redirect_uri - Redirect URI
 * @returns {Promise<import("supertest").Response>} Consent page response, or
 *   authorization response
 */
const consentPage = async (client_id, redirect_uri) => {
  const authorization = await request
    .get("/auth")
    .query({ client_id, redirect_uri })
    .query({ response_type: "code" })
    .query({ scope: "create" })
    .query({ state: "12345" });
  if (authorization.status !== 302) {
    return authorization;
  }

  const reference = authorization.headers.location.split(":").at(-1);
  return request
    .get("/auth/consent")
    .query({ request_uri: `urn:ietf:params:oauth:request_uri:${reference}` });
};

describe("endpoint-auth GET /auth client discovery", () => {
  before(async () => {
    process.env.PASSWORD_SECRET = await createPasswordHash("foo");
  });

  it("Doesn’t follow a client redirect to an internal address", async () => {
    internal.requests = 0;
    const result = await consentPage(
      "https://redirects.example/",
      "https://redirects.example/redirect",
    );

    assert.equal(result.status, 200);
    assert.equal(internal.requests, 0);
    assert.equal(result.text.includes("Internal"), false);
  });

  it("Doesn’t follow a redirect to an internal address checking redirect URI", async () => {
    internal.requests = 0;
    await consentPage(
      "https://declares.example/",
      "https://elsewhere.example/redirect",
    );

    assert.equal(internal.requests, 0);
  });

  // A public-to-public redirect is not covered here: `safeFetch` resolves host
  // names with `dns.lookup`, and undici's MockAgent does not intercept DNS, so
  // a mocked host never resolves and is refused before it is requested.

  after(() => server.close());
});
