/**
 * Převod cest z `routes.ts` na odkazy s ohledem na `base`
 * (web může běžet v podsložce, např. na GitHub Pages).
 */
import { pagePath, type Locale, type PageId } from './routes';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Relativní odkaz pro `href` (cesta začínající `/`, včetně `base`). */
export function href(path: string): string {
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Odkaz na stránku podle ID; pokud v jazyce neexistuje, vrací homepage jazyka. */
export function pageHref(id: PageId, locale: Locale): string {
  return href(pagePath(id, locale) ?? `/${locale}/`);
}

/** Absolutní URL (canonical, hreflang, OG). */
export function absoluteUrl(path: string): string {
  const site = import.meta.env.SITE;
  if (!site) throw new Error('V astro.config chybí `site`.');
  return new URL(href(path), site).href;
}
