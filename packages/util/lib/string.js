import { hash, randomBytes } from "node:crypto";

import slugifyString from "@sindresorhus/slugify";

/**
 * Create hashtags for given categories
 *
 * Uses the last segment of a hierarchical category, and removes any characters
 * that aren’t recognised as part of a hashtag, so that `holidays/family trips`
 * becomes `#familytrips`.
 * @param {Array<unknown>|string} [category] - JF2 `category` property
 * @param {object} [options] - Options
 * @param {number} [options.maxLength] - Longest hashtag to include, without `#`
 * @returns {string[]} Hashtags
 */
export const createHashtags = (category, options = {}) => {
  const { maxLength = Infinity } = options;

  if (!category) {
    return [];
  }

  const categories = Array.isArray(category) ? category : [category];

  /**
   * @type {string[]}
   */
  const hashtags = [];

  for (const item of categories) {
    if (typeof item !== "string") {
      continue;
    }

    const name = item
      .split("/")
      .at(-1)
      ?.replaceAll(/[^\p{L}\p{N}_]/gu, "");
    const hashtag = `#${name}`;

    if (name && name.length <= maxLength && !hashtags.includes(hashtag)) {
      hashtags.push(hashtag);
    }
  }

  return hashtags;
};

/**
 * Excerpt a string
 * @param {string} string - String to excerpt
 * @param {number} value - Maximum number of words
 * @param {string} locale - Locale
 * @returns {string} Excerpted string
 */
export const excerpt = (string, value = 100, locale = "en") => {
  const segmenter = new Intl.Segmenter(locale, { granularity: "word" });
  const segments = segmenter.segment(string);

  let excerpt = "";
  let n = 0;
  let words = 0;

  for (const segment of segments) {
    words = segment.isWordLike ? n++ : n;
    if (words < value) {
      excerpt += segment.segment;
    }
  }

  if (words > value) {
    excerpt += "…";
  }

  return excerpt;
};

/**
 * Generate MD5 hashed string
 * @param {string} string - String
 * @returns {string} MD5 hashed string
 */
export const md5 = (string) => hash("md5", string);

/**
 * Generate SHA1 hashed string
 * @param {string} string - String
 * @returns {string} SHA1 hashed string
 */
export const sha1 = (string) => hash("sha1", string);

/**
 * Generate cryptographically random string
 * @param {number} [length] - Length of string
 * @returns {string} Random string
 */
export const randomString = (length = 16) =>
  randomBytes(length).toString("base64url").slice(0, length);

/**
 * @overload
 * @param {string} string - String to slugify
 * @param {object} [options] - Slugify options
 * @returns {string} Slugified string
 */
/**
 * @overload
 * @param {unknown} string - Value to slugify
 * @param {object} [options] - Slugify options
 * @returns {string|undefined} Slugified string, if value is a string
 */
/**
 * Slugify a string
 * @param {unknown} string - String to slugify
 * @param {object} [options] - Slugify options
 * @returns {string|undefined} Slugified string
 * @example slugify("Foo bar baz", { separator: "_"} ) => "foo_bar_baz"
 */
export const slugify = (string, options) => {
  if (typeof string !== "string") {
    return;
  }

  return slugifyString(string, {
    customReplacements: [
      ["'", ""],
      ["'", ""],
    ],
    decamelize: false,
    separator: "-",
    ...options,
  });
};

/**
 * Substitute variables enclosed in { } braces with data from object
 * @param {string} string - String to parse
 * @param {Record<string, unknown>} object - Properties to use
 * @returns {string} String with substituted
 */
export const supplant = (string, object) => {
  /**
   * @param {string} match - Matched placeholder, i.e. `{name}`
   * @param {string} p1 - Placeholder name, i.e. `name`
   * @returns {string} Replacement
   */
  const replacer = function (match, p1) {
    const r = object[p1];

    return typeof r === "string" || typeof r === "number" ? String(r) : match;
  };

  return string.replaceAll(/{([^{}]*)}/g, replacer);
};
