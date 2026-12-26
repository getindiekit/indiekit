import { strict as assert } from "node:assert";
import { afterEach, before, describe, it, mock } from "node:test";

import { render, setGlobals, window } from "../../helpers/textarea.js";

describe("frontend/components/media-toolbar", () => {
  before(async () => {
    setGlobals();

    const { MediaToolbarComponent } =
      await import("../../../components/media-toolbar/index.js");
    customElements.define("media-toolbar", MediaToolbarComponent);
  });

  afterEach(() => {
    mock.restoreAll();
  });

  const options = { mediaToolbar: { endpoint: "/media" } };
  const image = new File(["image"], "photo.png", { type: "image/png" });

  /**
   * Paste into textarea
   * @param {HTMLTextAreaElement} $textarea - Textarea
   * @param {string} [text] - Text to paste with image
   * @returns {Promise<Event>} Paste event
   */
  const paste = async ($textarea, text = "") => {
    const event = new window.Event("paste", { cancelable: true });
    Object.assign(event, {
      clipboardData: { files: [image], getData: () => text },
    });
    $textarea.dispatchEvent(event);
    await new Promise((resolve) => setTimeout(resolve, 0));
    return event;
  };

  it("Uploads and inserts pasted image", async () => {
    const location = "https://website.example/photo.png";
    mock.method(
      globalThis,
      "fetch",
      async () => new Response("", { status: 201, headers: { location } }),
    );

    const { $textarea } = render(options, "Look: ");
    $textarea.setSelectionRange(6, 6);
    await paste($textarea);

    assert.equal($textarea.value, `Look: ![](${location})`);
  });

  it("Pastes text that comes with an image as text", async () => {
    const fetch = mock.method(globalThis, "fetch", async () => new Response());
    const { $textarea } = render(options);
    const event = await paste($textarea, "text");

    assert.equal(event.defaultPrevented, false);
    assert.equal(fetch.mock.callCount(), 0);
  });

  it("Shows why an image couldn’t be uploaded", async () => {
    mock.method(globalThis, "fetch", async () =>
      Response.json(
        { error: "invalid_request", error_description: "File is too big" },
        { status: 400 },
      ),
    );

    const { $form, $textarea } = render(options, "Text");
    await paste($textarea);

    assert.equal(
      $form.querySelector(".media-toolbar__message--error")?.textContent,
      "File is too big",
    );
    assert.equal($textarea.value, "Text");
  });
});
