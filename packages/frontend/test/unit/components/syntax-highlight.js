import { strict as assert } from "node:assert";
import { before, describe, it } from "node:test";

import { render, setGlobals } from "../../helpers/textarea.js";

describe("frontend/components/syntax-highlight", () => {
  before(async () => {
    setGlobals();

    const { SyntaxHighlightComponent } =
      await import("../../../components/syntax-highlight/index.js");
    customElements.define("syntax-highlight", SyntaxHighlightComponent);
  });

  it("Leaves text alone if browser can’t highlight it", async () => {
    const { $textarea } = render({ syntaxHighlight: true }, "**bold**");
    await new Promise((resolve) => requestAnimationFrame(resolve));

    assert.equal($textarea.value, "**bold**");
  });
});
