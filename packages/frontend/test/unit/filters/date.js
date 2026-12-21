import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import { date } from "../../../lib/filters/index.js";

/**
 * Get Nunjucks context, as filters are called with
 * @param {string} locale - Interface locale
 * @param {{locale: string, timeZone: string}} application - Application
 * @returns {{ctx: {locale: string, application: object}}} Nunjucks context
 */
const context = (locale, application) => ({ ctx: { locale, application } });

describe("frontend/lib/filters/date", () => {
  const value = "2024-03-31T19:00:00.000Z";

  it("Formats date using locale and time zone from template context", () => {
    assert.equal(
      date.call(
        context("de", { locale: "en", timeZone: "Asia/Tokyo" }),
        value,
        "PPp",
      ),
      "1. Apr. 2024 04:00",
    );
  });

  it("Formats date using configured regional variant of interface locale", () => {
    assert.equal(
      date.call(
        context("en", { locale: "en-GB", timeZone: "UTC" }),
        value,
        "PPp",
      ),
      "31 Mar 2024, 19:00",
    );
  });

  it("Formats date using given locale and time zone", () => {
    const options = { locale: "en-GB", timeZone: "UTC" };

    assert.equal(
      date.call(
        context("de", { locale: "en", timeZone: "Asia/Tokyo" }),
        value,
        "PPp",
        options,
      ),
      "31 Mar 2024, 19:00",
    );
    assert.equal(date(value, "PPp", options), "31 Mar 2024, 19:00");
  });
});
