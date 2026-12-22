import { pad, toNewBase60 } from "./number.js";
import { Temporal } from "./temporal.js";

/**
 * Read a date in a time zone
 *
 * Dates with a UTC offset are read as that moment. Dates and times without
 * one are read as UTC, and dates without a time as the start of that day.
 * @param {string} dateString - ISO 8601 date, i.e. `2023-08-28T12:30+01:00`
 * @param {string} timeZone - IANA time zone or UTC offset, i.e. `+01:00`
 * @returns {Temporal.ZonedDateTime} Date and time in time zone
 * @throws {RangeError} If date is invalid
 */
const toZonedDateTime = (dateString, timeZone) => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return Temporal.PlainDate.from(dateString).toZonedDateTime(timeZone);
  }

  try {
    return Temporal.Instant.from(dateString).toZonedDateTimeISO(timeZone);
  } catch {
    return Temporal.PlainDateTime.from(dateString)
      .toZonedDateTime("UTC")
      .withTimeZone(timeZone);
  }
};

/**
 * Resolve time zone setting to an IANA time zone or UTC offset
 * @param {string} [setting] - Time zone setting
 * @param {string} [dateString] - Date, i.e. 2023-08-28T12:30+01:00
 * @returns {string} IANA time zone or UTC offset, i.e. `+01:00`
 *
 * setting options:
 *   `client`: use the offset given in the date string (UTC if none)
 *   `server`: use server’s time zone
 *   [IANA tz timezone]: use specified time zone
 */
export const getTimeZone = (setting, dateString = "") => {
  if (setting === "client") {
    const offset = dateString.match(/([+-]\d{2}):?(\d{2})$/);
    return offset ? `${offset[1]}:${offset[2]}` : "UTC";
  }

  return !setting || setting === "server" ? Temporal.Now.timeZoneId() : setting;
};

/**
 * Format local date to zoned date
 * @param {string} string - Local date, i.e. 2023-08-28T12:30
 * @param {string} timeZone - Time zone setting
 * @returns {string} Zoned date, i.e. 2023-08-28T12:30+01:00
 */
export const formatLocalToZonedDate = (string, timeZone) => {
  const { offset } = Temporal.PlainDateTime.from(string).toZonedDateTime(
    getTimeZone(timeZone, string),
  );

  return `${string}${offset === "+00:00" ? "Z" : offset}`;
};

/**
 * Converts date to use configured time zone
 * @param {string} setting - Time zone setting
 * @param {string} [dateString] - Date string
 * @returns {string} Converted date
 *
 * setting options:
 *   `client`: don’t transform incoming date
 *   `server`: use server’s time zone
 *   [IANA tz timezone]: use specified time zone
 */
export const getDate = (setting, dateString = "") => {
  if (setting === "client") {
    // Return given date string or create ISO string using current date
    return dateString || new Date().toISOString();
  }

  const timeZone = getTimeZone(setting);
  const date = dateString
    ? toZonedDateTime(dateString, timeZone)
    : Temporal.Now.zonedDateTimeISO(timeZone);

  return date
    .toString({ fractionalSecondDigits: 3, timeZoneName: "never" })
    .replace(/\+00:00$/, "Z");
};

/**
 * Get the day a date falls on, in a given time zone
 * @param {string} dateString - Date, i.e. 2023-08-28T12:30+01:00
 * @param {string} timeZone - Time zone setting
 * @returns {{start: Date, end: Date}} Start of that day, and of the next
 */
export const getDayRange = (dateString, timeZone) => {
  try {
    const date = toZonedDateTime(dateString, getTimeZone(timeZone, dateString));
    const day = date.toPlainDate();

    return {
      start: new Date(day.toZonedDateTime(date.timeZoneId).epochMilliseconds),
      end: new Date(
        day.add({ days: 1 }).toZonedDateTime(date.timeZoneId).epochMilliseconds,
      ),
    };
  } catch {
    return { start: new Date(NaN), end: new Date(NaN) };
  }
};

/**
 * Get values for date tokens used in post and media paths
 * @param {string} dateString - Date, i.e. 2023-08-28T12:30+01:00
 * @param {string} [locale] - Locale for month names. Defaults to `en`.
 * @param {string} [timeZone] - Time zone setting
 * @param {string} [separator] - Separator for words in month names
 * @returns {Record<string, string>} Values for date tokens
 * @throws {RangeError} If date is invalid
 */
export const getDateTokenValues = (
  dateString,
  locale = "en",
  timeZone,
  separator = "-",
) => {
  const zone = getTimeZone(timeZone, dateString);
  const date = toZonedDateTime(dateString, zone);
  const week = /** @type {number} */ (date.weekOfYear);
  const epochDays = date.toPlainDate().since("1970-01-01").days;
  const hour12 = date.hour % 12 || 12;

  /**
   * Get month name for use in a path
   * Month names are written for prose, so remove dots and replace spaces,
   * which are awkward in paths, i.e. `janv.` becomes `janv`
   * @param {"short"|"long"} month - Month name style
   * @returns {string} Month name
   */
  const getMonthName = (month) =>
    date
      .toLocaleString(locale, { month })
      .replaceAll(".", "")
      .split(/\s+/)
      .join(separator);

  return {
    y: String(date.year), // Calendar year, i.e. 2020
    yyyy: pad(date.year, 4), // Calendar year (zero-padded), i.e. 2020
    M: String(date.month), // Month number, i.e. 9
    MM: pad(date.month, 2), // Month number (zero-padded), i.e. 09
    MMM: getMonthName("short"), // i.e. Sep
    MMMM: getMonthName("long"), // i.e. September
    w: String(week), // ISO week number, i.e. 1
    ww: pad(week, 2), // ISO week number (zero-padded), i.e. 01
    D: String(date.dayOfYear), // Day of the year, i.e. 1
    DDD: pad(date.dayOfYear, 3), // Day of the year (zero-padded), i.e. 001
    D60: toNewBase60(Math.max(epochDays, 0)), // Days since 1970 (NewBase60)
    d: String(date.day), // Day of the month, i.e. 1
    dd: pad(date.day, 2), // Day of the month (zero-padded), i.e. 01
    h: String(hour12), // Hour (12-hour cycle), i.e. 1
    hh: pad(hour12, 2), // Hour (12-hour cycle, zero-padded), i.e. 01
    H: String(date.hour), // Hour (24-hour cycle), i.e. 1
    HH: pad(date.hour, 2), // Hour (24-hour cycle, zero-padded), i.e. 01
    m: String(date.minute), // Minute, i.e. 1
    mm: pad(date.minute, 2), // Minute (zero-padded), i.e. 01
    s: String(date.second), // Second, i.e. 1
    ss: pad(date.second, 2), // Second (zero-padded), i.e. 01
    t: String(Math.floor(date.epochMilliseconds / 1000)), // UNIX epoch seconds
    T: String(date.epochMilliseconds), // UNIX epoch milliseconds
  };
};

/**
 * Check if a string can be parsed as a date
 * @param {string} string - String
 * @returns {boolean} String is a date
 */
export const isDate = (string) => {
  try {
    const date = new Date(string);
    date.toISOString();
    return true;
  } catch {
    return false;
  }
};
