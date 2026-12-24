import { formatHex } from "../../lib/utils/theme.js";
import { getElement } from "../../scripts/utils/get-element.js";
import { wrapElement } from "../../scripts/utils/wrap-element.js";

/**
 * Colour input
 *
 * Changes a text input to a colour input, and adds a switch to choose whether
 * to use a colour. A colour input always has a value, so this element takes its
 * name and submits the value instead, which is empty if no colour is used.
 */
export const ColorInputFieldComponent = class extends HTMLElement {
  static formAssociated = true;

  #internals = this.attachInternals();

  /**
   * @returns {HTMLInputElement} Colour input
   */
  get $colorInput() {
    return getElement(this, ".color-input");
  }

  /**
   * @returns {HTMLTemplateElement} Button template
   */
  get $buttonTemplate() {
    return getElement(this, "#color-input-button");
  }

  /**
   * @returns {HTMLTemplateElement} Controls template
   */
  get $controlsTemplate() {
    return getElement(this, "#color-input-controls");
  }

  /**
   * @returns {HTMLLabelElement} Current value, which labels the colour input
   */
  get $value() {
    return getElement(this, ".color-input__value");
  }

  /**
   * @returns {HTMLButtonElement} Swatch button that opens the colour picker
   */
  get $button() {
    return getElement(this, ".color-input__button");
  }

  /**
   * @returns {HTMLInputElement} Switch
   */
  get $switch() {
    return getElement(this, ".color-input__switch");
  }

  /**
   * @returns {string} Localised ‘no colour’ text
   */
  get i18nNone() {
    return this.getAttribute("i18n-none") || "";
  }

  connectedCallback() {
    // These controls exist only in their template until they are added below
    if (!this.querySelector(".color-input__control") && !this.addControls()) {
      return;
    }

    this.$switch.addEventListener("change", () => this.update());

    // Safari on macOS doesn’t let colour inputs be focused using a keyboard, so
    // the colour input is visually hidden, and opened using a button instead
    this.$button.addEventListener("click", () => this.$colorInput.click());

    // Opening the picker turns the colour on. Browsers only send an `input`
    // event if the colour changes, which would ignore choosing the default
    this.$colorInput.addEventListener("click", () => this.turnOn());
    this.$colorInput.addEventListener("input", () => this.turnOn());

    this.update();
  }

  /**
   * Change text input to a colour input, and add controls
   * @returns {boolean} False if the value can’t be shown by a colour input
   */
  addControls() {
    const { $colorInput } = this;
    const value = $colorInput.value.trim();
    const color = value || this.getAttribute("default-color") || "#000";
    let hex;

    try {
      hex = formatHex(color);
    } catch {
      // Keep text input, so that the value can be seen and corrected
      return false;
    }

    const $control = document.createElement("div");
    $control.classList.add("color-input__control");
    wrapElement($colorInput, $control);
    $control.prepend(this.$buttonTemplate.content.cloneNode(true));
    $control.append(this.$controlsTemplate.content.cloneNode(true));

    const { $button, $switch } = this;
    $switch.checked = value !== "";
    $switch.disabled = $colorInput.disabled;
    $button.disabled = $colorInput.disabled;

    // Submit value from this element
    this.setAttribute("name", $colorInput.name);
    this.toggleAttribute("disabled", $colorInput.disabled);
    $colorInput.removeAttribute("name");

    // Links to this field, such as in an error summary, now go to the button
    $button.id = $colorInput.id;
    $colorInput.id = `${$button.id}-picker`;
    $colorInput.tabIndex = -1;

    // Text input is labelled by the legend, colour input by its current value
    $colorInput.removeAttribute("aria-label");
    $colorInput.classList.remove("input");
    $colorInput.type = "color";
    $colorInput.value = hex;

    return true;
  }

  /**
   * Use the chosen colour
   */
  turnOn() {
    this.$switch.checked = true;
    this.update();
  }

  /**
   * Update submitted value, and the text and swatch that show it
   */
  update() {
    const color = this.$switch.checked ? this.$colorInput.value : "";

    this.#internals.setFormValue(color);
    this.$value.textContent = color || this.i18nNone;
    this.style.setProperty("--color-input-value", color || "transparent");
  }
};
