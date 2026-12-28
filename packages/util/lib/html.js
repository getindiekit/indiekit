import { convert } from "html-to-text";

/**
 * Get text of a parsed link, with white space collapsed as `htmlToText()`
 * collapses it
 *
 * A link nested in another is a link of its own, so its text is left out.
 * This means each node is read only once, however links are nested.
 * @param {DomNode} link - Parsed link element
 * @returns {string} Text
 */
const getLinkText = (link) => {
  const parts = [];
  const stack = [...link.children].toReversed();

  while (stack.length > 0) {
    const node = stack.pop();
    if (node?.type === "text") {
      parts.push(node.data || "");
    } else if (node?.children && node.name !== "a") {
      stack.push(...[...node.children].toReversed());
    }
  }

  return parts
    .join("")
    .replaceAll(/[\t\n\f\r \u{200B}]+/gu, " ")
    .trim();
};

/**
 * Get links from HTML, except those in image captions
 *
 * Uses parser that converts HTML to text, recording each link as it is
 * formatted, so that link text reads exactly as it does in `htmlToText()`.
 * Links without text, such as linked images, have an empty `text` value.
 * @param {string} html - HTML
 * @returns {HtmlLink[]} Links
 */
export const getLinks = (html) => {
  /**
   * @type {HtmlLink[]}
   */
  const links = [];
  let isFootnote = false;

  convert(html, {
    selectors: [
      { selector: "a", format: "getLink" },
      { selector: ".footnotes", format: "footnotes" },
      { selector: "img", format: "skip" },
      { selector: "figcaption", format: "skip" },
    ],
    formatters: {
      getLink(element, walk, builder) {
        const url = element.attribs?.href;
        if (/^https?:\/\//i.test(url) && URL.canParse(url)) {
          links.push({ text: getLinkText(element), url, isFootnote });
        }

        walk(element.children, builder);
      },
      footnotes(element, walk, builder) {
        isFootnote = true;
        walk(element.children, builder);
        isFootnote = false;
      },
    },
  });

  return links;
};

/**
 * Convert HTML to plain text, without images, captions or link URLs
 * @param {string} html - HTML
 * @param {object} [options] - Options
 * @param {string[]} [options.skip] - Selectors for other elements to leave out
 * @returns {string} Text
 */
export const htmlToText = (html, { skip = [] } = {}) =>
  convert(html, {
    selectors: [
      ...skip.map((selector) => ({ selector, format: "skip" })),
      { selector: "a", options: { ignoreHref: true } },
      { selector: "img", format: "skip" },
      { selector: "figcaption", format: "skip" },
      // Footnotes: remove line above, and links back to text
      { selector: "hr.footnotes-sep", format: "skip" },
      { selector: "a.footnote-backref", format: "skip" },
      // Description lists: show each term and description on its own line
      {
        selector: "dl",
        format: "block",
        options: { leadingLineBreaks: 2, trailingLineBreaks: 2 },
      },
      {
        selector: "dt",
        format: "block",
        options: { leadingLineBreaks: 2, trailingLineBreaks: 1 },
      },
      {
        selector: "dd",
        format: "block",
        options: { leadingLineBreaks: 1, trailingLineBreaks: 1 },
      },
    ],
    wordwrap: false,
  });

/**
 * @typedef {object} HtmlLink
 * @property {string} text - Link text
 * @property {string} url - Link URL
 * @property {boolean} isFootnote - Link appears in a footnote
 */

/**
 * @import { DomNode } from "html-to-text"
 */
