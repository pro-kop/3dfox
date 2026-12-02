/**
 * Screenshoty stavů UI: plovoucí hlavička po scrollu a otevřené mobilní menu.
 * Použití: náhled buildu na :4321, pak node scripts/screenshots-states.mjs
 */
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const base = process.env.SCREENSHOT_BASE_URL ?? 'http://localhost:4321';
const outDir = process.env.SCREENSHOT_DIR ?? 'docs/screenshots/faze-0';
await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });

for (const width of [375, 768, 1440]) {
  const page = await browser.newPage({ viewport: { width, height: width < 768 ? 812 : 900 } });
  await page.goto(`${base}/cs/`, { waitUntil: 'load' });
  await page.mouse.wheel(0, 1400);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${outDir}/stav-hlavicka-plovouci-${width}.png` });
  if (width < 1024) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(500);
    await page.locator('[data-menu-toggle]').click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: `${outDir}/stav-mobilni-menu-${width}.png` });
  }
  await page.close();
}
await browser.close();
console.log('ok');
