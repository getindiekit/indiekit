import { strict as assert } from "node:assert";
import { before, describe, it } from "node:test";

import { render, setGlobals, type } from "../../helpers/textarea.js";

describe("frontend/components/character-count", () => {
  before(async () => {
    setGlobals();

    const { CharacterCountComponent } =
      await import("../../../components/character-count/index.js");
    customElements.define("character-count", CharacterCountComponent);
  });

  it("Updates count when text is changed without using a keyboard", () => {
    const { $form, $textarea } = render({ characterCount: true }, "text");
    const $count = $form.querySelector(":scope character-count [aria-hidden]");
    assert.equal($count?.textContent, "4 characters, 1 word");

    type($textarea, "Pasted");
    assert.equal($count?.textContent, "6 characters, 1 word");
  });
});
