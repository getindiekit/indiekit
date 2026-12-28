import { markdownParser } from "@indiekit/util";
import sanitize from "sanitize-html";

const { allowedTags } = sanitize.defaults;
const mediaTags = ["audio", "img", "source", "video"];

/**
 * Get HTML to preview Markdown with. Removes any HTML that could run scripts
 * or change how Indiekit works, as text may come from elsewhere.
 * @param {string} content - Markdown
 * @param {string} me - Publication URL, which other URLs are relative to
 * @returns {string} Sanitised HTML
 */
export const getPreview = (content, me) => {
  /**
   * @param {string} url - URL
   * @returns {string} Absolute URL, or URL as written if it isn’t valid
   */
  const getAbsoluteUrl = (url) => URL.parse(url, me)?.href ?? url;

  return sanitize(markdownParser().render(content), {
    allowedTags: [
      ...allowedTags,
      ...mediaTags,
      "del",
      "details",
      "ins",
      "summary",
    ],
    allowedAttributes: {
      "*": ["dir", "lang", "title"],
      a: ["href", "name", "rel", "target"],
      audio: ["controls", "src"],
      img: ["alt", "height", "src", "width"],
      ol: ["start"],
      source: ["src", "type"],
      td: ["colspan", "rowspan", "style"],
      th: ["colspan", "rowspan", "style"],
      video: ["controls", "height", "poster", "src", "width"],
    },
    // Used to highlight code
    allowedClasses: { code: ["language-*"] },
    allowedStyles: { "*": { "text-align": [/^(?:left|right|center)$/] } },
    transformTags: {
      "*": (tagName, { href, poster, src, ...attribs }) => ({
        tagName,
        attribs: {
          ...attribs,
          ...(href && { href: getAbsoluteUrl(href) }),
          ...(poster && { poster: getAbsoluteUrl(poster) }),
          ...(src && { src: getAbsoluteUrl(src) }),
        },
      }),
      // Open links in a new tab, so that unsaved text isn’t lost
      a: (tagName, attribs) => ({
        tagName,
        attribs: { ...attribs, rel: "noreferrer", target: "_blank" },
      }),
    },
  });
};
