import plur from "plur";

/**
 * Get paths and URLs for configured post types
 * @param {Map<string, Partial<IndiekitPostType>>} postTypes - Post type configuration
 * @returns {Record<string, Partial<IndiekitPostType>>} Updated post type configuration
 */
export const getPostTypes = (postTypes) => {
  /**
   * @type {Record<string, Partial<IndiekitPostType>>}
   */
  const presetPostTypes = {};

  for (const type of postTypes.keys()) {
    const collection = plur(type);

    if (type === "page") {
      // A page has no date; an index file in its own directory is served at
      // its URL without a permalink setting
      presetPostTypes.page = {
        ...postTypes.get("page"),
        post: {
          path: "{slug}/index.md",
          url: "{slug}",
        },
        media: {
          path: "media/pages/{filename}",
        },
      };
    } else if (type === "article") {
      presetPostTypes.article = {
        ...postTypes.get("article"),
        post: {
          path: "_posts/{yyyy}-{MM}-{dd}-{slug}.md",
          url: "{yyyy}/{MM}/{dd}/{slug}",
        },
        media: {
          path: "media/{yyyy}/{MM}/{dd}/{filename}",
        },
      };
    } else {
      /* eslint-disable unicorn/no-incorrect-template-string-interpolation */
      presetPostTypes[type] = {
        ...postTypes.get(type),
        post: {
          path: `_${collection}/{yyyy}-{MM}-{dd}-{slug}.md`,
          url: `${collection}/{yyyy}/{MM}/{dd}/{slug}`,
        },
        media: {
          path: `media/${collection}/{yyyy}/{MM}/{dd}/{filename}`,
        },
      };
    }
  }

  return presetPostTypes;
};
