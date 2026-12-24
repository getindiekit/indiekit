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

  it("Renders the disable-auto-focus attribute read by the component", () => {
    const parser = templates();
    parser.addGlobal(
      "__",
      nunjucks.runtime.markSafe((/** @type {string} */ key) => key),
    );
    const html = parser.renderString(
      `
      {% from "error-summary/macro.njk" import errorSummary %}
      {{ errorSummary({
        title: { text: "There is a problem" },
        disableAutoFocus: true
      }) }}
      `,
      {},
    );

    assert.match(html, /\sdisable-auto-focus="true"/);
    assert.doesNotMatch(html, /data-disable-auto-focus/);
  });
});
