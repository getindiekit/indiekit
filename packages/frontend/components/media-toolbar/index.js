import { getElement } from "../../scripts/utils/get-element.js";
import { insertText } from "../../scripts/utils/insert-text.js";
import { openMediaBrowser } from "../../scripts/utils/media-browser.js";
import { TextareaFeature } from "../../scripts/utils/textarea-feature.js";
import { uploadFile } from "../../scripts/utils/upload-file.js";

/**
 * Buttons to insert files from the media endpoint as Markdown. Also uploads
 * images pasted or dropped into the textarea.
 */
export const MediaToolbarComponent = class extends TextareaFeature {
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
      getElement(this, "template")
    );

    openMediaBrowser($template, {
      endpoint: this.#endpoint,
      onSelect(file) {
        const name = decodeURIComponent(file.url.split("/").at(-1) || "");
        insertText(
          $textarea,
          file["media-type"] === "photo"
            ? `![](${file.url})`
            : `[${name}](${file.url})`,
        );
      },
    });
  }

  /**
   * Upload images to the media endpoint, and insert them
   * @param {HTMLTextAreaElement} $textarea - Textarea
   * @param {File[]} files - Image files
   */
  async #upload($textarea, files) {
    const $message = getElement(this, ".media-toolbar__message");
    $message.classList.remove("media-toolbar__message--error");
    $message.textContent = this.getAttribute("i18n-uploading");

    try {
      for (const file of files) {
        const location = await uploadFile(this.#endpoint, file);

        // Don’t replace text selected while the file was uploading
        $textarea.setSelectionRange(
          $textarea.selectionEnd,
          $textarea.selectionEnd,
        );
        insertText($textarea, `![](${location})`);
      }

      $message.textContent = "";
    } catch (error) {
      $message.classList.add("media-toolbar__message--error");
      $message.textContent =
        error instanceof Error ? error.message : String(error);
    }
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
   * @param {AbortSignal} signal - Aborted when this element is removed
   */
  enhance($textarea, signal) {
    const $file = /** @type {HTMLInputElement} */ (
      getElement(this, "input[type=file]")
    );

    getElement(this, "[data-action=upload]").addEventListener(
      "click",
      () => $file.click(),
      { signal },
    );
    getElement(this, "[data-action=browse]").addEventListener(
      "click",
      () => this.#browse($textarea),
      { signal },
    );
    $file.addEventListener(
      "change",
      () => {
        this.#upload($textarea, [...($file.files ?? [])]);
        // Allow the same file to be chosen again
        $file.value = "";
      },
      { signal },
    );
    $textarea.addEventListener(
      "paste",
      (event) => this.#onTransfer($textarea, event, event.clipboardData),
      { signal },
    );
    $textarea.addEventListener(
      "dragover",
      (event) => {
        if (event.dataTransfer?.types.includes("Files")) {
          event.preventDefault();
        }
      },
      { signal },
    );
    $textarea.addEventListener(
      "drop",
      (event) => this.#onTransfer($textarea, event, event.dataTransfer),
      { signal },
    );
  }
};
