/**
 * Jediné místo, kde se mapují stránky mezi jazyky (CLAUDE.md, sekce 4).
 *
 * - Klíč = ID stránky, hodnota = slug v daném jazyce.
 * - Pokud jazyk slug nemá, stránka v tom jazyce neexistuje
 *   (nevytvoří se, není v menu, v sitemapě ani v hreflang).
 * - Funkce zde vrací cesty BEZ `base` (např. `/cs/robotika/`).
 *   Pro odkazy ve stránkách používej `href()` ze `src/i18n/url.ts`.
 *
 * Soubor nesmí importovat nic z Astra, používá ho i `astro.config.ts`.
 */

export const locales = ['cs', 'sk', 'de', 'en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'cs';

export const pageIds = [
  'home',
  'robotika',
  'zakazkova-vyroba',
  'kurzy',
  'servis',
  'kontakt',
  'gdpr',
] as const;
export type PageId = (typeof pageIds)[number];

export const routes: Record<PageId, Partial<Record<Locale, string>>> = {
  home: { cs: '', sk: '', de: '', en: '' },
  // Robotika a kurzy jen v češtině (rozhodnutí 2026-12-02).
  robotika: { cs: 'robotika' },
  'zakazkova-vyroba': {
    cs: 'zakazkova-vyroba',
    sk: 'zakazkova-vyroba',
    de: 'auftragsfertigung',
    en: 'custom-manufacturing',
  },
  kurzy: { cs: 'kurzy-a-skoleni' },
  servis: {
    cs: 'servis-tiskaren',
    sk: 'servis-tlaciarni',
    de: '3d-drucker-service',
    en: '3d-printer-service',
  },
  kontakt: { cs: 'kontakt', sk: 'kontakt', de: 'kontakt', en: 'contact' },
  gdpr: {
    cs: 'ochrana-osobnich-udaju',
    sk: 'ochrana-osobnych-udajov',
    de: 'datenschutz',
    en: 'privacy-policy',
  },
};

/** Stránky v hlavní navigaci (hlavička i patička), v tomto pořadí. */
export const navPageIds: readonly PageId[] = [
  'robotika',
  'zakazkova-vyroba',
  'kurzy',
  'servis',
  'kontakt',
];

export function isLocale(value: string | undefined): value is Locale {
  return locales.some((l) => l === value);
}

export function isPageId(value: string): value is PageId {
  return pageIds.some((id) => id === value);
}

export function hasPage(id: PageId, locale: Locale): boolean {
  return routes[id][locale] !== undefined;
}

/** Cesta stránky bez `base`, vždy se závěrečným lomítkem. */
export function pagePath(id: PageId, locale: Locale): string | undefined {
  const slug = routes[id][locale];
  if (slug === undefined) return undefined;
  return slug === '' ? `/${locale}/` : `/${locale}/${slug}/`;
}

/** Jazyky, ve kterých stránka existuje, s cestou bez `base`. */
export function pageAlternates(id: PageId): { locale: Locale; path: string }[] {
  return locales.flatMap((locale) => {
    const path = pagePath(id, locale);
    return path === undefined ? [] : [{ locale, path }];
  });
}

/** Najde ID stránky a jazyk podle cesty bez `base` (např. `/de/agb/`). */
export function findPageByPath(path: string): { id: PageId; locale: Locale } | undefined {
  const normalized = path.endsWith('/') ? path : `${path}/`;
  for (const id of pageIds) {
    for (const locale of locales) {
      if (pagePath(id, locale) === normalized) return { id, locale };
    }
  }
  return undefined;
}

/**
 * Cíl přepínače jazyka: stejná stránka v jiném jazyce.
 * Pokud v cílovém jazyce stránka neexistuje, vede na jeho homepage.
 */
export function switchPath(id: PageId, target: Locale): string {
  return pagePath(id, target) ?? `/${target}/`;
}
