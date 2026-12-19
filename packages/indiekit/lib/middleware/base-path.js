import { withBasePath } from "../utils.js";

/**
 * Attributes whose values may be root-relative URLs
 * @type {string[]}
 */
const urlAttributes = ["action", "formaction", "href", "poster", "src"];

const attributePattern = new RegExp(
  String.raw`(\s(?:${urlAttributes.join("|")})=)(["'])(/[^"']*)\2`,
  "gi",
);

// `onerror="this.src='/assets/…'"`, as used by image fallbacks
const fallbackPattern = /(this\.src=)(['"]|&#39;|&quot;)(\/[^'"&]*)\2/g;

/**
 * Prefix root-relative URLs in HTML with base path
 * @param {string} html - HTML
 * @param {string} basePath - Base path, i.e. `/indiekit`
 * @returns {string} HTML with prefixed URLs
 */
export const prefixHtmlUrls = (html, basePath) => {
  return basePath && typeof html === "string"
    ? html
        .replaceAll(
          attributePattern,
          (match, attribute, quote, url) =>
            `${attribute}${quote}${withBasePath(url, basePath)}${quote}`,
        )
        .replaceAll(
          fallbackPattern,
          (match, prefix, quote, url) =>
            `${prefix}${quote}${withBasePath(url, basePath)}${quote}`,
        )
    : html;
};

/**
 * Serve Indiekit from a subpath
 *
 * Indiekit and its plug-ins build URLs as if served from the root of a domain:
 * links and form actions like `/status`, and redirects like `/session/login`.
 * When the configured application URL has a path, i.e.
 * `https://website.example/indiekit`, prefix such URLs in redirects and in
 * rendered HTML so they resolve within that path.
 *
 * Reads `application.basePath`, so must be used after `locals` middleware.
 * @type {RequestHandler}
 */
export const basePath = (request, response, next) => {
  const basePath = request.app.locals.application?.basePath;

  if (!basePath) {
    return next();
  }

  // Redirects (`response.redirect()` calls `response.location()`)
  const location = response.location.bind(response);
  response.location = (url) => location(withBasePath(url, basePath));

  // Rendered views. `response.render()` is overloaded (an options object is
  // optional), which a single implementation can only satisfy by a cast.
  const render = response.render.bind(response);
  response.render = /** @type {Response["render"]} */ (
    /**
     * @param {string} view - View name
     * @param {object | RenderCallback} [options] - Locals, or callback
     * @param {RenderCallback} [callback] - Callback
     */
    (view, options, callback) => {
      if (typeof options === "function") {
        callback = /** @type {RenderCallback} */ (options);
        options = {};
      }

      render(view, options, (error, html) => {
        if (!error) {
          html = prefixHtmlUrls(html, basePath);
        }

        if (callback) {
          return callback(error, html);
        }

        if (error) {
          return next(error);
        }

        response.send(html);
      });
    }
  );

  next();
};

/**
 * @typedef {(error: Error, html: string) => void} RenderCallback
 * @import { RequestHandler, Response } from "express"
 */
