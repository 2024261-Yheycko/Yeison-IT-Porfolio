import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";

const manifest = await readFile("src/data/images.ts", "utf8");
const urls = [...new Set(manifest.match(/\/images\/[\w-]+\.webp/g))];
for (const url of urls) assert((await stat(`dist${url}`)).size > 0, `Missing ${url}`);
const imageFiles = await readdir("dist/images");
const imageBytes = (await Promise.all(imageFiles.map(async name => (await stat(`dist/images/${name}`)).size)))
  .reduce((sum, size) => sum + size, 0);
assert(imageBytes < 1_500_000, `Responsive images exceed 1.5 MB budget: ${imageBytes}`);
const cv = await readFile("dist/cv.pdf");
assert(cv.subarray(0, 5).toString() === "%PDF-", "CV is not a PDF");
const html = await readFile("dist/index.html", "utf8");
assert(html.includes('https://example.com/'), "Missing canonical domain");
assert(html.includes('social-preview.png'), "Missing sharing image");
for (const asset of ["social-preview.png", "sitemap.xml", "robots.txt", "_redirects"]) {
  assert((await stat(`dist/${asset}`)).size > 0, `Missing ${asset}`);
}
console.log(`Verified ${urls.length} responsive image URLs (${imageBytes} bytes total), CV, and metadata assets.`);
