import { strict as assert } from "node:assert";
import { before, describe, it } from "node:test";

import { addMarkdown } from "../../../scripts/utils/markdown-highlighter.js";
import { setGlobals } from "../../helpers/textarea.js";

/**
 * Get syntax found in text
 * @param {string} markdown - Markdown
 * @returns {string[][]} Names of highlights and their text
 */
const find = (markdown) => {
  const $copy = document.createElement("div");
  const found = addMarkdown($copy, markdown).map(([name, staticRange]) => {
    const range = document.createRange();
    range.setStart(staticRange.startContainer, staticRange.startOffset);
    range.setEnd(staticRange.endContainer, staticRange.endOffset);
    return [name, String(range)];
  });

  // Text needs to line up with that in the textarea
  assert.equal($copy.textContent, markdown);
  return found;
};

/**
 * Get text as HTML
 * @param {string} markdown - Markdown
 * @returns {string} HTML
 */
const getHtml = (markdown) => {
  const $copy = document.createElement("div");
  addMarkdown($copy, markdown);
  return $copy.getHTML?.() ?? $copy["innerHTML"];
};

describe("frontend/scripts/utils/markdown-highlighter", () => {
  before(() => setGlobals());

  it("Finds blocks", () => {
    for (const [markdown, ...expected] of [
      ["# Title", ["marker", "#"]],
      ["> Quote", ["marker", ">"], ["quote", " Quote"]],
      ["- item", ["marker", "-"]],
      ["1. item", ["marker", "1."]],
      ["---", ["marker", "---"]],
      ["* * *", ["marker", "* * *"]],
      ["<!-- a\nb -->", ["comment", "<!-- a\nb -->"]],
    ]) {
      assert.deepEqual(find(String(markdown)), expected);
    }
  });

  it("Finds inline syntax", () => {
    for (const [markdown, ...expected] of [
      ["`a`", ["marker", "`"], ["code", "a"], ["marker", "`"]],
      ["https://a.example/", ["url", "https://a.example/"]],
      ["[a](/b)", ["marker", "["], ["link", "a"], ["marker", "](/b)"]],
      ["![a](/b)", ["marker", "!["], ["image", "a"], ["marker", "](/b)"]],
      ["![](/_b_.jpg)", ["marker", "!["], ["marker", "](/_b_.jpg)"]],
      ["[a](/b_(c))", ["marker", "["], ["link", "a"], ["marker", "](/b_(c))"]],
    ]) {
      assert.deepEqual(find(`${markdown} text`), expected);
    }
  });

  it("Adds elements for text with other styles", () => {
    const expected = {
      "**a**": "<b>**a**</b>",
      __a__: "<b>__a__</b>",
      "*a*": "<i>*a*</i>",
      _a_: "<i>_a_</i>",
      "***a***": "<b>**<i>*a*</i>**</b>",
      "~~a~~": "<s>~~a~~</s>",
      "++a++": "<u>++a++</u>",
      "==a==": "<mark>==a==</mark>",
      "## *a*": "<b>## <i>*a*</i></b>",
    };

    for (const [markdown, html] of Object.entries(expected)) {
      assert.equal(getHtml(markdown), html);
    }
  });

  it("Finds syntax inside other syntax", () => {
    assert.deepEqual(find("> **`a`** b"), [
      ["marker", ">"],
      ["marker", "**"],
      ["marker", "`"],
      ["code", "a"],
      ["marker", "`"],
      ["marker", "**"],
      ["quote", " **`a`** b"],
    ]);
  });

  it("Ignores syntax in code", () => {
    assert.deepEqual(find("```js\n# a **b**\n```\n\n`**c**`"), [
      ["marker", "```js"],
      ["fence", "\n# a **b**"],
      ["marker", "\n```"],
      ["marker", "`"],
      ["code", "**c**"],
      ["marker", "`"],
    ]);
    assert.deepEqual(find("```\n**not closed**"), [
      ["marker", "```"],
      ["fence", "\n**not closed**"],
    ]);
  });

  it("Ignores text that isn’t syntax", () => {
    assert.deepEqual(find("#tag snake_case_name 2 * 3 * 4\n\n-- a"), []);
  });
});
