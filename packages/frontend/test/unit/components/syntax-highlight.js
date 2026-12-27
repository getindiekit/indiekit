import { strict as assert } from "node:assert";
import { afterEach, before, describe, it, mock } from "node:test";

import { render, setGlobals, type } from "../../helpers/textarea.js";

const nextFrame = () =>
  new Promise((resolve) => requestAnimationFrame(resolve));

/**
 * Render textarea, and wait for its text to be highlighted
 * @returns {Promise<{
 *   $copy: HTMLElement | null,
 *   $textarea: HTMLTextAreaElement
 * }>} Element containing copy of text, and textarea
 */
const renderCopy = async () => {
  const { $form, $textarea } = render({ syntaxHighlight: true }, "## A `b`");
  await nextFrame();
  return { $copy: $form.querySelector("syntax-highlight"), $textarea };
};

/**
 * Get highlighted text
 * @returns {(string | undefined)[][]} Highlight names and text
 */
const getHighlights = () =>
  [...CSS.highlights].flatMap(([name, highlight]) =>
    [...highlight].map(({ startContainer, startOffset, endOffset }) => [
      name,
      startContainer.textContent?.slice(startOffset, endOffset),
    ]),
  );

describe("frontend/components/syntax-highlight", () => {
  before(async () => {
    setGlobals();

    const { SyntaxHighlightComponent } =
      await import("../../../components/syntax-highlight/index.js");
    customElements.define("syntax-highlight", SyntaxHighlightComponent);
  });

  afterEach(() => {
    CSS.highlights.clear();
    mock.restoreAll();
  });

  it("Shows highlighted copy of text", async () => {
    mock.method(CSS, "supports", () => true);
    const { $copy, $textarea } = await renderCopy();

    assert.equal($copy?.textContent, "## A `b`\n");
    assert.deepEqual(getHighlights(), [
      ["markdown-marker", "##"],
      ["markdown-marker", "`"],
      ["markdown-marker", "`"],
      ["markdown-code", "b"],
    ]);

    type($textarea, "## A");
    await nextFrame();
    assert.equal($copy?.textContent, "## A\n");
    assert.deepEqual(getHighlights(), [["markdown-marker", "##"]]);
  });

  it("Shows no copy if browser can’t position it", async () => {
    const { $copy } = await renderCopy();

    assert.equal($copy?.textContent, "");
    assert.deepEqual(getHighlights(), []);
  });
});
