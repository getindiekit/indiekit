import { strict as assert } from "node:assert";
import { describe, it, mock } from "node:test";

import express from "express";
import { mockRequest, mockResponse } from "mock-req-res";
import supertest from "supertest";

import { locales } from "../../../config/locales.js";
import { getLocaleCatalog } from "../../../lib/locale-catalog.js";
import { internationalisation } from "../../../lib/middleware/internationalisation.js";

/**
 * Get locale used for a request
 * @param {object} options - Options
 * @param {string} [options.locale] - Configured locale
 * @param {string} [options.acceptLanguage] - Accept-Language header
 * @returns {Promise<string>} Locale used
 */
const getLocaleUsed = async ({ locale, acceptLanguage = "en" }) => {
  const localeCatalog = getLocaleCatalog(
    /** @type {IndiekitInstance} */ (
      /** @type {unknown} */ ({ installedPlugins: new Set(), locales })
    ),
  );
  const indiekit = /** @type {IndiekitInstance} */ (
    /** @type {unknown} */ ({ locale, localeCatalog })
  );

  const app = express();
  app.use(internationalisation(indiekit));
  app.get("/", (request, response) => {
    response.send(response.locals.getLocale());
  });

  const response = await supertest(app)
    .get("/")
    .set("accept-language", acceptLanguage);

  return response.text;
};

describe("indiekit/lib/middleware/internationalisation", () => {
  it("Uses configured locale", async () => {
    assert.equal(await getLocaleUsed({ locale: "de" }), "de");
    assert.equal(await getLocaleUsed({ locale: "en-GB" }), "en-GB");
    assert.equal(await getLocaleUsed({ locale: "es-419" }), "es-419");
    assert.equal(await getLocaleUsed({ locale: "pt-PT" }), "pt-PT");
  });

  it("Uses alias of a locale", async () => {
    assert.equal(await getLocaleUsed({ locale: "en-US" }), "en-US");
    assert.equal(await getLocaleUsed({ locale: "es-ES" }), "es-ES");
    assert.equal(await getLocaleUsed({ locale: "pt-BR" }), "pt-BR");
    assert.equal(await getLocaleUsed({ locale: "zh-CN" }), "zh-CN");
  });

  it("Uses closest locale if region has no translations", async () => {
    assert.equal(await getLocaleUsed({ locale: "de-AT" }), "de");
    assert.equal(await getLocaleUsed({ locale: "en-AU" }), "en-GB");
    assert.equal(await getLocaleUsed({ locale: "es-MX" }), "es-419");
    assert.equal(await getLocaleUsed({ locale: "pt-AO" }), "pt-PT");
  });

  it("Uses English if language has no translations", async () => {
    assert.equal(await getLocaleUsed({ locale: "ja" }), "en");
  });

  it("Uses closest locale to that requested by browser", async () => {
    for (const [acceptLanguage, expected] of [
      ["es-MX,es;q=0.9,en;q=0.8", "es-419"],
      ["es-ES,es;q=0.9,en;q=0.8", "es-ES"],
      ["es-419,es;q=0.9,en;q=0.8", "es-419"],
      ["es,en;q=0.9", "es"],
      ["pt-BR,pt;q=0.9,en;q=0.8", "pt-BR"],
      ["zh-CN,zh;q=0.9,en;q=0.8", "zh-CN"],
      ["de-AT,en;q=0.9", "de"],
      ["ja,en;q=0.9", "en"],
    ]) {
      assert.equal(await getLocaleUsed({ acceptLanguage }), expected);
    }
  });

  it("Throws error setting locale", async () => {
    const request = mockRequest();
    const response = mockResponse();
    const next = mock.fn();
    // @ts-expect-error: Testing invalid input
    await internationalisation(false)(request, response, next);

    assert.equal(next.mock.calls.length, 1);
    assert.equal(next.mock.calls[0].arguments[0] instanceof Error, true);
  });
});
