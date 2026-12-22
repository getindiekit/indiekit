/**
 * Pad number with leading zeros
 * @param {number} number - Number
 * @param {number} length - Minimum length
 * @returns {string} Padded number
 */
export const pad = (number, length) => String(number).padStart(length, "0");

/**
 * Encode number in NewBase60, i.e. `57h`
 * @see {@link https://tantek.com/w/NewBase60}
 * @param {number} number - Non-negative integer
 * @returns {string} Encoded number
 */
export const toNewBase60 = (number) => {
  const digits = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ_abcdefghijkmnopqrstuvwxyz";
  let encoded = "";
  do {
    encoded = digits[number % 60] + encoded;
    number = Math.floor(number / 60);
  } while (number > 0);

  return encoded;
};
