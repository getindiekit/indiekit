declare module "http-compression" {
  import type { IncomingMessage, ServerResponse } from "node:http";
  import type { BrotliOptions, ZlibOptions } from "node:zlib";

  interface CompressionOptions {
    /** Don’t compress responses below this size (in bytes), defaults to 1024 */
    threshold?: number;
    /** Compression effort levels, default to 2 */
    level?: { brotli?: number; gzip?: number };
    /** Serve Brotli-compressed responses, or Brotli options */
    brotli?: boolean | BrotliOptions;
    /** Serve gzip-compressed responses, or gzip options */
    gzip?: boolean | ZlibOptions;
    /** Response MIME types to compress, defaults to text, JavaScript, JSON and XML */
    mimes?: RegExp;
  }

  export default function compression(
    options?: CompressionOptions,
  ): (
    request: Pick<IncomingMessage, "method" | "headers">,
    response: ServerResponse,
    next?: () => void,
  ) => void;
}
