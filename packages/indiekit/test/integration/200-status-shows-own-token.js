import { strict as assert } from "node:assert";
import { after, describe, it } from "node:test";

import { testServer } from "@indiekit-test/server";
import { testToken } from "@indiekit-test/token";
import supertest from "supertest";

const server = await testServer();

/**
 * Sign in with a token, then view the status page in that session
 * @param {string} token - Access token
 * @returns {Promise<string>} Status page
 */
const statusPage = async (token) => {
  const agent = supertest.agent(server);
  await agent.get("/status").auth(token, { type: "bearer" });
  const result = await agent.get("/status");

  assert.equal(result.status, 200);
  return result.text;
};

describe("indiekit GET /status", () => {
  it("Shows each session its own access token", async () => {
    const first = await testToken({ scope: "create update delete media" });
    const second = await testToken({ scope: "media" });

    await statusPage(first);
    const page = await statusPage(second);

    assert.equal(page.includes(first), false, "shows another session’s token");
    assert.equal(page.includes(second), true);
  });

  after(() => server.close());
});
