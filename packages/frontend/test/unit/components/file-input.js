import { strict as assert } from "node:assert";
import { afterEach, before, describe, it, mock } from "node:test";

import { JSDOM } from "jsdom";

import { templates } from "../../../lib/nunjucks.js";

// Components are custom elements: give them a DOM before importing them
const { window } = new JSDOM("<!doctype html><body></body>");
for (const name of ["window", "document", "HTMLElement", "customElements"]) {
  Object.defineProperty(globalThis, name, {
    value: name === "window" ? window : window[name],
    configurable: true,
  });
}

// jsdom doesn’t support custom states, so record them
const states = new Set();
HTMLElement.prototype.attachInternals = () =>
  /** @type {ElementInternals} */ (/** @type {unknown} */ ({ states }));

const nunjucks = templates();
nunjucks.addGlobal("__", (/** @type {string} */ key) => key);

/**
 * Choose a file, and wait for the media endpoint to respond
 * @param {Response} response - Response from media endpoint
 */
const upload = async (response) => {
  mock.method(globalThis, "fetch", async () => response);

  const $file = document.querySelector(".file-input__file");
  Object.defineProperty($file, "files", {
    value: [new File([""], "photo.jpg")],
    configurable: true,
  });
  $file?.dispatchEvent(new window.Event("change"));
  await new Promise((resolve) => setTimeout(resolve, 0));
};

const tooBig = () =>
  Response.json(
    { error: "invalid_request", error_description: "File is too big" },
    { status: 400 },
  );

const uploaded = () =>
  new Response("", {
    status: 201,
    headers: { location: "https://website.example/photo.jpg" },
  });

/**
 * Render file input
 * @param {object} [options] - Additional component options
 */
const render = (options = {}) => {
  document.body.innerHTML = nunjucks.renderString(
    `{% from "file-input/macro.njk" import fileInput with context %}
    {{ fileInput(options) }}`,
    {
      options: {
        name: "photo",
        label: "Photo",
        field: { attributes: { endpoint: "/media" } },
        ...options,
      },
    },
  );
};

describe("frontend/components/file-input", () => {
  before(async () => {
    const { FileInputFieldController } =
      await import("../../../components/file-input/index.js");
    customElements.define("file-input-field", FileInputFieldController);
  });

  afterEach(() => {
    mock.restoreAll();
    states.clear();
  });

  it("Clears error when another file is uploaded", async () => {
    render();
    const $input = document.querySelector(".file-input__path");

    await upload(tooBig());
    await upload(tooBig());
    assert.equal(document.querySelectorAll(".error-message").length, 1);
    assert.equal(states.has("error"), true);
    assert.equal(
      $input?.getAttribute("aria-describedby"),
      "photo-progress photo-error",
    );

    await upload(uploaded());
    assert.equal(document.querySelectorAll(".error-message").length, 0);
    assert.equal(states.has("error"), false);
    assert.equal($input?.getAttribute("aria-describedby"), "photo-progress");
  });

  it("Clears error from server when a file is uploaded", async () => {
    render({ errorMessage: { text: "Enter a photo" } });

    await upload(uploaded());

    assert.equal(document.querySelectorAll(".error-message").length, 0);
    assert.ok(!document.querySelector(".field--error"));
  });
});
