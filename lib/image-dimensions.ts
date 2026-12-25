import { closeSync, openSync, readFileSync, readSync } from "node:fs";
import { join } from "node:path";

import { imageSize } from "image-size";

const cache = new Map<string, number | undefined>();

const PUBLIC_DIR = join(process.cwd(), "public");

/**
 * Returns the pixel width of an image stored under `public/`.
 * Caches results per path for the duration of the build.
 * Returns `undefined` if the file cannot be read or parsed.
 */
export function getImageWidth(publicPath: string): number | undefined {
  if (!publicPath) return undefined;
  if (cache.has(publicPath)) return cache.get(publicPath);

  try {
    const filePath = join(PUBLIC_DIR, publicPath);
    const descriptor = openSync(filePath, "r");
    const buffer = Buffer.alloc(64 * 1024);
    let bytesRead: number;
    try {
      bytesRead = readSync(descriptor, buffer, 0, buffer.length, 0);
    } finally {
      closeSync(descriptor);
    }
    let width: number;
    try {
      width = imageSize(buffer.subarray(0, bytesRead)).width;
    } catch {
      width = imageSize(readFileSync(filePath)).width;
    }
    cache.set(publicPath, width);
    return width;
  } catch {
    cache.set(publicPath, undefined);
    return undefined;
  }
}
