import { tz } from "@date-fns/tz";
import { addDays, format, parseISO, startOfDay } from "date-fns";
import * as locales from "date-fns/locale";

export const dateTokens = [
  "y", // Calendar year, eg 2020
  "yyyy", // Calendar year (zero-padded), eg 2020
  "M", // Month number, eg 9
  "MM", // Month number (zero-padded), eg 09
  "MMM", // Month name (abbreviated), eg Sep
  "MMMM", // Month name (wide), eg September
  "w", // Week number, eg 1
  "ww", // Week number (zero-padded), eg 01
  "D", // Day of the year, eg 1
  "DDD", // Day of the year (zero-padded), eg 001
  "d", // Day of the month, eg 1
  "dd", // Day of the month (zero-padded), eg 01
  "h", // Hour (12-hour-cycle), eg 1
  "hh", // Hour (12-hour-cycle, zero-padded), eg 01
  "H", // Hour (24-hour-cycle), eg 1
  "HH", // Hour (24-hour-cycle, zero-padded), eg 01
  "m", // Minute, eg 1
  "mm", // Minute (zero-padded), eg 01
  "s", // Second, eg 1
  "ss", // Second (zero-padded), eg 01
  "t", // UNIX epoch seconds, eg 512969520
  "T", // UNIX epoch milliseconds, eg 51296952000
];

/**
 * Format a date
 * @param {string} string - ISO 8601 date
 * @param {string} tokens - Tokenised date format
 * @param {object} [options] - Options
 * @param {string} [options.locale] - Locale
 * @param {string} [options.timeZone] - Time zone
 * @param {boolean} [options.useAdditionalDayOfYearTokens] - Allows day of year tokens
 * @returns {string} Formatted date
 */
export const formatDate = (string, tokens, options = {}) => {
  const formattedLocale = String(options.locale || "en").replace("-", "");

  const formatOptions = {
    ...(options.locale && {
      locale: locales[/** @type {keyof typeof locales} */ (formattedLocale)],
    }),
    ...(options.timeZone && { in: tz(options.timeZone) }),
    useAdditionalDayOfYearTokens: options.useAdditionalDayOfYearTokens,
  };

  const date = string === "now" ? new Date() : parseISO(string);
  const dateTime = format(date, tokens, formatOptions);
  return dateTime;
};

/**
 * Formats zoned date as local date
 * Used to convert date to value consumable by input[type="datetime-local"]
 * @param {Date|string|number} string - Zoned date, i.e. 2023-08-28T12:30+01:00
 * @param {string} timeZone - Time zone
 * @returns {string} Formatted local date, i.e. 2023-08-28T12:30
 */
export const formatZonedToLocalDate = (string, timeZone) => {
  const dateTime = format(string, "yyyy-MM-dd'T'HH:mm", {
    in: tz(timeZone),
  });

  return dateTime;
};

/**
 * Format local date to zoned date
 * @param {Date|string|number} string - Local date, i.e. 2023-08-28T12:30
 * @param {string} timeZone - Time zone
 * @returns {string} Zoned date, i.e. 2023-08-28T12:30+01:00
 */
export const formatLocalToZonedDate = (string, timeZone) => {
  const formattedDateTime = format(string, "XXX", {
    in: tz(timeZone),
  });

  return `${string}${formattedDateTime}`;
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

  // Date time is given date or new date, set us UTC
  const dateTime = dateString ? new Date(dateString) : new Date();

  // Desired time zone
  const { timeZone } = new Intl.DateTimeFormat().resolvedOptions();
  const outputTimeZone = setting === "server" ? timeZone : setting;

  // Short dates, i.e. 2019-02-01
  const isDateShort = /^\d{4}-\d{2}-\d{2}$/.test(dateString);
  if (isDateShort) {
    const offset = format(dateTime, "XXX", {
      in: tz(outputTimeZone),
    });
    return `${dateString}T00:00:00.000${offset}`;
  }

  // Return date time with desired timezone offset
  const formattedDateTime = format(dateTime, "yyyy-MM-dd'T'HH:mm:ss.SSSXXX", {
    in: tz(outputTimeZone),
  });

  return formattedDateTime;
};

/**
 * Resolve time zone setting to a value `tz()` understands
 * @param {string} [setting] - Time zone setting
 * @param {string} [dateString] - Date, i.e. 2023-08-28T12:30+01:00
 * @returns {string|undefined} IANA time zone or UTC offset, i.e. `+01:00`
 *
 * setting options:
 *   `client`: use the offset given in the date string (UTC if none)
 *   `server`: use server’s time zone
 *   [IANA tz timezone]: use specified time zone
 */
export const getTimeZone = (setting, dateString = "") => {
  const offset = dateString.match(/([+-]\d{2}):?(\d{2})$/);
  const clientTimeZone = offset ? `${offset[1]}:${offset[2]}` : "UTC";
  const serverTimeZone = new Intl.DateTimeFormat().resolvedOptions().timeZone;

  return setting === "client"
    ? clientTimeZone
    : setting === "server"
      ? serverTimeZone
      : setting;
};

/**
 * Get the day a date falls on, in a given time zone
 * @param {string} dateString - Date, i.e. 2023-08-28T12:30+01:00
 * @param {string} timeZone - Time zone setting
 * @returns {{start: Date, end: Date}} Start of that day, and of the next
 */
export const getDayRange = (dateString, timeZone) => {
  const zone = tz(getTimeZone(timeZone, dateString) ?? "UTC");
  const start = startOfDay(dateString, { in: zone });

  // The zone is given to `addDays` as well: a day is 23 or 25 hours either
  // side of a daylight saving change, and without it the end of the day is
  // calculated in whichever zone the server happens to run in.
  return {
    start: new Date(start),
    end: new Date(addDays(start, 1, { in: zone })),
  };
};

/**
 * Get values for date tokens
 * @param {string} dateString - Date, i.e. 2023-08-28T12:30+01:00
 * @param {string} [locale] - Locale
 * @param {string} [timeZone] - Time zone
 * @returns {Record<string, string>} Values for date tokens
 */
export const getDateTokenValues = (dateString, locale, timeZone) => {
  /**
   * @type {Record<string, string>}
   */
  let tokens = {};

  for (const dateToken of dateTokens) {
    tokens[dateToken] = formatDate(dateString, dateToken, {
      locale,
      timeZone: getTimeZone(timeZone, dateString),
      useAdditionalDayOfYearTokens: true,
    });
  }

  return tokens;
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
