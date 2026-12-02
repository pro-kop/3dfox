import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { loadEnv } from 'vite';
import { defaultLocale, findPageByPath, locales, pageAlternates } from './src/i18n/routes';

// Proměnné z prostředí i ze souborů .env (viz .env.example).
const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), 'PUBLIC_');
const site = env.PUBLIC_SITE_URL ?? 'https://3dfox.cz';
const rawBase = env.PUBLIC_BASE_PATH ?? '/';
const base = `/${rawBase.replace(/^\/+|\/+$/g, '')}/`.replace(/\/+/g, '/');
const basePrefix = base.replace(/\/$/, '');

function toAbsolute(path: string): string {
  return new URL(`${basePrefix}${path}`, site).href;
}

export default defineConfig({
  site,
  base,
  output: 'static',
  // Jednotné URL se závěrečným lomítkem a soubory …/index.html
  // (funguje na běžném statickém hostingu bez přepisovacích pravidel).
  trailingSlash: 'always',
  build: { format: 'directory' },
  i18n: {
    locales: [...locales],
    defaultLocale,
    routing: {
      prefixDefaultLocale: true,
      redirectToDefaultLocale: false,
    },
  },
  integrations: [
    sitemap({
      // Do sitemapy jen skutečné stránky z mapy routes.ts (ne 404, ne kořenové přesměrování).
      filter: (page) =>
        findPageByPath(new URL(page).pathname.slice(basePrefix.length)) !== undefined,
      serialize(item) {
        const path = new URL(item.url).pathname.slice(basePrefix.length);
        const found = findPageByPath(path);
        if (!found) return item;
        const alternates = pageAlternates(found.id);
        const links: { lang: string; url: string }[] = alternates.map((a) => ({
          lang: a.locale,
          url: toAbsolute(a.path),
        }));
        const xDefault = alternates.find((a) => a.locale === defaultLocale);
        if (xDefault) links.push({ lang: 'x-default', url: toAbsolute(xDefault.path) });
        return { ...item, links };
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    build: {
      // Three.js (~540 kB) je samostatný chunk načítaný líně až po zobrazení stránky.
      chunkSizeWarningLimit: 600,
    },
  },
});
