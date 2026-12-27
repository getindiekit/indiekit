/**
 * Patterns for blocks of syntax, by name
 */
const blockRules = {
  comment: "<!--[^]*?(?:-->|(?![^]))",
  // Continues to the end of the text if not closed
  fence:
    "^[ \\t]*(?<fenceMarker>`{3,}|~{3,}).*$[^]*?(?:^[ \\t]*\\k<fenceMarker>[ \\t]*$|(?![^]))",
  rule: String.raw`^ {0,3}(?:(?:\*[ \t]*){3,}|(?:-[ \t]*){3,}|(?:_[ \t]*){3,})$`,
  heading: String.raw`^ {0,3}#{1,6}[ \t].*$`,
  quote: String.raw`^[ \t]*>.*$`,
  list: String.raw`^[ \t]*(?:[-+*]|\d+[.)])(?=[ \t])`,
};

/**
 * Pattern for a link. Text can be empty, and URLs can contain pairs of brackets.
 */
const link = String.raw`\[[^\]\n]*\]\((?:[^\s()]|\([^\s()]*\))+(?:[ \t]+(?:"[^"\n]*"|'[^'\n]*'))?\)`;

/**
 * Patterns for syntax within a line, by name
 */
const inlineRules = {
  code: "(?<codeMarker>`+).+?\\k<codeMarker>",
  image: `!${link}`,
  link,
  url: String.raw`https?:\/\/[^\s<>)]+`,
  strong: String.raw`\*{3}(?=\S).+?\*{3}|\*\*(?=\S).+?\*\*|\b__(?=\S).+?__\b`,
  emphasis: String.raw`\*(?![\s*])[^*\n]+\*|\b_(?![\s_])[^_\n]+_\b`,
  strikethrough: String.raw`~~(?=\S).+?~~`,
  // Ignore names such as C++, and code such as a==b
  inserted: String.raw`(?<!\w)\+\+(?=\S).+?\+\+`,
  marked: String.raw`(?<!\w)==(?=\S).+?==`,
};

/**
 * Elements for syntax that needs more styling than a highlight allows
 */
const elements = new Map([
  ["heading", "b"],
  ["strong", "b"],
  ["emphasis", "i"],
  ["strikethrough", "s"],
  ["inserted", "u"],
  ["marked", "mark"],
]);

/**
 * Patterns for the markers at the start and end of syntax. The rest is text.
 * @type {Map<string, [start: RegExp, end?: RegExp]>}
 */
const markers = new Map([
  ["fence", [/^.*/, /\n[ \t]*(?:`{3,}|~{3,})[ \t]*$/]],
  ["rule", [/^.*/]],
  ["heading", [/^ *#+/]],
  ["quote", [/^[ \t]*>/]],
  ["list", [/^.*/]],
  ["code", [/^`+/, /`+$/]],
  ["image", [/^!\[/, /\].*$/]],
  ["link", [/^\[/, /\].*$/]],
  ["strong", [/^../, /..$/]],
  ["emphasis", [/^./, /.$/]],
  ["strikethrough", [/^../, /..$/]],
  ["inserted", [/^../, /..$/]],
  ["marked", [/^../, /..$/]],
]);

/**
 * Syntax with text that can contain other syntax
 */
const parents = new Set([...elements.keys(), "quote"]);

/**
 * Join rules into one pattern, with a group for each. Earlier rules win.
 * @param {Record<string, string>} rules - Patterns, by name
 * @returns {RegExp} Pattern
 */
const joinRules = (rules) =>
  new RegExp(
    Object.entries(rules)
      .map(([name, source]) => `(?<${name}>${source})`)
      .join("|"),
    "gm",
  );

const inlinePattern = joinRules(inlineRules);
const pattern = joinRules({ ...blockRules, ...inlineRules });

/**
 * Add text to the end of an element
 * @param {ParentNode} $parent - Element
 * @param {string} text - Text to add
 * @returns {[$text: Text, offset: number]} Text node, and where new text starts
 */
const addText = ($parent, text) => {
  if (!($parent.lastChild instanceof Text)) {
    $parent.append(new Text());
  }

  const $text = /** @type {Text} */ ($parent.lastChild);
  const offset = $text.length;
  $text.appendData(text);
  return [$text, offset];
};

/**
 * Add text to an element, and find Markdown syntax within it. The text isn’t
 * changed, only split between elements.
 * @param {ParentNode} $parent - Element
 * @param {string} text - Markdown
 * @param {RegExp} [rules] - Pattern to find syntax with
 * @returns {[name: string, range: StaticRange][]} Syntax to highlight
 */
export const addMarkdown = ($parent, text, rules = pattern) => {
  /**
   * @type {[name: string, range: StaticRange][]}
   */
  const ranges = [];

  /**
   * Add text that should be highlighted
   * @param {string} name - Name of highlight
   * @param {ParentNode} $element - Element to add text to
   * @param {() => void} add - Adds text
   */
  const highlight = (name, $element, add) => {
    const [startContainer, startOffset] = addText($element, "");
    add();
    const [endContainer, endOffset] = addText($element, "");
    ranges.push([
      name,
      new StaticRange({ startContainer, startOffset, endContainer, endOffset }),
    ]);
  };

  let end = 0;
  for (const { 0: match, groups = {}, index } of text.matchAll(rules)) {
    const name =
      Object.keys(groups).find((name) => groups[name] !== undefined) ?? "";
    const [startMarker, endMarker] = markers.get(name) ?? [];
    const start = startMarker?.exec(match)?.[0] ?? "";
    const rest = match.slice(start.length);
    const finish = endMarker?.exec(rest)?.[0] ?? "";
    const content = rest.slice(0, rest.length - finish.length);

    addText($parent, text.slice(end, index));
    end = index + match.length;

    const element = elements.get(name);
    const $element = element ? document.createElement(element) : $parent;

    if (start) {
      highlight("marker", $element, () => addText($element, start));
    }

    const addContent = () => {
      if (parents.has(name)) {
        ranges.push(...addMarkdown($element, content, inlinePattern));
      } else {
        addText($element, content);
      }
    };

    if (element) {
      addContent();
    } else if (content) {
      highlight(name, $element, addContent);
    }

    if (finish) {
      highlight("marker", $element, () => addText($element, finish));
    }

    if ($element !== $parent) {
      $parent.append($element);
    }
  }

  addText($parent, text.slice(end));
  return ranges;
};
