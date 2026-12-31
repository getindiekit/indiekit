import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import { testApplication } from "@indiekit-test/application";

import { friendlyUrl, imageUrl } from "../../../lib/filters/index.js";

describe("frontend/lib/filters/url", () => {
  it("Gets friendly URL", () => {
    assert.equal(friendlyUrl("https://foo.example/bar"), "foo.example/bar");
    assert.equal(friendlyUrl("https://foo.example"), "foo.example");
    assert.equal(friendlyUrl("foo.example/bar"), "foo.example/bar");
  });

  it("Returns original string if not an HTTP(S) URL", () => {
    // A host with a port parses as a URL whose scheme is the hostname
    assert.equal(friendlyUrl("localhost:3000"), "localhost:3000");
    assert.equal(friendlyUrl("foo.example:8080"), "foo.example:8080");
    assert.equal(friendlyUrl("Foo: Bar"), "Foo: Bar");
    assert.equal(friendlyUrl("http://localhost:3000/"), "localhost:3000");
  });

  it("Gets image URL", () => {
    const application = testApplication({
      imageEndpoint: "/image",
      url: "https://server.example",
    });
    const result = imageUrl("/path/to/image.jpg", application);

    assert.equal(
      result,
      "https://server.example/image/_/%2Fpath%2Fto%2Fimage.jpg",
    );
  });

  it("Gets transformed image URL", () => {
    const application = testApplication({
      imageEndpoint: "/image",
      url: "https://server.example",
    });
    const result = imageUrl("/path/to/image.jpg", application, {
      width: 100,
      height: 100,
      fit: "contain",
    });

    assert.equal(
      result,
      "https://server.example/image/s_100x100,fit_contain/%2Fpath%2Fto%2Fimage.jpg",
    );
  });
});
