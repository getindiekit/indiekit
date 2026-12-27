import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import { markdownParser } from "../../lib/markdown.js";

/**
 * Convert Markdown to HTML
 * @param {string} markdown - Markdown
 * @returns {string} HTML
 */
const render = (markdown) => markdownParser().render(markdown).trim();

describe("util/lib/markdown", () => {
  it("Renders abbreviations", () => {
    assert.equal(
      render("HTML\n\n*[HTML]: HyperText Markup Language"),
      '<p><abbr title="HyperText Markup Language">HTML</abbr></p>',
    );
  });

  it("Renders definition lists", () => {
    assert.equal(
      render("Term\n: Definition"),
      "<dl>\n<dt>Term</dt>\n<dd>Definition</dd>\n</dl>",
    );
  });

  it("Renders footnotes", () => {
    const html = render("Text[^1]\n\n[^1]: Note");

    assert.match(html, /<a href="#footnote1">/);
    assert.match(html, /<li id="footnote1"/);
  });

  it("Renders inserted and marked text", () => {
    assert.equal(render("++a++ ==b=="), "<p><ins>a</ins> <mark>b</mark></p>");
    assert.equal(render("C++ and C++"), "<p>C++ and C++</p>");
  });

  it("Renders images as figures, with title as caption", () => {
    assert.match(
      render('![Alt](/photo.jpg "Caption")'),
      /<figure><img src="\/photo\.jpg" alt="Alt".*><figcaption>Caption<\/figcaption><\/figure>/,
    );
  });
});
