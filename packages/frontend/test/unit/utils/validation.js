import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import { tagInputSanitizer } from "../../../lib/utils/validation.js";

describe("frontend/lib/sanitizer", () => {
  it("Excerpts a string", () => {
    assert.deepEqual(tagInputSanitizer.customSanitizer("foo, bar, bar,"), [
      "foo",
      "bar",
    ]);
    assert.deepEqual(tagInputSanitizer.customSanitizer(`["foo","bar"]`), [
      "foo",
      "bar",
    ]);
  });

  it("Splits comma-separated values submitted as a single tag", () => {
    assert.deepEqual(
      tagInputSanitizer.customSanitizer(`["foo, bar","baz","bar"]`),
      ["foo", "bar", "baz"],
    );
  });

  it("Keeps a value that is also valid JSON as text", () => {
    assert.deepEqual(tagInputSanitizer.customSanitizer("2026"), ["2026"]);
  });
});
