import path from "node:path";

import { checkScope } from "@indiekit/endpoint-micropub/lib/scope.js";
import { excerpt, htmlToText, markdownParser } from "@indiekit/util";
import { mf2tojf2 } from "@paulrobertlloyd/mf2tojf2";

import { endpoint } from "../endpoint.js";
import { statusTypes } from "../status-types.js";
import { getPostStatusBadges, getPostName, getPhotoUrl } from "../utils.js";

/**
 * Get plain text from a JF2 `content` value
 * @param {Jf2Value} content - JF2 `content` value
 * @returns {string|undefined} Plain text
 */
const getContentText = (content) => {
  if (typeof content === "string") {
    return content;
  }

  if (typeof content === "object" && !Array.isArray(content)) {
    return typeof content.text === "string" ? content.text : undefined;
  }
};

/**
 * Get excerpt of Markdown content, as a paragraph without any formatting
 * @param {string} content - Markdown content
 * @param {string} [locale] - Publication locale
 * @returns {string} HTML
 */
const getContentExcerpt = (content, locale) => {
  const markdown = markdownParser();
  const text = htmlToText(markdown.render(content), {
    skip: ["h1", "h2", "h3", "h4", "h5", "h6", "hr"],
  });

  return `<p>${markdown.utils.escapeHtml(excerpt(text, 30, locale))}</p>`;
};

/**
 * List published posts
 * @param {Request} request - Express request
 * @param {Response} response - Express response
 * @param {NextFunction} next - Express next function
 * @returns {Promise<void>}
 */
export const postsController = async (request, response, next) => {
  try {
    const { application } = response.locals;
    const { publication } = request.app.locals;
    const access_token = request.session?.access_token;
    const scope = request.session?.scope;
    const { after, before, success } = request.query;
    const limit = Number(request.query.limit) || 12;
    // Repeated parameters arrive as an array, so one post type is a special
    // case of many rather than a separate path.
    const postTypes = [request.query["post-type"]]
      .flat()
      .filter(Boolean)
      .map(String);
    const filter = String(request.query.filter || "");
    const parentUrl = request.baseUrl + request.path;

    // Filters are passed to Micropub and kept when paging
    const filters = new URLSearchParams();
    for (const type of postTypes) {
      filters.append("post-type", type);
    }

    if (filter) {
      filters.set("filter", filter);
    }

    const micropubUrl = new URL(application.micropubEndpoint);
    micropubUrl.searchParams.append("q", "source");
    micropubUrl.searchParams.append("limit", String(limit));
    for (const [key, value] of filters) {
      micropubUrl.searchParams.append(key, value);
    }

    if (after) {
      micropubUrl.searchParams.append("after", String(after));
    }

    if (before) {
      micropubUrl.searchParams.append("before", String(before));
    }

    const micropubResponse = /** @type {MicropubSourceListResponse} */ (
      await endpoint.get(micropubUrl.href, access_token)
    );

    let posts;
    if (micropubResponse?.items?.length) {
      const jf2 = mf2tojf2(micropubResponse);
      /**
       * @type {Jf2Properties[]}
       * Items are decorated with values for the view, beyond JF2 values
       */
      const items = jf2.children || [jf2];

      posts = items.map((item) => {
        const uid = String(item.uid);
        const contentText = getContentText(item.content);

        item.id = uid;
        item.icon = item["post-type"];
        item.photo = getPhotoUrl(publication, item);
        item.description = {
          text: item.summary,
          html:
            contentText && getContentExcerpt(contentText, publication.locale),
        };
        item.title = getPostName(publication, item);
        item.url = path.join(request.baseUrl, request.path, uid);
        item.badges = getPostStatusBadges(item, response);

        return item;
      });
    }

    /**
     * @type {{ next?: { href: string }, previous?: { href: string } }}
     */
    const cursor = {};

    /**
     * Get URL of a page of results, keeping any filters
     * @param {string} key - Paging parameter
     * @param {string} value - Paging value
     * @returns {string} Page URL
     */
    const pageHref = (key, value) => {
      const parameters = new URLSearchParams(filters);
      parameters.set(key, value);
      return `?${parameters}`;
    };

    if (micropubResponse?.paging?.after) {
      cursor.next = {
        href: pageHref("after", micropubResponse.paging.after),
      };
    }

    if (micropubResponse?.paging?.before) {
      cursor.previous = {
        href: pageHref("before", micropubResponse.paging.before),
      };
    }

    // A checkbox per configured post type. Nothing checked means every post
    // type, which is what an absent parameter already means, so there is no
    // control for it.
    const postTypeItems = Object.entries(publication.postTypes).map(
      ([type, { name }]) => ({ value: type, label: name }),
    );

    // The heading states what the controls do not already show, and a post
    // type's name is a configured string rather than a locale key, so it is a
    // label joined to the sentence rather than part of it. Taken in the
    // publication's own order, so the same selection always reads the same way
    // whatever order the query string gives.
    const count = micropubResponse?._count || 0;
    const selectedNames = Object.entries(publication.postTypes)
      .filter(([type]) => postTypes.includes(type))
      .map(([, { name }]) => name);

    let listSummary;
    if (count === 0) {
      listSummary = filter
        ? response.locals.__("posts.posts.noneMatching", { query: filter })
        : response.locals.__("posts.posts.none");
    } else {
      listSummary = filter
        ? response.locals.__n("posts.posts.countMatching", count, {
            query: filter,
          })
        : response.locals.__n("posts.posts.count", count);
    }

    if (selectedNames.length > 0) {
      listSummary = `${selectedNames.join(", ")} · ${listSummary}`;
    }

    const isFiltered = postTypes.length > 0 || Boolean(filter);
    const title = response.locals.__("posts.posts.title");

    return response.render("posts", {
      title,
      documentTitle: isFiltered
        ? response.locals.__("posts.posts.titleFiltered", {
            title,
            summary: listSummary,
          })
        : undefined,
      listSummary,
      actions: [
        scope && checkScope(scope, "create")
          ? {
              href: path.join(request.baseUrl + request.path, "/new"),
              icon: "createPost",
              text: response.locals.__("posts.create.action"),
            }
          : {},
      ],
      cursor,
      filter,
      isFiltered,
      postTypes,
      postTypeItems,
      posts,
      limit,
      count,
      parentUrl,
      statusTypes,
      success,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @import { Jf2Value } from "@paulrobertlloyd/mf2tojf2"
 * @import { NextFunction, Request, Response } from "express"
 */
