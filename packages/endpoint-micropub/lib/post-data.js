import { randomUUIDv7 } from "node:crypto";
import { isDeepStrictEqual } from "node:util";

import { IndiekitError } from "@indiekit/error";
import { getCanonicalUrl, getDate } from "@indiekit/util";
import makeDebug from "debug";

import { getSyndicateToProperty, normaliseProperties } from "./jf2.js";
import { getPostType } from "./post-type-discovery.js";
import * as updateMf2 from "./update.js";
import {
  getPostTemplateProperties,
  hasPathPropertyChanged,
  renderPath,
} from "./utils.js";

const debug = makeDebug("indiekit:endpoint-micropub:post-data");

/**
 * Get post type configuration, which must include a post path
 * @param {Record<string, IndiekitPostType>} postTypes - Publication post types
 * @param {string|null} type - Post type
 * @returns {IndiekitPostType & { post: { path: string, url?: string } }} Post type configuration
 */
const getTypeConfig = (postTypes, type) => {
  const typeConfig = type ? postTypes[type] : undefined;
  if (!typeConfig?.post?.path) {
    throw IndiekitError.notImplemented(String(type));
  }

  return /** @type {IndiekitPostType & { post: { path: string } }} */ (
    typeConfig
  );
};

/**
 * Get the posts collection
 * @param {IndiekitApplication} application - Application configuration
 * @returns {Collection} Posts collection
 * @throws {IndiekitError} If there is no database
 */
const getPostsCollection = (application) => {
  const collection = application?.collections?.get("posts");

  if (!collection) {
    throw IndiekitError.notImplemented("database", { cause: "database" });
  }

  return collection;
};

