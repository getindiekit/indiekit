import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import { languageName } from "../../../lib/filters/index.js";

describe("frontend/lib/filters/locale", () => {
  it("Gets a language name", () => {
    assert.equal(languageName("fr"), "French");
    assert.equal(languageName("pt-BR"), "Brazilian Portuguese");
  });

  it("Gets a language name in interface’s locale", () => {
    const context = { ctx: { locale: "es-419" } };

    assert.equal(languageName.call(context, "es-MX"), "español de México");
  });

  it("Gets a language name in a given locale", () => {
    const context = { ctx: { locale: "es-419" } };

    assert.equal(
      languageName.call(context, "de", { locale: "fr" }),
      "allemand",
    );
  });

  it("Gets a capitalized language name", () => {
    assert.equal(
      languageName("pt-BR", { capitalize: true, locale: "pt-BR" }),
      "Português (Brasil)",
    );
  });

  it("Returns empty string if language code is invalid", () => {
    assert.equal(languageName("en_GB"), "");
    assert.equal(languageName("en_GB", { capitalize: true }), "");
  });
});
