import path from "node:path";
import process from "node:process";

import {
  CopyObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { IndiekitError } from "@indiekit/error";

/**
 * @type {{accessKey: string|undefined, secretKey: string|undefined, region: string, endpoint: string, bucket: string, acl: ObjectCannedACL}}
 */
const defaults = {
  accessKey: process.env.S3_ACCESS_KEY,
  secretKey: process.env.S3_SECRET_KEY,
  region: "",
  endpoint: "",
  bucket: "",
  acl: "public-read",
};

export default class S3Store {
  name = "S3 store";

  /**
   * @param {object} [options] - Plug-in options
   * @param {string} [options.accessKey] - Access key
   * @param {string} [options.secretKey] - Secret key
   * @param {string} [options.region] - Region name
   * @param {string} [options.endpoint] - Endpoint URL
   * @param {string} [options.bucket] - Bucket name
   * @param {ObjectCannedACL} [options.acl] - Access Control List (ACL) policy
   */
  constructor(options = {}) {
    this.options = { ...defaults, ...options };
  }

  /**
   * @returns {string[]} Environment variables used by this plug-in
   */
  get environment() {
    return ["S3_ACCESS_KEY", "S3_SECRET_KEY"];
  }

  /**
   * @returns {IndiekitStoreInfo} Store information
   */
  get info() {
    const { endpoint, bucket } = this.options;

    return {
      name: `${bucket} bucket`,
      uid: `${endpoint}/${bucket}`,
    };
  }

  /**
   * @returns {PromptObject[]} Set-up questions for `create-indiekit`
   */
  get prompts() {
    return [
      {
        type: "text",
        name: "region",
        message: "In which region is your S3-compatible storage located?",
      },
      {
        type: "text",
        name: "endpoint",
        message: "What is your S3-compatible endpoint?",
        validate: (value) =>
          URL.canParse(value) ||
          "Enter a valid URL, for example https://s3-example-us-west-1.amazonaws.com",
      },
      {
        type: "text",
        name: "bucket",
        message: "Which bucket do you want to save files in?",
      },
    ];
  }

  /**
   * Get S3 client interface
   * @returns {S3Client} S3 client interface
   */
  client() {
    const { accessKey, secretKey } = this.options;

    if (!accessKey) {
      throw IndiekitError.unauthorized(
        "No access key. Set the `accessKey` option or `S3_ACCESS_KEY`.",
      );
    }

    if (!secretKey) {
      throw IndiekitError.unauthorized(
        "No secret key. Set the `secretKey` option or `S3_SECRET_KEY`.",
      );
    }

    const client = new S3Client({
      credentials: {
        accessKeyId: accessKey,
        secretAccessKey: secretKey,
      },
      endpoint: this.options.endpoint,
      region: this.options.region,
    });

    return client;
  }

  /**
   * Check if file exists
   * @param {string} filePath - Path to file
   * @returns {Promise<boolean>} File exists
   */
  async fileExists(filePath) {
    try {
      const getCommand = new GetObjectCommand({
        Bucket: this.options.bucket,
        Key: filePath,
      });

      await this.client().send(getCommand);

      return true;
    } catch {
      return false;
    }
  }

  /**
   * Create file
   * @param {string} filePath - Path to file
   * @param {string} content - File content
   * @returns {Promise<string|false>} File created
   */
  async createFile(filePath, content) {
    const putCommand = new PutObjectCommand({
      ACL: this.options.acl,
      Bucket: this.options.bucket,
      Key: filePath,
      Body: content,
    });

    try {
      const fileExists = await this.fileExists(filePath);
      if (fileExists) {
        return false;
      }

      const { ETag } = await this.client().send(putCommand);

      // `false` tells a caller the file was already there and was left alone.
      // A put that returned no ETag stored nothing, which is a different
      // outcome and must not reach the caller as a file that already exists
      if (!ETag) {
        throw new Error(`No ETag returned for ${filePath}`);
      }

      const url = new URL(this.info.uid);
      url.pathname = path.join(url.pathname, filePath);

      return url.href;
    } catch (error) {
      throw IndiekitError.fromCaught(error, { plugin: this.name });
    }
  }

  /**
   * Read file
   * @param {string} filePath - Path to file
   * @returns {Promise<string>} File content
   */
  async readFile(filePath) {
    const getCommand = new GetObjectCommand({
      Bucket: this.options.bucket,
      Key: filePath,
    });

    try {
      const { Body } = await this.client().send(getCommand);

      if (!Body) {
        throw new Error(`No content returned for ${filePath}`);
      }

      return await Body.transformToString();
    } catch (error) {
      throw IndiekitError.fromCaught(error, { plugin: this.name });
    }
  }

  /**
   * Update file
   * @param {string} filePath - Path to file
   * @param {string} content - File content
   * @param {object} [options] - Options
   * @param {string} [options.newPath] - New path to file
   * @returns {Promise<string>} Updated file URL
   */
  async updateFile(filePath, content, options) {
    const putCommand = new PutObjectCommand({
      ACL: this.options.acl,
      Bucket: this.options.bucket,
      Key: filePath,
      Body: content,
    });

    try {
      const { ETag } = await this.client().send(putCommand);

      if (!ETag) {
        throw new Error(`No ETag returned for ${filePath}`);
      }

      if (options?.newPath) {
        const copyCommand = new CopyObjectCommand({
          Bucket: this.options.bucket,
          CopySource: path.join(this.options.bucket, filePath),
          Key: options.newPath,
        });

        const deleteCommand = new DeleteObjectCommand({
          Bucket: this.options.bucket,
          Key: filePath,
        });

        await this.client().send(copyCommand);
        await this.client().send(deleteCommand);
      }

      const updatedFilePath = options?.newPath || filePath;
      const url = new URL(this.info.uid);
      url.pathname = path.join(url.pathname, updatedFilePath);

      return url.href;
    } catch (error) {
      throw IndiekitError.fromCaught(error, { plugin: this.name });
    }
  }

  /**
   * Delete file
   * @param {string} filePath - Path to file
   * @returns {Promise<boolean>} File deleted
   */
  async deleteFile(filePath) {
    const deleteCommand = new DeleteObjectCommand({
      Bucket: this.options.bucket,
      Key: filePath,
    });

    try {
      await this.client().send(deleteCommand);

      return true;
    } catch (error) {
      throw IndiekitError.fromCaught(error, { plugin: this.name });
    }
  }

  /**
   * @param {IndiekitInstance} Indiekit - Indiekit instance
   */
  init(Indiekit) {
    Indiekit.addStore(this);
  }
}

/**
 * @import { ObjectCannedACL } from "@aws-sdk/client-s3"
 * @import { PromptObject } from "prompts"
 */
