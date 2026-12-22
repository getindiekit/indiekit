import { getTimeZone, Intl, Temporal } from "@indiekit/util";

/**
 * ISO 8601 date, with an optional time and UTC offset, i.e. `2024-03-31`,
 * `2024-03-31T19:00` or `2024-03-31T19:00+01:00`
 */
const DATE_RE =
  /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)(Z|[+-]\d{2}:?\d{2})?)?$/i;

/**
 * Separator between dates that can’t be formatted as a range.
 * En dash between thin spaces, as `Intl.DateTimeFormat.formatRange` uses.
 */
const THIN_SPACE = "\u{2009}";
const RANGE_SEPARATOR = `${THIN_SPACE}–${THIN_SPACE}`;

/**
 * Options for formatting a date
 * @typedef {object} DateOptions
 * @property {Intl.DateTimeFormatOptions["dateStyle"]} [dateStyle] - Date
 *   style: `full`, `long`, `medium` or `short`
 * @property {Intl.DateTimeFormatOptions["timeStyle"]} [timeStyle] - Time
 *   style: `full`, `long`, `medium` or `short`
 * @property {string} [locale] - Locale, i.e. `en-GB`
 * @property {string} [timeZone] - Time zone setting: IANA time zone, `client`
 *   (use each date’s own UTC offset) or `server` (use server’s time zone)
 */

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
 * @param {DateOptions} [options] - Options
 * @returns {DateOptions} Options with defaults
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
 * Read a date for formatting
 *
 * Dates with a UTC offset are read as instants, to show in a time zone. Dates
 * without one, i.e. `2024-03-31` or the event time `2024-03-31T19:00`, aren’t
 * a moment in any one time zone, so are read as plain dates, or dates and
 * times, which are shown as written.
 * @param {string} [value] - ISO 8601 date, or `now`
 * @returns {Temporal.Instant|Temporal.PlainDateTime|Temporal.PlainDate|undefined}
 *   Date, or `undefined` if not a date
 */
const parseDate = (value) => {
  const string =
    value === "now" ? Temporal.Now.instant().toString() : (value ?? "");
  const [, day, time, offset] = DATE_RE.exec(string) ?? [];

  try {
    if (offset) {
      return Temporal.Instant.from(string);
    }

    return time
      ? Temporal.PlainDateTime.from(`${day}T${time}`)
      : Temporal.PlainDate.from(day);
  } catch {
    // Not a date, i.e. 2024-02-30
  }
};

/**
 * Get formatter for a date
 * @param {DateOptions} options - Options
 * @param {NonNullable<ReturnType<parseDate>>} parsed - Date
 * @param {string} [value] - Date as given, for the `client` time zone setting
 * @returns {Intl.DateTimeFormat} Formatter
 */
const getFormatter = (
  { dateStyle, timeStyle, locale, timeZone },
  parsed,
  value,
) =>
  new Intl.DateTimeFormat(locale, {
    dateStyle,
    timeStyle: parsed instanceof Temporal.PlainDate ? undefined : timeStyle,
    // Only used for instants; plain dates and times are shown as written
    timeZone: getTimeZone(timeZone, value),
  });

/**
 * Format a date
 *
 * Dates with a UTC offset are shown in the given time zone, or with the
 * `client` setting, in their own offset. Dates without a time, and dates and
 * times without a UTC offset, are shown as written. Time
 * style is ignored for dates without a time. Locale and time zone default to
 * those of the interface and application.
 * @this {FilterContext|void}
 * @param {string} [value] - ISO 8601 date, i.e. `2024-03-31T19:00+01:00`, or `now`
 * @param {DateOptions} [options] - Options
 * @returns {string} Formatted date, or value if it can’t be read as a date
 * @example {{ published | date({ dateStyle: "long", timeStyle: "short" }) }}
 */
export function date(value, options) {
  // Nunjucks calls filters with its context as `this`
  // eslint-disable-next-line unicorn/no-this-outside-of-class
  options = withDefaults(this, options);
  const parsed = parseDate(value);

  return parsed
    ? getFormatter(options, parsed, value).format(parsed)
    : (value ?? "");
}

/**
 * Format a date range, i.e. the start and end of an event
 * Parts shared by both dates are only shown once, i.e. `31 Mar 2024,
 * 19:00–21:30`. Dates are read as for the `date` filter.
 * @this {FilterContext|void}
 * @param {string} start - Start date
 * @param {string} [end] - End date
 * @param {DateOptions} [options] - Options
 * @returns {string} Formatted date range
 * @example {{ start | dateRange(end, { dateStyle: "medium", timeStyle: "short" }) }}
 */
export function dateRange(start, end, options) {
  // Nunjucks calls filters with its context as `this`
  // eslint-disable-next-line unicorn/no-this-outside-of-class
  options = withDefaults(this, options);
  if (!end) {
    return date(start, options);
  }

  const from = parseDate(start);
  const to = parseDate(end);

  // Dates can only be formatted as a range if they’re read the same way
  return from && to && from.constructor === to.constructor
    ? getFormatter(options, from, start).formatRange(from, to)
    : `${date(start, options)}${RANGE_SEPARATOR}${date(end, options)}`;
}
