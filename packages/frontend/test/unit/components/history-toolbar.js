import { strict as assert } from "node:assert";
import { before, describe, it } from "node:test";

import { render, setGlobals, type } from "../../helpers/textarea.js";

/**
 * Get names of buttons that can be used
 * @param {HTMLFormElement} $form - Form
 * @returns {Array<string|undefined>} Button actions
 */
const getEnabled = ($form) =>
  /**
   * @type {HTMLButtonElement[]}
   */ ([...$form.querySelectorAll(":scope history-toolbar button")])
    .filter(($button) => $button.getAttribute("aria-disabled") === "false")
    .map(($button) => $button.dataset.action);

describe("frontend/components/history-toolbar", () => {
  before(async () => {
    setGlobals();

    const { HistoryToolbarComponent } =
      await import("../../../components/history-toolbar/index.js");
    customElements.define("history-toolbar", HistoryToolbarComponent);
  });

  const options = { historyToolbar: true };

  it("Names every button", () => {
    const { $form } = render(options);
    const $$buttons = $form.querySelectorAll(":scope history-toolbar button");

    assert.deepEqual(
      [...$$buttons].map(($button) => $button.getAttribute("aria-label")),
      ["historyToolbar.undo", "historyToolbar.redo"],
    );
  });

  it("Only allows changes that can be undone or redone", () => {
    const { $form, $textarea } = render(options, "text");
    assert.deepEqual(getEnabled($form), []);

    // Only events dispatched by a browser are trusted
    type($textarea, "restored draft");
    assert.deepEqual(getEnabled($form), []);
  });
});
