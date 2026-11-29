import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import { prefixHtmlUrls } from "../../lib/middleware/base-path.js";
import { getBasePath, withBasePath } from "../../lib/utils.js";

describe("indiekit/lib/utils (base path)", () => {
  it("Gets base path from application URL", () => {
    assert.equal(getBasePath("https://server.example/indiekit"), "/indiekit");
    assert.equal(getBasePath("https://server.example/indiekit/"), "/indiekit");
    assert.equal(getBasePath("https://server.example/a/b/"), "/a/b");
  });

  it("Gets empty base path if served from root, or no URL", () => {
    assert.equal(getBasePath("https://server.example"), "");
    assert.equal(getBasePath("https://server.example/"), "");
    assert.equal(getBasePath(), "");
    assert.equal(getBasePath("not a url"), "");
  });

  it("Prefixes root-relative paths with base path", () => {
    assert.equal(withBasePath("/", "/indiekit"), "/indiekit/");
    assert.equal(withBasePath("/status", "/indiekit"), "/indiekit/status");
    assert.equal(
      withBasePath("/session/login?redirect=/posts", "/indiekit"),
      "/indiekit/session/login?redirect=/posts",
    );
  });

  it("Doesn’t prefix paths already within base path", () => {
    assert.equal(withBasePath("/indiekit", "/indiekit"), "/indiekit");
    assert.equal(
      withBasePath("/indiekit/posts", "/indiekit"),
      "/indiekit/posts",
    );
    assert.equal(withBasePath("/indiekit?a=b", "/indiekit"), "/indiekit?a=b");
  });

  it("Prefixes paths that only share a prefix with base path", () => {
    assert.equal(
      withBasePath("/indiekit-docs", "/indiekit"),
      "/indiekit/indiekit-docs",
    );
  });

  it("Doesn’t prefix anything other than root-relative paths", () => {
    assert.equal(
      withBasePath("https://website.example/", "/indiekit"),
      "https://website.example/",
    );
    assert.equal(withBasePath("//evil.example", "/indiekit"), "//evil.example");
    assert.equal(withBasePath("posts", "/indiekit"), "posts");
    assert.equal(withBasePath("#main", "/indiekit"), "#main");
    assert.equal(withBasePath("/status", ""), "/status");
  });
});

describe("indiekit/lib/middleware/base-path", () => {
  it("Prefixes root-relative URLs in HTML", () => {
    const html = [
      `<a href="/status">Status</a>`,
      `<a href='/plugins'>Plug-ins</a>`,
      `<form action="/session/login" method="post"></form>`,
      `<img src="/assets/icon.svg" onerror="this.src='/assets/plug-in.svg'">`,
    ].join("");

    assert.equal(
      prefixHtmlUrls(html, "/indiekit"),
      [
        `<a href="/indiekit/status">Status</a>`,
        `<a href='/indiekit/plugins'>Plug-ins</a>`,
        `<form action="/indiekit/session/login" method="post"></form>`,
        `<img src="/indiekit/assets/icon.svg" onerror="this.src='/indiekit/assets/plug-in.svg'">`,
      ].join(""),
    );
  });

  it("Leaves other URLs in HTML alone", () => {
    const html = [
      `<a href="https://getindiekit.com">Indiekit</a>`,
      `<a href="//cdn.example/x.js">CDN</a>`,
      `<a href="#main">Skip</a>`,
      `<a href="/indiekit/posts">Posts</a>`,
      `<p>Visit /status for details</p>`,
    ].join("");

    assert.equal(prefixHtmlUrls(html, "/indiekit"), html);
  });

  it("Leaves HTML alone if served from root", () => {
    const html = `<a href="/status">Status</a>`;

    assert.equal(prefixHtmlUrls(html, ""), html);
  });
});
