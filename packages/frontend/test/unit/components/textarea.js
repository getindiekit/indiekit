import { strict as assert } from "node:assert";
import { before, describe, it } from "node:test";

import { render, setGlobals, window } from "../../helpers/textarea.js";

const features = {
  autoSave: { key: "new" },
  characterCount: true,
  historyToolbar: true,
  markdownPreview: { endpoint: "/preview" },
  markdownToolbar: true,
  mediaToolbar: { endpoint: "/media" },
  syntaxHighlight: true,
};

const elements = {
  autoSave: "auto-save",
  characterCount: "character-count",
  historyToolbar: "history-toolbar",
  markdownPreview: "markdown-preview",
  markdownToolbar: "markdown-toolbar",
  mediaToolbar: "media-toolbar",
  syntaxHighlight: "syntax-highlight",
};

/**
 * Get names of elements that are shown
 * @param {HTMLElement} $form - Form
 * @returns {string[]} Element names
 */
const getShown = ($form) =>
  Object.values(elements).filter((name) => {
    /**
     * @type {HTMLElement | null}
     */
    const $element = $form.querySelector(name);
    return $element && !$element.hidden;
  });

describe("frontend/components/textarea", () => {
  before(async () => {
    setGlobals();

    const [
      autoSave,
      characterCount,
      historyToolbar,
      markdownPreview,
      markdownToolbar,
      mediaToolbar,
      syntaxHighlight,
    ] = await Promise.all([
      import("../../../components/auto-save/index.js"),
      import("../../../components/character-count/index.js"),
      import("../../../components/history-toolbar/index.js"),
      import("../../../components/markdown-preview/index.js"),
      import("../../../components/markdown-toolbar/index.js"),
      import("../../../components/media-toolbar/index.js"),
      import("../../../components/syntax-highlight/index.js"),
    ]);
    customElements.define("auto-save", autoSave.AutoSaveComponent);
    customElements.define(
      "character-count",
      characterCount.CharacterCountComponent,
    );
    customElements.define(
      "history-toolbar",
      historyToolbar.HistoryToolbarComponent,
    );
    customElements.define(
      "markdown-preview",
      markdownPreview.MarkdownPreviewComponent,
    );
    customElements.define(
      "markdown-toolbar",
      markdownToolbar.MarkdownToolbarComponent,
    );
    customElements.define("media-toolbar", mediaToolbar.MediaToolbarComponent);
    customElements.define(
      "syntax-highlight",
      syntaxHighlight.SyntaxHighlightComponent,
    );
  });

  it("Adds no features by default", () => {
    const { $form } = render();

    for (const name of Object.values(elements)) {
      assert.ok(!$form.querySelector(name), name);
    }
  });

  it("Adds each feature by itself", () => {
    for (const [feature, options] of Object.entries(features)) {
      const { $form } = render({ [feature]: options });

      for (const [other, name] of Object.entries(elements)) {
        assert.equal(Boolean($form.querySelector(name)), other === feature);
      }
    }
  });

  it("Shows features", () => {
    assert.deepEqual(getShown(render(features).$form), [
      "auto-save",
      "character-count",
      "history-toolbar",
      "markdown-preview",
      "markdown-toolbar",
      "media-toolbar",
      "syntax-highlight",
    ]);
  });

  it("Keeps features hidden if text can’t be edited", () => {
    for (const attributes of [{ readonly: true }, { disabled: true }]) {
      assert.deepEqual(getShown(render({ ...features, attributes }).$form), []);
    }
  });

  it("Updates a feature when text is changed by another", () => {
    const { $form, $textarea } = render(features, "text");
    const $count = $form.querySelector(":scope character-count [aria-hidden]");

    $textarea.setSelectionRange(0, 4);
    $textarea.dispatchEvent(
      new window.KeyboardEvent("keydown", { ctrlKey: true, key: "b" }),
    );
    assert.equal($textarea.value, "**text**");
    assert.equal($count?.textContent, "8 characters, 1 word");
  });
});
