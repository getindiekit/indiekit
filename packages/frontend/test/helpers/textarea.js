import { strict as assert } from "node:assert";

import { JSDOM } from "jsdom";

import { templates } from "../../lib/nunjucks.js";

export const { window } = new JSDOM("<!doctype html><body></body>", {
  pretendToBeVisual: true,
  url: "https://website.example/posts/create",
});
const nunjucks = templates();
nunjucks.addGlobal(
  "__",
  (/** @type {string} */ key) =>
    ({
      "characterCount.char.other": "%s characters",
      "characterCount.word.one": "%s word",
    })[key] ?? key,
);

/**
 * Set globals found in browsers. Components extend `HTMLElement`, so do this
 * before importing them.
 */
export const setGlobals = () => {
  for (const name of [
    "window",
    "document",
    "navigator",
    "localStorage",
    "customElements",
    "AbortController",
    "CustomEvent",
    "Document",
    "Element",
    "Event",
    "HTMLElement",
    "HTMLTextAreaElement",
    "StaticRange",
    "Text",
    "ShadowRoot",
    "cancelAnimationFrame",
    "requestAnimationFrame",
  ]) {
    Object.defineProperty(globalThis, name, {
      value: name === "window" ? window : window[name],
      configurable: true,
    });
  }

  // Not implemented by jsdom
  const stubs = {
    CSS: { escape: String, highlights: new Map(), supports: () => false },
    Highlight: Set,
    matchMedia: () =>
      Object.assign(new window.EventTarget(), { matches: false }),
  };
  for (const [name, value] of Object.entries(stubs)) {
    Object.defineProperty(globalThis, name, { value, configurable: true });
  }
};

/**
 * Render component, as used in a form
 * @param {object} [options] - Options for features
 * @param {string} [value] - Textarea value
 * @returns {{ $form: HTMLFormElement, $textarea: HTMLTextAreaElement }} Elements
 */
export const render = (options = {}, value = "") => {
  document.body.innerHTML = `<form>${nunjucks.renderString(
    `{% from "textarea/macro.njk" import textarea with context %}
    {{ textarea({
      name: "content",
      label: "Content",
      value: value,
      attributes: options.attributes,
      autoSave: options.autoSave,
      characterCount: options.characterCount,
      historyToolbar: options.historyToolbar,
      markdownPreview: options.markdownPreview,
      markdownToolbar: options.markdownToolbar,
      mediaToolbar: options.mediaToolbar,
      syntaxHighlight: options.syntaxHighlight
    }) }}`,
    { options, value },
  )}</form>`;
  const $form = document.querySelector("form");
  const $textarea = document.querySelector("textarea");
  assert.ok($form && $textarea);
  return { $form, $textarea };
};

/**
 * Change text, as if it was typed
 * @param {HTMLTextAreaElement} $textarea - Textarea
 * @param {string} value - Text
 */
export const type = ($textarea, value) => {
  $textarea.value = value;
  $textarea.dispatchEvent(new window.Event("input"));
};
