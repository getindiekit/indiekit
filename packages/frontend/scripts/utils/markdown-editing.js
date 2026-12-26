import { insertText } from "./insert-text.js";

const blockPrefix = /^(?:#{1,6}|>) +/;
const fence = /^ {0,3}(?:```|~~~)/gm;
const listItem = /^([ \t]*)(?:([-*+])|(\d+)([.)]))( +)(\[[ x]\] +)?/i;
const quoteItem = /^(?:> ?)+/;
const url = /^https?:\/\/\S+$/;

/**
 * Add a prefix to each selected line, or remove it if every line has it
 * @param {HTMLTextAreaElement} $textarea - Textarea
 * @param {string} prefix - Prefix, for example `> `
 */
export const toggleLinePrefix = ($textarea, prefix) => {
  const { selectionStart, selectionEnd, value } = $textarea;
  const start = value.slice(0, selectionStart).lastIndexOf("\n") + 1;
  const nextBreak = value.indexOf("\n", selectionEnd);
  const end = nextBreak === -1 ? value.length : nextBreak;

  const lines = value.slice(start, end).split("\n");
  const hasPrefix = lines.every((line) => line.startsWith(prefix));
  const text = lines
    .map((line) =>
      hasPrefix
        ? line.slice(prefix.length)
        : prefix + line.replace(blockPrefix, ""),
    )
    .join("\n");

  $textarea.setSelectionRange(start, end);
  insertText($textarea, text);

  // Keep the caret where it was, else select the lines that changed
  const newEnd = start + text.length;
  const caret = Math.max(start, newEnd - (end - selectionEnd));
  $textarea.setSelectionRange(
    selectionStart === selectionEnd ? caret : start,
    selectionStart === selectionEnd ? caret : newEnd,
  );
};

/**
 * Start the next list item or quoted line, or end the list if the current
 * item is empty
 * @param {HTMLTextAreaElement} $textarea - Textarea
 * @returns {boolean} `true` if a line was changed
 */
export const didContinueList = ($textarea) => {
  const { selectionStart, selectionEnd, value } = $textarea;

  if (selectionStart !== selectionEnd) {
    return false;
  }

  const before = value.slice(0, selectionStart);

  // Leave code blocks alone
  if ((before.match(fence)?.length ?? 0) % 2 === 1) {
    return false;
  }

  const lineStart = before.lastIndexOf("\n") + 1;
  const line = before.slice(lineStart);
  const item = line.match(listItem);
  const prefix = item?.[0] ?? line.match(quoteItem)?.[0];

  if (!prefix) {
    return false;
  }

  const lineEnd = value.slice(selectionStart).split("\n", 1)[0];
  if (line === prefix) {
    // Caret is before the item’s text, so this is not an empty item
    if (lineEnd.trim()) {
      return false;
    }

    $textarea.setSelectionRange(lineStart, selectionStart);
    insertText($textarea, "");
    return true;
  }

  let next = prefix;
  if (item) {
    const [, indent, bullet, number, delimiter, space, task] = item;
    const marker = bullet ?? `${Number(number) + 1}${delimiter}`;
    next = `${indent}${marker}${space}${task ? "[ ] " : ""}`;
  }

  insertText($textarea, `\n${next}`);
  return true;
};

/**
 * Link the selected text to a pasted URL
 * @param {HTMLTextAreaElement} $textarea - Textarea
 * @param {string} pastedText - Pasted text
 * @returns {boolean} `true` if a link was added
 */
export const didLinkSelection = ($textarea, pastedText) => {
  const { selectionStart, selectionEnd, value } = $textarea;
  const selection = value.slice(selectionStart, selectionEnd);
  const href = pastedText.trim();

  if (
    !selection ||
    !url.test(href) ||
    // Replace a URL, rather than link it
    url.test(selection) ||
    value.slice(0, selectionStart).endsWith("](")
  ) {
    return false;
  }

  insertText($textarea, `[${selection}](${href})`);
  return true;
};
