import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import { assertStorable } from "../../lib/storable.js";

describe("adapter-sqlite/lib/storable", () => {
  it("Accepts a document of plain JSON values", () => {
    assert.doesNotThrow(() =>
      assertStorable({
        path: "notes/2026/hello.md",
        properties: {
          "post-type": "note",
          published: "2026-10-10T23:30:00+02:00",
          category: ["a", "b"],
          content: { text: "Hello", html: "<p>Hello</p>" },
          count: 42,
          draft: false,
          // eslint-disable-next-line unicorn/no-null -- JSON null is storable
          deleted: null,
        },
      }),
    );
  });

  it("Rejects a Date, naming the path", () => {
    assert.throws(
      () => assertStorable({ properties: { published: new Date() } }),
      (/** @type {TypeError} */ error) => {
        assert.ok(error instanceof TypeError);
        assert.match(error.message, /properties\.published/);
        assert.match(error.message, /Date/);
        assert.match(error.message, /ISO 8601/);
        return true;
      },
    );
  });

  it("Rejects a Date nested in an array, naming its index", () => {
    assert.throws(
      () => assertStorable({ dates: ["2026-01-01", new Date()] }),
      (/** @type {TypeError} */ error) => {
        assert.match(error.message, /dates\[1\]/);
        return true;
      },
    );
  });

  it("Rejects other values JSON cannot round-trip", () => {
    for (const value of [
      /re/,
      new Map(),
      new Set(),
      1n,
      () => {},
      Symbol("x"),
    ]) {
      assert.throws(
        () => assertStorable({ properties: { bad: value } }),
        (/** @type {TypeError} */ error) => {
          assert.match(error.message, /properties\.bad/);
          return true;
        },
        `expected ${String(value)} to be rejected`,
      );
    }
  });

  it("Rejects undefined, which JSON silently drops", () => {
    assert.throws(
      () => assertStorable({ properties: { gone: undefined } }),
      /properties\.gone/,
    );
  });

  it("Accepts a null-prototype object, which JSON round-trips", () => {
    const nested = Object.create(null);
    nested.a = 1;

    assert.doesNotThrow(() => assertStorable({ nested }));
    assert.doesNotThrow(() => assertStorable(nested));
  });

  it("Rejects a circular reference, naming the path", () => {
    /**
     * @type {{ b: Record<string, unknown> }}
     */
    const a = { b: {} };
    a.b.c = a;

    assert.throws(
      () => assertStorable({ a }),
      (/** @type {TypeError} */ error) => {
        assert.match(error.message, /circular/);
        assert.match(error.message, /a\.b\.c/);
        return true;
      },
    );
  });

  it("Accepts the same object reused without a cycle", () => {
    const shared = { x: 1 };

    assert.doesNotThrow(() =>
      assertStorable({ first: shared, second: shared, list: [shared, shared] }),
    );
  });

  it("Accepts an empty document", () => {
    assert.doesNotThrow(() => assertStorable({}));
  });

  it("Rejects a non-finite number, which JSON stores as null", () => {
    for (const value of [NaN, Infinity, -Infinity]) {
      assert.throws(
        () => assertStorable({ properties: { bad: value } }),
        (/** @type {TypeError} */ error) => {
          assert.match(error.message, /properties\.bad/);
          assert.match(error.message, /null/);
          return true;
        },
        `expected ${value} to be rejected`,
      );
    }
  });

  it("Accepts -0, which is indistinguishable from 0", () => {
    assert.doesNotThrow(() => assertStorable({ value: -0 }));
  });

  it("Rejects a cycle through an array, naming the path", () => {
    /**
     * @type {unknown[]}
     */
    const list = [];
    list.push(list);

    assert.throws(
      () => assertStorable({ list }),
      (/** @type {TypeError} */ error) => {
        assert.match(error.message, /circular/);
        assert.match(error.message, /list\[0\]/);
        return true;
      },
    );
  });

  it("Accepts a top-level primitive and rejects a top-level undefined", () => {
    assert.doesNotThrow(() => assertStorable("a string"));
    assert.throws(() => assertStorable(undefined), /undefined/);
  });

  it("Takes exactly one parameter, so forEach cannot leak its index", () => {
    assert.equal(assertStorable.length, 1);
  });
});