export const postData = {
  /**
   * Create post data
   * @param {IndiekitApplication} application - Application configuration
   * @param {IndiekitPublication} publication - Publication configuration
   * @param {Jf2Properties} properties - JF2 properties
   * @param {boolean} [isDraftMode] - Draft mode
   * @returns {Promise<Jf2PostData>} Post data
   */
  async create(application, publication, properties, isDraftMode = false) {
    debug(`Create %O`, { isDraftMode, properties });

    // Ignore any `uid` supplied by the client: a client-supplied value
    // would otherwise reach `postTypeCount.get()` via `renderPath()`,
    // below, before the real uid is assigned — skewing today's count for
    // this post type and letting a client influence another post's
    // numbering.
    delete properties.uid;

    const { timeZone } = application;
    const { me, postTypes, syndicationTargets } = publication;

    // Add syndication targets
    const syndicateTo = getSyndicateToProperty(properties, syndicationTargets);
    if (syndicateTo) {
      properties["mp-syndicate-to"] = syndicateTo;
    }

    // Normalise properties
    properties = normaliseProperties(publication, properties, timeZone);

    // Post type
    const type = getPostType(postTypes, properties);
    properties["post-type"] = type;

    // Get post type configuration
    const typeConfig = getTypeConfig(postTypes, type);

    // Post paths
    const path = await renderPath(
      typeConfig.post.path,
      properties,
      application,
      publication,
    );
    const url = await renderPath(
      typeConfig.post.url || typeConfig.post.path,
      properties,
      application,
      publication,
    );
    properties.url = getCanonicalUrl(url, me);

    // Post status
    // Draft mode: Only create post with a `draft` post-status
    properties["post-status"] = isDraftMode
      ? "draft"
      : properties["post-status"] || "published";

    // Add data to posts collection (or replace existing if present)
    const postsCollection = application?.collections?.get("posts");
    const query = { "properties.url": properties.url };

    // Keep `uid` stable when a post already exists at this URL: it is
    // meant to be a durable identifier for the post, so rotating it on
    // every update would invalidate identifiers already handed out once
    // something starts relying on it staying the same.
    const existing = await postsCollection?.findOne(query, {
      projection: { "properties.uid": 1 },
    });
    properties.uid = existing?.properties?.uid || randomUUIDv7();

    const data = { path, properties };

    if (postsCollection) {
      await postsCollection.replaceOne(query, data, { upsert: true });
    }

    return data;
  },

  /**
   * Read post data
   * @param {IndiekitApplication} application - Application configuration
   * @param {string} url - URL of existing post
   * @returns {Promise<Jf2PostData>} Post data
   */
  async read(application, url) {
    debug(`Read ${url}`);

    const query = { "properties.url": url };
    const postsCollection = getPostsCollection(application);
    const data = await postsCollection.findOne(query);
    if (!data) {
      throw IndiekitError.notFound(url);
    }

    return /** @type {Jf2PostData} */ (data);
  },

  /**
   * Update post data
   *
   * Add, delete or replace properties and/or replace property values
   * @param {IndiekitApplication} application - Application configuration
   * @param {IndiekitPublication} publication - Publication configuration
   * @param {string} url - URL of existing post
   * @param {MicropubUpdateOperation} operation - Requested operation(s)
   * @returns {Promise<Jf2PostData|undefined>} Post data
   */
  async update(application, publication, url, operation) {
    debug(`Update ${url} %O`, { operation });

    const { timeZone } = application;
    const { me, postTypes } = publication;
    const postsCollection = getPostsCollection(application);

    // Read properties
    let { path: _originalPath, properties } = await postData.read(
      application,
      url,
    );

    // Save incoming properties for later comparison
    let oldProperties = structuredClone(properties);

    // Add properties
    if (operation.add) {
      properties = updateMf2.addProperties(properties, operation.add);
    }

    // Replace property entries
    if (operation.replace) {
      properties = await updateMf2.replaceEntries(
        properties,
        operation.replace,
      );
    }

    // Remove properties and/or property entries
    if (operation.delete) {
      properties = Array.isArray(operation.delete)
        ? updateMf2.deleteProperties(properties, operation.delete)
        : updateMf2.deleteEntries(properties, operation.delete);
    }

    // Keep `uid` stable regardless of what the client asked to add, replace
    // or delete: it’s a durable identifier for this post, so an update
    // operation must never be able to reassign or drop it.
    properties.uid = oldProperties.uid;

    // Normalise properties
    properties = normaliseProperties(publication, properties, timeZone);
    oldProperties = normaliseProperties(publication, oldProperties, timeZone);

    // Post type
    const type = getPostType(postTypes, properties);
    const typeConfig = getTypeConfig(postTypes, type);
    properties["post-type"] = type;

    // Post paths. Only render them again if a property they use has changed,
    // so that an existing post doesn’t move because of a change to how path
    // tokens render, or to the number of posts published that day.
    let path = _originalPath;
    if (hasPathPropertyChanged(properties, oldProperties)) {
      path = await renderPath(
        typeConfig.post.path,
        properties,
        application,
        publication,
      );
      const updatedUrl = await renderPath(
        typeConfig.post.url || typeConfig.post.path,
        properties,
        application,
        publication,
      );
      properties.url = getCanonicalUrl(updatedUrl, me);
    } else {
      properties.url = oldProperties.url;
    }

    // Return if no changes to template properties detected
    const newProperties = getPostTemplateProperties(properties);
    oldProperties = getPostTemplateProperties(oldProperties);
    if (isDeepStrictEqual(newProperties, oldProperties)) {
      return;
    }

    // Add updated date
    properties.updated = getDate(timeZone);

    // Update data in posts collection
    const data = { _originalPath, path, properties };
    const query = { "properties.url": url };
    await postsCollection.replaceOne(query, data);

    return data;
  },

  /**
   * Delete post data
   *
   * Delete (most) properties, keeping a record of deleted for later retrieval
   * @param {IndiekitApplication} application - Application configuration
   * @param {IndiekitPublication} publication - Publication configuration
   * @param {string} url - URL of existing post
   * @returns {Promise<Jf2PostData>} Post data
   */
  async delete(application, publication, url) {
    debug(`Delete ${url}`);

    const { timeZone } = application;
    const { postTypes } = publication;
    const postsCollection = getPostsCollection(application);

    // Read path and properties
    const { path, properties } = await postData.read(application, url);

    // Make a copy of existing properties
    const _deletedProperties = structuredClone(properties);

    // Delete all properties, except those that identify the post
    for (const key in _deletedProperties) {
      if (
        !["post-type", "published", "slug", "type", "uid", "url"].includes(key)
      ) {
        delete properties[key];
      }
    }

    // Add deleted date
    properties.deleted = getDate(timeZone);

    // Check post type is configured
    getTypeConfig(postTypes, properties["post-type"]);

    // Update data in posts collection. Keep the post’s path, as rendering it
    // again could give a different one, i.e. without the deleted `channel`.
    const data = { path, properties, _deletedProperties };
    const query = { "properties.url": url };
    await postsCollection.replaceOne(query, data);

    return data;
  },

  /**
   * Undelete post data
   *
   * Restore previously deleted properties
   * @param {IndiekitApplication} application - Application configuration
   * @param {IndiekitPublication} publication - Publication configuration
   * @param {string} url - URL of existing post
   * @param {boolean} [isDraftMode] - Draft mode
   * @returns {Promise<Jf2PostData>} Post data
   */
  async undelete(application, publication, url, isDraftMode) {
    debug(`Undelete ${url} %O`, { isDraftMode });

    const { postTypes } = publication;
    const postsCollection = getPostsCollection(application);

    // Read path and deleted properties
    const { path, _deletedProperties } = await postData.read(application, url);

    // Only a deleted post can be undeleted
    if (!_deletedProperties) {
      throw IndiekitError.badRequest(url, { cause: "notDeleted" });
    }

    // Restore previously deleted properties
    const properties = _deletedProperties;

    // Check post type is configured
    getTypeConfig(postTypes, properties["post-type"]);

    // Post status
    // Draft mode: Only restore post with a `draft` post-status
    properties["post-status"] = isDraftMode
      ? "draft"
      : properties["post-status"] || "published";

    // Update data in posts collection
    const data = { path, properties };
    const query = { "properties.url": url };
    await postsCollection.replaceOne(query, data);

    return data;
  },
};
