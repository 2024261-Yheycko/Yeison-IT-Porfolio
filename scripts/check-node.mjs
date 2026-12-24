const [major, minor] = process.versions.node.split(".").map(Number);
if (major !== 22 || minor < 13) {
  console.error(`Use Node.js 22.13 or newer within Node 22. Current: ${process.version}`);
  console.error("Run nvm install && nvm use, then npm ci.");
  process.exit(1);
}
