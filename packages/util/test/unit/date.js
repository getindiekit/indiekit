import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import { isValid, parseISO } from "date-fns";

import {
  formatDate,
  formatZonedToLocalDate,
  formatLocalToZonedDate,
  getDate,
  getDateTokenValues,
  getDayRange,
  getTimeZone,
  isDate,
} from "../../lib/date.js";

describe("util/lib/date", () => {
  it("Formats a date", () => {
    assert.equal(formatDate("2019-11-30", "dd MMMM yyyy"), "30 November 2019");
    assert.equal(
      formatDate("2019-11-30", "PPP", { locale: "en-GB" }),
      "30 November 2019",
    );
    assert.equal(
      formatDate("2019-11-30", "PPP", { locale: "en-US" }),
      "November 30th, 2019",
    );
    assert.equal(
      formatDate("2019-11-30", "PPP", { locale: "pt-BR" }),
      "30 de novembro de 2019",
    );
  });

  it("Formats the date right now", () => {
    const now = Math.round(Date.now() / 1_000_000);
    const result = Math.round(Number(formatDate("now", "t")) / 1000);

    assert.equal(result, now);
  });

  it("Formats zoned date as local date", () => {
    const tz1 = formatZonedToLocalDate(
      "2019-11-30T12:30:00+01:00",
      "Asia/Taipei",
    );
    const tz2 = formatZonedToLocalDate(
      "2019-11-30T12:30:00+01:00",
      "America/Panama",
    );
    const utc = formatZonedToLocalDate("2019-11-30T12:30:00+01:00", "UTC");

    assert.equal(tz1, "2019-11-30T19:30");
    assert.equal(tz2, "2019-11-30T06:30");
    assert.equal(utc, "2019-11-30T11:30");
  });

  it("Formats local date to zoned date", () => {
    const tz1 = formatLocalToZonedDate("2019-11-30T12:30:00", "Asia/Taipei");
    const tz2 = formatLocalToZonedDate("2019-11-30T12:30:00", "America/Panama");
    const utc = formatLocalToZonedDate("2019-11-30T12:30:00", "UTC");

    assert.equal(tz1, "2019-11-30T12:30:00+08:00");
    assert.equal(tz2, "2019-11-30T12:30:00-05:00");
    assert.equal(utc, "2019-11-30T12:30:00Z");
  });

  it("Creates UTC datetime from `client`", () => {
    const result = getDate("client");

    assert.equal(isValid(parseISO(result)), true);
    assert.match(result, /\d{4}-[01]\d-[0-3]\dT[0-2](?:\d:[0-5]){2}\d\.\d+Z$/);
  });

  it("Retains short date from `client`", () => {
    const result = getDate("client", "2020-01-02");

    assert.equal(result, "2020-01-02");
  });

  it("Retains local datetime from `client`", () => {
    const result = getDate("client", "2020-01-02T12:00:00.000");

    assert.equal(result, "2020-01-02T12:00:00.000");
  });

  it("Retains UTC datetime from `client`", () => {
    const result = getDate("client", "2020-01-02T12:00:00.000Z");

    assert.equal(result, "2020-01-02T12:00:00.000Z");
  });

  it("Retains offset datetime from `client`", () => {
    const result = getDate("client", "2020-01-02T12:00:00.000-04:00");

    assert.equal(result, "2020-01-02T12:00:00.000-04:00");
  });

  it("Creates server offset datetime from `server`", () => {
    const result = getDate("server");

    assert.equal(isValid(parseISO(result)), true);
    assert.match(
      result,
      /\d{4}-[01]\d-[0-3]\dT[0-2](?:\d:[0-5]){2}\d\.\d+Z|\+01:00$/,
    );
  });

  it("Converts short date to server offset datetime from `server`", () => {
    const result = getDate("server", "2020-01-02");

    assert.match(result, /(2020-01-02T00:00:00\.000)(Z|\+01:00)/);
  });

  it("Converts local to server offset datetime from `server`", () => {
    const result = getDate("server", "2020-01-02T12:00:00.000");

    assert.match(result, /(2020-01-02T(12|13):00:00\.000)(Z|\+01:00)/);
  });

  it("Converts UTC to server offset datetime from `server`", () => {
    const result = getDate("server", "2020-01-02T12:00:00.000Z");

    assert.match(result, /(2020-01-02T(12|13):00:00\.000)(Z|\+01:00)/);
  });

  it("Converts offset datetime from `server`", () => {
    const result = getDate("server", "2020-01-02T12:00:00.000-04:00");

    assert.match(result, /(2020-01-02T(16|17):00:00\.000)(Z|\+01:00)/);
  });

  it("Creates +08:00 offset datetime from `Asia/Taipei`", () => {
    const result = getDate("Asia/Taipei");

    assert.equal(isValid(parseISO(result)), true);
    assert.match(
      result,
      /\d{4}-[01]\d-[0-3]\dT[0-2](?:\d:[0-5]){2}\d\.\d+\+08:00$/,
    );
  });

  it("Converts short date to +08:00 offset datetime from `Asia/Taipei`", () => {
    const result = getDate("Asia/Taipei", "2020-01-02");

    assert.equal(result, "2020-01-02T00:00:00.000+08:00");
  });

  it("Converts local to +08:00 offset datetime from `Asia/Taipei`", () => {
    const result = getDate("Asia/Taipei", "2020-01-02T12:00:00.000");

    assert.equal(result, "2020-01-02T20:00:00.000+08:00");
  });

  it("Converts UTC to +08:00 offset datetime from `Asia/Taipei`", () => {
    const result = getDate("Asia/Taipei", "2020-01-02T12:00:00.000Z");

    assert.equal(result, "2020-01-02T20:00:00.000+08:00");
  });

  it("Converts offset to +08:00 offset datetime from `Asia/Taipei`", () => {
    const result = getDate("Asia/Taipei", "2020-01-02T12:00:00.000-04:00");

    assert.equal(result, "2020-01-03T00:00:00.000+08:00");
  });

  it("Creates Z offset datetime from `UTC`", () => {
    const result = getDate("UTC");

    assert.equal(isValid(parseISO(result)), true);
    assert.match(result, /\d{4}-[01]\d-[0-3]\dT[0-2](?:\d:[0-5]){2}\d\.\d+Z$/);
  });

  it("Converts short date to Z offset datetime from `UTC`", () => {
    const result = getDate("UTC", "2020-01-02");

    assert.equal(result, "2020-01-02T00:00:00.000Z");
  });

  it("Converts local to Z offset datetime from `UTC`", () => {
    const result = getDate("UTC", "2020-01-02T12:00:00.000");

    assert.equal(result, "2020-01-02T12:00:00.000Z");
  });

  it("Retains Z offset datetime from `UTC`", () => {
    const result = getDate("UTC", "2020-01-02T12:00:00.000Z");

    assert.equal(result, "2020-01-02T12:00:00.000Z");
  });

  it("Converts offset date to Z offset datetime from `UTC`", () => {
    const result = getDate("UTC", "2020-01-02T12:00:00-04:00");

    assert.equal(result, "2020-01-02T16:00:00.000Z");
  });

  it("Converts space-separated offset datetime to UTC", () => {
    const result = getDate("UTC", "2026-09-30 12:00:00-0000");

    assert.equal(result, "2026-09-30T12:00:00.000Z");
  });

  it("Converts offset to Z offset datetime from `UTC`", () => {
    const result = getDate("UTC", "2020-01-02T12:00:00.000-04:00");

    assert.equal(result, "2020-01-02T16:00:00.000Z");
  });

  it("Gets values for date tokens", () => {
    const result1 = getDateTokenValues("2007-06-05T04:03:02+0100", "en", "UTC");
    const result2 = getDateTokenValues(
      "2007-06-05T04:03:02+0100",
      "fr",
      "Asia/Hong_Kong",
    );

    assert.deepEqual(result1, {
      y: "2007",
      yyyy: "2007",
      M: "6",
      MM: "06",
      MMM: "Jun",
      MMMM: "June",
      w: "23",
      ww: "23",
      D: "156",
      DDD: "156",
      d: "5",
      dd: "05",
      h: "3",
      hh: "03",
      H: "3",
      HH: "03",
      m: "3",
      mm: "03",
      s: "2",
      ss: "02",
      t: "1181012582",
      T: "1181012582000",
    });

    assert.equal(result2.H, "11");
    assert.equal(result2.MMM, "juin");
  });

  it("Gets values for date tokens using `client` time zone", () => {
    const result1 = getDateTokenValues(
      "2007-06-05T23:30:00+0800",
      "en",
      "client",
    );
    const result2 = getDateTokenValues(
      "2007-06-05T23:30:00-04:00",
      "en",
      "client",
    );
    const result3 = getDateTokenValues("2007-06-05T23:30:00Z", "en", "client");

    // Uses the offset in the date string, so the day doesn't roll over
    assert.equal(result1.dd, "05");
    assert.equal(result1.HH, "23");
    assert.equal(result2.dd, "05");
    assert.equal(result2.HH, "23");
    assert.equal(result3.HH, "23");
  });

  it("Gets time zone from setting", () => {
    assert.equal(getTimeZone("client", "2007-06-05T04:03:02+0100"), "+01:00");
    assert.equal(getTimeZone("client", "2007-06-05T04:03:02-05:30"), "-05:30");
    assert.equal(getTimeZone("client", "2007-06-05T04:03:02Z"), "UTC");
    assert.equal(getTimeZone("Europe/Brussels"), "Europe/Brussels");
    assert.equal(
      getTimeZone("server"),
      new Intl.DateTimeFormat().resolvedOptions().timeZone,
    );
  });

  it("Gets the day containing a date, in the given time zone", () => {
    const published = "2026-10-10T23:30:00+02:00";

    const brussels = getDayRange(published, "Europe/Brussels");
    assert.equal(brussels.start.toISOString(), "2026-10-09T22:00:00.000Z");
    assert.equal(brussels.end.toISOString(), "2026-10-10T22:00:00.000Z");

    // The same instant belongs to a different day elsewhere.
    const utc = getDayRange(published, "UTC");
    assert.equal(utc.start.toISOString(), "2026-10-10T00:00:00.000Z");
    assert.equal(utc.end.toISOString(), "2026-10-11T00:00:00.000Z");

    // `client` follows the offset in the date itself, as date tokens do.
    const client = getDayRange(published, "client");
    assert.equal(client.start.toISOString(), "2026-10-09T22:00:00.000Z");
    assert.equal(client.end.toISOString(), "2026-10-10T22:00:00.000Z");
  });

  it("Check if a string can be parsed as a date", () => {
    assert.equal(isDate("2024-02-14T13:24:00+0100"), true);
    assert.equal(isDate("Wed Feb 14 2024 13:24:00 GMT+0100"), true);
    assert.equal(isDate("valentines+day"), false);
  });
});
