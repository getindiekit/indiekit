/**
 * Element that adds a feature to the `<textarea>` whose `id` is given in its
 * `for` attribute
 *
 * Features don’t know about each other. When one changes the textarea’s value it
 * dispatches an `input` event, as the browser does, so that others can update.
 *
 * Elements are rendered with a `hidden` attribute, removed once they work. They
 * stay hidden if JavaScript is unavailable, or text can’t be edited.
 */
export class TextareaFeature extends HTMLElement {
  /**
   * @type {AbortController | undefined}
   */
  #listeners;

  /**
   * @returns {HTMLTextAreaElement | null} Textarea
   */
  get $textarea() {
    return /** @type {HTMLTextAreaElement | null} */ (
      document.querySelector(
        `[id="${CSS.escape(this.getAttribute("for") ?? "")}"]`,
      )
    );
  }

  /**
   * Add feature to textarea. Override this method.
   * @param {HTMLTextAreaElement} $textarea - Textarea
   * @param {AbortSignal} signal - Aborted when this element is removed
   */
  // eslint-disable-next-line no-unused-vars -- Used by subclasses
  enhance($textarea, signal) {}

  connectedCallback() {
    const { $textarea } = this;
    if (!$textarea || $textarea.disabled || $textarea.readOnly) {
      return;
    }

    this.#listeners = new AbortController();
    this.hidden = false;
    this.enhance($textarea, this.#listeners.signal);
  }

  disconnectedCallback() {
    this.#listeners?.abort();
  }
}
