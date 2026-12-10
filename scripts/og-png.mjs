// Next's static export writes the link-preview images as extensionless "opengraph-image" files, which static hosts
// serve without an image type. Rename them to .png and point the pages (and their RSC payloads) at the new names.
import { readdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const walk = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));
const files = walk("out").filter((f) => !f.includes("/_next/"));
let images = 0;
for (const f of files.filter((f) => f.endsWith("/opengraph-image"))) { renameSync(f, `${f}.png`); images++; }
for (const f of files.filter((f) => f.endsWith(".html") || f.endsWith(".txt"))) {
  const s = readFileSync(f, "utf8");
  if (s.includes("opengraph-image?")) writeFileSync(f, s.replaceAll("opengraph-image?", "opengraph-image.png?"));
}
if (images === 0) throw new Error("no opengraph-image files found in out/");
console.log(`og-png: ${images} preview images renamed`);
