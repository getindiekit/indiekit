import { strict as assert } from "node:assert";
import { after, describe, it } from "node:test";

import { testServer } from "@indiekit-test/server";
import { testToken } from "@indiekit-test/token";
import { JSDOM } from "jsdom";
import supertest from "supertest";

const server = await testServer({
  application: { url: "https://server.example/indiekit" },
});
const request = supertest.agent(server);

describe("indiekit (served from a subpath)", () => {
  it("Serves pages from within base path", async () => {
    const response = await request
      .get("/indiekit/status")
      .auth(await testToken(), { type: "bearer" });

    assert.equal(response.status, 200);
  });

  it("Doesn’t serve pages outside base path", async () => {
    const response = await request
      .get("/status")
      .auth(await testToken(), { type: "bearer" });

    assert.equal(response.status, 404);
  });

  it("Resolves asset and page URLs within base path", async () => {
    const response = await request
      .get("/indiekit/status")
      .auth(await testToken(), { type: "bearer" });
    const { document } = new JSDOM(response.text).window;

    const script = document.querySelector("script[src]")?.getAttribute("src");
    const stylesheet = document
      .querySelector("link[rel=stylesheet]")
      ?.getAttribute("href");
    const manifest = document
      .querySelector("link[rel=manifest]")
      ?.getAttribute("href");

    assert.ok(script, "script element not found");
    assert.ok(stylesheet, "stylesheet link not found");
    assert.match(
      script,
      /^https:\/\/server\.example\/indiekit\/assets\/app-\w+\.js$/,
    );
    assert.match(
      stylesheet,
      /^https:\/\/server\.example\/indiekit\/assets\/app-\w+\.css$/,
    );
    assert.equal(manifest, "https://server.example/indiekit/app.webmanifest");

    // Every root-relative link, image and form is within base path
    const urls = [...document.querySelectorAll("[href], [src], [action]")].map(
      (element) =>
        element.getAttribute("href") ||
        element.getAttribute("src") ||
        element.getAttribute("action") ||
        "",
    );
    const rootRelative = urls.filter(
      (url) => url.startsWith("/") && !url.startsWith("//"),
    );

    assert.ok(rootRelative.length > 0, "no root-relative URLs to check");
    for (const url of rootRelative) {
      assert.ok(url.startsWith("/indiekit/"), `${url} not within base path`);
    }
  });

  it("Fetches stylesheet from within base path", async () => {
    const response = await request
      .get("/indiekit/status")
      .auth(await testToken(), { type: "bearer" });
    const { document } = new JSDOM(response.text).window;
    const href = document
      .querySelector("link[rel=stylesheet]")
      ?.getAttribute("href");

    assert.ok(href, "stylesheet link not found");
    const { pathname } = new URL(href);
    const styles = await request.get(pathname);

    assert.equal(styles.status, 200);
    assert.equal(styles.type, "text/css");
  });

  it("Redirects within base path", async () => {
    const response = await request.get("/indiekit/session/logout");

    assert.equal(response.status, 302);
    assert.equal(response.header.location, "/indiekit/");
  });

  it("Redirects to login within base path", async () => {
    const response = await supertest(server).get("/indiekit/status");

    assert.equal(response.status, 302);
    assert.equal(
      response.header.location,
      "/indiekit/session/login?redirect=/indiekit/status",
    );
  });

  it("Returns web app manifest scoped to base path", async () => {
    const response = await request.get("/indiekit/app.webmanifest");

    assert.equal(response.body.scope, "/indiekit/");
    assert.equal(response.body.start_url, "/indiekit/?homescreen");
  });

  it("Returns client metadata within base path", async () => {
    const response = await request.get("/indiekit/id");

    assert.equal(response.body.client_id, "https://server.example/indiekit/id");
    assert.equal(
      response.body.logo_uri,
      "https://server.example/indiekit/assets/app-icon-512-any.png",
    );
  });

  after(() => server.close());
});
