// Losslessly shrink JPEGs and strip their metadata (EXIF, GPS, XMP), in place.
// Usage: node scripts/optimize-photos.mjs [file-or-dir ...]   (default: public/gallery public/projects)
// Needs jpegtran (brew install jpeg-turbo).
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
// shortcut: sharp is an optional dependency of next, not in package.json; add it as a devDependency if this import fails
import sharp from "sharp";

const args = process.argv.slice(2);
const roots = args.length ? args : ["public/gallery", "public/projects"];
const files = roots.flatMap((p) =>
  statSync(p).isDirectory() ? readdirSync(p).map((f) => join(p, f)) : [p],
).filter((f) => /\.jpe?g$/i.test(f));

const pixels = async (buf) => (await sharp(buf).raw().toBuffer()).toString("base64");

for (const file of files) {
  const before = readFileSync(file);
  const { orientation = 1 } = await sharp(before).metadata();
  if (orientation !== 1) {
    // Dropping EXIF drops the rotation flag, so the photo would show sideways.
    console.warn(`skip ${file}: EXIF orientation ${orientation}, re-export it upright first`);
    continue;
  }
  // -copy icc keeps the colour profile (dropping it shifts colours) and strips everything else.
  const after = execFileSync("jpegtran", ["-copy", "icc", "-optimize", "-progressive", file], { maxBuffer: Infinity });
  if ((await pixels(before)) !== (await pixels(after))) {
    console.error(`skip ${file}: output pixels differ, left untouched`);
    process.exitCode = 1;
    continue;
  }
  writeFileSync(file, after);
  console.log(`${file}: ${before.length} -> ${after.length} bytes`);
}
