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

describe("endpoint-posts POST /posts/:uid/update", () => {
  it("Deletes properties whose fields were emptied", async () => {
    const result = await request
      .post("/posts/123/update")
      .type("form")
      .set("cookie", await testCookie())
      .send({ type: "entry", name: "", summary: "", content: "Foobar" });

    assert.equal(result.status, 302);
    assert.equal(result.headers.location, "/posts?success=Deleted%20name");
  });

  after(() => server.close());
});
