import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import { pad } from "../../lib/number.js";

describe("util/lib/number", () => {
  it("Pads number with leading zeros", () => {
    assert.equal(pad(1, 2), "01");
    assert.equal(pad(7, 3), "007");
    assert.equal(pad(0, 4), "0000");
  });

  it("Doesn’t pad number already at minimum length", () => {
    assert.equal(pad(12, 2), "12");
    assert.equal(pad(2024, 4), "2024");
  });

  it("Doesn’t shorten number longer than minimum length", () => {
    assert.equal(pad(123, 2), "123");
    assert.equal(pad(12_345, 4), "12345");
  });
});
