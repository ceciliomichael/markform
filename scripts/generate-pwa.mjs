import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

async function files(directory, prefix) {
  const entries = await readdir(directory, { withFileTypes: true });
  const result = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    const url = prefix + "/" + entry.name;
    if (entry.isDirectory()) result.push(...(await files(path, url)));
    else if (entry.isFile() && !entry.name.endsWith(".map")) result.push(url);
  }
  return result;
}

const assets = [
  "/",
  "/manifest.webmanifest",
  "/favicon.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/maskable-512.png",
  "/icons/apple-touch-icon.png",
  "/llms.txt",
  "/llms-full.txt",
  ...(await files(".next/static", "/_next/static")),
].sort();
const buildId = await readFile(".next/BUILD_ID", "utf8");
const version = createHash("sha256")
  .update(buildId)
  .update(JSON.stringify(assets))
  .digest("hex")
  .slice(0, 20);
await writeFile(
  "public/pwa-assets.js",
  "self.MARKFORM_BUILD = " + JSON.stringify({ version, assets }) + ";\n",
);
console.log("Prepared Markform offline cache:", assets.length, "assets");
