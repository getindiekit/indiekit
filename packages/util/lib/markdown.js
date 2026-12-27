import { abbr } from "@mdit/plugin-abbr";
import { dl } from "@mdit/plugin-dl";
import { figure } from "@mdit/plugin-figure";
import { footnote } from "@mdit/plugin-footnote";
import { ins } from "@mdit/plugin-ins";
import { mark } from "@mdit/plugin-mark";
import markdownIt from "markdown-it";

/**
 * Creates a configured markdown-it parser
 * @returns {ReturnType<typeof markdownIt>} Configured markdown-it instance
 */
export function markdownParser() {
  return markdownIt({
    html: true,
    breaks: true,
    typographer: true,
  })
    .use(abbr)
    .use(dl)
    .use(figure, { focusable: false })
    .use(footnote)
    .use(ins)
    .use(mark);
}
