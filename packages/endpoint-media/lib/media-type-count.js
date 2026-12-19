export const mediaTypeCount = {
  /**
   * Count the number of media of a given type
   * @param {Collection|undefined} mediaCollection - Media database collection
   * @param {Jf2Properties} properties - Media properties
   * @returns {Promise<number|undefined>} Media count
   */
  async get(mediaCollection, properties) {
    if (!mediaCollection) {
      console.warn("No database configuration provided");
      console.info(
        "See https://getindiekit.com/configuration/application/#mongodburl",
      );

      return;
    }

    // Media type
    const mediaType = properties["media-type"];
    const startDate = new Date(new Date(properties.published).toDateString());
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 1);
    const response = await mediaCollection
      .aggregate([
        {
          $addFields: {
            convertedDate: {
              $toDate: "$properties.published",
            },
          },
        },
        {
          $match: {
            "properties.media-type": mediaType,
            convertedDate: {
              $gte: startDate,
              $lt: endDate,
            },
            // Don’t count the media being updated
            ...(properties.uid && {
              "properties.uid": { $ne: properties.uid },
            }),
            ...(properties.url && {
              "properties.url": { $ne: properties.url },
            }),
          },
        },
      ])
      .toArray();
    return response.length;
  },
};
