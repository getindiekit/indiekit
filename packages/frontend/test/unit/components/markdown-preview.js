import { strict as assert } from "node:assert";
import { afterEach, before, describe, it, mock } from "node:test";

import { render, setGlobals, type } from "../../helpers/textarea.js";

/**
 * Render textarea, and get elements used to preview its text
 * @returns {{
 *   $button: HTMLButtonElement,
 *   $preview: HTMLElement,
 *   $textarea: HTMLTextAreaElement,
 *   press: () => Promise<void>
 * }} Elements, and a function that presses the button
 */
const setup = () => {
  const { $form, $textarea } = render(
    {
      markdownPreview: { endpoint: "/preview" },
      mediaToolbar: { endpoint: "/media" },
    },
    "**bold**",
  );
  /**
   * @type {HTMLButtonElement | null}
   */
  const $button = $form.querySelector(":scope markdown-preview button");
  /**
   * @type {HTMLElement | null}
   */
  const $preview = $form.querySelector(".markdown-preview");
  assert.ok($button && $preview);

  const press = async () => {
    $button.click();
    await new Promise((resolve) => setTimeout(resolve, 0));
  };

  return { $button, $preview, $textarea, press };
};

describe("frontend/components/markdown-preview", () => {
  before(async () => {
    setGlobals();

    const { MarkdownPreviewComponent } =
      await import("../../../components/markdown-preview/index.js");
    customElements.define("markdown-preview", MarkdownPreviewComponent);
  });

  afterEach(() => {
    mock.restoreAll();
  });

  it("Switches between text and preview", async () => {
    const fetch = mock.method(
      globalThis,
      "fetch",
      async () => new Response("<p><strong>bold</strong></p>"),
    );
    const { $button, $preview, $textarea, press } = setup();
    assert.equal($preview.hidden, true);

    await press();
    assert.equal(
      String(fetch.mock.calls[0].arguments[1]?.body),
      "content=**bold**",
    );
    assert.equal($button.getAttribute("aria-pressed"), "true");
    assert.equal($preview.querySelector("strong")?.textContent, "bold");
    assert.equal($preview.hidden, false);
    assert.equal($textarea.hidden, true);

    await press();
    assert.equal($button.getAttribute("aria-pressed"), "false");
    assert.equal($preview.hidden, true);
    assert.equal($textarea.hidden, false);
    assert.equal($textarea.value, "**bold**");
  });

  it("Updates preview if text changes while it’s shown", async () => {
    const fetch = mock.method(
      globalThis,
      "fetch",
      async () => new Response("<p>text</p>"),
    );
    const { $textarea, press } = setup();
    type($textarea, "one");
    assert.equal(fetch.mock.callCount(), 0);

    await press();
    type($textarea, "two");
    assert.equal(fetch.mock.callCount(), 2);
  });

  it("Disables other toolbars while previewing", async () => {
    mock.method(globalThis, "fetch", async () => new Response(""));
    const { $button, press } = setup();
    const $toolbar = $button.closest("form")?.querySelector("media-toolbar");
    assert.ok($toolbar);

    await press();
    assert.equal($toolbar.hasAttribute("inert"), true);
    assert.ok(!$button.closest("[inert]"));

    await press();
    assert.equal($toolbar.hasAttribute("inert"), false);
  });

  it("Shows message if text can’t be previewed", async () => {
    mock.method(
      globalThis,
      "fetch",
      async () => new Response("", { status: 401 }),
    );
    const { $preview, press } = setup();
    await press();

    assert.equal(
      $preview.querySelector("[role=alert]")?.textContent,
      "markdownPreview.error",
    );
  });
});
