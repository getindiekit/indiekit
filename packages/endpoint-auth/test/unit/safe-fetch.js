import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import { isPublicAddress } from "../../lib/safe-fetch.js";

describe("endpoint-auth/lib/safe-fetch", () => {
  it("Treats internal and reserved addresses as not public", () => {
    for (const address of [
      "0.0.0.0",
      "10.1.2.3",
      "100.64.0.1",
      "127.0.0.1",
      "169.254.169.254",
      "172.16.0.1",
      "172.31.255.255",
      "192.168.1.1",
      "198.18.0.1",
      "224.0.0.1",
      "255.255.255.255",
      "::",
      "::1",
      "::ffff:127.0.0.1",
      "::ffff:169.254.169.254",
      "64:ff9b::a9fe:a9fe",
      "fc00::1",
      "fd12:3456::1",
      "fe80::1",
      "ff02::1",
      "not-an-ip",
    ]) {
      assert.equal(isPublicAddress(address), false, address);
    }
  });

  it("Treats public addresses as public", () => {
    for (const address of [
      "1.1.1.1",
      "8.8.8.8",
      "93.184.215.14",
      "172.32.0.1",
      "2606:4700::1111",
      "2a00:1450:4009::200e",
    ]) {
      assert.equal(isPublicAddress(address), true, address);
    }
  });
});
