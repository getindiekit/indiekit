import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import { mockRequest } from "mock-req-res";

import { getRequestParameters, hasDotPathSegment } from "../../lib/utils.js";

describe("endpoint-auth/lib/utils", () => {
  it("Gets request parameters from either query string or JSON body", () => {
    const resultBody = mockRequest({
      body: { foo: "bar" },
      query: {},
    });
    const resultQuery = mockRequest({
      body: {},
      query: { foo: "bar" },
    });

    assert.deepEqual(getRequestParameters(resultBody), { foo: "bar" });
    assert.deepEqual(getRequestParameters(resultQuery), { foo: "bar" });
  });

  it("Finds `.` and `..` path segments", () => {
    for (const url of [
      "https://client.example/.",
      "https://client.example/./",
      "https://client.example/..",
      "https://client.example/foo/../bar",
      "https://client.example/foo/..?query",
      "https://client.example/foo/.#fragment",
    ]) {
      assert.equal(hasDotPathSegment(url), true, url);
    }
  });

  it("Doesn’t find path segments that only contain dots", () => {
    for (const url of [
      "https://client.example/",
      "https://client.example/.well-known/",
      "https://client.example/foo.../bar",
      "https://client.example/...",
      "https://client.example/foo?path=/../",
      "https://client.example/foo#/../",
      "https://../",
      "mailto:../",
    ]) {
      assert.equal(hasDotPathSegment(url), false, url);
    }
  });

  it("Checks long URLs in linear time", () => {
    // Took about 0.5 seconds with a regular expression
    assert.equal(hasDotPathSegment(`9://${'"'.repeat(32_000)}`), false);
  });
});
