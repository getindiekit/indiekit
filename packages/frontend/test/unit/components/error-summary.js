import { strict as assert } from "node:assert";
import { before, describe, it } from "node:test";

import { JSDOM } from "jsdom";
import nunjucks from "nunjucks";

import { templates } from "../../../lib/nunjucks.js";

const { window } = new JSDOM("<!doctype html><body></body>", {
  url: "https://website.example/posts/create",
});
for (const name of [
  "window",
  "document",
  "customElements",
  "CSS",
  "HTMLElement",
  "HTMLAnchorElement",
]) {
  Object.defineProperty(globalThis, name, {
    value: name === "window" ? window : window[name],
    configurable: true,
  });
}

// jsdom has no layout, so there is nothing to scroll
window.Element.prototype.scrollIntoView = () => {};

/**
 * Render error summary using its Nunjucks macro
 * @param {object} [options] - Macro options
 * @returns {string} Rendered HTML
 */
const renderErrorSummary = (options = {}) => {
  const parser = templates();
  parser.addGlobal(
    "__",
    nunjucks.runtime.markSafe((/** @type {string} */ key) => key),
  );

  return parser.renderString(
    `{% from "error-summary/macro.njk" import errorSummary %}
    {{ errorSummary(opts) }}`,
    { opts: { title: { text: "There is a problem" }, ...options } },
  );
};

describe("frontend/components/error-summary", () => {
  before(async () => {
    const { ErrorSummaryComponent } =
      await import("../../../components/error-summary/index.js");
    customElements.define("error-summary", ErrorSummaryComponent);
  });

  it("Opens a disclosure hiding the field an error links to", () => {
    document.body.innerHTML = `
      <error-summary>
        <ul class="error-summary__list">
          <li><a href="#published">Enter a publication date</a></li>
        </ul>
      </error-summary>
      <details class="details">
        <summary class="details__summary">Advanced options</summary>
        <label class="label" for="published">Publication date</label>
        <input class="input" id="published" name="published" type="datetime-local">
      </details>
    `;
    const $details = document.querySelector("details");
    const $link = /** @type {HTMLAnchorElement|null} */ (
      document.querySelector("error-summary a")
    );
    assert.ok($details);
    assert.ok($link);
    assert.equal($details.open, false);

    $link.click();

    assert.equal($details.open, true);
    assert.equal(document.activeElement?.id, "published");
  });

  it("Takes focus when added to the page", () => {
    document.body.innerHTML = renderErrorSummary();
    const $errorSummary = document.querySelector("error-summary");

    assert.ok($errorSummary);
    assert.equal(document.activeElement, $errorSummary);
  });

  it("Doesn’t take focus when auto focus is disabled", () => {
    document.body.innerHTML = renderErrorSummary({ disableAutoFocus: true });

    assert.ok(document.querySelector("error-summary"));
    assert.equal(document.activeElement, document.body);
  });
});
