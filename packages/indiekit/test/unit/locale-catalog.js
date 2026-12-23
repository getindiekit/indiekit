import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import {
  localeAliases,
  localeFallbacks,
  locales,
} from "../../config/locales.js";
import { getLocaleCatalog } from "../../lib/locale-catalog.js";

const indiekit = /** @type {IndiekitInstance} */ (
  /** @type {unknown} */ ({ installedPlugins: new Set(), locales })
);

describe("indiekit/lib/locale-catalog", () => {
  it("Uses another locale’s translations for aliases", () => {
    const catalog = getLocaleCatalog(indiekit);

    for (const [alias, locale] of localeAliases) {
      assert.ok(catalog.has(alias), `${alias} not in catalog`);
      assert.equal(catalog.get(alias), catalog.get(locale));
    }
  });

  it("Only falls back to locales with translations", () => {
    for (const locale of Object.values(localeFallbacks)) {
      assert.ok(locales.has(locale), `${locale} has no translations`);
    }
  });
});
