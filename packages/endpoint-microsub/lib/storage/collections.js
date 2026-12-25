/**
 * Database collections the endpoint keeps
 * @module storage/collections
 */
import { IndiekitError } from "@indiekit/error";

/**
 * Get a collection
 * @param {IndiekitApplication} application - Indiekit application
 * @param {string} name - Collection name
 * @returns {Collection} MongoDB collection
 * @throws {IndiekitError} If there is no database
 */
const getCollection = (application, name) => {
  const collection = application.collections.get(name);

  if (!collection) {
    throw IndiekitError.notImplemented("database", { cause: "database" });
  }

  return collection;
};

/**
 * Get the channels collection
 * @param {IndiekitApplication} application - Indiekit application
 * @returns {Collection} MongoDB collection
 */
export const getChannelsCollection = (application) =>
  getCollection(application, "microsub_channels");

/**
 * Get the timeline items collection
 * @param {IndiekitApplication} application - Indiekit application
 * @returns {Collection} MongoDB collection
 */
export const getItemsCollection = (application) =>
  getCollection(application, "microsub_items");
