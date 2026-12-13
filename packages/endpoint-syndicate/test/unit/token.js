import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { describe, it } from "node:test";

import { SignJWT } from "jose";

import { findBearerToken, signToken, verifyToken } from "../../lib/token.js";

/**
 * Sign test token
 * @param {JWTPayload} payload - JSON Web Token payload
 * @param {string} secret - Secret
 * @returns {Promise<string>} Signed JSON Web Token
 */
const sign = (payload, secret) =>
  new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt()
    .sign(new TextEncoder().encode(secret));

describe("endpoint-syndicate/lib/token", () => {
  process.env.SECRET = "secret";
  process.env.WEBHOOK_SECRET = "webhook-secret";

  const sha256 = createHash("sha256").update("foo").digest("hex");
  const jwtHeader = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9";

  it("Returns bearer token from `X-Webhook-Signature` header", async () => {
    const signature = await sign({ iss: "netlify", sha256 }, "webhook-secret");
    const request = {
      body: { url: "https://website.example" },
      headers: { "x-webhook-signature": signature },
    };
    const result = await findBearerToken(request);

    assert.equal(result.startsWith(jwtHeader), true);
  });

  it("Returns bearer token from `body.access_token`", async () => {
    const token = await sign({ me: "https://website.example" }, "secret");
    const request = { body: { access_token: token } };
    const result = await findBearerToken(request);

    assert.equal(result.startsWith(jwtHeader), true);
  });

  it("Returns bearer token from query", async () => {
    const token = await sign({ me: "https://website.example" }, "secret");
    const request = { query: { token } };
    const result = await findBearerToken(request);

    assert.equal(result.startsWith(jwtHeader), true);
  });

  it("Throws error if no bearer token provided by request", async () => {
    await assert.rejects(findBearerToken({}), {
      name: "InvalidRequestError",
      message: "No bearer token provided by request",
    });
  });

  it("Signs token", async () => {
    const result = await signToken({ foo: "bar" }, "");

    assert.equal(result.startsWith(jwtHeader), true);
  });

  it("Verifies signed token", async () => {
    const signature = await sign({ iss: "netlify", sha256 }, "webhook-secret");
    const result = await verifyToken(signature);

    assert.ok(result.iat);
    assert.equal(result.iss, "netlify");
    assert.equal(result.sha256, sha256);
  });

  it("Throws error verifying signature not issued by Netlify", async () => {
    const signature = await sign({ iss: "other", sha256 }, "webhook-secret");

    await assert.rejects(verifyToken(signature), {
      code: "ERR_JWT_CLAIM_VALIDATION_FAILED",
      claim: "iss",
    });
  });

  it("Throws error verifying signature without webhook secret", async () => {
    const signature = await sign({ iss: "netlify", sha256 }, "webhook-secret");
    delete process.env.WEBHOOK_SECRET;

    await assert.rejects(verifyToken(signature), {
      code: "not_implemented",
      message: "No secret. Set the `WEBHOOK_SECRET` environment variable.",
    });

    process.env.WEBHOOK_SECRET = "webhook-secret";
  });
});

/**
 * @import { JWTPayload } from "jose"
 */
