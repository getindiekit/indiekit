import { addMarkdown } from "../../scripts/utils/markdown-highlighter.js";
import { TextareaFeature } from "../../scripts/utils/textarea-feature.js";

/**
 * Longest text to highlight, as typing gets slower the more there is
 */
const maxLength = 20_000;

/**
 * Get highlight for a type of syntax, shared by every textarea on the page
 * @param {string} name - Name of syntax
 * @returns {Highlight} Highlight
 */
const getHighlight = (name) => {
  // Use a prefix to avoid names used to highlight code elsewhere
  const key = `markdown-${name}`;
  const highlight = CSS.highlights.get(key) ?? new Highlight();
  // Show other syntax in quotes
  highlight.priority = name === "quote" ? 0 : 1;
  CSS.highlights.set(key, highlight);
  return highlight;
};

/**
 * Highlight Markdown syntax
 *
 * Text in a textarea can’t be styled, so this element shows a highlighted copy
 * of it behind the textarea, whose own text is made transparent. If there is
 * no copy to show, text in the textarea is shown as normal.
 *
 * Don’t make this element `inert` or prevent text in it from being selected, as
 * WebKit then highlights the next selectable text on the page instead.
 *
 * Most syntax is highlighted using the CSS Custom Highlight API. Its styles are
 * limited to colours and lines, so elements are used for bold and italic text.
 * @see {@link https://overtype.dev}
 */
export const SyntaxHighlightComponent = class extends TextareaFeature {
  /**
   * @type {[highlight: Highlight, range: StaticRange][]}
   */
  #ranges = [];

  /**
   * Show highlighted text
   * @param {string} text - Markdown
   */
  #show(text) {
    for (const [highlight, range] of this.#ranges) {
      highlight.delete(range);
    }

    const $text = document.createDocumentFragment();
    this.#ranges = addMarkdown($text, text).map(([name, range]) => [
      getHighlight(name).add(range),
      range,
    ]);
    this.replaceChildren($text);
  }

  /**
   * @param {HTMLTextAreaElement} $textarea - Textarea
   */
  enhance($textarea) {
    // Used to give this element the same size and position as the textarea
    if (!CSS.supports("top: anchor(top)") || !CSS.highlights) {
      return;
    }

    // Browsers show text in a textarea if colours are forced (for example, by a
    // Windows contrast theme), even if it should be transparent
    const forcedColors = matchMedia("(forced-colors: active)");
    let frame = 0;

    const syncScroll = () => {
      this.scrollTop = $textarea.scrollTop;
    };

    // Highlight before the next frame, however many changes were made
    const highlight = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const { value } = $textarea;
        this.#show(
          forcedColors.matches || value.length > maxLength
            ? ""
            : // Unlike a textarea, an empty last line isn’t shown by default
              `${value}\n`,
        );
        syncScroll();
      });
    };

    forcedColors.addEventListener("change", highlight);
    $textarea.addEventListener("input", highlight);
    $textarea.addEventListener("scroll", syncScroll);
    // WebKit can reset this element’s position when styles change
    this.addEventListener("scroll", syncScroll);
    // Browser may have restored text when navigating back to this page
    window.addEventListener("pageshow", highlight);
    highlight();
  }
};
