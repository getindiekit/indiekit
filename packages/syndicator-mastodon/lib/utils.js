import path from "node:path";

import { createHashtags, getLinks, htmlToText } from "@indiekit/util";
import brevity from "brevity";

/**
 * Get status parameters from given JF2 properties
 * @param {Jf2Properties} properties - JF2 properties
 * @param {object} options - Options
 * @param {number} [options.characterLimit] - Character limit
 * @param {boolean} [options.includeCategories] - Add categories as hashtags
 * @param {boolean} [options.includePermalink] - Include permalink in status
 * @param {string[]} [options.mediaIds] - Mastodon media IDs
 * @param {string} options.serverUrl - Server URL
 * @returns {StatusParameters} Status parameters
 */
export const createStatus = (properties, options) => {
  const {
    characterLimit,
    includeCategories,
    includePermalink,
    mediaIds,
    serverUrl,
  } = options;
  const parameters = {};

  let status;
  let statusText;

  if (properties.content && properties.content.html) {
    statusText = htmlToStatusText(properties.content.html, serverUrl);
  }

  if (statusText && properties["repost-of"]) {
    // If repost of Mastodon URL with content, create a reblog
    status = `${statusText} ${properties["repost-of"]}`;
  } else if (properties.name && properties.name !== "") {
    // Else, if post has a non-empty title, show title with a link to post
    status = `${properties.name} ${properties.url}`;
  } else if (statusText) {
    // Else, post content (converted to plain text)
    status = statusText;
  }

  // Truncate status if longer than 500 characters
  if (status) {
    // Show hashtags at the end of a status, where Mastodon displays them as
    // links. Skip any already written into the post content.
    const hashtags = includeCategories
      ? createHashtags(properties.category).filter(
          (hashtag) =>
            !new RegExp(String.raw`${hashtag}(?![\p{L}\p{N}_])`, "iu").test(
              status,
            ),
        )
      : [];
    const suffix = hashtags.length > 0 ? `\n\n${hashtags.join(" ")}` : "";

    const statusText = brevity.shorten(
      status,
      properties.url,
      includePermalink // https://indieweb.org/permashortlink
        ? properties.url
        : false,
      false, // https://indieweb.org/permashortcitation
      // Leave room for the hashtags added below
      characterLimit ? characterLimit - suffix.length : characterLimit,
    );

    // Show permalink below status, not within brackets
    parameters.status =
      statusText.replace(`(${properties.url})`, () => `\n\n${properties.url}`) +
      suffix;
  }

  // Add media IDs
  if (mediaIds) {
    parameters.mediaIds = mediaIds;
  }

  // If post is in reply to a status on this server, add respective parameter.
  // Replies to statuses on other servers are resolved before posting.
  if (properties["in-reply-to"]) {
    const inReplyTo = properties["in-reply-to"];
    const inReplyToHostname = new URL(inReplyTo).hostname;
    const serverHostname = new URL(serverUrl).hostname;

    if (inReplyToHostname === serverHostname) {
      parameters.inReplyToId = getStatusIdFromUrl(inReplyTo);
    }
  }

  // If post visibility set, use the same setting when sharing to Mastodon
  if (properties.visibility) {
    parameters.visibility = properties.visibility;
  }

  return parameters;
};

/**
 * Get status ID from Mastodon status URL
 * @param {string} url - Mastodon status URL
 * @returns {string} Status ID
 */
export const getStatusIdFromUrl = (url) => {
  const parsedUrl = new URL(url);
  const statusId = path.basename(parsedUrl.pathname);
  return statusId;
};

/**
 * Convert HTML to plain text, appending last link href if present
 * @param {string} html - HTML
 * @param {string} serverUrl - Server URL, i.e. https://mastodon.social
 * @returns {string} Text
 */
export const htmlToStatusText = (html, serverUrl) => {
  // Ignore links to Mastodon server, as HTML may contain Mastodon usernames or
  // hashtag links
  const { hostname } = new URL(serverUrl);
  const links = getLinks(html).filter(
    (link) => new URL(link.url).hostname !== hostname,
  );

  // Get the last link mentioned, if any, preferring those in the main text to
  // those in footnotes
  const lastLink = links.findLast((link) => !link.isFootnote) ?? links.at(-1);

  // Convert HTML to plain text, removing any links
  const text = htmlToText(html);

  // Append the last link if present
  const statusText = lastLink ? `${text} ${lastLink.url}` : text;

  return statusText;
};

/**
 * @import { StatusParameters } from "./mastodon.js"
 */
