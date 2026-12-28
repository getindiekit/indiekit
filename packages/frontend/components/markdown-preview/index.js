import { highlightAll } from "microlighter";

import { getElement } from "../../scripts/utils/get-element.js";
import { TextareaFeature } from "../../scripts/utils/textarea-feature.js";

/**
 * Button to switch between editing text, and a preview of it as HTML
 *
 * The preview endpoint is sent `content`, and returns HTML. This gets added to
 * the page as is, so the endpoint needs to sanitise it.
 */
export const MarkdownPreviewComponent = class extends TextareaFeature {
  /**
   * Counts previews, so that only the latest is shown
   */
  #latest = 0;

  /**
   * Create element to show preview in
   * @param {HTMLTextAreaElement} $textarea - Textarea
   * @returns {HTMLElement} Preview
   */
  #createPreview($textarea) {
    const $preview = document.createElement("div");
    $preview.className = "markdown-preview s-flow";
    $preview.hidden = true;
    $preview.setAttribute("role", "region");
    $preview.setAttribute("aria-label", this.getAttribute("i18n-label") ?? "");
    // Allow a long preview to be scrolled using the keyboard
    $preview.tabIndex = 0;
    $textarea.after($preview);
    return $preview;
  }

  /**
   * Get HTML for text
   * @param {string} content - Markdown
   * @returns {Promise<string>} Sanitised HTML
   */
  async #fetchHtml(content) {
    const response = await fetch(this.getAttribute("endpoint") ?? "", {
      method: "POST",
      body: new URLSearchParams({ content }),
      credentials: "same-origin",
    });

    if (!response.ok) {
      throw new Error(response.statusText);
    }

    return response.text();
  }

  /**
   * Update preview
   * @param {HTMLTextAreaElement} $textarea - Textarea
   * @param {HTMLElement} $preview - Preview
   */
  async #update($textarea, $preview) {
    const current = ++this.#latest;
    $preview.setAttribute("aria-busy", "true");

    try {
      const html = await this.#fetchHtml($textarea.value);
      if (current !== this.#latest) {
        return;
      }

      $preview.innerHTML = html;

      highlightAll();
    } catch {
      const $error = document.createElement("p");
      $error.setAttribute("role", "alert");
      $error.textContent = this.getAttribute("i18n-error");
      $preview.replaceChildren($error);
    }

    $preview.removeAttribute("aria-busy");
  }

  /**
   * @param {HTMLTextAreaElement} $textarea - Textarea
   */
  enhance($textarea) {
    const $button = getElement(this, "button");
    const $preview = this.#createPreview($textarea);
    const $$toolbars = [...(this.parentElement?.children ?? [])].filter(
      ($element) => $element !== this,
    );

    /**
     * @param {boolean} isPreview - Show preview, instead of textarea
     */
    const toggle = (isPreview) => {
      if (isPreview) {
        // Take up the same space, so that the page doesn’t move
        $preview.style.minBlockSize = `${$textarea.offsetHeight}px`;
        $preview.replaceChildren();
        this.#update($textarea, $preview);
      }

      $button.setAttribute("aria-pressed", String(isPreview));
      $preview.hidden = !isPreview;
      $textarea.hidden = isPreview;

      // Tools can’t be used without a textarea
      for (const $toolbar of $$toolbars) {
        $toolbar.toggleAttribute("inert", isPreview);
      }
    };

    $button.addEventListener("click", () => toggle(Boolean($preview.hidden)));
    // Text can change while previewing, for example if an upload finishes
    $textarea.addEventListener("input", () => {
      if (!$preview.hidden) {
        this.#update($textarea, $preview);
      }
    });
  }
};
