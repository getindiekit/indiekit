/**
 * Get values submitted by tag input
 * @param {string} value - Entered tags
 * @returns {Array<unknown>} Submitted values
 */
const getSubmittedValues = (value) => {
  try {
    // Entered using progressively enhanced tag input, for example:
    // `["foo", "bar"]`
    const values = JSON.parse(value);
    return Array.isArray(values) ? values : [value];
  } catch {
    // Entered using comma separated values, for example:
    // `foo, bar`
    return [value];
  }
};

export const tagInputSanitizer = {
  /**
   * Get tags entered as JSON or as comma-separated values
   * @param {string} value - Entered tags
   * @returns {string[]} Tags
   */
  customSanitizer: (value) => {
    // A comma separates tags however they were entered: pasting `foo, bar` into
    // the enhanced tag input submits it as a single tag
    const tags = getSubmittedValues(value)
      .flatMap((tag) => String(tag).split(","))
      .map((tag) => tag.trim())
      .filter((tag) => tag !== "");

    // Remove duplicate values
    return [...new Set(tags)];
  },
};
