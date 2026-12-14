import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import {
  escapeHtml,
  getMentionType,
  getMentionTitle,
  getAuthorName,
  normaliseParagraphs,
  sanitiseHtml,
} from "../../lib/utils.js";

describe("endpoint-webmention-io/lib/utils", () => {
  it("Gets mention type from `wm-property`", () => {
    assert.equal(getMentionType("in-reply-to"), "reply");
    assert.equal(getMentionType("like-of"), "like");
    assert.equal(getMentionType("repost-of"), "repost");
    assert.equal(getMentionType("bookmark-of"), "bookmark");
    assert.equal(getMentionType("rsvp"), "rsvp");
    assert.equal(getMentionType("jam-of"), "mention");
  });

  it("Gets mention title", async (t) => {
    await t.test("from mention name", () => {
      assert.equal(
        getMentionTitle({ "wm-property": "like-of", name: "Cheese" }),
        "Cheese",
      );
    });

    await t.test("from mention type", () => {
      assert.equal(getMentionTitle({ "wm-property": "rsvp" }), "RSVP");
    });
  });

  it("Gets author name", async (t) => {
    await t.test("from author name", () => {
      assert.equal(
        getAuthorName({
          author: { name: "Paul", url: "https://website.example" },
        }),
        "Paul",
      );
    });

    await t.test("from author URL", () => {
      assert.equal(
        getAuthorName({ author: { url: "https://website.example" } }),
        "website.example",
      );
    });

    await t.test("from source URL", () => {
      assert.equal(
        getAuthorName({ url: "https://another.example/likes/1" }),
        "another.example/likes/1",
      );
    });

    await t.test("from author name if author URL isn’t a URL", () => {
      assert.equal(
        getAuthorName({ author: { name: "Paul", url: "paul" } }),
        "Paul",
      );
    });

    await t.test("from author URL if it isn’t a URL", () => {
      assert.equal(getAuthorName({ author: { url: "paul" } }), "paul");
    });
  });

  it("Escapes text for use in HTML", () => {
    assert.equal(
      escapeHtml(`<img src="x" onerror='alert(1)'> & more`),
      "&lt;img src=&quot;x&quot; onerror=&#39;alert(1)&#39;&gt; &amp; more",
    );
    assert.equal(escapeHtml("Plain text"), "Plain text");
  });

  it("Normalises paragraphs", async (t) => {
    await t.test("with one paragraph", () => {
      assert.equal(normaliseParagraphs("foo"), "<p>foo</p>");
    });

    await t.test("with two paragraph", () => {
      assert.equal(
        normaliseParagraphs("foo<br><br/>bar"),
        "<p>foo</p><p>bar</p>",
      );
    });
  });

  it("Sanitises HTML", () => {
    const html = `<h1>Title</h1>
<p>Foo</p>
<p><a href="https://brid.gy/publish/mastodon"></a></p>`;
    assert.equal(sanitiseHtml(html), `<h3>Title</h3>\n<p>Foo</p>\n`);
  });
});
