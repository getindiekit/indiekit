import { IndiekitError } from "@indiekit/error";
import { getCursor, normaliseUrl } from "@indiekit/util";

import { getConfig, queryConfig } from "../config.js";
import { getMf2Properties, jf2ToMf2 } from "../mf2.js";

/**
 * @typedef {object} QueryParameters
 * @property {string|string[]} [after] - Return items after this item ID
 * @property {string|string[]} [before] - Return items before this item ID
 * @property {string} [category] - Only return posts with this category
 * @property {string} [filter] - Value to filter items by (for posts, a case-insensitive match on name and content)
 * @property {string} [limit] - Number of items to return
 * @property {string} [offset] - Offset to start limit of items
 * @property {string|string[]} [post-type] - Only return posts of these post types
 * @property {string|string[]} [properties] - mf2 properties to select
 * @property {string} [q] - Query
 * @property {string} [uid] - UID of post to return
 * @property {string} [url] - URL of post to return
 */

/**
 * Query published posts
 * @param {Request<Record<string, string>, unknown, unknown, QueryParameters>} request - Express request
 * @param {Response} response - Express response
 * @param {NextFunction} next - Express next function
 * @returns {Promise<void>}
 */
export const queryController = async (request, response, next) => {
  const { application } = response.locals;
  const { publication } = request.app.locals;
  const postsCollection = application?.collections?.get("posts");

  try {
    const config = getConfig(application, publication);
    const limit = Number(request.query.limit) || 0;
    const offset = Number(request.query.offset) || 0;
    let { after, before, category, filter, properties, q, uid, url } =
      request.query;
    url = normaliseUrl(url);

    if (!q) {
      throw IndiekitError.badRequest(
        response.locals.__("BadRequestError.missingParameter", "q"),
      );
    }

    // `category` param is used to query `categories` configuration property
    q = q === "category" ? "categories" : String(q);

    // `channel` param is used to query `channels` configuration property
    q = q === "channel" ? "channels" : String(q);

    switch (q) {
      case "config": {
        response.json(config);

        break;
      }

      case "source": {
        if (url || uid) {
          // Return mf2 for a given post (optionally filtered by properties).
          // `url` is what the Micropub specification defines; `uid` is an
          // extension, and the only identifier the posts interface holds.
          let postData;

          if (postsCollection) {
            postData = await postsCollection.findOne(
              url ? { "properties.url": url } : { "properties.uid": uid },
            );
          }

          if (!postData) {
            throw url
              ? IndiekitError.badRequest(
                  response.locals.__("BadRequestError.missingResource", "post"),
                )
              : IndiekitError.notFound(
                  response.locals.__("NotFoundError.record", "post"),
                );
          }

          const mf2 = jf2ToMf2(postData);
          return void response.json(getMf2Properties(mf2, properties));
        }
        // Return mf2 for published posts
        /**
         * @type {{ items: Array<Record<string, unknown>>, hasNext: boolean, hasPrev: boolean, firstItem?: string, lastItem?: string }}
         */
        let cursor = {
          items: [],
          hasNext: false,
          hasPrev: false,
        };
        let count = 0;

        if (postsCollection) {
          // `filter` matches the name or content, `category` a category and
          // `post-type` a post type. All are cast to strings so that, whatever
          // the query parser yields, nothing reaches the database as an
          // operator. `post-type` may be given more than once, so it is
          // normalised to an array and one post type is a special case of many
          // rather than a separate path.
          const postTypes = [request.query["post-type"]]
            .flat()
            .filter(Boolean)
            .map(String);
          const contains = filter && { $contains: String(filter) };
          const postsFilter = {
            ...(category && { "properties.category": String(category) }),
            ...(postTypes.length > 0 && {
              "properties.post-type": { $in: postTypes },
            }),
            ...(contains && {
              $or: [
                { "properties.name": contains },
                { "properties.content.text": contains },
                { "properties.content": contains },
              ],
            }),
          };

          cursor = await getCursor(postsCollection, after, before, limit, {
            filter: postsFilter,
          });

          // Every matching post, not just this page. `getCursor` lists and
          // pages by a string `properties.uid`, so a post without one is
          // unreachable and is left out of the count as well.
          count = await postsCollection.countDocuments({
            ...postsFilter,
            "properties.uid": { $type: "string" },
          });
        }

        const items = [];
        for (let item of cursor.items) {
          if (item.properties) {
            items.push(jf2ToMf2(item));
          } else {
            /**
             * @todo Consider better way to handle item with no properties
             * - notify user and remove item from database?
             * - notify user and don’t delete item from database?
             * - fail silently?
             */
            console.warn(`Item ignored because it has no properties`, item);
          }
        }

        return void response.json({
          items,
          paging: {
            ...(cursor.hasNext && { after: cursor.lastItem }),
            ...(cursor.hasPrev && { before: cursor.firstItem }),
          },
          _count: count,
        });
      }

      default: {
        // Query configuration value (can be filtered, limited and offset)
        if (Object.hasOwn(config, q)) {
          return void response.json({
            [q]: queryConfig(
              config[/** @type {keyof MicropubConfigResponse} */ (q)],
              {
                filter,
                limit,
                offset,
              },
            ),
          });
        }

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
