/**
 * Replace the selected text in a textarea
 *
 * `execCommand` is deprecated, but remains the only way to change a textarea’s
 * value and keep the change in the browser’s undo history.
 * @param {HTMLTextAreaElement} $textarea - Textarea
 * @param {string} text - Replacement text
 */
export const insertText = ($textarea, text) => {
  const { selectionStart, selectionEnd } = $textarea;

  if (!text && selectionStart === selectionEnd) {
    return;
  }

  $textarea.focus();

  // Can’t be focused if hidden, and commands would change another field
  if (document.activeElement === $textarea) {
    const isInserted = text
      ? document.execCommand?.("insertText", false, text)
      : document.execCommand?.("delete");

    if (isInserted) {
      return;
    }
  }

  $textarea.setRangeText(text, selectionStart, selectionEnd, "end");
  $textarea.dispatchEvent(new Event("input", { bubbles: true }));
};
