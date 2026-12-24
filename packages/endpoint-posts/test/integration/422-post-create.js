import { strict as assert } from "node:assert";
import { after, describe, it } from "node:test";

import { testServer } from "@indiekit-test/server";
import { testCookie } from "@indiekit-test/session";
import { JSDOM } from "jsdom";
import supertest from "supertest";

const server = await testServer();
const request = supertest.agent(server);

describe("endpoint-posts POST /posts/create", () => {
  it("Returns 422 error invalid form submission", async () => {
    const response = await request
      .post("/posts/create")
      .set("cookie", await testCookie())
      .send({ type: "entry" })
      .send({ postType: "note" })
      .send({ geo: "foobar" });
    const { document } = new JSDOM(response.text).window;
    const $title = document.querySelector("title");
    const $contentError = document.querySelector(
      "#content-error .error-message__text",
    );
    const $geoError = document.querySelector("#geo-error .error-message__text");

    assert.equal(response.status, 422);
    assert.ok($title, "title element not found");
    assert.equal(
      $title.textContent,
      "Error: Create a new custom note post type post - Test configuration",
    );
    assert.ok($contentError, "span element not found");
    assert.equal($contentError.textContent, "Enter some content");
    assert.ok($geoError, "span element not found");
    assert.equal($geoError.textContent, "Enter valid coordinates");
  });

  it("Returns 422 error scheduling a post without a date", async () => {
    const response = await request
      .post("/posts/create")
      .set("cookie", await testCookie())
      .send({ type: "entry" })
      .send({ postType: "note" })
      .send({ content: "Test note" })
      .send({ "publication-date": "scheduled" })
      .send({ published: "" });
    const { document } = new JSDOM(response.text).window;
    const $publishedError = document.querySelector(
      "#published-error .error-message__text",
    );

    assert.equal(response.status, 422);
    assert.ok($publishedError, "no error shown for the publication date");
    assert.equal($publishedError.textContent, "Enter a publication date");
  });

  it("Opens advanced options to show the publication date error", async () => {
    const response = await request
      .post("/posts/create")
      .set("cookie", await testCookie())
      .send({ type: "entry" })
      .send({ postType: "note" })
      .send({ content: "Test note" })
      .send({ "publication-date": "scheduled" })
      .send({ published: "" });
    const { document } = new JSDOM(response.text).window;
    const $published = document.querySelector("#published");

    assert.equal(response.status, 422);
    assert.ok($published, "publication date field not found");
    const $details = $published.closest("details");
    assert.ok($details, "publication date not shown within a disclosure");
    assert.equal($details.open, true);
  });

  after(() => server.close());
});
