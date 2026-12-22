/**
 * Pad number with leading zeros
 * @param {number} number - Number
 * @param {number} length - Minimum length
 * @returns {string} Padded number
 */
export const pad = (number, length) => String(number).padStart(length, "0");
