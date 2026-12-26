import { strict as assert } from "node:assert";
import { before, describe, it } from "node:test";

import { render, setGlobals, window } from "../../helpers/textarea.js";

/**
 * Press a key
 * @param {HTMLTextAreaElement} $textarea - Textarea
 * @param {KeyboardEventInit} options - Options
 * @returns {KeyboardEvent} Keydown event
 */
const press = ($textarea, options) => {
  const event = new window.KeyboardEvent("keydown", {
    cancelable: true,
    ...options,
  });
  $textarea.dispatchEvent(event);
  return event;
};

describe("frontend/components/markdown-toolbar", () => {
  before(async () => {
    setGlobals();

    const { TextareaFieldComponent } =
      await import("../../../components/textarea/index.js");
    customElements.define("textarea-field", TextareaFieldComponent);
  });

  const options = { markdownToolbar: true };

  it("Names every button, and its keyboard shortcut", () => {
    const { $form } = render(options);
    const $$buttons = $form.querySelectorAll(":scope markdown-toolbar button");

    assert.equal($$buttons.length, 9);
    for (const $button of $$buttons) {
      assert.ok($button.getAttribute("aria-label"));
      assert.ok($button.querySelector("svg"));
    }

    assert.equal(
      $$buttons[0].getAttribute("title"),
      "markdownToolbar.bold (Ctrl+B)",
    );
  });

  it("Formats text using buttons and keyboard", () => {
    const { $form, $textarea } = render(options, "some text");
    /**
     * @type {HTMLElement | null}
     */
    const $bold = $form.querySelector('[data-md-button="bold"]');

    $textarea.setSelectionRange(0, 4);
    $bold?.click();
    assert.equal($textarea.value, "**some** text");

    $textarea.setSelectionRange(9, 13);
    const event = press($textarea, { ctrlKey: true, key: "i" });
    assert.equal(event.defaultPrevented, true);
    assert.equal($textarea.value, "**some** _text_");
  });

  it("Adds buttons missing from GitHub’s element", () => {
    const { $form, $textarea } = render(options, "some text");
    /**
     * @type {HTMLElement | null}
     */
    const $heading = $form.querySelector('[data-line-prefix="## "]');

    $textarea.setSelectionRange(7, 7);
    $heading?.click();
    assert.equal($textarea.value, "## some text");
  });

  it("Leaves Enter alone while composing text", () => {
    const { $textarea } = render(options, "- item");
    $textarea.setSelectionRange(6, 6);

    press($textarea, { key: "Enter", isComposing: true });
    assert.equal($textarea.value, "- item");
    press($textarea, { key: "Enter" });
    assert.equal($textarea.value, "- item\n- ");
  });

  it("Leaves text alone without a toolbar", () => {
    const { $textarea } = render({}, "- item");
    $textarea.setSelectionRange(6, 6);

    const event = press($textarea, { key: "Enter" });
    assert.equal(event.defaultPrevented, false);
  });
});
