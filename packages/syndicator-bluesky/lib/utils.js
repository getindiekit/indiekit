import { RichText } from "@atproto/api";
import { createHashtags, getLinks, htmlToText } from "@indiekit/util";
import brevity from "brevity";
import sharp from "sharp";

const AT_URI = /at:\/\/(?<did>did:[^/]+)\/(?<type>[^/]+)\/(?<rkey>[^/]+)/;

/**
 * Convert plain text to rich text
 * @param {Agent} client - AT Protocol agent
 * @param {string} text - Text to convert
 * @param {AppBskyRichtextFacet.Main[]} [facets] - Facets to add to those detected in text
 * @returns {Promise<RichText>} Rich text
 */
export const createRichText = async (client, text, facets = []) => {
  const rt = new RichText({ text });
  await rt.detectFacets(client);

  // Add facets that don’t overlap a detected one, such as a URL in the text
  const detected = rt.facets || [];
  const added = facets.filter((facet) =>
    detected.every(
      ({ index }) =>
        !(
          facet.index.byteStart < index.byteEnd &&
          index.byteStart < facet.index.byteEnd
        ),
    ),
  );

  if (added.length > 0) {
    rt.facets = [...detected, ...added].toSorted(
      (a, b) => a.index.byteStart - b.index.byteStart,
    );
  }

  return rt;
};

/**
 * Get link facets for link text found in post text
 *
 * Bluesky only links URLs it finds in the text, so the text of an HTML link
 * needs a facet pointing at its URL. Facet indices are byte offsets.
 * @param {string} text - Post text
 * @param {Array<{text: string, url: string}>} links - Link text and URL
 * @returns {AppBskyRichtextFacet.Main[]} Link facets
 * @see {@link https://docs.bsky.app/docs/advanced-guides/post-richtext}
 */
export const getLinkFacets = (text, links) => {
  const encoder = new TextEncoder();
  /**
   * @type {AppBskyRichtextFacet.Main[]}
   */
  const facets = [];

  let searchFrom = 0;

  for (const link of links) {
    // A link without text has nothing to add a facet to, and a URL as its own
    // text is detected by Bluesky already
    if (!link.text || link.text === link.url) {
      continue;
    }

    const start = text.indexOf(link.text, searchFrom);
    if (start === -1) {
      continue;
    }

    const byteStart = encoder.encode(text.slice(0, start)).byteLength;
    const byteEnd = byteStart + encoder.encode(link.text).byteLength;

    facets.push({
      index: { byteStart, byteEnd },
      features: [{ $type: "app.bsky.richtext.facet#link", uri: link.url }],
    });

    searchFrom = start + link.text.length;
  }

  return facets;
};

/**
 * Get post parts (UID and CID)
 * @param {string} url - Post URL
 * @returns {{ did: string, rkey: string }} Parts
 */
export const getPostParts = (url) => {
  const pathParts = new URL(url).pathname.split("/");

  // Extract DID and post ID from the path
  const did = pathParts[2];
  const rkey = pathParts[4];

  return { did, rkey };
};

/**
 * Convert Bluesky URI to post URL
 * @param {string} profileUrl - Profile URL
 * @param {string} uri - Bluesky URI
 * @returns {string} Post URL
 */
export const uriToPostUrl = (profileUrl, uri) => {
  const match = AT_URI.exec(uri);

  if (!match?.groups) {
    throw new Error(`Not a valid AT URI: ${uri}`);
  }

  const { did, rkey, type } = match.groups;
  const postType = type.slice(type.lastIndexOf(".") + 1);

  return `${profileUrl}/${did}/${postType}/${rkey}`;
};

/**
 * Get post test from given JF2 properties
 * @param {Jf2Properties} properties - JF2 properties
 * @param {boolean} [shouldIncludePermalink] - Include permalink in post
 * @param {boolean} [shouldIncludeCategories] - Add categories as hashtags
 * @returns {string} Post text
 */
export const getPostText = (
  properties,
  shouldIncludePermalink,
  shouldIncludeCategories,
) => {
  let text = "";

  if (properties.name && properties.name !== "") {
    // Post has a non-empty title, show title with a link to post
    text = `${properties.name} ${properties.url}`;
  } else if (properties.content && properties.content.html) {
    text = htmlToStatusText(properties.content.html);
  }

  // Show hashtags at the end of a post, where Bluesky links them. Skip any
  // already written into the post content. `createRichText` runs
  // `detectFacets`, which turns them into tag facets, but ignores any longer
  // than 64 characters.
  const hashtags = shouldIncludeCategories
    ? createHashtags(properties.category, { maxLength: 64 }).filter(
        (hashtag) =>
          !new RegExp(String.raw`${hashtag}(?![\p{L}\p{N}_])`, "iu").test(text),
      )
    : [];
  const suffix = hashtags.length > 0 ? `\n\n${hashtags.join(" ")}` : "";

  // Truncate status if longer than 300 characters, leaving room for hashtags
  text = brevity.shorten(
    text,
    properties.url,
    shouldIncludePermalink // https://indieweb.org/permashortlink
      ? properties.url
      : false,
    false, // https://indieweb.org/permashortcitation
    300 - suffix.length,
  );

  // Show permalink below status, not within brackets
  text = text.replace(`(${properties.url})`, () => `\n\n${properties.url}`);

  return text + suffix;
};

/**
 * Constrain image buffer to be under 1MB
 * @param {Buffer} buffer - Image buffer
 * @param {number} maxBytes - Maximum byte length
 * @param {number} [quality] - Image quality
 * @returns {Promise<Buffer>} Compressed image
 */
export async function constrainImage(buffer, maxBytes, quality = 90) {
  let compressed = await sharp(buffer).jpeg({ quality }).toBuffer();

  while (compressed.byteLength > maxBytes) {
    quality -= 5;
    compressed = await sharp(buffer).jpeg({ quality }).toBuffer();
  }

  return compressed;
}

/**
 * Compress image buffer to be under 1MB for Bluesky
 * @param {Buffer} buffer - Image buffer
 * @param {string} mimeType - Original MIME type
 * @returns {Promise<{buffer: Buffer, mimeType: string}>} Compressed image
 */
export async function getPostImage(buffer, mimeType) {
  const MAX_SIZE = 1024 * 1024; // 1MB

  // If file size already under 1MB, return unchanged
  if (buffer.length < MAX_SIZE) {
    return { buffer, mimeType };
  }

  const compressed = await constrainImage(buffer, MAX_SIZE);

  return { buffer: compressed, mimeType: "image/jpeg" };
}

/**
 * Convert HTML to plain text, appending last link href if present
 * @param {string} html - HTML
 * @returns {string} Text
 */
export const htmlToStatusText = (html) => {
  // Get the last link mentioned, if any, preferring those in the main text to
  // those in footnotes
  const links = getLinks(html);
  const lastLink = links.findLast((link) => !link.isFootnote) ?? links.at(-1);

  // Convert HTML to plain text, removing any links
  const text = htmlToText(html);

  // Append the last link if present
  const statusText = lastLink ? `${text} ${lastLink.url}` : text;

  return statusText;
};

/**
 * @import { Agent, AppBskyRichtextFacet } from "@atproto/api"
 */
