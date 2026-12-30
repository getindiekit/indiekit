import { IndiekitError } from "@indiekit/error";
import { normaliseUrl } from "@indiekit/util";

import { mediaContent } from "../media-content.js";
import { mediaData } from "../media-data.js";
import { mediaTransform } from "../media-transform.js";
import { hasScope } from "../scope.js";

/**
 * Perform requested file action
 * @param {object} imageProcessing - Sharp image processing options
 * @returns {RequestHandler} - Next middleware
 */
export const actionController = (imageProcessing) =>
  async function (request, response, next) {
    const { app, body, files, query, session } = request;
    const action = query.action || body?.action || "media";
    const url = normaliseUrl(query.url || body?.url);
    const { application } = response.locals;
    const { publication } = app.locals;

    try {
      // Check provided scope
      const scope = session?.scope;
      if (!hasScope(scope)) {
        throw IndiekitError.insufficientScope(
          response.locals.__("ForbiddenError.insufficientScope"),
          { scope: action },
        );
      }

      let data;
      let content;
      switch (action) {
        case "media": {
          // Check for file in request
          if (!files || !files.file) {
            throw IndiekitError.badRequest(
              response.locals.__("BadRequestError.missingProperty", "file"),
            );
          }

          // Only one file can be uploaded at a time
          if (Array.isArray(files.file)) {
            throw IndiekitError.badRequest(
              response.locals.__("BadRequestError.invalidValue", "file"),
            );
          }

          const file = await mediaTransform(imageProcessing, files.file);

          data = await mediaData.create(application, publication, file);
          content = await mediaContent.upload(publication, data, file);
          break;
        }

        case "delete": {
          // Check for URL if deleting a file
          if (action === "delete" && !url) {
            throw IndiekitError.badRequest(
              response.locals.__("BadRequestError.missingParameter", "url"),
            );
          }

          data = await mediaData.read(application, url);
          content = await mediaContent.delete(publication, data);

          // Once file deleted from content store, delete data from database
          await mediaData.delete(application, url);
          break;
        }

        default: {
          throw IndiekitError.badRequest(
            response.locals.__("BadRequestError.invalidValue", "action"),
          );
        }
      }

      // Deleting a file leaves nothing to locate
      if (content.location) {
        response.location(content.location);
      }

      response.status(content.status).json(content.json);
    } catch (error_) {
      const error =
        error_ instanceof Error ? error_ : new Error(String(error_));
      let nextError = error;

      switch (error.name) {
        case "BadRequestError": {
          if (error.cause === "fileExists") {
            // Hoist a store’s refusal to overwrite a file to localise response
            nextError = IndiekitError.badRequest(
              response.locals.__("BadRequestError.existingResource", "file"),
            );
          }

          break;
        }
        case "NotFoundError": {
          // Hoist not found error to controller to localise response
          nextError = IndiekitError.notFound(
            response.locals.__("NotFoundError.record", error.message),
          );
          break;
        }
        case "UnsupportedMediaTypeError": {
          // Hoist unsupported media type error to controller to localise response
          nextError = IndiekitError.unsupportedMediaType(
            response.locals.__("UnsupportedMediaTypeError.type", error.message),
          );
          break;
        }
        case "NotImplementedError": {
          // Hoist not implemented errors to controller to localise response
          nextError =
            error.cause === "database"
              ? IndiekitError.notImplemented(
                  response.locals.__("NotImplementedError.database"),
                )
              : IndiekitError.notImplemented(
                  response.locals.__(
                    "NotImplementedError.postType",
                    error.message,
                  ),
                  { uri: "https://getindiekit.com/configuration/post-types" },
                );
          break;
        }
        default:
      }

      return next(nextError);
    }
  };

/**
 * @import { RequestHandler } from "express"
 */
