/**
 * Konfigurace webu, která není text pro čtenáře (texty jsou v `src/content/`).
 * Zdroje údajů: docs/zdroje-obsahu.md.
 */
import type { Locale } from '../i18n/routes';

export const company = {
  /** Název značky. Zdroj: logo a weby 3dfox.cz, fox-filaments.cz. */
  brand: '3D FOX',
  /** Provozovatel. Zdroj: patička https://3dfox.cz/ */
  legalName: 'L. L. Fox CZ s.r.o.',
  /** IČO. Zdroj: patička https://3dfox.cz/ */
  companyId: '22796070',
} as const;

/**
 * E-shop podle jazyka (CLAUDE.md, sekce 4). `undefined` = jazyk e-shop nemá,
 * tlačítka a odkazy na e-shop se pak nezobrazí. Pro nový e-shop stačí doplnit URL.
 * en: doména 3dfoxshop.com zatím neodpovídá (ověřeno 2026-12-02), přesměrování
 * zajistí zákazník (rozhodnutí 2026-12-02).
 */
export const eshopByLocale: Record<Locale, string | undefined> = {
  cs: 'https://www.3dfoxshop.cz/',
  sk: 'https://shop.3dfox.sk/',
  de: 'https://www.3dfoxshop.de/',
  en: 'https://www.3dfoxshop.com/',
};

/** Ověřené recenze e-shopu podle jazyka (social proof). */
export const reviewsByLocale: Record<Locale, { name: string; url: string } | undefined> = {
  cs: { name: 'Heureka.cz', url: 'https://obchody.heureka.cz/3dfoxshop-cz/recenze/overene' },
  sk: { name: 'Heureka.sk', url: 'https://obchody.heureka.sk/shop-3dfox-sk/recenze/overene' },
  de: {
    name: 'Trusted Shops',
    url: 'https://www.trustedshops.de/bewertung/info_X4E91A2CBD681925607C31C176396AECE.html',
  },
  en: undefined,
};

/** Sociální sítě – stejné pro všechny jazyky (rozhodnutí 2026-12-02). */
export const socialLinks = [
  { network: 'facebook', label: 'Facebook 3dfoxcz', url: 'https://www.facebook.com/3dfoxcz' },
  { network: 'instagram', label: 'Instagram 3dfoxcz', url: 'https://www.instagram.com/3dfoxcz' },
  { network: 'instagram', label: 'Instagram 3dfoxsk', url: 'https://www.instagram.com/3dfoxsk' },
] as const;

export type SocialNetwork = (typeof socialLinks)[number]['network'];

/**
 * Indexace vyhledávači. Výchozí je noindex (lokální vývoj, náhledy konceptu).
 * Produkční build: `PUBLIC_INDEXING=true npm run build`.
 */
export const indexingEnabled = import.meta.env.PUBLIC_INDEXING === 'true';
