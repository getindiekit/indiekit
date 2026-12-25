import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import {
  _isValidLocale,
  _isValidTimeZone,
  _withoutUndefined,
  getIndiekitConfig,
} from "../../lib/config.js";

describe("indiekit/lib/config", () => {
  it("Removes undefined values from configuration", () => {
    class Store {
      value = undefined;
    }
    const store = new Store();
    const result = _withoutUndefined({
      application: { name: "Test", themeColor: undefined },
      publication: { me: undefined, store },
      plugins: ["@indiekit/endpoint-auth", undefined],
    });

    assert.deepEqual(result, {
      application: { name: "Test" },
      publication: { store },
      plugins: ["@indiekit/endpoint-auth", undefined],
    });
    assert.equal(result.publication.store, store);
  });

  it("Uses default value if configured value is undefined", async () => {
    const result = await getIndiekitConfig({
      config: { application: { themeColor: undefined } },
    });

    assert.equal(result.application.themeColor, "#04f");
  });

  it("Lists a plug-in once if it’s also a default plug-in", async () => {
    const plugin = "@indiekit/endpoint-posts";
    const result = await getIndiekitConfig({
      config: { plugins: [plugin, "@indiekit/post-type-event"] },
    });

    assert.equal(result.plugins.filter((name) => name === plugin).length, 1);
    assert.equal(result.plugins.at(-1), "@indiekit/post-type-event");
  });

  it("Checks locale setting is valid", () => {
    assert.equal(_isValidLocale("en"), true);
    assert.equal(_isValidLocale("en-GB"), true);
    assert.equal(_isValidLocale("zh-Hans-CN"), true);
    assert.equal(_isValidLocale("en_GB"), false);
    assert.equal(_isValidLocale(""), false);
  });

  it("Throws error if locale setting is invalid", async () => {
    await assert.rejects(
      getIndiekitConfig({ config: { application: { locale: "en_GB" } } }),
      { message: /Invalid locale setting: "en_GB"/ },
    );
  });

  it("Uses application’s locale for publication if not set", async () => {
    const fallback = await getIndiekitConfig({
      config: { application: { locale: "de" } },
    });
    const given = await getIndiekitConfig({
      config: { application: { locale: "de" }, publication: { locale: "fr" } },
    });
    const neither = await getIndiekitConfig({ config: {} });

    assert.equal(fallback.publication.locale, "de");
    assert.equal(given.publication.locale, "fr");
    assert.equal(neither.publication.locale, "en");
  });

  it("Throws error if publication locale setting is invalid", async () => {
    await assert.rejects(
      getIndiekitConfig({ config: { publication: { locale: "fr_FR" } } }),
      { message: /Invalid publication locale setting: "fr_FR"/ },
    );
  });

  it("Checks time zone setting is valid", () => {
    assert.equal(_isValidTimeZone("client"), true);
    assert.equal(_isValidTimeZone("server"), true);
    assert.equal(_isValidTimeZone("UTC"), true);
    assert.equal(_isValidTimeZone("Europe/Brussels"), true);
    assert.equal(_isValidTimeZone("local"), false);
    assert.equal(_isValidTimeZone("Mars/Olympus_Mons"), false);
  });

  it("Throws error if time zone setting is invalid", async () => {
    await assert.rejects(
      getIndiekitConfig({ config: { application: { timeZone: "local" } } }),
      { message: /Invalid time zone setting: "local"/ },
    );
  });
});
