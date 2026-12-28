import { getElement } from "../../scripts/utils/get-element.js";
import { TextareaFeature } from "../../scripts/utils/textarea-feature.js";

/**
 * Buttons to undo and redo changes, using the browser’s own history
 *
 * Buttons can’t be used if there’s nothing to undo or redo in the textarea, as a
 * browser may then change something else. Safari reopens a closed tab.
 */
export const HistoryToolbarComponent = class extends TextareaFeature {
  /**
   * @param {HTMLTextAreaElement} $textarea - Textarea
   */
  enhance($textarea) {
    const $undo = getElement(this, "[data-action=undo]");
    const $redo = getElement(this, "[data-action=redo]");
    let original = $textarea.value;
    let redoCount = 0;

    const update = () => {
      const canUndo = $textarea.value !== original;
      $undo.setAttribute("aria-disabled", String(!canUndo));
      $redo.setAttribute("aria-disabled", String(redoCount === 0));
    };

    // Text changed by a script, rather than the person writing, can’t be undone
    const reset = () => {
      original = $textarea.value;
      redoCount = 0;
      update();
    };

    $textarea.addEventListener("input", (event) => {
      if (!event.isTrusted) {
        reset();
        return;
      }

      // Browsers don’t say if there’s anything to redo, so keep count
      const { inputType } = /** @type {InputEvent} */ (event);
      if (inputType === "historyUndo") {
        redoCount += 1;
      } else if (inputType === "historyRedo") {
        redoCount = Math.max(0, redoCount - 1);
      } else {
        redoCount = 0;
      }

      update();
    });
    // Browser may have restored text when navigating back to this page
    window.addEventListener("pageshow", reset);

    const commands = { undo: $undo, redo: $redo };
    for (const [command, $button] of Object.entries(commands)) {
      $button.addEventListener("click", () => {
        $textarea.focus();
        if ($button.ariaDisabled !== "true") {
          document.execCommand(command);
        }
      });
    }

    reset();
  }
};
