import { strict as assert } from "node:assert";
import { once } from "node:events";
import { before, describe, it, mock } from "node:test";

import { testConfig } from "@indiekit-test/config";

import { Indiekit } from "../index.js";

describe("indiekit server", async () => {
  /**
   * @type {IndiekitInstance}
   */
  let indiekit;
  /**
   * @type {Partial<IndiekitApplicationConfig>}
   */
  let application;
  /**
   * @type {IndiekitPublicationConfig}
   */
  let publication;

  before(async () => {
    const config = await testConfig();
    indiekit = await Indiekit.initialize({ config });
    await indiekit.updatePublicationConfig();
    application = indiekit.config.application;
    publication = indiekit.config.publication;
  });

  it("Gets application configuration value", () => {
    assert.equal(application.name, "Test configuration");
  });

  it("Gets publication configuration values", () => {
    assert.equal(publication.slugSeparator, "-");
    assert.equal(publication.me, "https://website.example");
  });

  it("Throws error if no publication URL in configuration", async () => {
    publication.me = undefined;

    await assert.rejects(indiekit.server({ port: 1234 }), (error) => {
      assert.ok(error instanceof Error);
      assert.match(error.message, /No publication URL in configuration/);
      return true;
    });
  });

  it("Returns a server bound to given port", async () => {
    mock.method(console, "info", () => {});
    publication.me = "https://website.example";
    const result = await indiekit.server({ port: 1234 });

    if (!result.listening) {
      await once(result, "listening");
    }

    const address = result.address();
    result.close();

    assert.equal(typeof address === "object" && address?.port, 1234);
  });

  it("Completes application configuration before serving a request", async () => {
    mock.method(console, "info", () => {});
    publication.me = "https://website.example";
    const result = await indiekit.server({ port: 0 });
    result.close();

    // Plug-ins that work in the background read these before any request
    const completed = /** @type {IndiekitApplication} */ (application);
    assert.equal(completed.collections, indiekit.collections);
    assert.equal(completed.package, indiekit.package);
    assert.equal(completed.basePath, "");
  });

  it("Returns a server bound to a port given by the operating system", async () => {
    mock.method(console, "info", () => {});
    publication.me = "https://website.example";
    const result = await indiekit.server({ port: 0 });

    if (!result.listening) {
      await once(result, "listening");
    }

    const address = result.address();
    result.close();

    assert.ok(typeof address === "object" && address);

    // Port 0 asks the operating system for a port, so the one bound is neither
    // zero nor the port configured for the application
    assert.ok(address.port > 0);
    assert.notEqual(String(address.port), String(application.port));
  });
});
