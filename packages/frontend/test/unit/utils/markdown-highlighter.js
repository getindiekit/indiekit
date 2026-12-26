import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import { tokenize } from "../../../scripts/utils/markdown-highlighter.js";

/**
 * Get highlighted text
 * @param {string} markdown - Markdown
 * @returns {string[][]} Highlight names and text
 */
const highlight = (markdown) =>
  tokenize(markdown).map(([name, start, end]) => [
    name,
    markdown.slice(start, end),
  ]);

describe("frontend/scripts/utils/markdown-highlighter", () => {
  it("Finds syntax using Microlighter’s grammar", () => {
    assert.deepEqual(
      highlight("## Title\n\n> Quote\n\n- item\n\n[a](/b) `c`"),
      [
        ["inline-code", "`c`"],
        ["links", "[a](/b)"],
        ["headings", "## Title"],
        ["quotes", "> Quote"],
        ["lists", "-"],
      ],
    );
  });

  it("Finds syntax missing from Microlighter’s grammar", () => {
    assert.deepEqual(highlight("a **b** __c__ *d* _e_ https://f.example/"), [
      ["urls", "https://f.example/"],
      ["strong", "**b**"],
      ["strong", "__c__"],
      ["emphasis", "*d*"],
      ["emphasis", "_e_"],
    ]);
  });

  it("Ignores syntax in code and URLs", () => {
    const code = "```js\n# a **b**\n```";
    assert.deepEqual(highlight(`${code}\n\n\`**c**\``), [
      ["fenced-code", code],
      ["inline-code", "`**c**`"],
    ]);
    assert.deepEqual(highlight("```\n**not closed**"), [
      ["fenced-code", "```\n**not closed**"],
    ]);
    assert.deepEqual(highlight("![](https://a.example/_b_.jpg)"), [
      ["urls", "https://a.example/_b_.jpg"],
    ]);
  });

  it("Ignores text that isn’t syntax", () => {
    assert.deepEqual(
      highlight("#tag snake_case_name 2 * 3 * 4\n\n---\n\na"),
      [],
    );
  });
});
