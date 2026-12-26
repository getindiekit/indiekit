import { IndiekitError } from "@indiekit/error";

/**
 * Upload a file to the media endpoint
 * @param {string} endpoint - Media endpoint
 * @param {File} file - File
 * @returns {Promise<string>} URL of uploaded file
 */
export const uploadFile = async (endpoint, file) => {
  const body = new FormData();
  body.append("file", file);

  const response = await fetch(endpoint, {
    body,
    headers: { Accept: "application/json" },
    method: "POST",
  });

  if (!response.ok) {
    throw await IndiekitError.fromFetch(response);
  }

  const location = response.headers.get("location");
  if (!location) {
    throw new Error("No location for uploaded file");
  }

  return location;
};
