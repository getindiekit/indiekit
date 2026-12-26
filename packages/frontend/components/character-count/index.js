import { TextareaFeature } from "../../scripts/utils/textarea-feature.js";

/**
 * Based on the Character count component from the GOV.UK Design System.
 * Provides a visible, real-time character and word count, and visually
 * hidden counter that announces updates to screen readers periodically.
 *
 * This component provides a character and word count, and doesn’t inform or
 * enforce any arbitrary content limits.
 * @see {@link https://design-system.service.gov.uk/components/character-count}
 * @see {@link https://dav-idc.com/making-a-character-count-component-more-accessible}
 */
export const CharacterCountComponent = class extends TextareaFeature {
  /**
   * Format and localise count
   * @param {string} name - Attribute with text for one, made plural with an `s`
   * @param {number} count - Count
   * @returns {string} Localised count
   */
  #format(name, count) {
    const text = this.getAttribute(count === 1 ? name : `${name}s`) ?? "%s";
    return text.replace("%s", () => String(count));
  }

  /**
   * Get count message
   * @param {string} value - Text to count
   * @returns {string} Count message
   */
  #getMessage(value) {
    // Words are non-whitespace characters, up to a word boundary
    const words = value.match(/\S+\b/g)?.length ?? 0;
    return `${this.#format("i18n-char", value.length)}, ${this.#format("i18n-word", words)}`;
  }

  /**
   * @param {HTMLTextAreaElement} $textarea - Textarea
   * @param {AbortSignal} signal - Aborted when this element is removed
   */
  enhance($textarea, signal) {
    const $visibleCount = document.createElement("span");
    $visibleCount.setAttribute("aria-hidden", "true");

    const $announcedCount = document.createElement("span");
    $announcedCount.className = "-!-visually-hidden";
    $announcedCount.setAttribute("aria-live", "polite");

    this.replaceChildren($visibleCount, $announcedCount);

    let announcedValue = $textarea.value;
    let lastInput = 0;
    /**
     * @type {ReturnType<typeof setInterval> | undefined}
     */
    let timer;

    const update = () => {
      $visibleCount.textContent = this.#getMessage($textarea.value);
    };

    const announce = () => {
      update();
      $announcedCount.textContent = this.#getMessage($textarea.value);
      announcedValue = $textarea.value;
    };

    $textarea.addEventListener(
      "input",
      () => {
        lastInput = Date.now();
        update();
      },
      { signal },
    );

    // Speech recognition software such as Dragon NaturallySpeaking can change a
    // field’s `value` without triggering an event, so check for this regularly.
    // Wait for a pause in typing, so as not to announce every character.
    $textarea.addEventListener(
      "focus",
      () => {
        clearInterval(timer);
        timer = setInterval(() => {
          const hasPaused = Date.now() - lastInput >= 500;
          if (hasPaused && $textarea.value !== announcedValue) {
            announce();
          }
        }, 1000);
      },
      { signal },
    );
    $textarea.addEventListener("blur", () => clearInterval(timer), { signal });
    signal.addEventListener("abort", () => clearInterval(timer));

    // Browser may have restored text when navigating back to this page
    window.addEventListener("pageshow", announce, { signal });
    // Wait for the form to be reset
    $textarea.form?.addEventListener("reset", () => setTimeout(announce, 0), {
      signal,
    });
    announce();
  }
};
