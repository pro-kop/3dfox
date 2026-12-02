/**
 * Screenshoty pro vizuální kontrolu (375, 768, 1440 px).
 * Použití: npm run build && npm run preview (jiný terminál) && node scripts/screenshots.mjs [cesta…]
 * Výstup: docs/screenshots/faze-0/
 */
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const base = process.env.SCREENSHOT_BASE_URL ?? 'http://localhost:4321';
const outDir = process.env.SCREENSHOT_DIR ?? 'docs/screenshots/faze-0';
const paths = process.argv.slice(2).length ? process.argv.slice(2) : ['/cs/'];
const widths = [375, 768, 1440];
const fullPage = process.env.FULL_PAGE !== 'false';

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const errors = [];
for (const path of paths) {
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: width < 768 ? 812 : 900 } });
    page.on(
      'console',
      (msg) => msg.type() === 'error' && errors.push(`${path} @${width}: ${msg.text()}`),
    );
    page.on('pageerror', (err) => errors.push(`${path} @${width}: ${err.message}`));
    await page.goto(base + path, { waitUntil: 'load' });
    await page.waitForTimeout(2500);
    if (fullPage) {
      // projet stránku, aby se spustily animace při scrollu
      const height = await page.evaluate(() => document.body.scrollHeight);
      for (let y = 0; y < height; y += 500) {
        await page.evaluate((top) => window.scrollTo(0, top), y);
        await page.waitForTimeout(120);
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(800);
    }
    const name = `${path.replace(/^\/|\/$/g, '').replace(/\//g, '_') || 'root'}-${width}.png`;
    await page.screenshot({ path: `${outDir}/${name}`, fullPage });
    await page.close();
    console.log('saved', `${outDir}/${name}`);
  }
}
await browser.close();
if (errors.length) {
  console.log('CONSOLE ERRORS:\n' + errors.join('\n'));
  process.exitCode = 1;
}
