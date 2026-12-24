import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import {
  createPasswordHash,
  hasPasswordHash,
  verifyPassword,
} from "../../lib/password.js";

const bcryptHash = `$2b$10$${"a".repeat(53)}`;

describe("endpoint-auth/lib/password", () => {
  it("Creates password hash", async () => {
    process.env.SECRET = "test";
    assert.match(
      await createPasswordHash("foo"),
      /^argon2id:19456:2:1:[\w-]{22}:[\w-]{43}$/,
    );
  });

  it("Verifies password", async () => {
    process.env.PASSWORD_SECRET = await createPasswordHash("foo");
    assert.equal(await verifyPassword("foo"), true);
    assert.equal(await verifyPassword("bar"), false);
  });

  it("Uses a different salt for each password hash", async () => {
    assert.notEqual(
      await createPasswordHash("foo"),
      await createPasswordHash("foo"),
    );
  });

  it("Verifies password using parameters saved with hash", async () => {
    process.env.PASSWORD_SECRET =
      "argon2id:64:3:1:MDEyMzQ1Njc4OWFiY2RlZg:rnrbgRdHlb8M-CgpWmHrz7ykxHDvI9gWGACH8d-vPVc";
    assert.equal(await verifyPassword("foo"), true);
    assert.equal(await verifyPassword("bar"), false);
  });

  it("Checks if a supported password hash is set", async () => {
    process.env.PASSWORD_SECRET = await createPasswordHash("foo");
    assert.equal(hasPasswordHash(), true);

    process.env.PASSWORD_SECRET = bcryptHash;
    assert.equal(hasPasswordHash(), false);

    delete process.env.PASSWORD_SECRET;
    assert.equal(hasPasswordHash(), false);
  });

  it("Rejects any password if password hash is not supported", async () => {
    process.env.PASSWORD_SECRET = bcryptHash;
    assert.equal(await verifyPassword("foo"), false);
  });

  it("Rejects any password if no password is set", async () => {
    delete process.env.PASSWORD_SECRET;
    assert.equal(await verifyPassword("foo"), false);
  });
});
