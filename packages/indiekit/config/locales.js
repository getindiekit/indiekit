export const locales = new Set([
  "de",
  "en",
  "en-GB",
  "es",
  "es-419",
  "fr",
  "hi",
  "id",
  "it",
  "nl",
  "pl",
  "pt",
  "pt-PT",
  "sr",
  "sv",
  "zh-Hans-CN",
]);

/**
 * Locales that use another locale’s translations, as those are written for (or
 * are the closest we have to) that region
 */
export const localeAliases = new Map([
  ["en-US", "en"],
  ["es-ES", "es"],
  ["pt-BR", "pt"],
  ["zh-CN", "zh-Hans-CN"],
]);

/**
 * Locales to use for regions that don’t have their own translations
 */
export const localeFallbacks = {
  "de-*": "de",
  "en-*": "en-GB",
  "es-*": "es-419",
  "fr-*": "fr",
  "hi-*": "hi",
  "id-*": "id",
  "it-*": "it",
  "nl-*": "nl",
  "pl-*": "pl",
  "pt-*": "pt-PT",
  "sr-*": "sr",
  "sv-*": "sv",
};
