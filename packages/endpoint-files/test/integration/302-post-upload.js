import { strict as assert } from "node:assert";
import { after, describe, it } from "node:test";

import { getFixture } from "@indiekit-test/fixtures";
import { mockAgent } from "@indiekit-test/mock-agent";
import { testServer } from "@indiekit-test/server";
import { testCookie } from "@indiekit-test/session";
import supertest from "supertest";

await mockAgent("endpoint-files");
const server = await testServer({
  application: { mediaEndpoint: "https://media-endpoint.example" },
});
const request = supertest.agent(server);

describe("endpoint-files POST /files/upload", () => {
  it("Uploads file and redirects to files page", async () => {
    const result = await request
      .post("/files/upload")
      .set("cookie", await testCookie())
      .attach("file", getFixture("file-types/photo.jpg", false), "photo.jpg");

    assert.equal(result.status, 302);
    assert.match(result.text, /Found. Redirecting to \/files\?success/);
  });

  it("Uploads several files and redirects to files page", async () => {
    const result = await request
      .post("/files/upload")
      .set("cookie", await testCookie())
      .attach("file", getFixture("file-types/photo.jpg", false), "photo.jpg")
      .attach("file", getFixture("file-types/photo.jpg", false), "photo2.jpg");

    assert.equal(result.status, 302);
    assert.equal(
      decodeURIComponent(result.headers.location),
      "/files?success=2 files uploaded",
    );
  });

  after(() => server.close());
});
