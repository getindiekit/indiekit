import { getElement } from "../../scripts/utils/get-element.js";
import { insertText } from "../../scripts/utils/insert-text.js";
import {
  getFilename,
  openMediaBrowser,
} from "../../scripts/utils/media-browser.js";
import { TextareaFeature } from "../../scripts/utils/textarea-feature.js";
import { uploadFile } from "../../scripts/utils/upload-file.js";

/**
 * Buttons to insert files from the media endpoint as Markdown. Also uploads
 * images pasted or dropped into the textarea.
 */
export const MediaToolbarComponent = class extends TextareaFeature {
  /**
   * @type {HTMLElement | undefined}
   */
  #$error;

  /**
   * @returns {string} Media endpoint
   */
  get #endpoint() {
    return this.getAttribute("endpoint") ?? "";
  }

  /**
   * Insert a file already uploaded to the media endpoint
   * @param {HTMLTextAreaElement} $textarea - Textarea
   */
  #browse($textarea) {
    const $template = /** @type {HTMLTemplateElement} */ (
      getElement(this, "#media-browser")
    );

    openMediaBrowser($template, {
      endpoint: this.#endpoint,
      onSelect: (file) => {
        this.#showError();
        insertText(
          $textarea,
          file["media-type"] === "photo"
            ? `![](${file.url})`
            : `[${getFilename(file.url)}](${file.url})`,
        );
      },
    });
  }

  /**
   * Show an error in the same way as other fields, or remove the last one shown
   * @param {string} [message] - Error message
   */
  #showError(message) {
    const $field = this.closest(".field");
    this.#$error?.remove();

    if (message) {
      const $template = /** @type {HTMLTemplateElement} */ (
        getElement(this, ".media-toolbar__error")
      );
      this.#$error = /** @type {HTMLElement} */ (
        getElement($template.content, ".error-message").cloneNode(true)
      );
      getElement(this.#$error, ".error-message__text").textContent = message;
      this.closest("textarea-toolbar")?.before(this.#$error);
    }

    // Field may also have an error from the server
    $field?.classList.toggle(
      "field--error",
      Boolean($field.querySelector(".error-message")),
    );
  }

  /**
   * Upload images to the media endpoint, and insert them
   * @param {HTMLTextAreaElement} $textarea - Textarea
   * @param {File[]} files - Image files
   */
  async #upload($textarea, files) {
    const $button = getElement(this, "[data-action=upload]");
    const $status = getElement(this, "[role=status]");
    $button.setAttribute("aria-busy", "true");
    $status.textContent = this.getAttribute("i18n-uploading");
    this.#showError();

    try {
      for (const file of files) {
        const location = await uploadFile(this.#endpoint, file);

        // Don’t replace text selected while the file was uploading
        $textarea.setSelectionRange(
          $textarea.selectionEnd,
          $textarea.selectionEnd,
        );
        const $active = document.activeElement;
        insertText($textarea, `![](${location})`);

        // Let somebody writing in another field carry on doing so
        if (
          $active instanceof HTMLElement &&
          $active.matches("input, textarea")
        ) {
          $active.focus();
        }
      }
    } catch (error) {
      this.#showError(error instanceof Error ? error.message : String(error));
    }

    $button.removeAttribute("aria-busy");
    $status.textContent = "";
  }

  /**
   * Upload images from a paste or drop
   * @param {HTMLTextAreaElement} $textarea - Textarea
   * @param {Event} event - Paste or drop event
   * @param {DataTransfer | null} data - Pasted or dropped data
   */
  #onTransfer($textarea, event, data) {
    const images = [...(data?.files ?? [])].filter((file) =>
      file.type.startsWith("image/"),
    );

    // Text copied from some applications comes with an image of that text
    if (images.length === 0 || data?.getData("text/plain")) {
      return;
    }

    event.preventDefault();
    this.#upload($textarea, images);
  }

  /**
   * @param {HTMLTextAreaElement} $textarea - Textarea
   */
  enhance($textarea) {
    const $file = /** @type {HTMLInputElement} */ (
      getElement(this, "input[type=file]")
    );

    getElement(this, "[data-action=upload]").addEventListener("click", () =>
      $file.click(),
    );
    getElement(this, "[data-action=browse]").addEventListener("click", () =>
      this.#browse($textarea),
    );
    $file.addEventListener("change", () => {
      this.#upload($textarea, [...($file.files ?? [])]);
      // Allow the same file to be chosen again
      $file.value = "";
    });
    $textarea.addEventListener("paste", (event) =>
      this.#onTransfer($textarea, event, event.clipboardData),
    );
    $textarea.addEventListener("dragover", (event) => {
      if (event.dataTransfer?.types.includes("Files")) {
        event.preventDefault();
      }
    });
    $textarea.addEventListener("drop", (event) =>
      this.#onTransfer($textarea, event, event.dataTransfer),
    );
  }
};
