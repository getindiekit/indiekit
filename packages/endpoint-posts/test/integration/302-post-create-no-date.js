import { strict as assert } from "node:assert";
import { after, describe, it } from "node:test";

import { mockAgent } from "@indiekit-test/mock-agent";
import { testServer } from "@indiekit-test/server";
import { testCookie } from "@indiekit-test/session";
import supertest from "supertest";

await mockAgent("endpoint-posts");
const server = await testServer({
  application: { micropubEndpoint: "https://micropub-endpoint.example" },
});
const request = supertest.agent(server);

describe("endpoint-posts POST /posts/create", () => {
  it("Creates post given no publication date at all", async () => {
    // The form always sends `publication-date`, but a request that leaves both
    // it and `published` out used to reach `Temporal` with nothing to parse
    const result = await request
      .post("/posts/create")
      .type("form")
      .set("cookie", await testCookie())
      .send({ type: "entry" })
      .send({ content: "Foobar" });

    assert.equal(result.status, 302);
    assert.match(result.text, /Found. Redirecting to \/posts\?success/);
  });

  after(() => server.close());
});
