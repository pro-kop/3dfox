/**
 * Smoke testy (CLAUDE.md, sekce 7) proti náhledu buildu.
 * Cesty a očekávané hodnoty se berou z jediné mapy stránek src/i18n/routes.ts.
 */
import { expect, test, type Page } from '@playwright/test';
import { eshopByLocale } from '../src/config/site';
import {
  locales,
  pageAlternates,
  pageIds,
  pagePath,
  switchPath,
  type Locale,
  type PageId,
} from '../src/i18n/routes';

const site = (process.env.PUBLIC_SITE_URL ?? 'https://3dfox.cz').replace(/\/$/, '');
const basePrefix = `/${(process.env.PUBLIC_BASE_PATH ?? '/').replace(/^\/+|\/+$/g, '')}`.replace(
  /^\/$/,
  '',
);
const local = (path: string) => `${basePrefix}${path}`;
const absolute = (path: string) => `${site}${basePrefix}${path}`;

const allPages = pageIds.flatMap((id) =>
  locales.flatMap((locale) => {
    const path = pagePath(id, locale);
    return path ? [{ id, locale, path }] : [];
  }),
);

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));
  return errors;
}

for (const { id, locale, path } of allPages) {
  test(`${locale} ${id}: 200, bez chyb v konzoli, lang/canonical/hreflang`, async ({ page }) => {
    const errors = collectErrors(page);
    const response = await page.goto(local(path));
    expect(response?.status()).toBe(200);
    await page.waitForLoadState('load');

    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', absolute(path));

    const alternates = pageAlternates(id);
    const hreflangs = page.locator('link[rel="alternate"][hreflang]');
    await expect(hreflangs).toHaveCount(alternates.length + 1);
    for (const alt of alternates) {
      await expect(page.locator(`link[rel="alternate"][hreflang="${alt.locale}"]`)).toHaveAttribute(
        'href',
        absolute(alt.path),
      );
    }
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
      'href',
      absolute(pagePath(id, 'cs') ?? '/cs/'),
    );

    // unikátní title a description existují
    await expect(page).toHaveTitle(/\S/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /\S/);

    expect(errors, errors.join('\n')).toEqual([]);
  });

  test(`${locale} ${id}: přepínač jazyka vede na odpovídající stránku`, async ({ page }) => {
    await page.goto(local(path));
    for (const target of locales) {
      const links = page.locator(`a[hreflang="${target}"][lang="${target}"]`);
      expect(await links.count()).toBeGreaterThan(0);
      for (const href of await links.evaluateAll((els) =>
        els.map((el) => el.getAttribute('href')),
      )) {
        expect(href).toBe(local(switchPath(id as PageId, target)));
      }
    }
  });

  test(`${locale} ${id}: odkaz na e-shop odpovídá jazyku`, async ({ page }) => {
    await page.goto(local(path));
    const expected = eshopByLocale[locale as Locale];
    const links = page.locator('[data-eshop-link]');
    if (!expected) {
      await expect(links).toHaveCount(0);
      return;
    }
    expect(await links.count()).toBeGreaterThan(0);
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute('href', expected);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noopener/);
    }
  });
}

test('titulky a popisy jsou unikátní napříč stránkami', async ({ page }) => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const { path } of allPages) {
    await page.goto(local(path));
    titles.add(await page.title());
    descriptions.add(
      (await page.locator('meta[name="description"]').getAttribute('content')) ?? '',
    );
  }
  expect(titles.size).toBe(allPages.length);
  expect(descriptions.size).toBe(allPages.length);
});

test('kořen webu přesměruje na /cs/', async ({ page }) => {
  await page.goto(local('/'));
  await page.waitForURL(`**${local('/cs/')}`);
  await expect(page.locator('html')).toHaveAttribute('lang', 'cs');
});

test('stránka 404 odkazuje na homepage všech jazyků', async ({ page }) => {
  const response = await page.goto(local('/neexistujici-stranka/'));
  expect(response?.status()).toBe(404);
  for (const locale of locales) {
    await expect(page.locator(`main a[hreflang="${locale}"]`)).toHaveAttribute(
      'href',
      local(`/${locale}/`),
    );
  }
});

test('robots.txt, sitemap, llms.txt a výchozí noindex', async ({ page, request }) => {
  const robots = await request.get(local('/robots.txt'));
  expect(robots.status()).toBe(200);
  const robotsText = await robots.text();
  const indexing = process.env.PUBLIC_INDEXING === 'true';
  if (indexing) {
    expect(robotsText).toContain(`Sitemap: ${absolute('/sitemap-index.xml')}`);
  } else {
    expect(robotsText).toContain('Disallow: /');
  }

  const sitemapIndex = await request.get(local('/sitemap-index.xml'));
  expect(sitemapIndex.status()).toBe(200);
  const sitemap = await request.get(local('/sitemap-0.xml'));
  const sitemapXml = await sitemap.text();
  for (const { path } of allPages) {
    expect(sitemapXml).toContain(`<loc>${absolute(path)}</loc>`);
  }
  expect(sitemapXml).toContain('hreflang="x-default"');

  const llms = await request.get(local('/llms.txt'));
  expect(llms.status()).toBe(200);
  const llmsText = await llms.text();
  expect(llmsText.startsWith('# 3D FOX')).toBe(true);
  expect(llmsText).toMatch(/^> /m);

  await page.goto(local('/cs/'));
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    'content',
    indexing ? 'index, follow' : 'noindex, nofollow',
  );
});

