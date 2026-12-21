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
 * @property {string} [timeZone] - IANA time zone, `client` (show dates as
 *   written) or `server` (use server’s time zone)
 */

/**
 * Nunjucks context a filter is called with
 * @typedef {{ctx?: {locale?: string, application?: {locale?: string, timeZone?: string}}}} FilterContext
 */

/**
 * Add default locale and time zone from template context
 *
 * Dates use the interface’s locale. If the configured locale is a regional
 * variant of the same language, i.e. `en-GB`, that is used instead. A time
 * zone of `server` is left undefined.
 * @param {FilterContext|void} context - Nunjucks context, if any
 * @param {DateOptions} [options] - Options
 * @returns {DateOptions} Options with defaults
 */
const withDefaults = (context, options = {}) => {
  const { locale, application } = context?.ctx ?? {};
  const isSameLanguage =
    locale?.split("-", 1)[0] === application?.locale?.split("-", 1)[0];
  const timeZone = options.timeZone ?? application?.timeZone;

  return {
    ...options,
    locale: options.locale ?? (isSameLanguage ? application?.locale : locale),
    // Intl uses the server’s time zone if none is given
    timeZone: timeZone === "server" ? undefined : timeZone,
  };
};

/**
 * Date read for formatting
 *
 * Floating dates have no UTC offset, i.e. `2024-03-31` or the event time
 * `2024-03-31T19:00`, so aren’t a moment in any one time zone. With the
 * `client` time zone setting, all dates are floating. `Date` can’t represent
 * these, so they’re read as UTC and formatted in UTC, which shows them as
 * written.
 * @typedef {object} ParsedDate
 * @property {Date} date - Date
 * @property {string} [timeZone] - Time zone to format date in
 * @property {boolean} hasTime - Date includes a time
 * @property {boolean} isFloating - Date is floating
 */

/**
 * Check a day exists
 * @param {string} day - ISO 8601 date, i.e. `2024-03-31`
 * @returns {boolean} Day exists
 */
const isRealDay = (day) => {
  const date = new Date(`${day}T00:00Z`);

  // `Date` rolls over days that don’t exist, i.e. 2024-02-30 to 2024-03-01
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(day);
};

/**
 * Read a date for formatting
 * @param {string} [value] - ISO 8601 date, or `now`
 * @param {string} [timeZone] - IANA time zone or `client`
 * @returns {ParsedDate|undefined} Date, or `undefined` if not a date
 */
const parseDate = (value, timeZone) => {
  const string = value === "now" ? new Date().toISOString() : (value ?? "");
  const [, day, time, offset] = DATE_RE.exec(string) ?? [];
  if (!day || !isRealDay(day)) {
    return;
  }

  const isFloating = !offset || timeZone === "client";
  const date = new Date(isFloating ? `${day}T${time ?? "00:00"}Z` : string);
  if (Number.isNaN(date.getTime())) {
    return;
  }

  return {
    date,
    timeZone: isFloating ? "UTC" : timeZone,
    hasTime: Boolean(time),
    isFloating,
  };
};

/**
 * Get formatter for a date
 * @param {DateOptions} options - Options
 * @param {ParsedDate} parsed - Date
 * @returns {Intl.DateTimeFormat} Formatter
 */
const getFormatter = ({ dateStyle, timeStyle, locale }, parsed) => {
  if (!parsed.hasTime) {
    timeStyle = undefined;
  } else if (
    parsed.isFloating &&
    (timeStyle === "long" || timeStyle === "full")
  ) {
    // These styles show a time zone, which floating times don’t have
    timeStyle = "medium";
  }

  return new Intl.DateTimeFormat(locale, {
    dateStyle,
    timeStyle,
    timeZone: parsed.timeZone,
  });
};

/**
 * Format a date
 *
 * Dates with a UTC offset are shown in the given time zone. Dates without a
 * time, and dates and times without a UTC offset, are shown as written. Time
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
  const parsed = parseDate(value, options.timeZone);

  return parsed
    ? getFormatter(options, parsed).format(parsed.date)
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

  const from = parseDate(start, options.timeZone);
  const to = parseDate(end, options.timeZone);

  // Dates can only be formatted as a range if they’re read the same way
  return from &&
    to &&
    from.hasTime === to.hasTime &&
    from.isFloating === to.isFloating
    ? getFormatter(options, from).formatRange(from.date, to.date)
    : `${date(start, options)}${RANGE_SEPARATOR}${date(end, options)}`;
}
