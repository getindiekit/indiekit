import { strict as assert } from "node:assert";
import { before, describe, it } from "node:test";

import { JSDOM } from "jsdom";

// Components are custom elements: give them a DOM before importing them
const { window } = new JSDOM("<!doctype html><body></body>");
for (const name of [
  "window",
  "document",
  "Event",
  "HTMLElement",
  "customElements",
]) {
  Object.defineProperty(globalThis, name, {
    value: name === "window" ? window : window[name],
    configurable: true,
  });
}

// jsdom doesn’t support form-associated custom elements, so record the value
const form = { value: "" };
HTMLElement.prototype.attachInternals = () =>
  /** @type {ElementInternals} */ ({
    setFormValue(value) {
      form.value = String(value);
    },
  });

/**
 * Mount colour input, as the component’s template renders it
 * @param {object} [options] - Options
 * @param {string} [options.value] - Value
 * @param {string} [options.attributes] - Additional text input attributes
 * @returns {{
 *   $field: HTMLElement,
 *   $input: HTMLInputElement,
 *   $value: HTMLElement,
 *   $button: HTMLElement & { disabled: boolean },
 *   $switch: HTMLInputElement
 * }} Component elements
 */
const mount = ({ value = "", attributes = "" } = {}) => {
  document.body.innerHTML = `
    <color-input-field default-color="#04f" i18n-none="No colour">
      <input class="input color-input" id="color" name="color" type="text" aria-label="Colour" value="${value}" ${attributes}>
      <template id="color-input-button">
        <button class="color-input__button" type="button">
          <span class="color-input__swatch"></span>
          <span>Pick colour</span>
        </button>
      </template>
      <template id="color-input-controls">
        <label class="color-input__value" for="color-picker"></label>
        <input class="color-input__switch" id="color-switch" type="checkbox" role="switch" switch>
        <label for="color-switch">Use colour</label>
      </template>
    </color-input-field>
  `;

  const get = (/** @type {string} */ selector) =>
    /** @type {HTMLInputElement} */ (document.querySelector(selector));

  return {
    $field: get("color-input-field"),
    $input: get(".color-input"),
    $value: get(".color-input__value"),
    $button: get(".color-input__button"),
    $switch: get(".color-input__switch"),
  };
};

describe("frontend/components/color-input", () => {
  before(async () => {
    const { ColorInputFieldComponent } =
      await import("../../../components/color-input/index.js");
    customElements.define("color-input-field", ColorInputFieldComponent);
  });

  it("Has no colour by default", () => {
    const { $input, $switch, $value } = mount();

    assert.equal($input.type, "color");
    assert.equal($input.value, "#0044ff");
    assert.equal($switch.checked, false);
    assert.equal($value.textContent, "No colour");
    assert.equal(form.value, "");
  });

  it("Submits value in place of input", () => {
    const { $field, $input } = mount();

    assert.equal($field.getAttribute("name"), "color");
    assert.equal($input.hasAttribute("name"), false);
  });

  it("Focuses button in place of input", () => {
    const { $button, $input } = mount();

    assert.equal($button.id, "color");
    assert.equal($input.tabIndex, -1);
  });

  it("Labels colour input with current value", () => {
    const { $input, $switch } = mount();

    assert.equal($input.hasAttribute("aria-label"), false);
    assert.equal($input.labels?.[0].textContent, "No colour");

    $switch.click();

    assert.equal($input.labels?.[0].textContent, "#0044ff");
  });

  it("Uses default colour when turned on", () => {
    const { $switch, $value } = mount();

    $switch.click();

    assert.equal($value.textContent, "#0044ff");
    assert.equal(form.value, "#0044ff");
  });

  it("Opens colour picker using button or label", () => {
    const { $button, $input, $switch, $value } = mount();
    let opened = 0;
    $input.addEventListener("click", () => opened++);

    $button.click();

    assert.equal(opened, 1);
    assert.equal($switch.checked, true);
    assert.equal(form.value, "#0044ff");

    $value.click();
    assert.equal(opened, 2);
  });

  it("Uses chosen colour, and restores it after turning off", () => {
    const { $input, $switch, $value } = mount();

    $input.value = "#ff8800";
    $input.dispatchEvent(new Event("input", { bubbles: true }));
    assert.equal($switch.checked, true);
    assert.equal(form.value, "#ff8800");

    $switch.click();
    assert.equal($value.textContent, "No colour");
    assert.equal(form.value, "");

    $switch.click();
    assert.equal(form.value, "#ff8800");
  });

  it("Is turned on if there is a value", () => {
    const { $switch } = mount({ value: "#F80" });

    assert.equal($switch.checked, true);
    assert.equal(form.value, "#ff8800");
  });

  it("Keeps text input if value isn’t a hexadecimal colour", () => {
    const { $field, $input, $switch } = mount({ value: "tomato" });

    assert.equal($input.type, "text");
    assert.equal($input.name, "color");
    assert.equal($input.value, "tomato");
    assert.equal($field.hasAttribute("name"), false);
    // eslint-disable-next-line unicorn/no-null
    assert.equal($switch, null);
  });

  it("Disables controls if text input is disabled", () => {
    const { $button, $field, $switch } = mount({ attributes: "disabled" });

    assert.equal($field.hasAttribute("disabled"), true);
    assert.equal($switch.disabled, true);
    assert.equal($button.disabled, true);
  });
});
