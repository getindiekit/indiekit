import { strict as assert } from "node:assert";
import { before, describe, it, mock } from "node:test";

import { testApplication } from "@indiekit-test/application";
import { testPublication } from "@indiekit-test/publication";

import { renderPath } from "../../lib/utils.js";

describe("endpoint-media/lib/util", () => {
  const properties = {
    ext: "jpg",
    filename: "foo-1.jpg",
    md5: "be7d321488de26f2eb38834af7162164",
    published: "2020-01-01",
  };

  before(() => {
    mock.method(console, "info", () => {});
    mock.method(console, "warn", () => {});
  });

  it("Renders path from URI template and properties", async () => {
    const dateToken = await renderPath(
      "{yyyy}/{MM}",
      properties,
      testApplication(),
      testPublication(),
    );
    const fileToken = await renderPath(
      "{filename}",
      properties,
      testApplication(),
      testPublication(),
    );
    const md5Token = await renderPath(
      "{md5}",
      properties,
      testApplication(),
      testPublication(),
    );

    assert.match(dateToken, /^\d{4}\/\d{2}/);
    assert.match(fileToken, /^foo-1\.jpg/);
    assert.match(md5Token, /^([\da-f]{32}|[\dA-F]{32})$/);
  });

  it("Counts media of the same type from the media collection", async () => {
    const mediaCollection = {
      countDocuments: async () => 1,
    };
    const application = testApplication({
      collections: new Map([
        [
          "media",
          /** @type {Collection} */ (/** @type {unknown} */ (mediaCollection)),
        ],
      ]),
    });

    const countToken = await renderPath(
      "{n}",
      { ...properties, "media-type": "photo" },
      application,
      testPublication(),
    );

    assert.equal(countToken, "2");
  });

  it("Doesn’t count media if path doesn’t use count token", async () => {
    const collection = {
      aggregate() {
        throw new Error("Collection queried");
      },
      countDocuments() {
        throw new Error("Collection queried");
      },
    };
    const application = testApplication({
      collections: new Map([
        [
          "media",
          /** @type {Collection} */ (/** @type {unknown} */ (collection)),
        ],
      ]),
    });
    const result = await renderPath(
      "{yyyy}/{md5}",
      properties,
      application,
      testPublication(),
    );

    assert.equal(result, "2020/be7d321488de26f2eb38834af7162164");
  });

  it("Renders month names in publication’s locale", async () => {
    const result = await renderPath(
      "{MMMM}",
      { ...properties, published: "2026-01-15T12:00:00Z" },
      testApplication({ locale: "de" }),
      testPublication({ locale: "fr" }),
    );

    assert.equal(result, "janvier");
  });
});
