import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import {
  getCanonicalUrl,
  normaliseUrl,
  isSameOrigin,
  isValidRedirect,
} from "../../lib/url.js";

describe("util/lib/url", () => {
  it("Gets canonical URL", () => {
    assert.equal(
      getCanonicalUrl("https://website.example"),
      "https://website.example/",
    );
    assert.equal(
      getCanonicalUrl("path1", "https://website.example"),
      "https://website.example/path1",
    );
    assert.equal(
      getCanonicalUrl("/path2", "https://website.example"),
      "https://website.example/path2",
    );
    assert.equal(
      getCanonicalUrl(
        "https://website.example/path3",
        "https://website.example",
      ),
      "https://website.example/path3",
    );
    assert.equal(getCanonicalUrl("path5", "path4"), "path4/path5");
  });

  it("Normalises URL the same way as canonical URLs", () => {
    const url = "https://website.example/2026/一月/foo";

    assert.equal(
      normaliseUrl(url),
      "https://website.example/2026/%E4%B8%80%E6%9C%88/foo",
    );
    assert.equal(normaliseUrl(url), getCanonicalUrl("/2026/一月/foo", url));
    assert.equal(
      normaliseUrl("https://website.example/2026/%E4%B8%80%E6%9C%88/foo"),
      "https://website.example/2026/%E4%B8%80%E6%9C%88/foo",
    );
    assert.equal(
      normaliseUrl("HTTPS://Website.Example"),
      "https://website.example/",
    );
  });

  it("Returns value given if it can’t be normalised as a URL", () => {
    assert.equal(normaliseUrl("not a url"), "not a url");
    assert.equal(normaliseUrl(""), "");
  });

  it("Throws getting canonical URL from path without base URL", () => {
    assert.throws(() => getCanonicalUrl("path6"), {
      name: "TypeError",
      code: "ERR_INVALID_URL",
    });
  });

  it("Checks if a redirect stays on this site", () => {
    assert.equal(isValidRedirect("/posts/12345"), true);
    assert.equal(isValidRedirect("/posts/12345?success=Post%20updated"), true);
    assert.equal(isValidRedirect("/"), true);

    // A second leading slash, or a backslash browsers normalise to one, makes
    // a protocol-relative URL that leaves the site
    assert.equal(isValidRedirect("//website.example"), false);
    assert.equal(isValidRedirect(String.raw`/\website.example`), false);

    assert.equal(isValidRedirect("https://website.example"), false);
    assert.equal(isValidRedirect("posts/12345"), false);
    assert.equal(isValidRedirect(""), false);
    assert.equal(isValidRedirect(), false);

    // A repeated query parameter arrives as an array, which must not be
    // coerced to a string before the check
    assert.equal(isValidRedirect(["/posts/12345"]), false);
  });

  it("Checks if parsed URL string has given origin", () => {
    assert.equal(
      isSameOrigin(
        "https://mastodon.example/@username/1234567890987654321",
        "https://mastodon.example",
      ),
      true,
    );
    assert.equal(
      isSameOrigin("https://getindiekit.com", "https://mastodon.example"),
      false,
    );
  });
});
