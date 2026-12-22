import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import { date, dateRange } from "../../../lib/filters/index.js";

/**
 * Normalise spaces, as ICU uses narrow no-break and thin spaces in some formats
 * @param {string} string - String
 * @returns {string} String with normal spaces
 */
const spaces = (string) => string.replaceAll(/[\u{A0}\u{2009}\u{202F}]/gu, " ");

/**
 * En dash between thin spaces, as used to separate dates in a range
 */
const thinSpace = "\u{2009}";
const dash = `${thinSpace}–${thinSpace}`;

/**
 * Get Nunjucks context, as filters are called with
 * @param {string} locale - Interface locale
 * @param {{locale: string, timeZone: string}} application - Application
 * @returns {{ctx: {locale: string, application: object}}} Nunjucks context
 */
const context = (locale, application) => ({ ctx: { locale, application } });

describe("frontend/lib/filters/date", () => {
  it("Formats date with UTC offset in time zone", () => {
    /**
     * @type {DateOptions}
     */
    const options = { dateStyle: "long", timeStyle: "short", locale: "en-GB" };

    assert.equal(
      date("2024-03-31T19:00:00.000+01:00", { ...options, timeZone: "UTC" }),
      "31 March 2024 at 18:00",
    );
    assert.equal(
      date("2024-03-31T19:00:00.000+01:00", {
        ...options,
        timeZone: "Asia/Tokyo",
      }),
      "1 April 2024 at 03:00",
    );
  });

  it("Formats date using date and time styles", () => {
    const value = "2024-03-31T19:00:00.000Z";
    const options = { locale: "en-GB", timeZone: "UTC" };

    assert.equal(
      date(value, { ...options, dateStyle: "full" }),
      "Sunday, 31 March 2024",
    );
    assert.equal(date(value, { ...options, timeStyle: "short" }), "19:00");
    assert.equal(date(value, options), "31/03/2024, 19:00:00");
    assert.equal(date("2024-03-31", options), "31/03/2024");
  });

  it("Ignores other Intl.DateTimeFormat options", () => {
    assert.equal(
      date("2024-03-31T19:00:00.000Z", {
        // @ts-expect-error: Only date and time styles are supported
        weekday: "long",
        locale: "en-GB",
        timeZone: "UTC",
      }),
      "31/03/2024, 19:00:00",
    );
  });

  it("Formats date in its own UTC offset with client time zone", () => {
    assert.equal(
      date("2024-03-31T19:00:00.000+05:30", {
        timeStyle: "short",
        locale: "en-GB",
        timeZone: "client",
      }),
      "19:00",
    );
    assert.equal(
      date("2024-03-31T19:00:00.000Z", {
        timeStyle: "long",
        locale: "en-GB",
        timeZone: "client",
      }),
      "19:00:00 UTC",
    );
    assert.equal(
      date("2024-03-31T19:00:00.000+05:30", {
        timeStyle: "long",
        locale: "en-GB",
        timeZone: "client",
      }),
      "19:00:00 GMT+5:30",
    );
  });

  it("Formats date in server time zone", () => {
    const value = "2024-03-31T19:00:00.000Z";

    assert.equal(
      date(value, { timeStyle: "short", locale: "en-GB", timeZone: "server" }),
      new Intl.DateTimeFormat("en-GB", { timeStyle: "short" }).format(
        new Date(value),
      ),
    );
  });

  it("Formats date without time as written", () => {
    /**
     * @type {DateOptions}
     */
    const options = {
      dateStyle: "medium",
      timeStyle: "short",
      locale: "en-GB",
      timeZone: "America/New_York",
    };

    assert.equal(date("2024-03-31", options), "31 Mar 2024");
    assert.equal(
      date("2024-03-31", { timeStyle: "short", locale: "en-GB" }),
      "31/03/2024",
    );
  });

  it("Formats date and time without UTC offset as written", () => {
    /**
     * @type {DateOptions}
     */
    const options = { dateStyle: "medium", locale: "en-GB" };

    assert.equal(
      date("2024-03-31T19:00", {
        ...options,
        timeStyle: "short",
        timeZone: "America/New_York",
      }),
      "31 Mar 2024, 19:00",
    );
    assert.equal(
      date("2024-03-31 19:00:30", {
        ...options,
        timeStyle: "long",
        timeZone: "Asia/Tokyo",
      }),
      "31 Mar 2024, 19:00:30",
    );
  });

  it("Returns value if not a date", () => {
    assert.equal(date("foo", { dateStyle: "long" }), "foo");
    assert.equal(date("2024-02-30", { dateStyle: "long" }), "2024-02-30");
    assert.equal(
      date("2024-02-30T19:00+01:00", { dateStyle: "long" }),
      "2024-02-30T19:00+01:00",
    );
    assert.equal(
      date("2024-03-31T25:00", { dateStyle: "long" }),
      "2024-03-31T25:00",
    );
    assert.equal(date(""), "");
  });

  it("Uses locale and time zone from template context", () => {
    const value = "2024-03-31T19:00:00.000Z";
    /**
     * @type {DateOptions}
     */
    const options = { dateStyle: "long", timeStyle: "short" };

    assert.equal(
      date.call(
        context("de", { locale: "en", timeZone: "Asia/Tokyo" }),
        value,
        options,
      ),
      "1. April 2024 um 04:00",
    );
    // Configured locale is a regional variant of the interface language
    assert.equal(
      date.call(
        context("en", { locale: "en-GB", timeZone: "UTC" }),
        value,
        options,
      ),
      "31 March 2024 at 19:00",
    );
    // Options override template context
    assert.equal(
      date.call(
        context("de", { locale: "en", timeZone: "Asia/Tokyo" }),
        value,
        {
          ...options,
          locale: "en-GB",
          timeZone: "UTC",
        },
      ),
      "31 March 2024 at 19:00",
    );
  });

  it("Formats current date", () => {
    /**
     * @type {DateOptions}
     */
    const options = { dateStyle: "short", locale: "en-GB", timeZone: "UTC" };

    assert.equal(
      date("now", options),
      new Intl.DateTimeFormat("en-GB", options).format(new Date()),
    );
    assert.equal(
      date("now", { ...options, timeZone: "client" }),
      new Intl.DateTimeFormat("en-GB", options).format(new Date()),
    );
  });

  it("Formats date range", () => {
    /**
     * @type {DateOptions}
     */
    const options = {
      dateStyle: "medium",
      timeStyle: "short",
      locale: "en-GB",
      timeZone: "Europe/London",
    };

    assert.equal(
      spaces(
        dateRange("2024-03-31T19:00+01:00", "2024-03-31T21:30+01:00", options),
      ),
      "31 Mar 2024, 19:00–21:30",
    );
    assert.equal(
      spaces(dateRange("2024-03-31T19:00", "2024-04-02T10:00", options)),
      "31 Mar 2024, 19:00 – 2 Apr 2024, 10:00",
    );
    assert.equal(
      spaces(dateRange("2024-03-31", "2024-04-02", options)),
      "31 Mar – 2 Apr 2024",
    );
  });

  it("Formats date range without end date", () => {
    assert.equal(
      dateRange("2024-03-31", undefined, {
        dateStyle: "medium",
        locale: "en-GB",
      }),
      "31 Mar 2024",
    );
  });

  it("Formats date range with dates read in different ways", () => {
    const separator = /\s–\s/u;
    const range = dateRange("2024-03-31", "2024-04-02", {
      dateStyle: "medium",
      locale: "en-GB",
    });
    const joined = dateRange("2024-03-31T19:00", "2024-04-02", {
      dateStyle: "medium",
      locale: "en-GB",
    });

    // Uses the same separator as `formatRange`
    assert.equal(separator.exec(joined)?.[0], separator.exec(range)?.[0]);
    assert.equal(
      dateRange("2024-03-31T19:00", "2024-04-02", {
        dateStyle: "medium",
        locale: "en-GB",
      }),
      `31 Mar 2024${dash}2 Apr 2024`,
    );
    assert.equal(
      dateRange("2024-03-31T19:00", "2024-04-02", {
        dateStyle: "medium",
        timeStyle: "short",
        locale: "en-GB",
      }),
      `31 Mar 2024, 19:00${dash}2 Apr 2024`,
    );
    assert.equal(
      dateRange("foo", "2024-04-02", { dateStyle: "medium", locale: "en-GB" }),
      `foo${dash}2 Apr 2024`,
    );
  });
});

/**
 * @import { DateOptions } from "../../../lib/filters/date.js"
 */
