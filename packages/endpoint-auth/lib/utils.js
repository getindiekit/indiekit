/**
 * Get request parameters from either query string or JSON body
 * @param {Request} request - Request
 * @returns {IndieAuthCodeRedemptionRequest} - Request parameters
 */
export const getRequestParameters = (request) => {
  return Object.entries(request.query).length === 0
    ? request.body
    : request.query;
};

/**
 * @import { Request } from "express"
 */
