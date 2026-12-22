import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import { pad, toNewBase60 } from "../../lib/number.js";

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

  it("Encodes number in NewBase60", () => {
    assert.equal(toNewBase60(0), "0");
    assert.equal(toNewBase60(9), "9");
    assert.equal(toNewBase60(10), "A");
    assert.equal(toNewBase60(59), "z");
  });

  it("Encodes number in NewBase60 without characters easily confused", () => {
    assert.equal(toNewBase60(18), "J"); // Not `I`
    assert.equal(toNewBase60(23), "P"); // Not `O`
    assert.equal(toNewBase60(34), "_");
    assert.equal(toNewBase60(46), "m"); // Not `l`
  });

  it("Encodes number in NewBase60 using more than one digit", () => {
    assert.equal(toNewBase60(60), "10");
    assert.equal(toNewBase60(3599), "zz");
    assert.equal(toNewBase60(3600), "100");
    assert.equal(toNewBase60(13_669), "3np"); // Days from 1970 to 5 June 2007
  });
});
