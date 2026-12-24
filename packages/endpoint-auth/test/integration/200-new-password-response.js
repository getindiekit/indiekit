import { strict as assert } from "node:assert";
import { after, describe, it } from "node:test";

import { testServer } from "@indiekit-test/server";
import { JSDOM } from "jsdom";
import supertest from "supertest";

const server = await testServer();
const request = supertest.agent(server);

describe("endpoint-auth POST /auth/new-password", () => {
  it("Returns new password page with generated password secret", async () => {
    const response = await request
      .post("/auth/new-password")
      .type("form")
      .send({ password: "foo" });
    const { document } = new JSDOM(response.text).window;
    const $textarea = document.querySelector("#secret");

    assert.ok($textarea, "textarea element not found");
    assert.match(
      $textarea.textContent,
      /^argon2id:19456:2:1:[\w-]{22}:[\w-]{43}$/,
    );
  });

  after(() => server.close());
});
