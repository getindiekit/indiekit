import { getDayRange } from "@indiekit/util";

export const postTypeCount = {
  /**
   * Count the number of posts of a given type
   * @param {Collection|undefined} postsCollection - Posts database collection
   * @param {Jf2Properties} properties - JF2 properties
   * @param {string} timeZone - Time zone setting
   * @returns {Promise<number|undefined>} Post count
   */
  async get(postsCollection, properties, timeZone) {
    if (!postsCollection) {
      console.warn("No database configuration provided");
      console.info(
        "See https://getindiekit.com/configuration/application/#mongodburl",
      );

      return;
    }

    // Post type
    const postType = properties["post-type"];

    // The day the other date tokens render, so `{n}` counts the same day the
    // path says the post belongs to.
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

    return postsCollection.countDocuments({
      "properties.post-type": postType,
      $expr: {
        $and: [{ $gte: [published, start] }, { $lt: [published, end] }],
      },
      // Don’t count the post being updated
      ...(properties.uid && {
        "properties.uid": { $ne: properties.uid },
      }),
      ...(properties.url && {
        "properties.url": { $ne: properties.url },
      }),
    });
  },
};
