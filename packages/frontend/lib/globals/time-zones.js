/**
 * Get IANA time zone names, for example to suggest in a time zone input
 * @returns {string[]} Time zone names, including `UTC`
 */
export const timeZones = () =>
  [...new Set([...Intl.supportedValuesOf("timeZone"), "UTC"])].toSorted(
    (a, b) => a.localeCompare(b, "en"),
  );
