import sanitize from "sanitize-html";

/**
 * Get mention type from `wm-property`
 * @param {string} wmProperty - Webmention.io `wm-property` value
 * @returns {string} Icon name
 */
export const getMentionType = (wmProperty) => {
  switch (true) {
    case wmProperty === "in-reply-to": {
      return "reply";
    }
    case wmProperty === "like-of": {
      return "like";
    }
    case wmProperty === "repost-of": {
      return "repost";
    }
    case wmProperty === "bookmark-of": {
      return "bookmark";
    }
    case wmProperty === "rsvp": {
      return "rsvp";
    }
    default: {
      return "mention";
    }
  }
};

/**
 * Convert first character of a string to upper case
 * @param {string} string - String to convert
 * @returns {string} String with first character in upper case
 * @example upperFirst("hello world"); // "Hello world"
 */
const upperFirst = (string) => {
  return string.charAt(0).toUpperCase() + string.slice(1);
};

/**
 * Get mention title
 * @param {Pick<WebmentionIoEntry, "wm-property" | "name">} jf2 - JF2
 * @returns {string} Mention title
 */
export const getMentionTitle = (jf2) => {
  let type = getMentionType(jf2["wm-property"]);
  type = upperFirst(type).replace("Rsvp", "RSVP");

  return jf2.name || type;
};

/**
 * Get author name
 * @param {Pick<WebmentionIoEntry, "author" | "url">} jf2 - JF2
 * @returns {string|undefined} Author name
 */
export const getAuthorName = (jf2) => {
  if (jf2.author?.name) {
    return jf2.author.name;
  }

  const url = jf2.author?.url || jf2.url;
  if (!url || !URL.canParse(url)) {
    return url;
  }

  const { hostname, pathname } = new URL(url);
  return hostname + pathname.replace(/\/$/, "");
};

/**
 * Characters to escape in text used in HTML
 * @type {Record<string, string>}
 */
const htmlEscapes = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/**
 * Escape text for use in HTML
 * @param {string} text - Text
 * @returns {string} Escaped text
 */
export const escapeHtml = (text) =>
  text.replaceAll(/[&<>"']/g, (character) => htmlEscapes[character]);

/**
 * Normalise paragraphs
 * @example `One<br><br>Two` => <p>One</p><p>Two</p>
 * @param {string} html - HTML
 * @returns {string} HTML with normalised paragraphs
 */
export const normaliseParagraphs = (html) => {
  html = `<p>${html}</p>`;
  html = html.replaceAll(/<br\s*\/?>\s*<br\s*\/?>/g, "</p><p>");
  return html;
};

/**
 * Sanitise incoming mention HTML
 * @param {string} html - HTML
 * @returns {string} Sanitised HTML
 */
export const sanitiseHtml = (html) => {
  html = normaliseParagraphs(html);
  html = sanitize(html, {
    exclusiveFilter: function (frame) {
      // Remove empty Brid.gy links, for example
      // <p><a href="https://brid.gy/publish/mastodon"></a></p>
      return (
        (frame.tag === "a" &&
          frame.attribs?.href?.includes("brid.gy") &&
          !frame.text.trim()) ||
        (frame.tag === "p" && !frame.text.trim())
      );
    },
    transformTags: {
      h1: "h3",
      h2: "h4",
      h3: "h5",
      h4: "h6",
      h5: "h6",
      h6: "h6",
    },
  });

  return html;
};
