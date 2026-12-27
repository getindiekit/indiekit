import { strict as assert } from "node:assert";
import { Buffer } from "node:buffer";
import { describe, it } from "node:test";

import {
  createHashtags,
  excerpt,
  md5,
  randomString,
  sha1,
  slugify,
  supplant,
} from "../../lib/string.js";

describe("util/lib/string", () => {
  it("Creates hashtags from categories", () => {
    assert.deepEqual(createHashtags(["lunch", "food"]), ["#lunch", "#food"]);
  });

  it("Creates hashtag from a category given as a string", () => {
    assert.deepEqual(createHashtags("lunch"), ["#lunch"]);
  });

  it("Creates no hashtags if no categories given", () => {
    assert.deepEqual(createHashtags(), []);
  });

  it("Creates hashtag from last segment of a hierarchical category", () => {
    assert.deepEqual(createHashtags(["holidays/family trips"]), [
      "#familytrips",
    ]);
  });

  it("Creates hashtags without unrecognised characters", () => {
    assert.deepEqual(createHashtags(["cheese sandwiches", "web-design"]), [
      "#cheesesandwiches",
      "#webdesign",
    ]);
  });

  it("Creates hashtags without duplicates or empty values", () => {
    assert.deepEqual(createHashtags(["lunch", "lunch", "!!!", ""]), ["#lunch"]);
  });

  it("Creates no hashtag for a category longer than given length", () => {
    const category = ["a".repeat(65), "lunch"];

    assert.deepEqual(createHashtags(category, { maxLength: 64 }), ["#lunch"]);
    assert.equal(createHashtags(category).length, 2);
  });

  it("Excerpts a string", () => {
    assert.equal(excerpt("Well, well, well!", 1), "Well…");
    assert.equal(excerpt("Well, indeed."), "Well, indeed.");
  });

  it("Generates MD5 hashed string", () => {
    const result = md5("foo");

    assert.equal(result, "acbd18db4cc2f85cedef654fccc4a4d8");
  });

  it("Generates SHA1 hashed string", () => {
    const result = sha1("foo");

    assert.equal(result, "0beec7b5ea3f0fdbc95d0dd47f3c5bc275da8a33");
  });

  it("Generates cryptographically random string", () => {
    const result = randomString(8);

    assert.equal(result.length, 8);
    assert.equal(
      Buffer.from(result, "base64url").toString("base64url") === result,
      true,
    );
  });

  it("Slugifies a string", () => {
    assert.equal(slugify("Foo bar baz", { separator: "_" }), "foo_bar_baz");
    assert.equal(slugify("McLaren's Lando Norris"), "mclarens-lando-norris");
    assert.equal(slugify("McLaren’s Lando Norris"), "mclarens-lando-norris");
  });

  it("Substitutes variables enclosed in braces with data from object", () => {
    const string = "{array} {string} {number}";
    const object = {
      array: ["Array"],
      string: "string",
      number: 1,
    };
    const result = supplant(string, object);

    assert.equal(result, "{array} string 1");
  });
});
