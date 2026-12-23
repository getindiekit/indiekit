/**
 * Cache of language name formatters, keyed by display locale
 * @type {Record<string, Intl.DisplayNames>}
 */
const formatters = Object.create(null);

/**
 * Options for displaying a language name
 * @typedef {object} LanguageNameOptions
 * @property {boolean} [capitalize] - Capitalize name, for use on its own
 * @property {string} [locale] - Locale to display the name in
 */

/**
 * Get a language name
 *
 * Names are written as they would be within a sentence, which in many
 * languages is without a capital letter. Locale defaults to that of the
 * interface.
 * @this {{ctx?: {locale?: string}}|void}
 * @param {string} code - Language tag, i.e. `de` or `pt-BR`
 * @param {LanguageNameOptions} [options] - Options
 * @returns {string} Language name, or empty string if code is invalid
 * @example {{ "de" | languageName }} => German
 * @example {{ "de" | languageName({ locale: "fr" }) }} => allemand
 * @example {{ "de" | languageName({ locale: "fr", capitalize: true }) }} => Allemand
 */
export function languageName(code, options = {}) {
  // Nunjucks calls filters with its context as `this`
  // eslint-disable-next-line unicorn/no-this-outside-of-class
  const { capitalize, locale = this?.ctx?.locale ?? "en" } = options;

  try {
    const formatter = (formatters[locale] ??= new Intl.DisplayNames([locale], {
      type: "language",
      fallback: "none",
    }));
    const name = formatter.of(code) ?? "";

    return capitalize
      ? name.charAt(0).toLocaleUpperCase(locale) + name.slice(1)
      : name;
  } catch {
    return "";
  }
}
