/**
 * Hodnoty z prostředí sestavení (jen pro kód běžící v Astru, ne v testech).
 */

/**
 * Indexace vyhledávači. Výchozí je noindex (lokální vývoj, náhledy konceptu).
 * Produkční build: `PUBLIC_INDEXING=true npm run build`.
 */
export const indexingEnabled = import.meta.env.PUBLIC_INDEXING === 'true';
