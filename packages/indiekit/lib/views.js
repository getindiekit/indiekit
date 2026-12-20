import path from "node:path";

/**
 * Get list of directories containing view templates
 * @param {IndiekitInstance} Indiekit - Indiekit instance
 * @returns {string[]} Directories containing view templates
 */
export const views = (Indiekit) => {
  // Application views
  const views = [path.join(import.meta.dirname, "../views")];

  // Plug-in views
  for (const plugin of Indiekit.installedPlugins) {
    if (plugin.filePath) {
      views.push(
        path.join(plugin.filePath, "includes"),
        path.join(plugin.filePath, "views"),
      );
    }
  }

  return views;
};
