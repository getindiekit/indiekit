import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import { getLinks, htmlToText } from "../../lib/html.js";

describe("util/lib/html", () => {
  it("Gets links from HTML", () => {
    const result = getLinks(
      '<p>Hello <a href="/hello">world</a>, hello <a href="https://moon.example/?a=1&amp;b=2"><em>moon</em> base</a>.</p>',
    );

    assert.deepEqual(result, [
      { text: "moon base", url: "https://moon.example/?a=1&b=2" },
    ]);
  });

  it("Gets links without text", () => {
    const result = getLinks(
      '<a href="https://moon.example"><img src="moon.jpg" alt="Moon"></a>',
    );

    assert.deepEqual(result, [{ text: "", url: "https://moon.example" }]);
  });

  it("Gets no links with an invalid URL", () => {
    assert.deepEqual(getLinks('<a href="https://moon example">moon</a>'), []);
  });

  it("Gets link text as it appears in converted text", () => {
    const html =
      '<p>Watch <a href="https://tj.example">Tom &amp; Jerry</a> or <a href="https://cafe.example">caf&eacute;   <b>life</b>\n now</a>.</p>';
    const result = getLinks(html);

    assert.deepEqual(result, [
      { text: "Tom & Jerry", url: "https://tj.example" },
      { text: "café life now", url: "https://cafe.example" },
    ]);

    const text = htmlToText(html);
    for (const link of result) {
      assert.ok(text.includes(link.text), link.text);
    }
  });

  it("Gets link text without markup", () => {
    const result = getLinks(
      '<a href="https://evil.example"><scr<script>ipt>alert(1)</script>hi</a>',
    );

    assert.equal(result.length, 1);
    assert.doesNotMatch(result[0].text, /</);
  });

  it("Gets links from HTML with many unclosed tags", () => {
    const result = getLinks(`<p>${'<a href="http://!"'.repeat(4000)}>moon</a>`);

    assert.deepEqual(result, [{ text: "moon", url: "http://!" }]);
  });

  it("Gets text of a link nested in another as its own", () => {
    const result = getLinks(
      '<p><a href="https://one.example">one <a href="https://two.example">two</a></p>',
    );

    assert.deepEqual(result, [
      { text: "one", url: "https://one.example" },
      { text: "two", url: "https://two.example" },
    ]);
  });

  it("Converts HTML to text, without images or link URLs", () => {
    const result = htmlToText(
      '<p><img src="sandwich.jpg" alt="Sandwich">I ate a <em>cheese</em> <a href="https://sandwich.example">sandwich</a>, which was &gt; 10.</p>',
    );

    assert.equal(result, "I ate a cheese sandwich, which was > 10.");
  });

  it("Omits image captions and their links", () => {
    const html =
      '<p>Lunch</p><figure><img src="lunch.jpg" alt=""><figcaption>Photo by <a href="https://bob.example">Bob</a></figcaption></figure>';

    assert.equal(htmlToText(html), "Lunch");
    assert.deepEqual(getLinks(html), []);
  });
});
