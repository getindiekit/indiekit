import { strict as assert } from "node:assert";
import { after, describe, it } from "node:test";

import { mockAgent } from "@indiekit-test/mock-agent";
import { testServer } from "@indiekit-test/server";
import { testCookie } from "@indiekit-test/session";
import { JSDOM } from "jsdom";
import supertest from "supertest";

await mockAgent("endpoint-webmention-io");
const server = await testServer({
  plugins: ["@indiekit/endpoint-webmention-io"],
});
const request = supertest.agent(server);

describe("endpoint-webmention-io GET /webmentions", () => {
  it("Returns list of webmentions", async () => {
    const response = await request
      .get("/webmentions")
      .set("cookie", await testCookie());
    const { document } = new JSDOM(response.text).window;
    const $p = document.querySelector(".card__body p");

    assert.ok($p, "p element not found");
    assert.equal($p.textContent.includes("This looks interesting"), true);
  });

  it("Omits avatar if author has no photo", async () => {
    const response = await request
      .get("/webmentions")
      .set("cookie", await testCookie());
    const { document } = new JSDOM(response.text).window;
    const $img = document.querySelectorAll("img.avatar");

    assert.equal($img.length, 0);
  });

  it("Escapes text from webmention sources", async () => {
    const response = await request
      .get("/webmentions")
      .set("cookie", await testCookie());
    const { document } = new JSDOM(response.text).window;
    const $mention = document.querySelectorAll(".mention")[1];
    const $name = $mention?.querySelector(".user__name");
    const $title = $mention?.querySelector(".card__title");
    const $text = $mention?.querySelector(":scope .card__body p");
    const $target = $mention?.querySelector(":scope .user__meta a");

    assert.ok($mention, "mention not found");
    assert.ok(!$mention.querySelector("script"), "script element found");
    assert.ok(!$mention.querySelector("[onerror]"), "onerror attribute found");
    assert.ok(!$mention.querySelector("[onmouseover]"), "onmouseover found");
    assert.equal($name?.textContent, '<script>alert("author")</script>');
    assert.equal(
      $title?.textContent.trim(),
      `<img src="x" onerror="alert('title')">`,
    );
    assert.equal($text?.textContent, `<img src="x" onerror="alert('text')">`);
    assert.match(
      $target?.getAttribute("href") ?? "",
      /^https:\/\/getindiekit\.com\/"onmouseover="alert/,
    );
  });

  after(() => server.close());
});
