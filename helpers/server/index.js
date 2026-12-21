import { mock } from "node:test";

import { Indiekit } from "@indiekit/indiekit";
import { testConfig } from "@indiekit-test/config";

/**
 * Start a test server
 * @param {Parameters<typeof testConfig>[0]} [options] - Configuration options
 * @returns {Promise<Server>} Server
 */
export const testServer = async (options) => {
  mock.method(console, "info", () => {}); // Disable console.info
  mock.method(console, "warn", () => {}); // Disable console.warn

  const config = await testConfig(options);
  const indiekit = await Indiekit.initialize({ config });

  // Test files run in their own processes, so each asks the operating system
  // for a port rather than looking for one that is free and binding it a tick
  // later, by when another file may have taken it
  const server = await indiekit.server({ port: 0 });

  return server;
};

/**
 * @import { Server } from "node:http"
 */
