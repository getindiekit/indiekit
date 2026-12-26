import {
  clearHighlights,
  highlightMarkdown,
} from "../../scripts/utils/markdown-highlighter.js";
import { TextareaFeature } from "../../scripts/utils/textarea-feature.js";

/**
 * Highlight Markdown syntax in browsers that support doing so in a textarea
 */
export const SyntaxHighlightComponent = class extends TextareaFeature {
  /**
   * @param {HTMLTextAreaElement} $textarea - Textarea
   * @param {AbortSignal} signal - Aborted when this element is removed
   */
  enhance($textarea, signal) {
    let frame = 0;

    // Highlight before the next frame, however many changes were made
    const highlight = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => highlightMarkdown($textarea));
    };

    $textarea.addEventListener("input", highlight, { signal });
    // Browser may have restored text when navigating back to this page
    window.addEventListener("pageshow", highlight, { signal });
    // Wait for the form to be reset
    $textarea.form?.addEventListener("reset", () => setTimeout(highlight, 0), {
      signal,
    });
    signal.addEventListener("abort", () => {
      cancelAnimationFrame(frame);
      clearHighlights($textarea);
    });
    highlight();
  }
};
