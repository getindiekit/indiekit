import { randomUUIDv7 } from "node:crypto";

import { IndiekitError } from "@indiekit/error";
import { getCanonicalUrl } from "@indiekit/util";
import makeDebug from "debug";

import { getFileProperties, getMediaType } from "./file.js";
import { renderPath } from "./utils.js";

const debug = makeDebug("indiekit:endpoint-media:media-data");

/**
 * Get the media collection
 * @param {IndiekitApplication} application - Application configuration
 * @returns {Collection} Media collection
 * @throws {IndiekitError} If there is no database
 */
const getMediaCollection = (application) => {
  const collection = application?.collections?.get("media");

  if (!collection) {
    throw IndiekitError.notImplemented("database", { cause: "database" });
  }

  return collection;
};

export const mediaData = {
  /**
   * Create media data
   * @param {IndiekitApplication} application - Application configuration
   * @param {IndiekitPublication} publication - Publication configuration
   * @param {FileProperties} file - File
   * @returns {Promise<Jf2MediaData>} Media data
   */
  async create(application, publication, file) {
    debug(`Create %O`, { file });

    const { timeZone } = application;
    const { me, postTypes } = publication;

    // Media properties
    const properties = await getFileProperties(publication, file, timeZone);

    // Get post type configuration
    const type = await getMediaType(file);
    properties["media-type"] = type;

    // Throw error if trying to create unsupported media
    const supportedMediaTypes = ["audio", "photo", "video"];
    if (!supportedMediaTypes.includes(type)) {
      throw IndiekitError.unsupportedMediaType(type);
    }

    // Get post type configuration
    const typeConfig = postTypes[type];
    if (!typeConfig || !typeConfig.media?.path) {
      throw IndiekitError.notImplemented(type);
    }

    // Media paths
    const path = await renderPath(
      typeConfig.media.path,
      properties,
      application,
      publication,
    );
    const url = await renderPath(
      typeConfig.media.url || typeConfig.media.path,
      properties,
      application,
      publication,
    );
    properties.url = getCanonicalUrl(url, me);

    // Update media properties based on type configuration
    const urlPathSegment = properties.url.split("/");
    properties.filename = urlPathSegment.at(-1);

    // Add data to media collection (or replace existing if present)
    const mediaCollection = application?.collections?.get("media");
    const query = { "properties.url": properties.url };

    // Keep `uid` stable when media already exists at this URL: it is
    // meant to be a durable identifier for the media item, so rotating it
    // on every update would invalidate identifiers already handed out
    // once something starts relying on it staying the same.
    const existing = await mediaCollection?.findOne(query, {
      projection: { "properties.uid": 1 },
    });
    properties.uid = existing?.properties?.uid || randomUUIDv7();

    const mediaData = { path, properties };

    if (mediaCollection) {
      await mediaCollection.replaceOne(query, mediaData, { upsert: true });
    }

    return mediaData;
  },

  /**
   * Read media data
   * @param {IndiekitApplication} application - Application configuration
   * @param {string} url - URL of existing media
   * @returns {Promise<Jf2MediaData>} Media data
   */
  async read(application, url) {
    debug(`Read ${url}`);

    const query = { "properties.url": url };

    const mediaCollection = getMediaCollection(application);
    const mediaData = await mediaCollection.findOne(query);
    if (!mediaData) {
      throw IndiekitError.notFound(url);
    }

    return /** @type {Jf2MediaData} */ (mediaData);
  },

  /**
   * Delete media data
   * @param {IndiekitApplication} application - Application configuration
   * @param {string} url - URL of existing post
   * @returns {Promise<boolean>} Media data deleted
   */
  async delete(application, url) {
    debug(`Delete ${url}`);

    const query = { "properties.url": url };

    const mediaCollection = getMediaCollection(application);
    const result = await mediaCollection.deleteOne(query);
    if (result?.deletedCount === 1) {
      return true;
    }

    throw new Error("No media data to delete");
  },
};

/**
 * @import { FileProperties } from "./file.js"
 */
