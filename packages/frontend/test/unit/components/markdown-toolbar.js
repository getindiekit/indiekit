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

    const { MarkdownToolbarComponent } =
      await import("../../../components/markdown-toolbar/index.js");
    customElements.define("markdown-toolbar", MarkdownToolbarComponent);
  });

  const options = { markdownToolbar: true };

  it("Names every button, and its keyboard shortcut", () => {
    const { $form } = render(options);
    const $$buttons = $form.querySelectorAll(":scope markdown-toolbar button");

    assert.equal($$buttons.length, 8);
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
    const $bold = $form.querySelector('[data-action="bold"]');

    $textarea.setSelectionRange(0, 4);
    $bold?.click();
    assert.equal($textarea.value, "**some** text");

    $textarea.setSelectionRange(9, 13);
    const event = press($textarea, { ctrlKey: true, key: "i" });
    assert.equal(event.defaultPrevented, true);
    assert.equal($textarea.value, "**some** _text_");
  });

  it("Formats text using each button", () => {
    const expected = {
      bold: "**text**",
      code: "`text`",
      heading: "## text",
      italic: "_text_",
      link: "[text](url)",
      "ordered-list": "1. text",
      quote: "> text",
      "unordered-list": "- text",
    };

    for (const [action, value] of Object.entries(expected)) {
      const { $form, $textarea } = render(options, "text");
      /**
       * @type {HTMLElement | null}
       */
      const $button = $form.querySelector(
        `[data-action="${CSS.escape(action)}"]`,
      );

      $textarea.setSelectionRange(0, 4);
      $button?.click();
      assert.equal($textarea.value, value);
    }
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
