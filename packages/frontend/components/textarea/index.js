import "@github/markdown-toolbar-element";

import { getElement } from "../../scripts/utils/get-element.js";
import {
  didContinueList,
  didLinkSelection,
  toggleLinePrefix,
} from "../../scripts/utils/markdown-editing.js";

const isApple = /Mac|iP(?:hone|ad|od)/.test(navigator.userAgent);

/**
 * Textarea field. If it has a Markdown toolbar, adds features missing from
 * GitHub’s `<markdown-toolbar>`, which only formats text when a button with a
 * value for `data-md-button` is pressed:
 *
 * - keyboard shortcuts, which press the button with that `data-shortcut`
 * - buttons with a `data-line-prefix` or `data-action`
 * - continuing lists when Enter is pressed
 * - linking selected text when a URL is pasted
 * @see {@link https://github.com/github/markdown-toolbar-element}
 */
export const TextareaFieldComponent = class extends HTMLElement {
  /**
   * @type {AbortController | undefined}
   */
  #listeners;

  /**
   * @returns {NodeListOf<HTMLButtonElement>} Buttons in Markdown toolbar
   */
  get #buttons() {
    return this.querySelectorAll(":scope markdown-toolbar button");
  }

  /**
   * Add keyboard shortcuts to the names shown for buttons
   */
  #addShortcutLabels() {
    for (const $button of this.#buttons) {
      const label = $button.getAttribute("aria-label") ?? "";
      const shortcut = $button.dataset.shortcut?.toUpperCase();
      $button.title = label;

      if (!shortcut) {
        continue;
      }

      $button.title += isApple
        ? ` (${shortcut.replace("SHIFT+", "⇧").replace(/(.)$/, "⌘$1")})`
        : ` (Ctrl+${shortcut.replace("SHIFT", "Shift")})`;
      $button.setAttribute(
        "aria-keyshortcuts",
        `${isApple ? "Meta" : "Control"}+${shortcut.replace("SHIFT", "Shift")}`,
      );
    }
  }

  /**
   * Handle buttons not already handled by `<markdown-toolbar>`
   * @param {MouseEvent} event - Click event
   */
  #onClick(event) {
    const $target = /** @type {Element} */ (event.target);
    const { action, linePrefix } = $target.closest("button")?.dataset ?? {};

    if (linePrefix) {
      toggleLinePrefix(this.$textarea, linePrefix);
    } else if (action === "undo") {
      this.$textarea.focus();
      document.execCommand("undo");
    }
  }

  /**
   * @param {KeyboardEvent} event - Keydown event
   */
  #onKeydown(event) {
    // Safari ends composition before the keydown event, with this key code
    if (event.isComposing || event.keyCode === 229 || event.altKey) {
      return;
    }

    const { code, ctrlKey, key, metaKey, shiftKey } = event;

    if (key === "Enter" && !ctrlKey && !metaKey && !shiftKey) {
      if (didContinueList(this.$textarea)) {
        event.preventDefault();
      }

      return;
    }

    // Control moves the caret on Apple devices, for example Control + B
    if (isApple ? !metaKey || ctrlKey : !ctrlKey || metaKey) {
      return;
    }

    // Shift changes the key for a digit, so use its position on the keyboard
    const shortcut = shiftKey
      ? `Shift+${code.replace("Digit", "")}`
      : key.toLowerCase();
    const $button = [...this.#buttons].find(
      ($button) => $button.dataset.shortcut === shortcut,
    );

    if (!$button) {
      return;
    }

    event.preventDefault();
    $button.click();
  }

  /**
   * @returns {HTMLTextAreaElement} Textarea
   */
  get $textarea() {
    return getElement(this, "textarea");
  }

  connectedCallback() {
    /**
     * @type {HTMLElement | null}
     */
    const $toolbar = this.querySelector("markdown-toolbar");
    const { $textarea } = this;
    if (!$toolbar || $textarea.disabled || $textarea.readOnly) {
      return;
    }

    this.#listeners = new AbortController();
    const { signal } = this.#listeners;

    this.#addShortcutLabels();
    $toolbar.hidden = false;
    $toolbar.addEventListener("click", (event) => this.#onClick(event), {
      signal,
    });
    $textarea.addEventListener("keydown", (event) => this.#onKeydown(event), {
      signal,
    });
    $textarea.addEventListener(
      "paste",
      (event) => {
        const text = event.clipboardData?.getData("text/plain") ?? "";
        if (didLinkSelection($textarea, text)) {
          event.preventDefault();
        }
      },
      { signal },
    );
  }

  disconnectedCallback() {
    this.#listeners?.abort();
  }
};
