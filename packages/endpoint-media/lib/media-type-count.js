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
      console.info(
        "See https://getindiekit.com/configuration/application/#mongodburl",
      );

      return;
    }

    // Media type
    const mediaType = properties["media-type"];

    // The day the other date tokens render, so `{n}` counts the same day the
    // path says the file belongs to.
    const { start, end } = getDayRange(properties.published, timeZone);

    // Published dates are stored as strings, so convert them to compare.
    // Dates that can’t be converted aren’t counted.
    const published = {
      $convert: {
        input: "$properties.published",
        to: "date",
        // eslint-disable-next-line unicorn/no-null -- MongoDB needs null
        onError: null,
      },
    };

    return mediaCollection.countDocuments({
      "properties.media-type": mediaType,
      $expr: {
        $and: [{ $gte: [published, start] }, { $lt: [published, end] }],
      },
      // Don’t count the media being updated
      ...(properties.uid && {
        "properties.uid": { $ne: properties.uid },
      }),
      ...(properties.url && {
        "properties.url": { $ne: properties.url },
      }),
    });
  },
};
