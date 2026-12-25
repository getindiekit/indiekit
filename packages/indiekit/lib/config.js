import { cosmiconfig } from "cosmiconfig";
import deepmerge from "deepmerge";

import { defaultConfig } from "../config/defaults.js";

/**
 * Get user configuration values from package.json or configuration file
 * @access private
 * @param {string} [configFilePath] - Explicity declared configuration file path
 * @returns {Promise<IndiekitConfig>} User configuration
 * @see {@link https://github.com/cosmiconfig/cosmiconfig#readme}
 */
async function _getUserConfig(configFilePath) {
  const explorer = await cosmiconfig("indiekit");
  const result = await (configFilePath
    ? explorer.load(configFilePath)
    : explorer.search());

  if (!result) {
    throw new Error("No Indiekit configuration found");
  }

  return result.config;
}

/**
 * Remove undefined values from configuration, so that they don’t replace
 * default values (for example, `themeColor: process.env.THEME_COLOR` where
 * the environment variable isn’t set). Only plain objects are changed; arrays
 * and class instances (such as plug-ins) are returned as they are.
 * @template T
 * @param {T} value - Configuration value
 * @returns {T} Configuration value without undefined properties
 */
export const _withoutUndefined = (value) =>
  value?.constructor === Object
    ? /** @type {T} */ (
        Object.fromEntries(
          Object.entries(value)
            .filter(([, entry]) => entry !== undefined)
            .map(([key, entry]) => [key, _withoutUndefined(entry)]),
        )
      )
    : value;

/**
 * Check locale setting is a single, valid language tag
 * @param {string} locale - Locale setting
 * @returns {boolean} Locale setting is valid
 */
export const _isValidLocale = (locale) => {
  try {
    return Intl.getCanonicalLocales(locale).length === 1;
  } catch {
    return false;
  }
};

/**
 * Check time zone setting is `client`, `server` or a valid IANA time zone
 * @param {string} timeZone - Time zone setting
 * @returns {boolean} Time zone setting is valid
 */
export const _isValidTimeZone = (timeZone) => {
  if (timeZone === "client" || timeZone === "server") {
    return true;
  }

  try {
    new Intl.DateTimeFormat("en", { timeZone });
    return true;
  } catch {
    return false;
  }
};

/**
 * Get configuration derived from user and default values
 * @param {object} options - Options
 * @param {IndiekitConfig} [options.config] - Configuration object
 * @param {string} [options.configFilePath] - Configuration file path
 * @returns {Promise<IndiekitResolvedConfig>} Combined configuration
 */
export async function getIndiekitConfig(options) {
  const { config, configFilePath } = options;
  const userConfig = config || (await _getUserConfig(configFilePath));
  const mergedConfig = deepmerge(defaultConfig, _withoutUndefined(userConfig));

  // Arrays are concatenated, so a default plug-in may be listed twice
  mergedConfig.plugins = [...new Set(mergedConfig.plugins)];

  const { locale, timeZone } = mergedConfig.application;

  if (locale !== undefined && !_isValidLocale(locale)) {
    throw new Error(
      `Invalid locale setting: ${JSON.stringify(locale)}. Use a language tag, for example "en-GB".`,
    );
  }

  // Publication’s locale defaults to the application’s, then English
  mergedConfig.publication.locale ??= locale ?? "en";
  if (!_isValidLocale(mergedConfig.publication.locale)) {
    throw new Error(
      `Invalid publication locale setting: ${JSON.stringify(mergedConfig.publication.locale)}. Use a language tag, for example "en-GB".`,
    );
  }

  if (!_isValidTimeZone(timeZone)) {
    throw new Error(
      `Invalid time zone setting: ${JSON.stringify(timeZone)}. Use "client", "server" or an IANA time zone name, for example "Europe/London".`,
    );
  }

  return mergedConfig;
}
