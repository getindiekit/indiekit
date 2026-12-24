import { getElement } from "../../scripts/utils/get-element.js";
import { wrapElement } from "../../scripts/utils/wrap-element.js";

export const TimeZoneInputFieldComponent = class extends HTMLElement {
  /**
   * @returns {HTMLInputElement} Time zone input
   */
  get $timeZoneInput() {
    return getElement(this, ".time-zone-input");
  }

  /**
   * @returns {HTMLTemplateElement} Time zone button template
   */
  get $timeZoneInputButtonTemplate() {
    return getElement(this, "#time-zone-input-button");
  }

  /**
   * @returns {string} Browser’s time zone, i.e. `Europe/Paris`
   */
  get currentTimeZone() {
    return new Intl.DateTimeFormat().resolvedOptions().timeZone;
  }

  connectedCallback() {
    if (!this.currentTimeZone) {
      return;
    }

    // This button exists only in its template until it is added below
    let $button = this.querySelector(".time-zone-input__button");

    if (!$button) {
      // Create group to hold input and button
      const $inputButtonGroup = document.createElement("div");
      $inputButtonGroup.classList.add("input-button-group");

      // Wrap input within `input-button-group` container
      wrapElement(this.$timeZoneInput, $inputButtonGroup);

      // Add current time zone button to `input-button-group` container
      $inputButtonGroup.append(
        this.$timeZoneInputButtonTemplate.content.cloneNode(true),
      );

      $button = getElement(this, ".time-zone-input__button");
    }

    $button.addEventListener("click", () => this.getCurrentTimeZone());
  }

  /**
   * Populate input with browser’s time zone
   */
  getCurrentTimeZone() {
    this.$timeZoneInput.value = this.currentTimeZone;
    this.$timeZoneInput.dispatchEvent(new Event("change", { bubbles: true }));
  }
};
