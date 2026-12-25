#!/usr/bin/env node

import { existsSync, readdirSync } from "node:fs";
import { basename, dirname, extname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

import { getImageWidth } from "../lib/image-dimensions.ts";
import { MIN_ORIGINAL_WIDTH, RESPONSIVE_WIDTHS } from "../lib/responsive-srcset.ts";

const PUBLIC_DIR = fileURLToPath(new URL("../public", import.meta.url));
const PROJECTS_DIR = join(PUBLIC_DIR, "projects");
const CONCURRENCY = 4;
const AVIF_OPTIONS = { quality: 55, effort: 6, chromaSubsampling: "4:2:0" };

const force = process.argv.includes("--force");

function findAvifFiles(dir) {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter(
      (entry) => entry.isFile() && extname(entry.name).toLowerCase() === ".avif" && !/@\d+w\.avif$/i.test(entry.name),
    )
    .map((entry) => join(entry.parentPath, entry.name));
}

function toPublicPath(filePath) {
  return `/${relative(PUBLIC_DIR, filePath).split(sep).join("/")}`;
}

async function generateVariants(srcPath, widths) {
  const ext = extname(srcPath);
  const baseName = basename(srcPath, ext);
  const base = sharp(srcPath);
  let generated = 0;
  let skipped = 0;

  await Promise.all(
    widths.map(async (width) => {
      const variantPath = join(dirname(srcPath), `${baseName}@${width}w${ext}`);
      if (!force && existsSync(variantPath)) {
        skipped++;
        return;
      }
      await base.clone().resize({ width }).avif(AVIF_OPTIONS).toFile(variantPath);
      generated++;
      console.log(`  ${basename(srcPath)} -> @${width}w`);
    }),
  );
  return { generated, skipped };
}

async function mapLimit(items, limit, fn) {
  let index = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (index < items.length) {
      const item = items[index++];
      await fn(item);
    }
  });
  await Promise.all(workers);
}

async function main() {
  const files = findAvifFiles(PROJECTS_DIR);
  let generated = 0;
  let skipped = 0;
  let untouched = 0;
  const tasks = [];

  for (const file of files) {
    const originalWidth = getImageWidth(toPublicPath(file));
    if (!originalWidth || originalWidth <= MIN_ORIGINAL_WIDTH) {
      untouched++;
      continue;
    }
    const widths = RESPONSIVE_WIDTHS.filter((width) => width < originalWidth);
    if (widths.length) tasks.push({ file, widths });
  }

  await mapLimit(tasks, CONCURRENCY, async ({ file, widths }) => {
    const result = await generateVariants(file, widths);
    skipped += result.skipped;
    generated += result.generated;
  });

  console.log(
    `\nDone: ${generated} generated, ${skipped} skipped (already exist), ${untouched} untouched (<=${MIN_ORIGINAL_WIDTH}px)`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
