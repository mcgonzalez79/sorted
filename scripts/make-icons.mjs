// Renders the Tick-o app icons in public/icons/*.svg to the PNG sizes the
// web app manifest and iOS need. Run with `npm run icons` after changing an SVG.
// Uses the Playwright + Chromium that's on the dev machine (not a dependency).
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';

// Prefer a local playwright, fall back to a globally installed one.
const require = createRequire(import.meta.url);
let playwright;
try {
  playwright = require('playwright');
} catch {
  const globalRoot = execSync('npm root -g').toString().trim();
  playwright = require(require.resolve('playwright', { paths: [globalRoot] }));
}
const { chromium } = playwright;

const dir = new URL('../public/icons/', import.meta.url);
const jobs = [
  // [source svg, output png, size, padding fraction for maskable safe zone]
  ['icon-light.svg', 'icon-192.png', 192, 0],
  ['icon-light.svg', 'icon-512.png', 512, 0],
  ['icon-light.svg', 'icon-maskable-512.png', 512, 0.1],
  ['icon-light.svg', 'apple-touch-icon.png', 180, 0],
  ['icon-dark.svg', 'icon-dark-512.png', 512, 0],
];

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [src, out, size, pad] of jobs) {
  const svg = await readFile(new URL(src, dir), 'utf8');
  const bg = svg.match(/<rect[^>]*fill="([^"]+)"/)[1];
  const inner = Math.round(size * (1 - pad * 2));
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<body style="margin:0;background:${bg};display:grid;place-items:center;width:${size}px;height:${size}px">` +
      svg.replace('<svg ', `<svg width="${inner}" height="${inner}" `) +
      '</body>'
  );
  await page.screenshot({ path: new URL(out, dir).pathname, omitBackground: false });
  console.log('wrote', out);
}
await browser.close();
