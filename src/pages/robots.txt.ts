/**
 * robots.txt – výchozí (lokálně, náhledy) zakazuje procházení (noindex),
 * produkce (`PUBLIC_INDEXING=true`) povolí vše včetně AI crawlerů a odkáže na sitemapu.
 * Název sitemapy `sitemap-index.xml` generuje @astrojs/sitemap (ověřeno po buildu).
 */
import type { APIRoute } from 'astro';
import { indexingEnabled } from '../config/env';
import { absoluteUrl } from '../i18n/url';

export const GET: APIRoute = () => {
  const sitemap = absoluteUrl('/sitemap-index.xml');
  const body = indexingEnabled
    ? [
        '# 3D FOX – indexace povolena všem robotům včetně AI crawlerů.',
        'User-agent: *',
        'Allow: /',
        '',
        `Sitemap: ${sitemap}`,
        '',
      ]
    : ['# Náhled konceptu – neindexovat.', 'User-agent: *', 'Disallow: /', ''];
  return new Response(body.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
