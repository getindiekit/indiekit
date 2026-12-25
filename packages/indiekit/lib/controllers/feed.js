/**
 * Get JF2 feed
 * @param {Request} request - Request
 * @param {Response} response - Response
 * @returns {Promise<Response>} Sent response
 */
export const jf2 = async (request, response) => {
  const { application } = request.app.locals;
  const feedUrl = new URL(request.originalUrl, application.url).href;

  /**
   * @type {Jf2PostData[]}
   */
  let posts = [];

  const postsCollection = application?.collections?.get("posts");
  if (postsCollection) {
    posts = /** @type {Jf2PostData[]} */ (
      await postsCollection
        .find({
          "properties.deleted": {
            $exists: false,
          },
          "properties.post-status": {
            $ne: "draft",
          },
        })
        .toArray()
    );
  }

  return response.type("application/jf2feed+json").json({
    type: "feed",
    name: application.name,
    url: feedUrl,
    children: posts.map((post) => post.properties),
  });
};

/**
 * @import { Request, Response } from "express"
 */
