import { getBackgroundColor, getThemeColor } from "@indiekit/frontend";

/**
 * Get app manifest
 * @param {Request} request - Request
 * @param {Response} response - Response
 * @returns {Promise<Response>} Sent response
 */
export const get = async (request, response) => {
  const { application } = request.app.locals;
  const basePath = application.basePath || "";

  response.set("Cache-Control", "public, max-age=604800"); // 7 days
  return response.type("application/manifest+json").json({
    $schema: "https://json.schemastore.org/web-manifest-combined.json",
    lang: application.locale,
    name: application.name,
    scope: `${basePath}/`,
    icons: [
      {
        src: "assets/app-icon-192-any.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "assets/app-icon-512-any.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "assets/app-icon-512-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    display: "standalone",
    start_url: `${basePath}/?homescreen`,
    id: `${basePath}/?homescreen`,
    theme_color: getThemeColor(application.themeColor),
    background_color: getBackgroundColor(application.themeColor),
    shortcuts: application.shortcuts,
    ...(application.shareEndpoint && {
      share_target: {
        action: application.shareEndpoint,
        method: "GET",
        params: {
          title: "name",
          text: "content",
          url: "url",
        },
      },
    }),
  });
};

/**
 * @import { Request, Response } from "express"
 */
