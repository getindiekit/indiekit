import { IndiekitError } from "@indiekit/error";
import { getCursor, normaliseUrl } from "@indiekit/util";

import { getMediaProperties } from "../utils.js";

/**
 * @typedef {object} QueryParameters
 * @property {string|string[]} [after] - Return items after this item ID
 * @property {string|string[]} [before] - Return items before this item ID
 * @property {string} [limit] - Number of items to return
 * @property {string} [q] - Query
 * @property {string} [uid] - UID of file to return
 * @property {string} [url] - URL of post to return
 */

/**
 * Query uploaded files
 * @param {Request<Record<string, string>, unknown, unknown, QueryParameters>} request - Express request
 * @param {Response} response - Express response
 * @param {NextFunction} next - Express next function
 * @returns {Promise<void>}
 */
export const queryController = async (request, response, next) => {
  const { application } = request.app.locals;
  const mediaCollection = application.collections.get("media");

  try {
    const limit = Number(request.query.limit) || 0;
    const { after, before, q, uid } = request.query;

    if (!q) {
      throw IndiekitError.badRequest(
        response.locals.__("BadRequestError.missingParameter", "q"),
      );
    }

    const url = normaliseUrl(request.query.url);

    switch (q) {
      case "source": {
        if (url || uid) {
          // Return properties for a given file. `url` is what the
          // Micropub specification defines; `uid` is an extension, and
          // the only identifier the files interface holds.
          let mediaData;

          if (mediaCollection) {
            mediaData = await mediaCollection.findOne(
              url ? { "properties.url": url } : { "properties.uid": uid },
            );
          }

          if (!mediaData) {
            throw url
              ? IndiekitError.badRequest(
                  response.locals.__("BadRequestError.missingResource", "file"),
                )
              : IndiekitError.notFound(
                  response.locals.__("NotFoundError.record", "file"),
                );
          }

          return void response.json(
            getMediaProperties(/** @type {Jf2MediaData} */ (mediaData)),
          );
        }
        /**
         * Return properties for all uploaded files
         * @type {Awaited<ReturnType<typeof getCursor>>}
         */
        let cursor = {
          items: [],
          hasNext: false,
          hasPrev: false,
        };

        if (mediaCollection) {
          cursor = await getCursor(mediaCollection, after, before, limit);
        }

        return void response.json({
          items: cursor.items.map((mediaData) =>
            getMediaProperties(/** @type {Jf2MediaData} */ (mediaData)),
          ),
          paging: {
            ...(cursor.hasNext && { after: cursor.lastItem }),
            ...(cursor.hasPrev && { before: cursor.firstItem }),
          },
        });
      }

      default: {
        throw IndiekitError.notImplemented(
          response.locals.__("NotImplementedError.query", {
            key: "q",
            value: q,
          }),
        );
      }
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @import { NextFunction, Request, Response } from "express"
 */
