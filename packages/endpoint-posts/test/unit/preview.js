import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import { getPreview } from "../../lib/preview.js";

const me = "https://website.example";

describe("endpoint-posts/lib/preview", () => {
  it("Renders Markdown", () => {
    assert.equal(
      getPreview("**bold** and <ins>added</ins>", me).trim(),
      "<p><strong>bold</strong> and <ins>added</ins></p>",
    );
  });

  it("Renders images, with URLs relative to publication", () => {
    const html = getPreview("![Alt](/photo.jpg)", me);

    assert.match(html, /<img[^>]+src="https:\/\/website\.example\/photo\.jpg"/);
    assert.match(html, /alt="Alt"/);
    assert.equal(
      getPreview('<video src="/a.mp4" poster="/a.jpg"></video>', me).trim(),
      '<p><video poster="https://website.example/a.jpg" src="https://website.example/a.mp4"></video></p>',
    );
  });

  it("Keeps invalid URLs as written", () => {
    assert.match(getPreview("![Alt](http://)", me), /<img[^>]+src="http:\/\/"/);
  });

  it("Opens links in a new tab, without sending referrer", () => {
    assert.equal(
      getPreview("[Link](/page)", me).trim(),
      '<p><a rel="noreferrer" target="_blank" href="https://website.example/page">Link</a></p>',
    );
  });

  it("Removes HTML that could run scripts", () => {
    for (const html of [
      "<script>alert(1)</script>",
      '<img src="x" onerror="alert(1)">',
      '<a href="javascript:alert(1)">Link</a>',
      '<iframe srcdoc="<script>alert(1)</script>"></iframe>',
      '<svg onload="alert(1)"></svg>',
      '<form action="/"><button>Send</button></form>',
      '<markdown-preview for="content">Text</markdown-preview>',
      '<p id="content" style="position: fixed">Text</p>',
    ]) {
      assert.doesNotMatch(
        getPreview(html, me),
        /alert|onerror|<iframe|<svg|<form|<button|<markdown|id=|style=/,
      );
    }
  });
});
