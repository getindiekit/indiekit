/**
 * Based by the error summary component provided by GOV.UK Frontend
 * @see {@link https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/components/error-summary/error-summary.mjs}
 */
export const ErrorSummaryComponent = class extends HTMLElement {
  connectedCallback() {
    this.setFocus();
    this.addEventListener("click", this.handleClick.bind(this));
  }

  /**
   * Focus error summary
   */
  setFocus() {
    if (this.getAttribute("disable-auto-focus") === "true") {
      return;
    }

    // Set tabindex to -1 to make the element programmatically focusable…
    this.setAttribute("tabindex", "-1");

    // …and remove it on blur as error summary doesn’t need to be focused again
    this.addEventListener("blur", () => {
      this.removeAttribute("tabindex");
    });

    this.focus();
  }

  /**
   * Click event handler
   * @param {Event} event - Click event
   */
  handleClick(event) {
    const $target = /** @type {HTMLAnchorElement} */ (event.target);

    if (this.focusTarget($target)) {
      event.preventDefault();
    }
  }

  /**
   * Focus target element
   *
   * By default, the browser will scroll the target into view. Because our
   * labels and legends appear above their respective inputs, this means users
   * will be presented with inputs without any context, with the label or
   * legend will off the top of the screen.
   *
   * Manually handling the click event, scrolling the question into view and
   * then focussing the element solves this.
   *
   * This also results in the label and/or legend being announced correctly in
   * NVDA - without this only the field type is announced (e.g. "Edit, has
   * autocomplete").
   * @param {HTMLAnchorElement} $target - Event target
   * @returns {boolean} True if the target was able to be focussed
   */
  focusTarget($target) {
    // If the element that was clicked was not a link, return early
    if (!($target instanceof HTMLAnchorElement)) {
      return false;
    }

    const fragment = this.getFragmentFromUrl($target.href);

    if (!fragment) {
      return false;
    }

    const $input = /** @type {HTMLInputElement|null} */ (
      document.querySelector(`#${CSS.escape(fragment)}`)
    );

    if (!$input) {
      return false;
    }

    // Following the link would have revealed a target inside a closed
    // disclosure. Cancelling that navigation leaves the target hidden, where it
    // can be neither focused nor measured, so reveal it the same way
    for (const $details of document.querySelectorAll("details")) {
      if ($details.contains($input)) {
        $details.open = true;
      }
    }

    const legendOrLabel = this.getAssociatedLegendOrLabel($input);
    if (!legendOrLabel) {
      return false;
    }

    // Scroll the legend or label into view _before_ calling focus on the input
    // to avoid extra scrolling in browsers that don’t support `preventScroll`
    legendOrLabel.scrollIntoView();
    $input.focus({ preventScroll: true });

    return true;
  }

  /**
   * Get fragment name from a URL
   * @param {string} url - Absolute or relative URL, or a bare fragment
   * @returns {string|undefined} Fragment name (without hash), undefined if none
   */
  getFragmentFromUrl(url) {
    const index = url.indexOf("#");
    return index === -1 ? undefined : url.slice(index + 1);
  }

  /**
   * Get associated legend or label
   *
   * Returns first element that exists from this list:
   *
   * - The `<legend>` associated with the closest `<fieldset>` ancestor, as long
   *   as the top of it is no more than half a viewport height away from the
   *   bottom of the input
   * - The first `<label>` that is associated with the input using for="inputId"
   * - The closest parent `<label>`
   * @param {HTMLInputElement} $input - The input
   * @returns {HTMLLegendElement|HTMLLabelElement|null} Associated legend or label
   */
  getAssociatedLegendOrLabel($input) {
    const $fieldset = $input.closest("fieldset");

    if ($fieldset) {
      const $$legends = $fieldset.querySelectorAll("legend");

      if ($$legends.length > 0) {
        const $candidateLegend = $$legends[0];

        // If input type is radio or checkbox, use legend if there is one
        if ($input.type === "checkbox" || $input.type === "radio") {
          return $candidateLegend;
        }

        // For other input types, only scroll to the fieldset’s legend (instead
        // of the label associated with the input) if the input would end up in
        // the top half of the screen.
        //
        // This should avoid situations where the input either ends up off the
        // screen, or obscured by a software keyboard.
        const legendTop = $candidateLegend.getBoundingClientRect().top;
        const inputRect = $input.getBoundingClientRect();

        // If the browser doesn’t support Element.getBoundingClientRect().height
        // or window.innerHeight (like IE8), bail and just link to the label.
        if (inputRect.height && window.innerHeight) {
          const inputBottom = inputRect.top + inputRect.height;

          if (inputBottom - legendTop < window.innerHeight / 2) {
            return $candidateLegend;
          }
        }
      }
    }

    const inputId = $input.getAttribute("id");

    return (
      (inputId &&
        document.querySelector(`label[for="${CSS.escape(inputId)}"]`)) ||
      $input.closest("label")
    );
  }
};
