import dns from "node:dns/promises";
import { mock } from "node:test";

import { getFixture } from "@indiekit-test/fixtures";
import { MockAgent } from "@indiekit-test/undici";

/**
 * @returns {InstanceType<typeof MockAgent>} Undici MockAgent
 * @see {@link https://undici.nodejs.org/#/docs/api/MockAgent}
 */
export const mockClient = () => {
  const agent = new MockAgent();
  agent.disableNetConnect();

  // `safeFetch()` resolves host names before fetching, and these test domains
  // don't exist. Resolve them to a public address, except those under
  // `internal.example`, which stand in for names pointing at internal services
  mock.method(dns, "lookup", async (/** @type {string} */ hostname) => {
    const isInternal =
      hostname === "internal.example" || hostname.endsWith(".internal.example");

    return [{ address: isInternal ? "10.0.0.1" : "93.184.215.14", family: 4 }];
  });

  // An internal service. Tests assert this is never what gets fetched
  agent
    .get("https://internal.example")
    .intercept({ path: /.*/ })
    .reply(
      200,
      {
        client_id: "https://internal.example/",
        client_name: "Internal secret",
      },
      {
        headers: {
          link: '<https://redirect.example/callback>; rel="redirect_uri"',
        },
      },
    )
    .persist();

  const origin = "https://auth-endpoint.example";

  // Client metadata
  agent
    .get(origin)
    .intercept({ path: "/id" })
    .reply(200, {
      client_id: `${origin}/id`,
      client_name: "Client with metadata",
      client_uri: origin,
      logo_uri: `${origin}/logo.png`,
    });

  // Client information (h-x-app)
  agent
    .get(origin)
    .intercept({ path: "/" })
    .reply(200, getFixture("html/client.html"));

  // Client information (h-app with no URL in markup)
  agent
    .get("https://simple-client.example")
    .intercept({ path: "/" })
    .reply(200, getFixture("html/client-simple.html"));

  // Client information (no h-x-app microformats)
  agent
    .get(origin)
    .intercept({ path: "/mf2" })
    .reply(200, getFixture("html/post.html"));

  // Client information (no microformats)
  agent
    .get(origin)
    .intercept({ path: "/no-mf2" })
    .reply(200, getFixture("html/page.html"));

  // Client information (Not Found)
  agent.get(origin).intercept({ path: "/404" }).reply(404);

  // Client information (body that is neither metadata nor parseable HTML)
  agent
    .get(origin)
    .intercept({ path: "/json" })
    .reply(200, '{"foo":"bar"}')
    .persist();

  // An internal address that client discovery must refuse to fetch. Serves the
  // same markup as a valid client, so a regression shows up as this client’s
  // name replacing the fallback derived from `client_id`.
  agent
    .get("https://169.254.169.254")
    .intercept({ path: "/" })
    .reply(200, getFixture("html/client.html"))
    .persist();

  // Declared `redirect_uri` (HTML `<link>` tag)
  agent
    .get(origin)
    .intercept({ path: "/declares-redirect" })
    .reply(
      200,
      `<html><head>
        <link rel="redirect_uri" href="https://redirect.example/callback">
      </head><body><p>Client</p></body></html>`,
      { headers: { "content-type": "text/html" } },
    )
    .persist();

  // Declared `redirect_uri` (HTTP `Link` header)
  agent
    .get(origin)
    .intercept({ path: "/declares-redirect-header" })
    .reply(200, "<html><head></head><body><p>Client</p></body></html>", {
      headers: {
        "content-type": "text/html",
        link: '<https://redirect.example/callback>; rel="redirect_uri"',
      },
    })
    .persist();

  // Declared `redirect_uri` containing a pattern, which is matched literally
  agent
    .get(origin)
    .intercept({ path: "/declares-wildcard" })
    .reply(
      200,
      `<html><head>
        <link rel="redirect_uri" href="https://*.extension.example/">
      </head><body><p>Client</p></body></html>`,
      { headers: { "content-type": "text/html" } },
    )
    .persist();

  // Redirects to an internal service
  agent
    .get(origin)
    .intercept({ path: "/redirect-internal" })
    .reply(302, "", {
      headers: { location: "https://internal.example/latest/meta-data/" },
    })
    .persist();

  // Redirects to client metadata on the same public host
  agent
    .get(origin)
    .intercept({ path: "/redirect-public" })
    .reply(301, "", { headers: { location: "/redirected-id" } })
    .persist();

  agent
    .get(origin)
    .intercept({ path: "/redirected-id" })
    .reply(200, {
      client_id: `${origin}/redirect-public`,
      client_name: "Redirected client",
    })
    .persist();

  // Redirects to itself, forever
  agent
    .get(origin)
    .intercept({ path: "/redirect-loop" })
    .reply(302, "", { headers: { location: "/redirect-loop" } })
    .persist();

  // No declared `redirect_uri`
  agent
    .get(origin)
    .intercept({ path: "/declares-nothing" })
    .reply(200, "<html><head></head><body><p>Client</p></body></html>", {
      headers: { "content-type": "text/html" },
    })
    .persist();

  // Profile information (h-card on the user’s site)
  agent
    .get("https://website.example")
    .intercept({ path: "/" })
    .reply(200, getFixture("html/profile.html"), {
      headers: { "content-type": "text/html" },
    })
    .persist();

  // Profile information (no h-card on the user’s site)
  agent
    .get("https://no-hcard.example")
    .intercept({ path: "/" })
    .reply(200, getFixture("html/page.html"), {
      headers: { "content-type": "text/html" },
    })
    .persist();

  // Profile information (Not Found)
  agent
    .get("https://profile-404.example")
    .intercept({ path: "/" })
    .reply(404)
    .persist();

  // Profile URL response
  agent
    .get(origin)
    .intercept({
      path: /\/auth\?client_id=(?<client_id>.*)&code=(?<code>.*)&code_verifier=(?<code_verifier>.*)&grant_type=authorization_code&redirect_uri=(?<redirect_uri>.*)/,
      method: "POST",
    })
    .reply(200, {
      me: "https://website.example",
    });

  // Profile URL response (Bad Request)
  agent
    .get(origin)
    .intercept({
      path: /\/auth\?client_id=(?<client_id>.*)&code=foobar&code_verifier=(?<code_verifier>.*)&grant_type=authorization_code&redirect_uri=(?<redirect_uri>.*)/,
      method: "POST",
    })
    .reply(400, { error_description: "Invalid code" });

  // Access token response
  agent
    .get(origin)
    .intercept({
      path: /\/auth\/token\?client_id=(?<client_id>.*)&code=(?<code>.*)&code_verifier=(?<code_verifier>.*)&grant_type=authorization_code&redirect_uri=(?<redirect_uri>.*)/,
      method: "POST",
    })
    .reply(200, {
      access_token: "token",
      me: "https://website.example",
      scope: "create update delete media",
      token_type: "Bearer",
    });

  // Access token response (Bad Request)
  agent
    .get(origin)
    .intercept({
      path: /\/auth\/token\?client_id=(?<client_id>.*)&code=foobar&code_verifier=(?<code_verifier>.*)&grant_type=authorization_code&redirect_uri=(?<redirect_uri>.*)/,
      method: "POST",
    })
    .reply(400, { error_description: "Invalid code" });

  return agent;
};

/**
 * import { MockAgent } from "undici-v8"
 */
