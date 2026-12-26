import { TextareaFeature } from "../../scripts/utils/textarea-feature.js";

const saveDelay = 1000;

/**
 * Keep a copy of unsaved text in the browser until its form is submitted
 *
 * The text a draft was based on is stored with it, so that a draft is not
 * restored over text that has since been changed elsewhere.
 */
export const AutoSaveComponent = class extends TextareaFeature {
  /**
   * @type {ReturnType<typeof setTimeout> | undefined}
   */
  #timer;

  /**
   * @returns {string} Key used to store draft
   */
  get #key() {
    return `indiekit-draft:${this.getAttribute("key")}`;
  }

  /**
   * Show saved draft, if there is one
   * @param {HTMLTextAreaElement} $textarea - Textarea
   */
  #restore($textarea) {
    try {
      const { original, value } = JSON.parse(
        localStorage.getItem(this.#key) ?? "{}",
      );

      if (value && original === $textarea.defaultValue) {
        $textarea.value = value;
        $textarea.dispatchEvent(new Event("input", { bubbles: true }));
      }
    } catch {
      // Storage is unavailable, or draft can’t be read
    }
  }

  /**
   * Save draft, or remove it if text is no different to that sent by the server
   * @param {HTMLTextAreaElement} $textarea - Textarea
   */
  #save({ defaultValue: original, value }) {
    this.#cancel();

    try {
      if (!value || value === original) {
        localStorage.removeItem(this.#key);
        return;
      }

      localStorage.setItem(this.#key, JSON.stringify({ original, value }));
    } catch {
      // Storage is unavailable or full
      return;
    }

    const time = new Intl.DateTimeFormat(
      document.documentElement.lang || "en",
      {
        timeStyle: "short",
      },
    ).format();
    this.textContent =
      this.getAttribute("i18n-saved")?.replace("%s", () => time) ?? "";
    this.hidden = false;
  }

  #cancel() {
    clearTimeout(this.#timer);
    this.#timer = undefined;
  }

  /**
   * @param {HTMLTextAreaElement} $textarea - Textarea
   * @param {AbortSignal} signal - Aborted when this element is removed
   */
  enhance($textarea, signal) {
    this.#restore($textarea);

    // Nothing to show until text has been saved
    this.hidden = true;

    $textarea.addEventListener(
      "input",
      () => {
        this.#cancel();
        this.#timer = setTimeout(() => this.#save($textarea), saveDelay);
      },
      { signal },
    );
    window.addEventListener(
      "pagehide",
      () => {
        if (this.#timer) {
          this.#save($textarea);
        }
      },
      { signal },
    );
    $textarea.form?.addEventListener(
      "submit",
      () => {
        this.#cancel();
        try {
          localStorage.removeItem(this.#key);
        } catch {
          // Storage is unavailable
        }
      },
      { signal },
    );
  }
};
