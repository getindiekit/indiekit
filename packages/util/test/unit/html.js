import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import { getLinks, htmlToText } from "../../lib/html.js";

describe("util/lib/html", () => {
  it("Gets links from HTML", () => {
    const result = getLinks(
      '<p>Hello <a href="/hello">world</a>, hello <a href="https://moon.example/?a=1&amp;b=2"><em>moon</em> base</a>.</p>',
    );

    assert.deepEqual(result, [
      {
        text: "moon base",
        url: "https://moon.example/?a=1&b=2",
        isFootnote: false,
      },
    ]);
  });

  it("Gets links without text", () => {
    const result = getLinks(
      '<a href="https://moon.example"><img src="moon.jpg" alt="Moon"></a>',
    );

    assert.deepEqual(result, [
      { text: "", url: "https://moon.example", isFootnote: false },
    ]);
  });

  it("Gets no links with an invalid URL", () => {
    assert.deepEqual(getLinks('<a href="https://moon example">moon</a>'), []);
  });

  it("Gets link text as it appears in converted text", () => {
    const html =
      '<p>Watch <a href="https://tj.example">Tom &amp; Jerry</a> or <a href="https://cafe.example">caf&eacute;   <b>life</b>\n now</a>.</p>';
    const result = getLinks(html);

    assert.deepEqual(result, [
      { text: "Tom & Jerry", url: "https://tj.example", isFootnote: false },
      { text: "café life now", url: "https://cafe.example", isFootnote: false },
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

    assert.deepEqual(result, [
      { text: "moon", url: "http://!", isFootnote: false },
    ]);
  });

  it("Gets text of a link nested in another as its own", () => {
    const result = getLinks(
      '<p><a href="https://one.example">one <a href="https://two.example">two</a></p>',
    );

    assert.deepEqual(result, [
      { text: "one", url: "https://one.example", isFootnote: false },
      { text: "two", url: "https://two.example", isFootnote: false },
    ]);
  });

  it("Converts HTML to text, without images or link URLs", () => {
    const result = htmlToText(
      '<p><img src="sandwich.jpg" alt="Sandwich">I ate a <em>cheese</em> <a href="https://sandwich.example">sandwich</a>, which was &gt; 10.</p>',
    );

    assert.equal(result, "I ate a cheese sandwich, which was > 10.");
  });

  it("Converts HTML to text, without given elements", () => {
    const html = "<h1>Title</h1><p>One</p><h2>Section</h2><p>Two</p>";

    assert.equal(htmlToText(html, { skip: ["h1", "h2"] }), "One\n\nTwo");
  });

  it("Omits image captions and their links", () => {
    const html =
      '<p>Lunch</p><figure><img src="lunch.jpg" alt=""><figcaption>Photo by <a href="https://bob.example">Bob</a></figcaption></figure>';

    assert.equal(htmlToText(html), "Lunch");
    assert.deepEqual(getLinks(html), []);
  });

  it("Converts footnotes to text", () => {
    const result = htmlToText(
      `<p>Text<sup class="footnote-ref"><a href="#fn1" id="fnref1">[1]</a></sup></p>
      <hr class="footnotes-sep">
      <section class="footnotes">
      <ol class="footnotes-list">
      <li id="fn1" class="footnote-item"><p>Note <a href="#fnref1" class="footnote-backref">↩︎</a></p></li>
      </ol>
      </section>`,
    );

    assert.equal(result, "Text[1]\n\n 1. Note");
  });

  it("Converts description lists to text", () => {
    const result = htmlToText(
      "<p>List</p><dl><dt>One</dt><dd>First</dd><dd>Second</dd><dt>Two</dt><dd>Third</dd></dl><p>End</p>",
    );

    assert.equal(result, "List\n\nOne\nFirst\nSecond\n\nTwo\nThird\n\nEnd");
  });

  it("Identifies links in footnotes", () => {
    const result = getLinks(
      '<p><a href="https://text.example">Text</a></p><section class="footnotes"><ol><li><a href="https://note.example">Note</a></li></ol></section><p><a href="https://end.example">End</a></p>',
    );

    assert.deepEqual(
      result.map(({ text, isFootnote }) => [text, isFootnote]),
      [
        ["Text", false],
        ["Note", true],
        ["End", false],
      ],
    );
  });
});