test('JSON-LD Organization je platný JSON', async ({ page }) => {
  await page.goto(local('/cs/'));
  const raw = await page.locator('script[type="application/ld+json"]').textContent();
  const data = JSON.parse(raw ?? '{}') as Record<string, unknown>;
  expect(data['@type']).toBe('Organization');
  expect(data['name']).toBe('3D FOX');
});

test('favicon a OG obrázek existují', async ({ page, request }) => {
  await page.goto(local('/cs/'));
  for (const selector of [
    'link[rel="icon"][type="image/svg+xml"]',
    'link[rel="apple-touch-icon"]',
  ]) {
    const href = await page.locator(selector).getAttribute('href');
    expect((await request.get(href ?? '')).status()).toBe(200);
  }
  const og = await page.locator('meta[property="og:image"]').getAttribute('content');
  expect(og).toBe(absolute('/og/3dfox-og.png'));
  expect((await request.get(local('/og/3dfox-og.png'))).status()).toBe(200);
});

test('písmo Space Grotesk obsahuje znaky češtiny, slovenštiny a němčiny', async ({ page }) => {
  await page.goto(local('/cs/'));
  await page.evaluate(() => document.fonts.ready);
  const chars = 'ěščřžýáíéůúťďňľĺŕôäöüßĚŠČŘŽÝÁÍÉŮÚŤĎŇĽĹŔÔÄÖÜ';
  const missing = await page.evaluate(async (text) => {
    const family = "'Space Grotesk Variable'";
    await document.fonts.load(`400 32px ${family}`, text);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return ['no-canvas'];
    const width = (font: string, ch: string) => {
      ctx.font = font;
      return ctx.measureText(ch).width;
    };
    // Pokud znak v písmu chybí, použije se záložní písmo a šířka se liší podle zálohy.
    return [...text].filter(
      (ch) => width(`32px ${family}, serif`, ch) !== width(`32px ${family}, monospace`, ch),
    );
  }, chars);
  expect(missing).toEqual([]);
});

test.describe('motion a přístupnost', () => {
  test('hlavička se při scrollu zúží a nahoře roztáhne', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(local('/cs/'));
    const header = page.locator('[data-header]');
    const bar = page.locator('.header-bar');
    await expect(header).toHaveAttribute('data-scrolled', 'false');
    const fullWidth = (await bar.boundingBox())?.width ?? 0;
    await page.mouse.wheel(0, 800);
    await expect(header).toHaveAttribute('data-scrolled', 'true');
    await expect.poll(async () => (await bar.boundingBox())?.width ?? 0).toBeLessThan(fullWidth);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(header).toHaveAttribute('data-scrolled', 'false');
    await expect.poll(async () => (await bar.boundingBox())?.width ?? 0).toBe(fullWidth);
  });

  test('mobilní menu: otevření, Escape, aria-expanded', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(local('/cs/'));
    const toggle = page.locator('[data-menu-toggle]');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#mobile-menu a[href]').first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toBeFocused();
  });

  test('odkaz Přeskočit na obsah je první prvek pro klávesnici', async ({ page }) => {
    await page.goto(local('/cs/'));
    await page.keyboard.press('Tab');
    await expect(page.locator('.skip-link')).toBeFocused();
  });

  test('prefers-reduced-motion: 3D se nenačte, zůstane statický obrázek', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(local('/cs/'));
    await page.waitForLoadState('load');
    await page.waitForTimeout(3000);
    await expect(page.locator('[data-hero-fallback]')).toBeVisible();
    await expect(page.locator('[data-hero-visual]')).not.toHaveAttribute('data-3d', 'ready');
    await context.close();
  });

  test('s WebGL se 3D scéna načte a nahradí statický obrázek', async ({ page }) => {
    await page.goto(local('/cs/'));
    await expect(page.locator('[data-hero-visual]')).toHaveAttribute('data-3d', 'ready', {
      timeout: 15_000,
    });
  });
});

for (const locale of locales) {
  test(`${locale} homepage: bez vodorovného přetečení na 375 px`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(local(`/${locale}/`));
    await page.waitForLoadState('load');
    const { scroll, client } = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(scroll).toBeLessThanOrEqual(client);
  });
}

test('homepage: kumulativní posun layoutu (CLS) < 0,1', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.addInitScript(() => {
    const w = window as unknown as { __cls: number };
    w.__cls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & {
        value: number;
        hadRecentInput: boolean;
      })[]) {
        if (!entry.hadRecentInput) w.__cls += entry.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto(local('/cs/'));
  await page.waitForLoadState('load');
  await page.waitForTimeout(3000);
  const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls);
  expect(cls).toBeLessThan(0.1);
});

test('mobil: 3D se načte až po první interakci, do té doby statický obrázek', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(local('/cs/'));
  await page.waitForLoadState('load');
  await page.waitForTimeout(2000);
  const visual = page.locator('[data-hero-visual]');
  await expect(visual).not.toHaveAttribute('data-3d', 'ready');
  await expect(page.locator('[data-hero-fallback]')).toBeVisible();
  await page.mouse.wheel(0, 200);
  await expect(visual).toHaveAttribute('data-3d', 'ready', { timeout: 15_000 });
});
