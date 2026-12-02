import { getUi } from './content';
import { locales, type Locale } from './routes';

/** Názvy jazyků v jejich vlastním jazyce (pro přepínač), ze slovníků UI. */
export async function getLanguageNames(): Promise<Record<Locale, string>> {
  const entries = await Promise.all(
    locales.map(async (l) => [l, (await getUi(l)).languageName] as const),
  );
  return Object.fromEntries(entries) as Record<Locale, string>;
}
