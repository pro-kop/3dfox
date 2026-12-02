/**
 * /llms.txt podle specifikace https://llmstxt.org/ (ověřeno 2026-12-02):
 * H1 → blockquote se shrnutím → detaily → sekce H2 se seznamy odkazů.
 * Jazyk: čeština, na začátku krátké shrnutí v angličtině (zadání fáze 0, bod 7).
 * Fakta jen ze zdrojů v docs/zdroje-obsahu.md.
 */
import type { APIRoute } from 'astro';
import { company, eshopByLocale, reviewsByLocale, socialLinks } from '../config/site';
import { getPageContent, getUi } from '../i18n/content';
import { locales, navPageIds, pagePath, type Locale, type PageId } from '../i18n/routes';
import { absoluteUrl } from '../i18n/url';

async function pageLinks(locale: Locale): Promise<string[]> {
  const ui = await getUi(locale);
  const ids: PageId[] = ['home', ...navPageIds, 'gdpr'];
  const lines: string[] = [];
  for (const id of ids) {
    const path = pagePath(id, locale);
    if (!path) continue;
    const note = id === 'home' ? '' : `: ${(await getPageContent(locale, id)).description}`;
    lines.push(`- [${ui.nav[id]}](${absoluteUrl(path)})${note}`);
  }
  return lines;
}

export const GET: APIRoute = async () => {
  const languageLabels: Record<Locale, string> = {
    cs: 'Čeština',
    sk: 'Slovenština',
    de: 'Němčina',
    en: 'Angličtina',
  };

  const lines: string[] = [
    '# 3D FOX',
    '',
    `> English summary: 3D FOX (${company.legalName}, Liberec, Czech Republic) manufactures its own PLA and PETG 3D printing filament, provides custom 3D printing, 3D printer service, 3D printing courses and robotics clubs for children, and sells through its own e-shops for Czechia, Slovakia and Germany. The rest of this file is in Czech.`,
    '',
    `Base URL: ${absoluteUrl('/')}`,
    '',
    '3D FOX je česká firma z Liberce zaměřená na 3D tisk a vše kolem něj.',
    `Provozovatel: ${company.legalName}, IČO ${company.companyId}.`,
    '',
    '### Vlastní výroba filamentu',
    '',
    '- Filamenty PLA a PETG vyrábí 3D FOX sám v Liberci, nejde o překup.',
    '- Průměr vlákna 1,75 mm s tolerancí ± 0,03 mm; průměr měří laserový senzor přímo na výrobní lince v reálném čase, při překročení tolerance se linka zastaví.',
    '- Každá šarže prochází kontrolou kvality.',
    '- Balení refill (bez jednorázové cívky), kompatibilní s AMS Bambu Lab, vakuově zabalené se silikagelem.',
    '- Více než 25 barevných variant; podle údajů firmy přes 43 000 kg vyrobeného filamentu a přes 20 000 spokojených zákazníků.',
    '',
    '### Kurzy a kroužky (Liberec, jen v češtině)',
    '',
    '- Kroužek robotiky LEGO: RoboQuest pro děti 6–11 let (LEGO Education SPIKE), 14 lekcí po 90 minutách.',
    '- Kroužek robotiky VEX: RoboQuest pro děti od 11 let (VEX IQ), 14 lekcí po 120 minutách.',
    '- Kroužek 3D tisku pro děti.',
    '- Kurz Základy 3D tisku pro začátečníky (2 hodiny, individuálně nebo ve skupině).',
    '- Online kurz 3D modelování ve Fusion 360 pro mírně pokročilé.',
    '',
    '### Služby',
    '',
    '- Zakázková výroba: reverzní inženýrství, vývoj a výroba dílů 3D tiskem (technologie FDM, MJF, DLP, DMLS, PolyJet; plasty, kovy, pryskyřice).',
    '- Servis 3D tiskáren po celé ČR: údržba, opravy, úpravy a poradenství.',
    '- Pobočka v Liberci (Srbská 497, 460 01 Liberec), otevřeno pondělí až pátek 8–16 h: osobní odběr objednávek z e-shopu, ukázky 3D tisku, servis.',
    '',
    '## Hlavní stránky (čeština)',
    '',
    ...(await pageLinks('cs')),
    '',
    '## Další jazykové verze',
    '',
  ];

  for (const locale of locales.filter((l) => l !== 'cs')) {
    lines.push(`### ${languageLabels[locale]}`, '', ...(await pageLinks(locale)), '');
  }

  lines.push('## E-shopy', '');
  const eshopNames: Partial<Record<Locale, string>> = {
    cs: 'E-shop pro Českou republiku',
    sk: 'E-shop pro Slovensko (ceny v eurech)',
    de: 'E-shop pro Německo',
  };
  // en: doména 3dfoxshop.com zatím neodpovídá, do llms.txt se nezařazuje.
  for (const locale of ['cs', 'sk', 'de'] as const) {
    const url = eshopByLocale[locale];
    if (url) lines.push(`- [${eshopNames[locale]}](${url})`);
  }
  lines.push('', '## Optional', '');
  for (const locale of locales) {
    const reviews = reviewsByLocale[locale];
    if (reviews) lines.push(`- [Ověřené recenze – ${reviews.name}](${reviews.url})`);
  }
  for (const s of socialLinks) lines.push(`- [${s.label}](${s.url})`);
  lines.push('');

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
