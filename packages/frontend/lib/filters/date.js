import { formatDate } from "@indiekit/util";

/**
 * Nunjucks context a filter is called with
 * @typedef {{ctx?: {locale?: string, application?: {locale?: string, timeZone?: string}}}} FilterContext
 */

/**
 * Add default locale and time zone from template context
 *
 * Dates use the interface’s locale. If the configured locale is a regional
 * variant of the same language, i.e. `en-GB`, that is used instead.
 * @param {FilterContext|void} context - Nunjucks context, if any
 * @param {{locale?: string, timeZone?: string}} [options] - Options
 * @returns {{locale?: string, timeZone?: string}} Options with defaults
 */
const withDefaults = (context, options = {}) => {
  const { locale, application } = context?.ctx ?? {};
  const isSameLanguage =
    locale?.split("-", 1)[0] === application?.locale?.split("-", 1)[0];

  return {
    ...options,
    locale: options.locale ?? (isSameLanguage ? application?.locale : locale),
    timeZone: options.timeZone ?? application?.timeZone,
  };
};

/**
 * Format a date
 * Locale and time zone default to those of the interface and application.
 * @this {FilterContext|void}
 * @param {string} string - ISO 8601 date, or `now`
 * @param {string} tokens - Tokenised date format, i.e. `PPp`
 * @param {object} [options] - Options
 * @param {string} [options.locale] - Locale
 * @param {string} [options.timeZone] - Time zone
 * @returns {string} Formatted date
 * @example {{ published | date("PPp") }}
 */
export function date(string, tokens, options) {
  // Nunjucks calls filters with its context as `this`
  // eslint-disable-next-line unicorn/no-this-outside-of-class
  return formatDate(string, tokens, withDefaults(this, options));
}
