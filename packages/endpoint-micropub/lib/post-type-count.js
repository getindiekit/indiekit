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
      console.info("See https://getindiekit.com/plugins/adapters/");

      return;
    }

    // Post type
    const postType = properties["post-type"];

    // The day the other date tokens render, so `{n}` counts the same day the
    // path says the post belongs to.
    const { start, end } = getDayRange(properties.published, timeZone);

    return postsCollection.countInDateRange({
      path: "properties.published",
      start,
      end,
      filter: {
        "properties.post-type": postType,
        // Don’t count the post being updated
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
