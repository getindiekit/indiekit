import { strict as assert } from "node:assert";
import { afterEach, describe, it, mock } from "node:test";

import { uploadFile } from "../../../scripts/utils/upload-file.js";

const file = new File(["photo"], "photo.jpg", { type: "image/jpeg" });

describe("frontend/scripts/utils/upload-file", () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it("Uploads file and returns its URL", async () => {
    const url = "https://website.example/photo.jpg";
    const fetch = mock.method(
      globalThis,
      "fetch",
      async () => new Response("", { status: 201, headers: { location: url } }),
    );

    assert.equal(await uploadFile("/media", file), url);

    const [endpoint, options] = fetch.mock.calls[0].arguments;
    assert.equal(endpoint, "/media");
    assert.equal(options?.method, "POST");
    assert.ok(options?.body instanceof FormData);
    assert.equal(
      /** @type {File} */ (options.body.get("file")).name,
      file.name,
    );
  });

  it("Throws reason given by media endpoint", async () => {
    mock.method(globalThis, "fetch", async () =>
      Response.json(
        { error: "invalid_request", error_description: "File is too big" },
        { status: 400 },
      ),
    );

    await assert.rejects(uploadFile("/media", file), {
      message: "File is too big",
    });
  });

  it("Throws if response has no location", async () => {
    mock.method(globalThis, "fetch", async () => new Response());

    await assert.rejects(uploadFile("/media", file), {
      message: "No location for uploaded file",
    });
  });
});
