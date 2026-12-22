import { isDeepStrictEqual } from "node:util";

import { getDateTokenValues, isDate, supplant } from "@indiekit/util";
import newbase60 from "newbase60";

import { postTypeCount } from "./post-type-count.js";

/**
 * Decode form-encoded query parameter
 * @param {string|string[]} value - Parameter value to decode
 * @returns {string|string[]} Decoded string, else original parameter value
 * @example decodeQueryParameter(["foo", "bar"]) => ["foo", "bar"]
 * @example decodeQueryParameter("2024-02-14T13:24:00+0100") => "2024-02-14T13:24:00+0100"
 * @example decodeQueryParameter("https%3A%2F%2Ffoo.bar") => "https://foo.bar"
 * @example decodeQueryParameter("foo+bar") => "foo bar"
 */
export const decodeQueryParameter = (value) => {
  if (typeof value !== "string") {
    return value;
  }

  return decodeURIComponent(isDate(value) ? value : value.replaceAll("+", " "));
};

/**
 * Check if a property used to render a post’s path and URL has changed
 * @param {Jf2Properties} properties - Updated properties
 * @param {Jf2Properties} oldProperties - Existing properties
 * @returns {boolean} Property used in path and URL has changed
 */
export const hasPathPropertyChanged = (properties, oldProperties) =>
  ["channel", "post-type", "published", "slug"].some(
    (key) => !isDeepStrictEqual(properties[key], oldProperties[key]),
  );

/**
 * Get post template properties
 * @param {Jf2Properties} properties - JF2 properties
 * @returns {Jf2Properties} Template properties
 */
export const getPostTemplateProperties = (properties) => {
  const templateProperties = structuredClone(properties);

  for (let key in templateProperties) {
    // Remove server commands from post template properties
    if (key.startsWith("mp-")) {
      delete templateProperties[key];
    }

    // Remove post-type property, only needed internally
    if (key === "post-type") {
      delete templateProperties["post-type"];
    }
  }

  return templateProperties;
};

/**
 * Render relative path if URL is on publication
 * @param {string} url - External URL
 * @param {string} me - Publication URL
 * @returns {string} Path
 */
export const relativeMediaPath = (url, me) =>
  url.includes(me) ? url.replace(me, "") : url;

/**
 * Render path from URI template and properties
 * @param {string} path - URI template path
 * @param {Jf2Properties} properties - JF2 properties
 * @param {IndiekitApplication} application - Application configuration
 * @param {IndiekitPublication} publication - Publication configuration
 * @returns {Promise<string>} Path
 */
export const renderPath = async (
  path,
  properties,
  application,
  publication,
) => {
  const dateObject = new Date(properties.published);
  const { locale, timeZone } = application;
  const { slugSeparator } = publication;

  // Add date tokens
  const tokens = getDateTokenValues(properties.published, locale, timeZone);

  // Add day of the year (NewBase60) token
  tokens.D60 = newbase60.DateToSxg(dateObject);

  // Add count of post type for the day (only if used, as queries database)
  if (path.includes("{n}")) {
    const postsCollection = application?.collections?.get("posts");
    const count = await postTypeCount.get(
      postsCollection,
      properties,
      timeZone,
    );
    tokens.n = String((count ?? 0) + 1);
  }

  // Add slug token
  tokens.slug = properties.slug;

  // Add channel token
  if (properties.channel) {
    tokens.channel = Array.isArray(properties.channel)
      ? properties.channel.join(slugSeparator)
      : properties.channel;
  }

  // Populate URI template path with properties
  path = supplant(path, tokens);

  return path;
};

/**
 * Convert value to array if not already an array
 * @template T
 * @param {T|T[]} object - Value or array to convert
 * @returns {T[]} Array
 */
export const toArray = (object) => (Array.isArray(object) ? object : [object]);
