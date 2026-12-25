import { strict as assert } from "node:assert";
import { before, describe, it, mock } from "node:test";

import { testApplication } from "@indiekit-test/application";
import { testPublication } from "@indiekit-test/publication";

import {
  decodeQueryParameter,
  getPostTemplateProperties,
  hasPathPropertyChanged,
  relativeMediaPath,
  renderPath,
  toArray,
} from "../../lib/utils.js";

describe("endpoint-media/lib/utils", () => {
  before(() => {
    mock.method(console, "info", () => {});
    mock.method(console, "warn", () => {});
  });

  it("Decodes form-encoded query parameter", () => {
    assert.deepEqual(decodeQueryParameter(["foo", "bar"]), ["foo", "bar"]);
    assert.equal(
      decodeQueryParameter("2024-02-14T13%3A24%3A00%2B0100"),
      "2024-02-14T13:24:00+0100",
    );
    assert.equal(
      decodeQueryParameter("https%3A%2F%2Ffoo.bar"),
      "https://foo.bar",
    );
    assert.equal(decodeQueryParameter("foo+bar"), "foo bar");
  });

  it("Gets post template properties", () => {
    const result = getPostTemplateProperties({
      name: "foo",
      "mp-destination": "https://website.example",
      "mp-slug": "foo",
    });

    assert.deepEqual(result, {
      name: "foo",
    });
  });

  it("Renders relative path if at publication URL", () => {
    const result = relativeMediaPath(
      "https://foo.bar/media/",
      "https://foo.bar",
    );

    assert.equal(result, "/media/");
  });

  it("Renders relative path if at publication URL which has a path", () => {
    const result = relativeMediaPath(
      "https://foo.bar/baz/media/",
      "https://foo.bar/baz/",
    );

    assert.equal(result, "media/");
  });

  it("Renders path from URI template and properties", async () => {
    const template = "{channel}/{yyyy}/{MM}/{slug}";
    const properties = {
      published: "2020-01-01",
      channel: ["foo", "bar"],
      slug: "foo",
    };
    const application = testApplication();
    const publication = testPublication({ slugSeparator: "_" });
    const result = await renderPath(
      template,
      properties,
      application,
      publication,
    );

    assert.match(result, /foo_bar\/\d{4}\/\d{2}\/foo/);
  });

  it("Doesn’t count posts if path doesn’t use count token", async () => {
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
          "posts",
          /** @type {Collection} */ (/** @type {unknown} */ (collection)),
        ],
      ]),
    });
    const result = await renderPath(
      "{yyyy}/{slug}",
      { published: "2020-01-01T12:00:00Z", slug: "foo" },
      application,
      testPublication(),
    );

    assert.equal(result, "2020/foo");
  });

  it("Convert string to array if not already an array", () => {
    assert.deepEqual(toArray(["string"]), ["string"]);
    assert.deepEqual(toArray("string"), ["string"]);
  });

  it("Checks if a property used in post paths has changed", () => {
    const properties = {
      "post-type": "note",
      content: "Foo",
      published: "2020-07-26T20:10:57.062Z",
      slug: "foo",
      url: "https://website.example/notes/foo/",
    };

    assert.equal(
      hasPathPropertyChanged({ ...properties, content: "Bar" }, properties),
      false,
    );
    assert.equal(
      hasPathPropertyChanged({ ...properties, slug: "bar" }, properties),
      true,
    );
    assert.equal(
      hasPathPropertyChanged(
        { ...properties, published: "2020-07-27T20:10:57.062Z" },
        properties,
      ),
      true,
    );
    assert.equal(
      hasPathPropertyChanged(
        { ...properties, "post-type": "photo" },
        properties,
      ),
      true,
    );
    assert.equal(
      hasPathPropertyChanged({ ...properties, channel: ["foo"] }, properties),
      true,
    );
  });

  it("Renders month names in publication’s locale", async () => {
    const result = await renderPath(
      "{MMMM}",
      { published: "2026-01-15T12:00:00Z", slug: "foo" },
      testApplication({ locale: "de" }),
      testPublication({ locale: "fr" }),
    );

    assert.equal(result, "janvier");
  });
});
