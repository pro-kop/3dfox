/**
 * Převod cíle odkazu z obsahu (`target`) na URL.
 * - "eshop" → URL e-shopu podle jazyka (src/config/site.ts), externí
 * - ID stránky → interní odkaz; pokud stránka v jazyce neexistuje, odkaz se nevykreslí
 */
import { eshopByLocale } from '../config/site';
import { hasPage, isPageId, type Locale } from './routes';
import { pageHref } from './url';

export interface ResolvedLink {
  href: string;
  external: boolean;
}

export function resolveTarget(target: string, locale: Locale): ResolvedLink | undefined {
  if (target === 'eshop') {
    const url = eshopByLocale[locale];
    return url ? { href: url, external: true } : undefined;
  }
  if (isPageId(target) && hasPage(target, locale)) {
    return { href: pageHref(target, locale), external: false };
  }
  return undefined;
}
