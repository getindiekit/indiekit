import { IndiekitError } from "@indiekit/error";
import makeDebug from "debug";

import { getPostTemplateProperties } from "./utils.js";

const debug = makeDebug("indiekit:endpoint-micropub:post-content");

export const postContent = {
  /**
   * Create post
   * @param {IndiekitPublication} publication - Publication configuration
   * @param {Jf2PostData} postData - Post data
   * @returns {Promise<MicropubActionResponse>} Response data
   */
  async create(publication, postData) {
    debug(`Create %O`, { postData });

    const { postTemplate, store, storeMessageTemplate } = publication;
    const { path, properties } = postData;
    const metadata = {
      action: "create",
      result: "created",
      fileType: "post",
      postType: properties["post-type"],
    };
    const templateProperties = getPostTemplateProperties(properties);
    const content = await postTemplate(templateProperties);
    const message = storeMessageTemplate(metadata);

    // A store returns `false` rather than overwriting a file that already
    // exists, so report the refusal instead of a creation that didn’t happen
    if (!(await store.createFile(path, content, { message }))) {
      throw IndiekitError.badRequest(properties.url, { cause: "fileExists" });
    }

    return {
      location: properties.url,
      status: 202,
      json: {
        success: "create_pending",
        success_description: `Post will be created at ${properties.url}`,
      },
    };
  },

  /**
   * Update post
   * @param {IndiekitPublication} publication - Publication configuration
   * @param {Jf2PostData} postData - Post data
   * @param {string} url - Files attached to request
   * @returns {Promise<MicropubActionResponse>} Response data
   */
  async update(publication, postData, url) {
    debug(`Update ${url} %O`, { postData });

    const { postTemplate, store, storeMessageTemplate } = publication;
    const { _originalPath, path, properties } = postData;
    const metadata = {
      action: "update",
      result: "updated",
      fileType: "post",
      postType: properties["post-type"],
    };
    const templateProperties = getPostTemplateProperties(properties);
    const content = await postTemplate(templateProperties);
    const message = storeMessageTemplate(metadata);
    const hasUpdatedUrl = url !== properties.url;

    _originalPath && _originalPath !== path
      ? await store.updateFile(_originalPath, content, {
          message,
          newPath: path,
        })
      : await store.updateFile(path, content, { message });

    delete postData._originalPath;

    return {
      location: properties.url,
      status: hasUpdatedUrl ? 201 : 200,
      json: {
        success: "update",
        success_description: hasUpdatedUrl
          ? `Post updated and moved to ${properties.url}`
          : `Post updated at ${url}`,
      },
    };
  },

  /**
   * Delete post
   * @param {IndiekitPublication} publication - Publication configuration
   * @param {Jf2PostData} postData - Post data
   * @returns {Promise<MicropubActionResponse>} Response data
   */
  async delete(publication, postData) {
    debug(`Delete %O`, { postData });

    const { store, storeMessageTemplate } = publication;
    const { path, properties } = postData;
    const metadata = {
      action: "delete",
      result: "deleted",
      fileType: "post",
      postType: properties["post-type"],
    };
    const message = storeMessageTemplate(metadata);

    await store.deleteFile(path, { message });

    return {
      status: 200,
      json: {
        success: "delete",
        success_description: `Post deleted from ${properties.url}`,
      },
    };
  },

  /**
   * Undelete post
   * @param {IndiekitPublication} publication - Publication configuration
   * @param {Jf2PostData} postData - Post data
   * @returns {Promise<MicropubActionResponse>} Response data
   */
  async undelete(publication, postData) {
    debug(`Undelete %O`, { postData });

    const { postTemplate, store, storeMessageTemplate } = publication;
    const { path, properties } = postData;
    const metadata = {
      action: "undelete",
      result: "undeleted",
      fileType: "post",
      postType: properties["post-type"],
    };
    const templateProperties = getPostTemplateProperties(properties);
    const content = await postTemplate(templateProperties);
    const message = storeMessageTemplate(metadata);

    if (!(await store.createFile(path, content, { message }))) {
      throw IndiekitError.badRequest(properties.url, { cause: "fileExists" });
    }

    return {
      location: properties.url,
      status: 200,
      json: {
        success: "delete_undelete",
        success_description: `Post restored to ${properties.url}`,
      },
    };
  },
};
