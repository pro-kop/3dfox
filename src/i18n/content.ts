/** Načítání obsahu po jazycích z content collections. */
import { getEntry } from 'astro:content';
import type { Locale, PageId } from './routes';

export async function getUi(locale: Locale) {
  const entry = await getEntry('ui', locale);
  if (!entry) throw new Error(`Chybí slovník UI: src/content/ui/${locale}.json`);
  return entry.data;
}

export type Ui = Awaited<ReturnType<typeof getUi>>;

export async function getPageContent(locale: Locale, id: Exclude<PageId, 'home'>) {
  const entry = await getEntry('pages', `${locale}/${id}`);
  if (!entry) throw new Error(`Chybí obsah stránky: src/content/pages/${locale}/${id}.json`);
  return entry.data;
}

export async function getHomeContent(locale: Locale) {
  const entry = await getEntry('home', locale);
  if (!entry) throw new Error(`Chybí obsah homepage: src/content/home/${locale}.json`);
  return entry.data;
}

export type HomeContent = Awaited<ReturnType<typeof getHomeContent>>;
