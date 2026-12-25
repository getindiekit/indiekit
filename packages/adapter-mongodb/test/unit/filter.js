import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import { compileFilter } from "../../lib/filter.js";

describe("adapter-mongodb/lib/filter", () => {
  it("Is an empty query when given nothing", () => {
    assert.deepEqual(compileFilter(), {});
  });

  it("Passes a plain equality through unchanged", () => {
    assert.deepEqual(
      compileFilter({ "properties.url": "https://website.example/foo" }),
      { "properties.url": "https://website.example/foo" },
    );
  });

  it("Passes Collection API operators through unchanged", () => {
    const filter = {
      "properties.uid": { $type: "string" },
      "properties.post-type": { $in: ["note", "photo"] },
      "properties.post-status": { $ne: "draft" },
      "properties.mp-syndicate-to": { $exists: true },
    };

    assert.deepEqual(compileFilter(filter), filter);
  });

  it("Turns $contains into a case-insensitive regular expression", () => {
    const query = compileFilter({ "properties.name": { $contains: "Hello" } });
    const pattern = query["properties.name"];

    assert.ok(pattern instanceof RegExp);
    assert.equal(pattern.flags, "i");
    assert.equal(pattern.test("say hello there"), true);
    assert.equal(pattern.test("nothing here"), false);
  });

  it("Escapes $contains, so its value is never read as a pattern", () => {
    // As a pattern `a.b` matches `axb`; as the characters given, it must not.
    const query = compileFilter({ "properties.name": { $contains: "a.b" } });
    const pattern = query["properties.name"];

    assert.ok(pattern instanceof RegExp);
    assert.equal(pattern.test("XA.BX"), true);
    assert.equal(pattern.test("axb"), false);
  });

  it("Compiles $contains inside $or", () => {
    const query = compileFilter({
      $or: [
        { "properties.name": { $contains: "a.b" } },
        { "properties.content.text": { $contains: "a.b" } },
      ],
    });

    const or = /** @type {Record<string, unknown>[]} */ (query.$or);
    assert.equal(or.length, 2);

    for (const each of or) {
      const pattern = Object.values(each)[0];
      assert.ok(pattern instanceof RegExp);
      assert.equal(pattern.test("xa.bx"), true);
      assert.equal(pattern.test("axb"), false);
    }
  });

  it("Leaves a filter’s own arrays alone", () => {
    const filter = { "properties.category": ["a", "b"] };
    assert.deepEqual(compileFilter(filter), filter);
  });
});
