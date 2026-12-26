import grammar from "microlighter/grammars/markdown.js";

/**
 * Most highlights to show. Browsers take longer to paint each one the more
 * there are, which makes typing in very long posts slow.
 */
const maxTokens = 1000;

/**
 * Rules to use from Microlighter’s Markdown grammar, in order of precedence.
 * Front matter is left out, as that rule also matches text after a `---`.
 */
const grammarRules = [
  "comments",
  "fenced-code",
  "inline-code",
  "links",
  "headings",
  "quotes",
  "lists",
];

/**
 * Patterns for syntax missing from Microlighter’s Markdown grammar
 */
const extraRules = {
  urls: String.raw`https?:\/\/[^\s<>)]+`,
  strong: String.raw`\*\*(?=\S).+?\*\*|\b__(?=\S).+?__\b`,
  emphasis: String.raw`\*(?![\s*])[^*\n]+\*|\b_(?![\s_])[^_\n]+_\b`,
};

/**
 * Get a pattern for a rule in Microlighter’s Markdown grammar. Its scanner only
 * reads text from page elements, so rules with a beginning and end are joined
 * into one pattern that can be matched against a string.
 * @param {string} name - Rule name
 * @returns {string} Pattern, which matches nothing if there’s no such rule
 */
const getPattern = (name) => {
  const rule = /** @type {import("microlighter").GrammarRule | undefined} */ (
    grammar.repository?.[name]
  );

  return rule?.begin
    ? `${rule.begin}[^]*?(?:${rule.end}|(?![^]))`
    : (rule?.match ?? "(?!)");
};

const patterns = [
  ...grammarRules.map((name) => ({ name, source: getPattern(name) })),
  ...Object.entries(extraRules).map(([name, source]) => ({ name, source })),
].map(({ name, source }) => ({ name, pattern: new RegExp(source, "gm") }));

/**
 * Highlights currently shown in each textarea
 * @type {WeakMap<HTMLTextAreaElement, [highlight: Highlight, range: OpaqueRange][]>}
 */
const painted = new WeakMap();

/**
 * Find Markdown syntax
 * @param {string} text - Markdown
 * @returns {[name: string, start: number, end: number][]} Names and offsets
 */
export const tokenize = (text) => {
  /**
   * @type {[name: string, start: number, end: number][]}
   */
  const tokens = [];

  for (const { name, pattern } of patterns) {
    // Blank out each match, so that later patterns don’t look inside it
    text = text.replaceAll(pattern, (match, ...rest) => {
      const start = rest.at(-2);
      tokens.push([name, start, start + match.length]);
      return match.replaceAll(/[^\n]/g, " ");
    });
  }

  return tokens;
};

/**
 * Remove highlights from a textarea
 * @param {HTMLTextAreaElement} $textarea - Textarea
 */
export const clearHighlights = ($textarea) => {
  // Highlights are shared by every textarea on the page, so only remove its own
  const ranges = painted.get($textarea) ?? [];
  for (const [highlight, range] of ranges) {
    highlight.delete(range);
    range.disconnect?.();
  }

  painted.delete($textarea);
};

/**
 * Highlight Markdown in a textarea using the CSS Custom Highlight API
 *
 * Needs `createValueRange()`, which not every browser has. Without it, text in
 * the textarea is left unstyled.
 * @see {@link https://open-ui.org/components/richer-text-fields.explainer/}
 * @param {HTMLTextAreaElement} $textarea - Textarea
 */
export const highlightMarkdown = ($textarea) => {
  if (!$textarea.createValueRange || !globalThis.CSS?.highlights) {
    return;
  }

  clearHighlights($textarea);

  const tokens = tokenize($textarea.value);
  if (tokens.length > maxTokens) {
    return;
  }

  /**
   * @type {[highlight: Highlight, range: OpaqueRange][]}
   */
  const ranges = [];
  for (const [name, start, end] of tokens) {
    // Prefix name, so as not to clash with those used by Microlighter
    const key = `md-${name}`;
    const highlight = CSS.highlights.get(key) ?? new Highlight();
    const range = $textarea.createValueRange(start, end);
    CSS.highlights.set(key, highlight.add(range));
    ranges.push([highlight, range]);
  }

  painted.set($textarea, ranges);
};
