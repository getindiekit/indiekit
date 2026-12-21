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
