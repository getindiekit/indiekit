/**
 * Navigation item, as rendered
 * @typedef {IndiekitNavigationItem & {
 *   attributes?: Record<string, string>,
 * }} NavigationItem
 */

/**
 * Get navigation items
 * @param {IndiekitInstance} Indiekit - Indiekit instance
 * @param {Request} request - Request
 * @param {Response} response - Response
 * @returns {NavigationItem[]} Navigation items
 */
export const getNavigation = (Indiekit, request, response) => {
  const { database, endpoints } = Indiekit;

  // Default navigation items
  const isLoggedIn = Boolean(request.session?.access_token);

  /**
   * @type {NavigationItem[]}
   */
  let navigation = [
    isLoggedIn
      ? {
          href: "/session/logout",
          text: "session.logout.title",
        }
      : {
          href: "/session/login",
          text: "session.login.title",
        },
  ];

  if (isLoggedIn) {
    navigation.push({
      href: "/status",
      text: "status.title",
      secondary: true,
    });
  }

  // Add navigation items from endpoint plug-ins
  for (const endpoint of endpoints) {
    if (!endpoint.navigationItems) {
      continue;
    }

    const navigationItems = Array.isArray(endpoint.navigationItems)
      ? endpoint.navigationItems
      : [endpoint.navigationItems];
    navigation = [...navigationItems, ...navigation];
  }

  // Remove navigation items that require a database if no database configured
  if (!database) {
    navigation = navigation.filter((item) => !item.requiresDatabase);
  }

  // Translate text strings
  for (const item of navigation) {
    item.text = response.locals.__(item.text);
    item.attributes = {
      "aria-current": String(request.path.startsWith(item.href)),
    };
  }

  return navigation;
};

/**
 * @import { Request, Response } from "express"
 */
