import { Buffer } from "node:buffer";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const algorithm = "aes-256-ctr";
const secretKey = randomBytes(32);

/**
 * Encrypt a string
 * @param {string} string - String to encrypt
 * @param {Buffer} iv - Initialization vector
 * @returns {string} Encrypted hash
 */
export const encrypt = (string, iv) => {
  const cipher = createCipheriv(algorithm, secretKey, iv);
  const encrypted = Buffer.concat([cipher.update(string), cipher.final()]);

  return encrypted.toString("hex");
};

/**
 * Decrypt a string
 * @param {string} hash - Hash to decrypt
 * @param {Buffer} iv - Initialization vector
 * @returns {string} Decrypted string
 */
export const decrypt = (hash, iv) => {
  const decipher = createDecipheriv(algorithm, secretKey, iv);
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(hash, "hex")),
    decipher.final(),
  ]);

  return decrypted.toString();
};

/**
 * Get serviceworker.js and update asset versions
 * @param {IndiekitApplication} application - Application locals
 * @returns {Promise<string|undefined>} - serviceworker.js file, if found
 */
export const getServiceWorker = async (application) => {
  try {
    const filePath = require.resolve("@indiekit/frontend/lib/serviceworker.js");
    let serviceworker = await readFile(filePath, { encoding: "utf8" });
    serviceworker = serviceworker
      .replace("APP_VERSION", () => application.package.version)
      .replace("APP_CSS_PATH", () => String(application.cssPath))
      .replace("APP_JS_PATH", () => String(application.jsPath));
    return serviceworker;
  } catch (error) {
    console.error(error);
  }
};

/**
 * Get fully resolved server URL
 * @param {Request} request - Request
 * @returns {string} Fully resolved URL
 */
export const getUrl = (request) => {
  return `${request.protocol}://${request.headers.host}`;
};

/**
 * Get base path from application URL
 *
 * Indiekit can be served from a subpath of a domain (for example, behind a
 * reverse proxy at `https://website.example/indiekit`). The base path is the
 * pathname of the configured application URL, without a trailing slash, or an
 * empty string if Indiekit is served from the root of a domain.
 * @param {string} [applicationUrl] - Configured application URL
 * @returns {string} Base path, i.e. `/indiekit`, or `""`
 */
export const getBasePath = (applicationUrl) => {
  if (!applicationUrl || !URL.canParse(applicationUrl)) {
    return "";
  }

  const { pathname } = new URL(applicationUrl);

  return pathname.replace(/\/+$/, "");
};

/**
 * Check if path is root-relative
 *
 * Excludes protocol-relative URLs (`//`) and their backslash variant (`/\`),
 * which browsers also treat as pointing to another host.
 * @param {unknown} path - Path
 * @returns {path is string} Path is root-relative, i.e. `/status`
 */
const isRootRelative = (path) =>
  typeof path === "string" && /^\/(?![/\\])/.test(path);

/**
 * Check if path already starts with base path
 *
 * The base path must be followed by `/`, `?`, `#` or nothing, so that
 * `/indiekit-docs` doesn’t match a base path of `/indiekit`.
 * @param {string} path - Path, i.e. `/indiekit/status`
 * @param {string} basePath - Base path, i.e. `/indiekit`
 * @returns {boolean} Path starts with base path
 */
const hasBasePath = (path, basePath) =>
  path.startsWith(basePath) &&
  ["", "/", "?", "#"].includes(path.charAt(basePath.length));

/**
 * Prefix a root-relative path with base path
 *
 * Leaves alone anything that isn’t a root-relative path (absolute URLs,
 * protocol-relative URLs, relative paths, fragments) and any path that already
 * starts with the base path.
 * @param {string} path - Path, i.e. `/status`
 * @param {string} [basePath] - Base path, i.e. `/indiekit`
 * @returns {string} Prefixed path, i.e. `/indiekit/status`
 */
export const withBasePath = (path, basePath) => {
  if (!basePath || !isRootRelative(path) || hasBasePath(path, basePath)) {
    return path;
  }

  return path === "/" ? `${basePath}/` : basePath + path;
};

/**
 * Get package JSON object
 * @param {string} filePath - File path
 * @returns {{description?: string, version?: string}} package.json
 */
export const getPackageData = (filePath) => {
  try {
    return require(path.join(filePath, "package.json"));
  } catch {
    return {};
  }
};

/**
 * @import { Request } from "express"
 */
