import path from "node:path";

import { jf2ToMf2 } from "@indiekit/endpoint-micropub/lib/mf2.js";
import { checkScope } from "@indiekit/endpoint-micropub/lib/scope.js";
import { IndiekitError } from "@indiekit/error";
import { formatLocalToZonedDate, sanitise } from "@indiekit/util";
import { validationResult } from "express-validator";

import { endpoint } from "../endpoint.js";
import { getLocationProperty } from "../utils.js";

export const formController = {
  /**
   * Get post to create/update
   * @param {Request} request - Express request
   * @param {Response} response - Express response
   * @returns {Promise<void>}
   */
  async get(request, response) {
    const { action, postsPath, postType, name, scope } = response.locals;

    if (scope && checkScope(scope, action)) {
      return response.render("post-form", {
        back:
          action === "create"
            ? {
                href: `${path.join(postsPath, "new")}?type=${postType}`,
                text: response.locals.__(`posts.form.back`),
              }
            : {
                href: path.dirname(request.baseUrl + request.path),
              },
        title: response.locals.__(
          `posts.${action}.title`,
          name.toLowerCase().replace("rsvp", "RSVP"),
        ),
      });
    }

    response.redirect(postsPath);
  },

  /**
   * Post to Micropub endpoint
   * @param {Request} request - Express request
   * @param {Response} response - Express response
   * @returns {Promise<void>}
   */
  async post(request, response) {
    const { micropubEndpoint, timeZone } = request.app.locals.application;
    const { accessToken, action, geo, name, properties, showAdvancedOptions } =
      response.locals;

    const errors = validationResult(request);
    if (!errors.isEmpty()) {
      const mappedErrors = errors.mapped();

      return response.status(422).render("post-form", {
        title: response.locals.__(
          `posts.${action}.title`,
          name.toLowerCase().replace("rsvp", "RSVP"),
        ),
        errors: mappedErrors,
        // Don’t hide publication date error inside closed advanced options
        showAdvancedOptions:
          showAdvancedOptions || Boolean(mappedErrors.published),
      });
    }

    try {
      const values = request.body;
      if (values["publication-date"] === "now" || !values.published) {
        // Remove empty local date value and let server set date. A request
        // that sends no date at all is treated the same way: `Temporal` throws
        // on an absent or empty value, which would be a 500 rather than a post
        delete values.published;
      } else {
        // Add timezone designator to local date value
        values.published = formatLocalToZonedDate(values.published, timeZone);
      }

      // Convert media values object to Array
      for (const key of ["audio", "photo", "video"]) {
        if (Object.hasOwn(values, key)) {
          values[key] = Object.values(values[key]);
        }
      }

      // Derive location from location and/or geo values. If existing geo value was
      // removed, location will be empty.
      if (geo || values.geo || values.location) {
        values.location = getLocationProperty(values);
      }

      // Delete non-MF2 properties
      // @todo Use `properties` for field names whose values should be submitted
      delete values["all-day"];
      delete values.geo;
      delete values.postType;
      delete values["publication-date"];

      // Easy MDE appends `image` value to formData for last image uploaded
      delete values.image;

      // Empty values are removed below, so note any that need to be deleted
      const names = Object.keys(values);
      const sanitisedValues = sanitise(values);
      const deletions = names.filter(
        (name) =>
          !Object.hasOwn(sanitisedValues, name) &&
          Object.hasOwn(properties, name),
      );

      const mf2 = jf2ToMf2({ properties: sanitisedValues });

      const jsonBody =
        action === "update"
          ? {
              action,
              url: properties.url,
              replace: mf2.properties,
              ...(deletions.length > 0 && { delete: deletions }),
            }
          : mf2;

      const micropubResponse = await endpoint.post(
        micropubEndpoint,
        accessToken,
        jsonBody,
      );
      const message = encodeURIComponent(
        micropubResponse.success_description || "",
      );

      response.redirect(`${request.baseUrl}?success=${message}`);
    } catch (error) {
      response.status(error instanceof IndiekitError ? error.status : 500);
      response.render("post-form", {
        title: response.locals.__(
          `posts.${action}.title`,
          name.toLowerCase().replace("rsvp", "RSVP"),
        ),
        error,
      });
    }
  },
};

/**
 * @import { Request, Response } from "express"
 */
