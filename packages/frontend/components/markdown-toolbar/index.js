import {
  insertLink,
  toggleBold,
  toggleBulletList,
  toggleCode,
  toggleH2,
  toggleItalic,
  toggleNumberedList,
  toggleQuote,
} from "markdown-actions";

import {
  didContinueList,
  didLinkSelection,
} from "../../scripts/utils/markdown-editing.js";
import { TextareaFeature } from "../../scripts/utils/textarea-feature.js";

const isApple = /Mac|iP(?:hone|ad|od)/.test(navigator.userAgent);

/**
 * What each button does, by the value of its `data-action`
 * @type {Record<string, ($textarea: HTMLTextAreaElement) => void>}
 */
const actions = {
  bold: toggleBold,
  code: toggleCode,
  heading: toggleH2,
  italic: toggleItalic,
  link: insertLink,
  "ordered-list": toggleNumberedList,
  quote: toggleQuote,
  "unordered-list": toggleBulletList,
};

/**
 * Buttons to format text as Markdown. Also:
 *
 * - adds keyboard shortcuts, for buttons with a `data-shortcut`
 * - continues lists when Enter is pressed
 * - links selected text when a URL is pasted
 */
export const MarkdownToolbarComponent = class extends TextareaFeature {
  /**
   * @returns {HTMLButtonElement[]} Buttons
   */
  get #buttons() {
    return [...this.querySelectorAll("button")];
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
   * Handle keys pressed while writing
   * @param {HTMLTextAreaElement} $textarea - Textarea
   * @param {KeyboardEvent} event - Keydown event
   */
  #onTextareaKeydown($textarea, event) {
    // Safari ends composition before the keydown event, with this key code
    if (event.isComposing || event.keyCode === 229 || event.altKey) {
      return;
    }

    const { code, ctrlKey, key, metaKey, shiftKey } = event;

    if (key === "Enter" && !ctrlKey && !metaKey && !shiftKey) {
      if (didContinueList($textarea)) {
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
    const $button = this.#buttons.find(
      ($button) => $button.dataset.shortcut === shortcut,
    );

    if (!$button) {
      return;
    }

    event.preventDefault();
    $button.click();
  }

  /**
   * @param {HTMLTextAreaElement} $textarea - Textarea
   */
  enhance($textarea) {
    this.#addShortcutLabels();

    this.addEventListener("click", (event) => {
      const $target = /** @type {Element} */ (event.target);
      const action = $target.closest("button")?.dataset.action;
      if (action) {
        actions[action]($textarea);
      }
    });
    $textarea.addEventListener("keydown", (event) =>
      this.#onTextareaKeydown($textarea, event),
    );
    $textarea.addEventListener("paste", (event) => {
      const text = event.clipboardData?.getData("text/plain") ?? "";
      if (didLinkSelection($textarea, text)) {
        event.preventDefault();
      }
    });
  }
};
