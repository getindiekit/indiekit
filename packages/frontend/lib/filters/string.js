import { markdownParser } from "../markdown-it.js";

/**
 * Add Markdown link to text
 * @param {string} string - Text
 * @param {string} href - Hyperlink reference to link to
 * @returns {string} Markdown string
 */
export const linkTo = (string, href) => {
  return href ? `[${string}](${href})` : string;
};

/**
 * Render Markdown string as HTML
 * @param {string} string - Markdown
 * @param {string} [value] - If ‘inline’, HTML rendered without paragraph tags
 * @returns {string} HTML
 */
export const markdown = (string, value) => {
  return value === "inline"
    ? markdownParser().renderInline(string)
    : markdownParser().render(string);
};
