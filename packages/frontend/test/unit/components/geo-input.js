import { strict as assert } from "node:assert";
import { before, describe, it } from "node:test";

import { JSDOM } from "jsdom";

import { templates } from "../../../lib/nunjucks.js";

// Components are custom elements: give them a DOM before importing them
const { window } = new JSDOM("<!doctype html><body></body>");
for (const name of [
  "window",
  "document",
  "navigator",
  "HTMLElement",
  "customElements",
]) {
  Object.defineProperty(globalThis, name, {
    value: name === "window" ? window : window[name],
    configurable: true,
  });
}

// jsdom doesn’t support custom states
HTMLElement.prototype.attachInternals = () =>
  /** @type {ElementInternals} */ (
    /** @type {unknown} */ ({ states: new Set() })
  );

const nunjucks = templates();
nunjucks.addGlobal("__", (/** @type {string} */ key) => key);

/**
 * Render location input, and use its button to find current location
 * @param {Geolocation["getCurrentPosition"]} getCurrentPosition - Browser’s
 * response to finding current location
 */
const findLocation = (getCurrentPosition) => {
  // jsdom doesn’t support geolocation
  Object.defineProperty(navigator, "geolocation", {
    value: { getCurrentPosition },
    configurable: true,
  });

  document.body.innerHTML = nunjucks.renderString(
    `{% from "geo-input/macro.njk" import geoInput with context %}
    {{ geoInput({ name: "geo", label: "Location" }) }}`,
    {},
  );

  /**
   * @type {HTMLButtonElement | null}
   */
  const $button = document.querySelector(".geo-input__button");
  $button?.click();
};

/**
 * Get message shown when current location can’t be found
 * @param {number} code - Error code
 * @returns {string | null | undefined} Error message
 */
const getErrorMessage = (code) => {
  findLocation((_success, error) =>
    error?.({
      code,
      message: "",
      PERMISSION_DENIED: 1,
      POSITION_UNAVAILABLE: 2,
      TIMEOUT: 3,
    }),
  );

  return document.querySelector(".error-message__text")?.textContent;
};

describe("frontend/components/geo-input", () => {
  before(async () => {
    const { GeoInputFieldComponent } =
      await import("../../../components/geo-input/index.js");
    customElements.define("geo-input-field", GeoInputFieldComponent);
  });

  it("Adds current location to input", () => {
    findLocation((success) =>
      success(
        /** @type {GeolocationPosition} */ ({
          coords: { latitude: 50.82334, longitude: -0.13718 },
        }),
      ),
    );

    /**
     * @type {HTMLInputElement | null}
     */
    const $input = document.querySelector(".geo-input");
    assert.equal($input?.value, "50.82334,-0.13718");
    assert.ok(!document.querySelector(".error-message"));
  });

  it("Shows error if permission is denied", () => {
    assert.equal(getErrorMessage(1), "geoInput.denied");
  });

  it("Shows error if location is unavailable", () => {
    assert.equal(getErrorMessage(2), "geoInput.failed");
  });

  it("Shows error if finding location takes too long", () => {
    assert.equal(getErrorMessage(3), "geoInput.failed");
  });
});
