import { strict as assert } from "node:assert";
import { after, describe, it } from "node:test";

import { testServer } from "@indiekit-test/server";
import { testCookie } from "@indiekit-test/session";
import supertest from "supertest";

const server = await testServer();
const request = supertest.agent(server);

describe("endpoint-posts POST /posts/preview", () => {
  it("Returns content as HTML", async () => {
    const response = await request
      .post("/posts/preview")
      .type("form")
      .set("cookie", await testCookie())
      .send({ content: "**bold**" });

    assert.equal(response.status, 200);
    assert.equal(response.type, "text/html");
    assert.equal(response.text.trim(), "<p><strong>bold</strong></p>");
  });

  it("Returns error if not signed in", async () => {
    const response = await supertest(server)
      .post("/posts/preview")
      .type("form")
      .send({ content: "**bold**" });

    assert.equal(response.status, 400);
  });

  after(() => server.close());
});
