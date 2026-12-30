import { IndiekitError } from "@indiekit/error";
import { normaliseUrl } from "@indiekit/util";

import { formEncodedToJf2, mf2ToJf2 } from "../jf2.js";
import { uploadMedia } from "../media.js";
import { postContent } from "../post-content.js";
import { postData } from "../post-data.js";
import { checkScope } from "../scope.js";

/**
 * Perform requested post action
 * @param {Request} request - Express request
 * @param {Response} response - Express response
 * @param {NextFunction} next - Express next function
 * @returns {Promise<void>}
 */
export const actionController = async (request, response, next) => {
  const { app, body, files, query, session } = request;
  const action = query.action || body?.action || "create";
  const url = normaliseUrl(query.url || body?.url);
  const { application } = response.locals;
  const { publication } = app.locals;

  try {
    // Check provided scope
    const scope = session?.scope;
    const token = session?.token;
    const hasScope = checkScope(scope, action);
    if (!hasScope) {
      throw IndiekitError.insufficientScope(
        response.locals.__("ForbiddenError.insufficientScope"),
        { scope: action },
      );
    }

    // Check for URL if not creating a new post
    if (action !== "create" && !url) {
      throw IndiekitError.badRequest(
        response.locals.__("BadRequestError.missingParameter", "url"),
      );
    }

    // Toggle draft mode if `draft` scope
    const isDraftMode = hasScope === "draft";

    let data;
    let jf2;
    let content;
    switch (action) {
      case "create": {
        // Create and normalise JF2 data
        jf2 = request.is("json")
          ? await mf2ToJf2(body, publication.enrichPostData)
          : await formEncodedToJf2(body, publication.enrichPostData);

        // Attach files
        jf2 = files
          ? await uploadMedia(application.mediaEndpoint, token, jf2, files)
          : jf2;

        data = await postData.create(
          application,
          publication,
          jf2,
          isDraftMode,
        );
        content = await postContent.create(publication, data);
        break;
      }

      case "update": {
        // Check for update operations
        if (!(body.replace || body.add || body.delete)) {
          throw IndiekitError.badRequest(
            response.locals.__(
              "BadRequestError.missingProperty",
              "replace, add or delete operations",
            ),
          );
        }

        data = await postData.update(application, publication, url, body);

        if (!data) {
          content = {
            status: 200,
            location: url,
            json: {
              success: "update",
              success_description: `Post at ${url} not updated as no properties changed`,
            },
          };
          break;
        }

        // Draft mode: Only update posts that have `draft` post status
        if (isDraftMode && data.properties["post-status"] !== "draft") {
          throw IndiekitError.insufficientScope(
            response.locals.__("ForbiddenError.insufficientScope"),
            { scope: action },
          );
        }

        content = await postContent.update(publication, data, url);
        break;
      }

      case "delete": {
        data = await postData.delete(application, publication, url);
        content = await postContent.delete(publication, data);
        break;
      }

      case "undelete": {
        data = await postData.undelete(
          application,
          publication,
          url,
          isDraftMode,
        );
        content = await postContent.undelete(publication, data);
        break;
      }

      default: {
        throw IndiekitError.badRequest(
          response.locals.__("BadRequestError.invalidValue", "action"),
        );
      }
    }

    // Deleting a post leaves nothing to locate
    if (content.location) {
      response.location(content.location);
    }

    response.status(content.status).json(content.json);
  } catch (error_) {
    const error = error_ instanceof Error ? error_ : new Error(String(error_));
    let nextError = error;

    if (error.name === "BadRequestError" && error.cause === "notDeleted") {
      // Hoist undelete of a post that isn’t deleted to localise response
      nextError = IndiekitError.badRequest(
        response.locals.__("BadRequestError.missingResource", "deleted post"),
      );
    } else if (
      error.name === "BadRequestError" &&
      error.cause === "fileExists"
    ) {
      // Hoist a store’s refusal to overwrite a post to localise response
      nextError = IndiekitError.badRequest(
        response.locals.__("BadRequestError.existingResource", "post"),
      );
    } else if (error.name === "NotFoundError") {
      // Hoist not found error to controller to localise response
      nextError = IndiekitError.notFound(
        response.locals.__("NotFoundError.record", error.message),
      );
    } else if (error.name === "NotImplementedError") {
      // Hoist not implemented errors to controller to localise response
      nextError =
        error.cause === "database"
          ? IndiekitError.notImplemented(
              response.locals.__("NotImplementedError.database"),
            )
          : IndiekitError.notImplemented(
              response.locals.__("NotImplementedError.postType", error.message),
              { uri: "https://getindiekit.com/configuration/post-types" },
            );
    }

    return next(nextError);
  }
};

/**
 * @import { NextFunction, Request, Response } from "express"
 */
