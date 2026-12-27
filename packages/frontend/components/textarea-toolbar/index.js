/**
 * Tools for changing the text in a textarea
 *
 * Tab reaches one button only, and arrow keys move to the others. Buttons in an
 * inert toolbar are skipped.
 * @see {@link https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/}
 */
export const TextareaToolbarComponent = class extends HTMLElement {
  /**
   * @returns {HTMLButtonElement[]} Buttons that can be used
   */
  get #buttons() {
    return [...this.querySelectorAll("button")].filter(
      ($button) => !$button.closest("[inert]"),
    );
  }

  /**
   * @param {HTMLButtonElement} $current - Button that Tab can reach
   */
  #setCurrent($current) {
    for (const $button of this.querySelectorAll("button")) {
      $button.tabIndex = $button === $current ? 0 : -1;
    }
  }

  /**
   * Move between buttons
   * @param {KeyboardEvent} event - Keydown event
   */
  #onKeydown(event) {
    const buttons = this.#buttons;
    const index = buttons.indexOf(
      /** @type {HTMLButtonElement} */ (event.target),
    );
    const $next = {
      ArrowLeft: buttons.at(index - 1),
      ArrowRight: buttons[(index + 1) % buttons.length],
      End: buttons.at(-1),
      Home: buttons[0],
    }[event.key];

    if (!$next) {
      return;
    }

    event.preventDefault();
    this.#setCurrent($next);
    $next.focus();
  }

  connectedCallback() {
    this.#setCurrent(this.#buttons[0]);
    this.addEventListener("keydown", (event) => this.#onKeydown(event));
    // Safari doesn’t focus a button when it’s clicked
    this.addEventListener("click", (event) => {
      const $target = /** @type {Element} */ (event.target);
      const $button = $target.closest("button");
      if ($button) {
        this.#setCurrent($button);
      }
    });
  }
};
