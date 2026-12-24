import { build } from "vite";
import { writeFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

// Inspect the actual tree-shaken output without replacing the production build.
const result = await build({ build: { write: false }, logLevel: "warn" });
const outputs = (Array.isArray(result) ? result : [result]).flatMap(build => build.output);
const chunks = outputs.filter(output => output.type === "chunk");
const byName = new Map(chunks.map(chunk => [chunk.fileName, chunk]));
const initial = new Set();
function visit(name) {
  if (initial.has(name)) return;
  initial.add(name);
  byName.get(name)?.imports.forEach(visit);
}
chunks.filter(chunk => chunk.isEntry).forEach(chunk => visit(chunk.fileName));
const sourceRoot = resolve("src");
const reportPath = join(tmpdir(), "portfolio-bundle-audit.json");
const report = chunks.map(chunk => ({
  file: chunk.fileName,
  bytes: Buffer.byteLength(chunk.code),
  gzipBytes: gzipSync(chunk.code).byteLength,
  initial: initial.has(chunk.fileName),
  components: Object.keys(chunk.modules).filter(module => module.startsWith(sourceRoot + "/")).map(module => module.slice(sourceRoot.length + 1)),
  icons: Object.entries(chunk.modules).filter(([module, info]) => module.includes("/lucide-react/") && info.renderedLength > 0).map(([module, info]) => ({ module: module.split("/lucide-react/")[1], bytes: info.renderedLength })),
}));
await writeFile(reportPath, JSON.stringify(report, null, 2));
console.table(report.map(({ file, bytes, gzipBytes, initial }) => ({ file, kB: (bytes / 1000).toFixed(2), gzipKB: (gzipBytes / 1000).toFixed(2), initial })));
console.log(`Initial JS: ${(report.filter(chunk => chunk.initial).reduce((sum, chunk) => sum + chunk.bytes, 0) / 1000).toFixed(2)} kB`);
console.log(`Used Lucide modules: ${report.flatMap(chunk => chunk.icons).length}; detailed audit: ${reportPath}`);
