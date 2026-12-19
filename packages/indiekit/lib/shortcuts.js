import { withBasePath } from "./utils.js";

/**
 * Shortcut item, as rendered
 * @typedef {Pick<IndiekitShortcutItem, "name"|"url"> &
 *   Partial<Pick<IndiekitShortcutItem, "iconName"|"requiresDatabase">> & {
 *     icons?: Array<{src: string, sizes: string}>,
 *   }} ShortcutItem
 */

/**
 * Get shortcuts
 * @param {IndiekitInstance} Indiekit - Indiekit instance
 * @param {Response} response - Response
 * @param {string} [basePath] - Path Indiekit is served from, i.e. `/indiekit`
 * @returns {ShortcutItem[]} Shortcuts
 */
export const getShortcuts = (Indiekit, response, basePath = "") => {
  const { database, endpoints } = Indiekit;

  /**
   * Default shortcut items
   * @type {ShortcutItem[]}
   */
  let shortcuts = [];

  // Add shortcut items from endpoint plug-ins
  for (const endpoint of endpoints) {
    if (!endpoint.shortcutItems) {
      continue;
    }

    const shortcutItems = Array.isArray(endpoint.shortcutItems)
      ? endpoint.shortcutItems
      : [endpoint.shortcutItems];
    shortcuts = [...shortcutItems, ...shortcuts];
  }

  // Remove shortcut items that require a database if no database configured
  if (!database) {
    shortcuts = shortcuts.filter((item) => !item.requiresDatabase);
  }

  for (const item of shortcuts) {
    // Resolve URL within path Indiekit is served from
    item.url = withBasePath(item.url, basePath);

    // Translate text strings
    item.name = response.locals.__(item.name);

    // Add shortcut icon
    if (item.iconName) {
      item.icons = [
        {
          src: withBasePath(
            `/assets/shortcut-icon-96-${item.iconName}.png`,
            basePath,
          ),
          sizes: "96x96",
        },
      ];
      delete item.iconName;
    }

    // Remove database requirement check
    delete item.requiresDatabase;
  }

  return shortcuts;
};

/**
 * @import { Response } from "express"
 */
