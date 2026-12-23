import { strict as assert } from "node:assert";
import { after, describe, it } from "node:test";

import { testServer } from "@indiekit-test/server";
import { testToken } from "@indiekit-test/token";
import supertest from "supertest";

const server = await testServer({ locale: "es-MX" });
const request = supertest.agent(server);

describe("indiekit GET /status in a regional locale", () => {
  it("Shows region of locale used, and of the one not available", async () => {
    const response = await request
      .get("/status")
      .auth(await testToken(), { type: "bearer" });

    assert.match(response.text, /<p>Español latinoamericano<\/p>/);
    assert.match(response.text, /no se ha traducido a español de México/);
  });

  after(() => server.close());
});
