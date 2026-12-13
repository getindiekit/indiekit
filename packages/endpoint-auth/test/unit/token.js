import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import { CompactSign } from "jose";

import { signToken, verifyToken } from "../../lib/token.js";

describe("endpoint-auth/lib/token", () => {
  process.env.SECRET = "test";

  it("Signs token", async () => {
    const jwtHeader = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9";
    const result = await signToken({ foo: "bar" });

    assert.equal(result.startsWith(jwtHeader), true);
  });

  it("Verifies signed token", async () => {
    const signedToken = await signToken({ foo: "bar" });
    const result = await verifyToken(signedToken);

    assert.equal(result.foo, "bar");
    assert.ok(result.exp);
    assert.ok(result.iat);
  });

  it("Throws error verifying expired token", async () => {
    const signedToken = await signToken({ foo: "bar" }, "0s");

    await assert.rejects(verifyToken(signedToken), {
      code: "ERR_JWT_EXPIRED",
    });
  });

  it("Throws error verifying token signed with another secret", async () => {
    const signedToken = await signToken({ foo: "bar" });
    process.env.SECRET = "other";

    await assert.rejects(verifyToken(signedToken), {
      code: "ERR_JWS_SIGNATURE_VERIFICATION_FAILED",
    });

    process.env.SECRET = "test";
  });

  it("Throws error verifying token with a string payload", async () => {
    const signedToken = await new CompactSign(new TextEncoder().encode("foo"))
      .setProtectedHeader({ alg: "HS256", typ: "JWT" })
      .sign(new TextEncoder().encode("test"));

    await assert.rejects(verifyToken(signedToken), {
      code: "ERR_JWT_INVALID",
      message: "JWT Claims Set must be a top-level JSON object",
    });
  });
});
