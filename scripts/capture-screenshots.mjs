import { chromium } from 'playwright';
import sharp from 'sharp';
import ts from 'typescript';
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

// Load the actual TypeScript project data without adding a second list of URLs.
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const moduleURL = source => `data:text/javascript;base64,${Buffer.from(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText).toString('base64')}`;
const imageSource = await readFile('src/data/images.ts', 'utf8');
const dataImports = {
  '"@/data/images"': moduleURL(imageSource),
  '"@/data/sites"': moduleURL(await readFile('src/data/sites.ts', 'utf8')),
};
let projectSource = await readFile('src/data/projects.ts', 'utf8');
for (const [specifier, url] of Object.entries(dataImports)) projectSource = projectSource.replace(specifier, JSON.stringify(url));
const { projects } = await import(moduleURL(projectSource));
let executablePath = process.env.PLAYWRIGHT_EXECUTABLE_PATH;
if (!executablePath && process.platform === 'darwin') {
  const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  try { await access(chrome); executablePath = chrome; } catch { /* Use Playwright Chromium. */ }
}
// Screenshots are taken at this desktop viewport, then saved at 480 and 960 px wide.
const VIEWPORT = { width: 1280, height: 880 };
const LARGE_WIDTH = 960;
const LARGE_HEIGHT = Math.round(VIEWPORT.height * LARGE_WIDTH / VIEWPORT.width); // 660
const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
const results = [];
const hiddenSelectors = [
  '#onetrust-banner-sdk', '#onetrust-consent-sdk', '#CybotCookiebotDialog', '.cky-consent-container',
  '.cc-window', '.cookie-notice', '#cookie-notice', '.cookie-banner', '[class*="cookie-consent"]',
  '#cookie-law-info-bar', '.cmplz-cookiebanner', '.cli-modal', '.cli-modal-backdrop',
  '#intercom-container', '.intercom-lightweight-app', '#crisp-chatbox', '.crisp-client',
  '#tidio-chat', '.tawk-min-container', '[id*="tawk"]', '.chaty-widget', '.chaty-widget-icons',
  '.joinchat', 'a[href*="wa.me"]', 'a[href*="api.whatsapp.com"]', '[id*="hubspot-messages"]', 'iframe[title*="chat" i]', '.elementor-popup-modal',
  '.pum-overlay', '.pum-container', '.newsletter-popup', '[class*="newsletter-modal"]',
];
try {
  for (const project of projects) {
    const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 2 });
    const page = await context.newPage();
    try {
      const response = await page.goto(project.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
      if (!response || !response.ok()) throw new Error(`HTTP ${response?.status() ?? 'no response'}`);
      // Sites with persistent tracking connections may never reach network idle: retain old images in that case.
      await page.waitForLoadState('networkidle', { timeout: 45000 });
      await page.waitForTimeout(2000);
      const text = await page.locator('body').innerText();
      if (text.trim().length < 80 || /just a moment|verify you are human|checking your browser|access denied|attention required/i.test(await page.title())) {
        throw new Error('Empty page or access challenge');
      }
      const accept = page.getByRole('button', { name: /^(accept( all( cookies)?)?|allow all( cookies)?|agree|i agree|aceptar( todas| todo| cookies)?|aceptar todas las cookies)$/i });
      for (const button of await accept.all()) {
        if (await button.isVisible()) { await button.click({ timeout: 2000 }).catch(() => {}); break; }
      }
      await page.addStyleTag({ content: `${hiddenSelectors.join(',')} { display:none !important; visibility:hidden !important; } *, *::before, *::after { animation:none !important; transition:none !important; caret-color:transparent !important; } html { scroll-behavior:auto !important; }` });
      await page.evaluate(async () => {
        await document.fonts.ready;
        window.scrollTo(0, 0);
        document.querySelectorAll('video').forEach(video => video.pause());
        document.querySelectorAll('.swiper, .swiper-container').forEach(el => el.swiper?.autoplay?.stop());
      });
      await page.waitForTimeout(250);
      const capture = await page.screenshot({ fullPage: false, animations: 'disabled' });
      const name = project.image.src.match(/\/([^/]+)-960\.webp$/)?.[1];
      if (!name) throw new Error('Unrecognised existing image filename');
      // Encode both variants before replacing either existing image.
      const variants = await Promise.all([480, LARGE_WIDTH].map(async width => ({
        path: `public/images/${name}-${width}.webp`,
        data: await sharp(capture).resize({ width }).webp({ quality: 80, effort: 6 }).toBuffer(),
      })));
      await mkdir('public/images', { recursive: true });
      for (const variant of variants) await writeFile(variant.path, variant.data);
      // Keep the source current so npm run images cannot restore an old screenshot.
      await writeFile(`src/assets/project-${name}-capture.png`, capture);
      results.push({ name, project: project.title, status: 'updated', images: variants.map(v => ({ file: v.path, bytes: v.data.length })) });
      console.log(`UPDATED ${project.title}: ${variants.map(v => `${v.path} (${v.data.length} bytes)`).join(', ')}`);
    } catch (error) {
      results.push({ project: project.title, status: 'kept existing', reason: error.message.split("\n")[0] });
      console.warn(`KEPT EXISTING ${project.title}: ${error.message}`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
// Refresh dimensions only for successfully captured projects; failed sites retain their metadata.
let nextImages = imageSource;
for (const result of results.filter(item => item.status === 'updated')) {
  const pattern = new RegExp(`("${result.name}"\\s*:\\s*\\{[^}]*"height"\\s*:\\s*)\\d+`);
  nextImages = nextImages.replace(pattern, (_match, prefix) => `${prefix}${LARGE_HEIGHT}`);
}
await writeFile('src/data/images.ts', nextImages);
await writeFile('screenshots-report.json', `${JSON.stringify(results, null, 2)}\n`);
console.log(`\nUpdated ${results.filter(r => r.status === 'updated').length}/${projects.length} projects. Report: screenshots-report.json`);
