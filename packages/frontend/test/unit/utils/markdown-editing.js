import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import { JSDOM } from "jsdom";

import {
  didContinueList,
  didLinkSelection,
  toggleLinePrefix,
} from "../../../scripts/utils/markdown-editing.js";

const { window } = new JSDOM("<!doctype html><body></body>");
for (const name of ["document", "Event"]) {
  Object.defineProperty(globalThis, name, {
    value: window[name],
    configurable: true,
  });
}

/**
 * Edit text, using `|` to mark the caret or each end of the selection
 * @param {string} marked - Text
 * @param {($textarea: HTMLTextAreaElement) => void} edit - Edit
 * @returns {string} Edited text, marked in the same way
 */
const editText = (marked, edit) => {
  const [before, selected, after] = marked.split("|", 3);
  const $textarea = document.createElement("textarea");
  document.body.append($textarea);
  $textarea.value = before + selected + (after ?? "");
  $textarea.setSelectionRange(
    before.length,
    before.length + (after === undefined ? 0 : selected.length),
  );
  edit($textarea);

  const { selectionStart, selectionEnd, value } = $textarea;
  const selection = value.slice(selectionStart, selectionEnd);
  return (
    value.slice(0, selectionStart) +
    (selection ? `|${selection}|` : "|") +
    value.slice(selectionEnd)
  );
};

/**
 * @param {HTMLTextAreaElement} $textarea - Textarea
 */
const heading = ($textarea) => {
  toggleLinePrefix($textarea, "## ");
};

/**
 * @param {HTMLTextAreaElement} $textarea - Textarea
 */
const quote = ($textarea) => {
  toggleLinePrefix($textarea, "> ");
};

/**
 * @param {string} text - Pasted text
 * @returns {($textarea: HTMLTextAreaElement) => boolean} Paste text
 */
const paste = (text) => ($textarea) => didLinkSelection($textarea, text);

describe("frontend/scripts/utils/markdown-editing", () => {
  it("Toggles prefix of a line, keeping caret in place", () => {
    assert.equal(editText("a\nsome te|xt\nb", heading), "a\n## some te|xt\nb");
    assert.equal(editText("a\n## some te|xt\nb", heading), "a\nsome te|xt\nb");
    assert.equal(editText("# some| text", heading), "## some| text");
    assert.equal(editText("|", heading), "## |");
    assert.equal(editText("## |", heading), "|");
    assert.equal(editText("\n|", heading), "\n## |");
  });

  it("Toggles prefix of every selected line", () => {
    assert.equal(editText("o|ne\ntw|o", quote), "|> one\n> two|");
    assert.equal(editText("|> one\n> two|", quote), "|one\ntwo|");
  });

  it("Continues lists and quotes", () => {
    for (const [before, after] of [
      ["- one|", "- one\n- |"],
      ["  * one|", "  * one\n  * |"],
      ["9. nine|", "9. nine\n10. |"],
      ["- [x] done|", "- [x] done\n- [ ] |"],
      ["> quote|", "> quote\n> |"],
      ["- one| two", "- one\n- | two"],
    ]) {
      assert.equal(editText(before, didContinueList), after);
    }
  });

  it("Ends list after an empty item", () => {
    assert.equal(editText("- one\n- |", didContinueList), "- one\n|");
  });

  it("Leaves other lines alone", () => {
    for (const text of [
      "text|",
      "-not a list|",
      "**bold**|",
      "|- one",
      "- |one",
      "```\n- one|",
    ]) {
      assert.equal(editText(text, didContinueList), text);
    }
  });

  it("Links selected text to pasted URL", () => {
    const url = "https://website.example/";

    assert.equal(editText("a |link|", paste(url)), `a [link](${url})|`);
    assert.equal(editText("a link|", paste(url)), "a link|");
    assert.equal(editText("a |link|", paste(`See ${url}`)), "a |link|");
    assert.equal(editText("[link](|url|)", paste(url)), "[link](|url|)");
  });
});
