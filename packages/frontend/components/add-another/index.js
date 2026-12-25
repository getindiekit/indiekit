import { getElement } from "../../scripts/utils/get-element.js";

const focusableSelector = `button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])`;

export const AddAnotherComponent = class extends HTMLElement {
  /**
   * @returns {HTMLTemplateElement} Add button template
   */
  get $addButtonTemplate() {
    return getElement(this, "#add-button");
  }

  /**
   * @returns {HTMLTemplateElement} Delete button template
   */
  get $deleteButtonTemplate() {
    return getElement(this, "#delete-button");
  }

  /**
   * @returns {NodeListOf<Element>} Fields
   */
  get $$fields() {
    return this.querySelectorAll(".field");
  }

  /**
   * @returns {HTMLElement} List
   */
  get $list() {
    return getElement(this, ".add-another__list");
  }

  connectedCallback() {
    this.updateItems();
    this.createAddButton();
  }

  /**
   * Add item to list
   * @param {Event} event - Add button event
   */
  add(event) {
    event.preventDefault();

    const $newItem = this.createItem();
    const $focusable = /** @type {HTMLElement} */ (
      $newItem.querySelector(focusableSelector)
    );

    this.$list.append($newItem);
    this.updateItems();

    $focusable.focus();
  }

  /**
   * Delete item from list
   * @param {Event} event - Delete button event
   */
  delete(event) {
    event.preventDefault();

    const $target = /** @type {HTMLElement} */ (event.target);
    const $listItem = /** @type {HTMLElement} */ ($target.closest("li"));

    $listItem.remove();

    this.updateItems();
    this.focusHeading();
  }

  /**
   * Get heading
   * @returns {HTMLLegendElement} - Group legend
   */
  getHeading() {
    return getElement(this, "legend");
  }

  /**
   * Focus heading
   */
  focusHeading() {
    const $heading = this.getHeading();

    $heading.setAttribute("tabindex", "-1");
    $heading.focus();
  }

  /**
   * Create add button
   */
  createAddButton() {
    let $addButton = this.$addButtonTemplate.content.cloneNode(true);

    this.append($addButton);

    $addButton = getElement(this, ".add-another__add");
    $addButton.addEventListener("click", (event) => this.add(event));
  }

  /**
   * Get delete button
   * @param {HTMLElement} element - Containing element
   * @returns {HTMLButtonElement|null} - Delete button
   */
  getDeleteButton(element) {
    return element.querySelector(".add-another__delete");
  }

  /**
   * Create delete button
   * @param {HTMLElement} element - Containing element
   */
  createDeleteButton(element) {
    const $deleteButton = getElement(
      this.$deleteButtonTemplate.content,
      ".add-another__delete",
    ).cloneNode(true);

    element.append($deleteButton);
  }

  /**
   * Update delete button
   * @param {HTMLElement} element - Containing element
   */
  updateDeleteButton(element) {
    const $deleteButton = this.getDeleteButton(element);

    if (!$deleteButton) {
      return;
    }

    $deleteButton.setAttribute("aria-labelledby", `delete-title ${element.id}`);
    $deleteButton.addEventListener("click", (event) => this.delete(event));
  }

  /**
   * Create new item by cloning first item in list and updating its attributes
   * @returns {HTMLLIElement} - List item containing form field(s)
   */
  createItem() {
    const $$items = this.querySelectorAll(".add-another__list-item");
    const $item = /** @type {HTMLLIElement} */ ($$items[0].cloneNode(true));
    const uid = String(Date.now());

    const $$fields = $item.querySelectorAll(".field--error");
    for (const $field of $$fields) {
      $field.classList.remove("field--error");
    }

    const $$errorMessages = $item.querySelectorAll(".error-message");
    for (const $errorMessage of $$errorMessages) {
      $errorMessage.remove();
    }

    const $$inputs = $item.querySelectorAll("input, select, textarea");
    for (const $element of $$inputs) {
      const $input = /** @type {HTMLInputElement} */ ($element);

      $input.id = $input.id.replace("-0", () => `-${uid}`);
      $input.name = $input.name.replace("[0]", () => `[${uid}]`);
      $input.value = "";
      $input.classList.remove(
        "input--error",
        "select--error",
        "textarea--error",
      );
    }

    const $$labels = $item.querySelectorAll("label");
    for (const $label of $$labels) {
      const forAttribute = $label.getAttribute("for");

      if (!forAttribute) {
        continue;
      }

      $label.setAttribute(
        "for",
        forAttribute.replace("-0", () => `-${uid}`),
      );
    }

    $item.id = `${this.id}-${uid}`;

    return $item;
  }

  /**
   * Update all items
   * - Update ID’s to use for labelling remove button
   * - Update ARIA label to reference item’s position in list
   * - Add remove buttons (or remove if only one item remaining in list)
   */
  updateItems() {
    const $$items = this.querySelectorAll(".add-another__list-item");

    for (const [index, $element] of $$items.entries()) {
      const $item = /** @type {HTMLElement} */ ($element);

      $item.id ||= `${this.id}-${index}`;
      $item.setAttribute("aria-label", `Item ${index + 1}`);

      // If no delete button, add one (if more than 1 item in list)
      // Used when initializing
      if (!this.getDeleteButton($item) && $$items.length > 1) {
        this.createDeleteButton($item);
      }

      const $deleteButton = this.getDeleteButton($item);

      // If has delete button
      if ($deleteButton) {
        if ($$items.length === 1) {
          $deleteButton.remove();
        } else {
          this.updateDeleteButton($item);
        }
      }
    }
  }
};
