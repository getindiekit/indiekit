import makeDebug from "debug";
import { MongoClient } from "mongodb";

const debug = makeDebug(`indiekit:adapter-mongodb:client`);

/**
 * Connect to MongoDB client
 * @param {string|false} [mongodbUrl] - MongoDB URL
 * @returns {Promise<{client?: MongoClient, error?: Error}|undefined>}
 *   MongoDB client, or the error that prevented connecting to it
 */
export const getMongodbClient = async (mongodbUrl) => {
  if (!mongodbUrl) {
    return;
  }

  let client;

  const connectTimeoutMS = 5000;
  try {
    debug(`Try creating MongoDB client`);
    client = new MongoClient(mongodbUrl, {
      connectTimeoutMS,
    });
  } catch (error_) {
    const error =
      error_ instanceof Error
        ? error_
        : new Error(String(error_), { cause: error_ });

    debug(
      `Could not create MongoDB client with %dms: %O`,
      connectTimeoutMS,
      error,
    );

    return { error };
  }

  try {
    debug(`Try connecting to MongoDB client`);
    await client.connect();
  } catch (error_) {
    const error =
      error_ instanceof Error
        ? error_
        : new Error(String(error_), { cause: error_ });

    debug(`Could not connect to MongoDB client: %O`, error);

    await client.close();
    return { error };
  }

  return { client };
};
