import { strict as assert } from "node:assert";
import { before, describe, it } from "node:test";

import { JSDOM } from "jsdom";

const { window } = new JSDOM("<!doctype html><body></body>");
for (const name of ["window", "document", "HTMLElement", "customElements"]) {
  Object.defineProperty(globalThis, name, {
    value: name === "window" ? window : window[name],
    configurable: true,
  });
}

describe("frontend/components/character-count", () => {
  before(async () => {
    const { CharacterCountComponent } =
      await import("../../../components/character-count/index.js");
    customElements.define("character-count", CharacterCountComponent);
  });

  it("Updates count when text is changed without using a keyboard", () => {
    document.body.innerHTML = `
      <character-count
        i18n-char="%s character" i18n-chars="%s characters"
        i18n-word="%s word" i18n-words="%s words">
        <textarea id="content"></textarea>
        <p class="hint" id="content-info"></p>
      </character-count>
    `;
    const $textarea = document.querySelector("textarea");
    const $count = document.querySelector(":scope [aria-hidden]");
    assert.ok($textarea);
    assert.equal($count?.textContent, "0 characters, 0 words");

    $textarea.value = "Pasted text";
    $textarea.dispatchEvent(new window.Event("input"));

    assert.equal($count?.textContent, "11 characters, 2 words");
  });
});
