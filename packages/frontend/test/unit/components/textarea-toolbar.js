import { strict as assert } from "node:assert";
import { before, describe, it } from "node:test";

import { render, setGlobals, window } from "../../helpers/textarea.js";

/**
 * Press a key while a button has focus
 * @param {string} key - Key
 */
const press = (key) => {
  document.activeElement?.dispatchEvent(
    new window.KeyboardEvent("keydown", { bubbles: true, key }),
  );
};

/**
 * Render toolbar, and get its buttons
 * @returns {HTMLButtonElement[]} Buttons
 */
const getButtons = () => {
  const { $form } = render({ mediaToolbar: { endpoint: "/media" } });
  return [...$form.querySelectorAll("button")];
};

describe("frontend/components/textarea-toolbar", () => {
  before(async () => {
    setGlobals();

    const { MediaToolbarComponent } =
      await import("../../../components/media-toolbar/index.js");
    const { TextareaToolbarComponent } =
      await import("../../../components/textarea-toolbar/index.js");
    // Buttons can’t be focused while hidden
    customElements.define("media-toolbar", MediaToolbarComponent);
    customElements.define("textarea-toolbar", TextareaToolbarComponent);
  });

  it("Moves between buttons using keyboard", () => {
    const [$first, $last] = getButtons();
    $first.focus();

    const expected = {
      ArrowLeft: $last,
      ArrowRight: $first,
      End: $last,
      Home: $first,
    };
    for (const [key, $button] of Object.entries(expected)) {
      press(key);
      assert.ok(document.activeElement === $button, key);
    }
  });

  it("Lets Tab reach the last button used", () => {
    const [$first, $last] = getButtons();
    assert.deepEqual([$first.tabIndex, $last.tabIndex], [0, -1]);

    $last.click();
    assert.deepEqual([$first.tabIndex, $last.tabIndex], [-1, 0]);
  });

  it("Skips buttons in an inert toolbar", () => {
    const [$first] = getButtons();
    $first.focus();
    $first.closest("media-toolbar")?.setAttribute("inert", "");

    press("ArrowRight");
    assert.ok(document.activeElement === $first);
  });
});
