import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import { timeZones } from "../../../lib/globals/time-zones.js";

describe("frontend/lib/globals/time-zones", () => {
  it("Gets time zone names", () => {
    const result = timeZones();

    assert.ok(result.includes("Europe/Paris"));
    assert.ok(result.includes("UTC"));
    assert.deepEqual(
      result,
      result.toSorted((a, b) => a.localeCompare(b, "en")),
    );
  });
});
