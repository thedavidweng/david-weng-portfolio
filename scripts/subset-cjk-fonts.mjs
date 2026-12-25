import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";

import subsetFont from "subset-font";

const ROOT = process.cwd();
const SCAN_DIRS = ["src", "content", "lib", "tests"];
const SCAN_EXTENSIONS = new Set([".ts", ".tsx", ".md"]);
const FULL_DIR = join(ROOT, "assets/fonts/full");
const OUTPUT_DIR = join(ROOT, "assets/fonts");

const NOTO_FONTS = [
  "noto-sans-sc-chinese-simplified-400-normal.woff2",
  "noto-sans-sc-chinese-simplified-700-normal.woff2",
  "noto-sans-sc-chinese-simplified-900-normal.woff2",
];

const CJK_RE = /[\u3400-\u4dbf\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/g;
const BASE_CHARS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789" +
  " .,;:!?\"'()[]{}<>/@#%&*+-=_~`|\\" +
  "·—…、。，；：？！「」『』（）【】《》〈〉“”‘’";

function collectText() {
  const chars = new Set(BASE_CHARS.split(""));

  for (const dir of SCAN_DIRS) {
    const absoluteDir = join(ROOT, dir);
    let entries;
    try {
      entries = readdirSync(absoluteDir, { recursive: true, withFileTypes: true });
    } catch {
      continue;
    }

    for (const entry of entries) {
      if (!entry.isFile() || !SCAN_EXTENSIONS.has(entry.name.slice(entry.name.lastIndexOf(".")))) continue;
      if (
        relative(absoluteDir, entry.parentPath)
          .split(/[\\/]/)
          .some((part) => ["node_modules", "dist", ".git"].includes(part))
      )
        continue;
      const source = readFileSync(join(entry.parentPath, entry.name), "utf8");
      for (const match of source.matchAll(CJK_RE)) chars.add(match[0]);
    }
  }

  return [...chars].join("");
}

async function subsetFontFile(name, text) {
  const inputPath = join(FULL_DIR, name);
  const outputPath = join(OUTPUT_DIR, name);
  const input = readFileSync(inputPath);
  const output = await subsetFont(input, text, { targetFormat: "woff2" });
  if (!existsSync(outputPath) || Buffer.compare(output, readFileSync(outputPath)) !== 0)
    writeFileSync(outputPath, output);
  return `  ${relative(ROOT, outputPath)}  ${(input.length / 1024).toFixed(0)}KB → ${(output.length / 1024).toFixed(0)}KB  (${text.length} code points)`;
}

async function subsetFontInWorker(name, text) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: { name, text } });
    worker.on("message", (message) => (message.error ? reject(new Error(message.error)) : resolve(message.output)));
    worker.on("error", reject);
  });
}

if (!isMainThread) {
  subsetFontFile(workerData.name, workerData.text).then(
    (output) => parentPort.postMessage({ output }, []),
    (error) => parentPort.postMessage({ error: error?.message ?? String(error) }, []),
  );
} else {
  const text = collectText();
  console.log(`Subsetting Noto Sans SC using ${text.length} code points from ${SCAN_DIRS.join(", ")}`);
  const messages = await Promise.all(NOTO_FONTS.map((name) => subsetFontInWorker(name, text)));
  messages.forEach((message) => console.log(message));
}
