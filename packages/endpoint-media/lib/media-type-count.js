import { getDayRange } from "@indiekit/util";

export const mediaTypeCount = {
  /**
   * Count the number of media of a given type
   * @param {Collection|undefined} mediaCollection - Media database collection
   * @param {Jf2Properties} properties - Media properties
   * @param {string} timeZone - Time zone setting
   * @returns {Promise<number|undefined>} Media count
   */
  async get(mediaCollection, properties, timeZone) {
    if (!mediaCollection) {
      console.warn("No database configuration provided");
      console.info("See https://getindiekit.com/plugins/adapters/");

      return;
    }

    // Media type
    const mediaType = properties["media-type"];

    // The day the other date tokens render, so `{n}` counts the same day the
    // path says the file belongs to.
    const { start, end } = getDayRange(properties.published, timeZone);

    return mediaCollection.countInDateRange({
      path: "properties.published",
      start,
      end,
      filter: {
        "properties.media-type": mediaType,
        // Don’t count the media being updated
        ...(properties.uid && {
          "properties.uid": { $ne: properties.uid },
        }),
        ...(properties.url && {
          "properties.url": { $ne: properties.url },
        }),
      },
    });
  },
};
