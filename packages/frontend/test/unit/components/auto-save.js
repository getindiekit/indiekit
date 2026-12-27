import { strict as assert } from "node:assert";
import { before, beforeEach, describe, it, mock } from "node:test";

import { render, setGlobals, type, window } from "../../helpers/textarea.js";

/**
 * Type text, and wait for it to be saved
 * @param {HTMLTextAreaElement} $textarea - Textarea
 * @param {string} value - Text
 */
const save = ($textarea, value) => {
  mock.timers.enable({ apis: ["setTimeout"] });
  type($textarea, value);
  mock.timers.tick(1000);
  mock.timers.reset();
};

describe("frontend/components/auto-save", () => {
  before(async () => {
    setGlobals();

    const { AutoSaveComponent } =
      await import("../../../components/auto-save/index.js");
    customElements.define("auto-save", AutoSaveComponent);
  });

  beforeEach(() => {
    localStorage.clear();
  });

  const options = { autoSave: { key: "new" } };

  it("Shows when text was saved", () => {
    const { $form, $textarea } = render(options, "Original");
    /**
     * @type {HTMLElement | null}
     */
    const $autoSave = $form.querySelector("auto-save");
    assert.equal($autoSave?.getAttribute("role"), "status");
    assert.equal($autoSave?.hidden, false);
    assert.equal($autoSave?.textContent, "");

    save($textarea, "Changed");
    assert.equal($autoSave?.textContent, "autoSave.saved");

    // Nothing is saved if text is the same as that sent by the server
    save($textarea, "Original");
    assert.equal($autoSave?.textContent, "");
  });

  it("Restores draft until form is submitted", () => {
    save(render(options, "Original").$textarea, "Changed");

    const { $form, $textarea } = render(options, "Original");
    assert.equal($textarea.value, "Changed");

    $form.dispatchEvent(new window.Event("submit"));
    assert.equal(render(options, "Original").$textarea.value, "Original");
  });

  it("Doesn’t restore draft over text changed elsewhere", () => {
    save(render(options, "Original").$textarea, "Changed");

    assert.equal(render(options, "Updated").$textarea.value, "Updated");
  });

  it("Uses `id` of textarea if no key is given", () => {
    save(render({ autoSave: true }).$textarea, "Draft");

    assert.ok(localStorage.getItem("indiekit-draft:content"));
  });
});
