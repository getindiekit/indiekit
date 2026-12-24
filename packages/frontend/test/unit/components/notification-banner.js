import { strict as assert } from "node:assert";
import { before, describe, it } from "node:test";

import { JSDOM } from "jsdom";
import nunjucks from "nunjucks";

import { templates } from "../../../lib/nunjucks.js";

const { window } = new JSDOM("<!doctype html><body></body>");
for (const name of ["document", "customElements", "HTMLElement"]) {
  Object.defineProperty(globalThis, name, {
    value: window[name],
    configurable: true,
  });
}

/**
 * Render notification banner using its Nunjucks macro
 * @param {object} [options] - Macro options
 * @returns {string} Rendered HTML
 */
const renderNotificationBanner = (options = {}) => {
  const parser = templates();
  parser.addGlobal(
    "__",
    nunjucks.runtime.markSafe((/** @type {string} */ key) => key),
  );

  return parser.renderString(
    `{% from "notification-banner/macro.njk" import notificationBanner %}
    {{ notificationBanner(opts) }}`,
    { opts: { type: "success", text: "Post published", ...options } },
  );
};

describe("frontend/components/notification-banner", () => {
  before(async () => {
    const { NotificationBannerComponent } =
      await import("../../../components/notification-banner/index.js");
    customElements.define("notification-banner", NotificationBannerComponent);
  });

  it("Takes focus when added to the page", () => {
    document.body.innerHTML = renderNotificationBanner();
    const $notificationBanner = document.querySelector("notification-banner");

    assert.ok($notificationBanner);
    assert.equal(document.activeElement, $notificationBanner);
  });

  it("Doesn’t take focus when auto focus is disabled", () => {
    document.body.innerHTML = renderNotificationBanner({
      disableAutoFocus: true,
    });

    assert.ok(document.querySelector("notification-banner"));
    assert.equal(document.activeElement, document.body);
  });
});
