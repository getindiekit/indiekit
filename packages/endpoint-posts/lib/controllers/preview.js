import { getPreview } from "../preview.js";

/**
 * Preview content as HTML
 * @param {Request} request - Express request
 * @param {Response} response - Express response
 */
export const previewController = (request, response) => {
  const { publication } = request.app.locals;
  const content = String(request.body?.content ?? "");

  response.type("html").send(getPreview(content, publication.me));
};

/**
 * @import { Request, Response } from "express"
 */
