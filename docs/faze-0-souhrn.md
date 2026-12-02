# Fáze 0 – souhrn

## Cíl fáze

Funkční kostra webu 3dfox.cz ve 4 jazycích s hlavičkou, patičkou, technickým SEO a prvním návrhem homepage s 3D hero a motion prvky.

## Co se udělalo

### Krok A – průzkum

- `docs/url-inventura.md` – seznam všech URL obou webů (sitemapy + procházení odkazů) pro pozdější přesměrování.
- `docs/zdroje-obsahu.md` – převzaté texty, fakta a obrázky se zdroji a místem použití v projektu.
- `graficke-podklady/stazeno/` – 88 obrázků a log stažených z 3dfox.cz a fox-filaments.cz.

### Krok B – implementace

| Soubor / složka | Co dělá |
|---|---|
| `package.json`, `package-lock.json` | Závislosti a skripty (`dev`, `build`, `preview`, `check`, `lint`, `format`, `format:check`, `test`). |
| `astro.config.ts` | Statický výstup, `site`/`base` z prostředí, `trailingSlash: 'always'`, `build.format: 'directory'`, i18n, sitemap s jazykovými alternativami. |
| `tsconfig.json`, `eslint.config.js`, `.prettierrc.json`, `.prettierignore`, `.gitattributes`, `.gitignore`, `.env.example` | TypeScript strict, lint, formát, konce řádků LF, popis proměnných prostředí. |
| `playwright.config.ts`, `tests/smoke.spec.ts` | 84 smoke testů proti náhledu buildu (nainstalovaný Chrome). |
| `src/i18n/routes.ts` | Jediné místo s mapou stránek a slugů mezi jazyky + pomocné funkce. |
| `src/i18n/url.ts`, `links.ts`, `content.ts`, `languages.ts` | Odkazy s ohledem na `base`, cíle odkazů z obsahu, načítání obsahu, názvy jazyků. |
| `src/config/site.ts`, `src/config/env.ts` | Firma, e-shopy po jazycích, recenze, sociální sítě; přepínač indexace. |
| `src/content.config.ts`, `src/content/{ui,pages,home}/` | Obsah oddělený od kódu (JSON po jazycích, schémata Zod). |
| `src/styles/global.css` | Design tokeny (barvy, písmo, velikosti, zaoblení, stíny, easing, časování), tlačítka, odkazy, `[DOPLNIT]`. |
| `src/layouts/BaseLayout.astro` | Kostra stránky, odkaz „Přeskočit na obsah“. |
| `src/components/layout/` | `Seo` (meta, canonical, hreflang, OG, Twitter, robots, favicon), `Header` (zužování při scrollu, mobilní menu), `LanguageSwitcher`, `Footer`. |
| `src/components/home/` | `Hero` (3D + záložní SVG), `TrustBar`, `ProductionStory`, `Services`, `Courses`, `EshopBand`, `About` (partneři), `FinalCta`, `OrganizationJsonLd`. |
| `src/components/ui/` | `Icon`, `RichText` (zvýraznění `[DOPLNIT]`), `ImagePlaceholder` (wireframe fotky), `ExternalLabel`. |
| `src/scripts/hero-scene.ts` | Procedurální 3D scéna v Three.js (cívka, vlákno, tisk vázy vrstvu po vrstvě). |
| `src/scripts/home-motion.ts` | GSAP + ScrollTrigger: odhalování sekcí, animace čísel, příběh výroby, světelná stopa na kartách. |
| `src/pages/index.astro` | Přesměrování `/` → `/cs/`. |
| `src/pages/[locale]/index.astro`, `[locale]/[slug].astro`, `404.astro` | Homepage, zástupné podstránky, stránka 404. |
| `src/pages/robots.txt.ts`, `src/pages/llms.txt.ts` | robots.txt (výchozí noindex) a llms.txt. |
| `src/assets/logo/`, `src/assets/partners/` | Logo 3D FOX (barevné a bílé), loga partnerů. |
| `public/` | Favicon (SVG, 32 px, apple-touch), OG obrázek 1200 × 630, logo pro JSON-LD. |
| `scripts/screenshots.mjs`, `scripts/screenshots-states.mjs` | Screenshoty pro vizuální kontrolu. |
| `.github/workflows/pages.yml` | Kontroly, testy a nasazení náhledu na GitHub Pages: https://pro-kop.github.io/3dfox/ (vždy noindex). |
| `docs/CLAUDE.md` | Doplněné sekce 3 (příkazy, verze, licence) a 11 (rozhodnutí). |
| `docs/screenshots/faze-0/` | 20 screenshotů (viz níže). |

### Struktura projektu

```
3dfox/
├─ .github/workflows/pages.yml
├─ docs/                      zadání, souhrny, inventura, zdroje, screenshoty
├─ graficke-podklady/         dodané podklady + stazeno/ (z původních webů)
├─ public/                    favicon, og/, logo/
├─ scripts/                   screenshoty
├─ src/
│  ├─ assets/                 logo/, partners/
│  ├─ components/             home/, layout/, ui/
│  ├─ config/                 site.ts, env.ts
│  ├─ content/                ui/, pages/<jazyk>/, home/
│  ├─ i18n/                   routes.ts (mapa stránek), url.ts, links.ts, content.ts
│  ├─ layouts/
│  ├─ pages/                  index, [locale]/index, [locale]/[slug], 404, robots.txt, llms.txt
│  ├─ scripts/                hero-scene.ts, home-motion.ts
│  └─ styles/global.css
├─ tests/smoke.spec.ts
└─ astro.config.ts, playwright.config.ts, eslint.config.js, …
```

### Skutečné verze (ověřeno 2026-12-02)

Node 24.22.1, npm 11.19.1, Astro 7.4.14, @astrojs/sitemap 3.7.7, @astrojs/check 0.9.12, TypeScript 6.0.3, Tailwind CSS 4.3.5, Three.js 0.187.0, GSAP 3.15.1, @fontsource-variable/space-grotesk 5.3.0, ESLint 10.16.0, typescript-eslint 8.74.0, eslint-plugin-astro 3.2.3, Prettier 3.10.1, Playwright 1.65.2. GitHub Actions: checkout 7.0.1, setup-node 7.2.0, upload-pages-artifact 5.0.0, deploy-pages 5.0.1.

### E-shop jako vizuální reference (krok A, bod 4)

Na https://www.3dfoxshop.cz/ (a stejně na shop.3dfox.sk a 3dfoxshop.de) jsem zjistil:
- Zaoblení tlačítek a vyhledávacího pole je **10 px**.
- Barvy: hlavní `#63B521`, při najetí myší `#4a8718`, sekundární `#188EF0`, doplňková `#b1da90`.
- Text `#656565`, nadpisy `#24242e`, písmo Nunito Sans.

Web přebírá barvy a zaoblení. Písmo zůstává Space Grotesk podle CLAUDE.md.

## Nesplněno

- **Barevnost 60/30/10 ze zadání nesplněna.** Podle zadání je světlá hlavní barva (60 %), zelená doplňková (30 %) a modrá `#188EF0` akcent (10 %) pro tlačítka a CTA. Fáze 0 to udělala obráceně: CTA a tlačítka jsou zelená, modrá je jen v textových odkazech a zelená plocha tvoří jen několik pásů. Oprava je první úkol fáze 1 (role barev upřesněny v `docs/CLAUDE.md`, sekce 11).
- **Vizuální kvalita neodpovídá očekávání** (hodnocení Jana): web působí genericky, kreslený záložní obrázek hero a obrysové ikony služeb jsou „AI ilustrace“, procedurální 3D hero nepůsobí reálně. Požadovaný směr: reálné fotky zakomponované do layoutu, bez ilustrací. Řeší fáze 1.

## Ověřeno

| Příkaz / kontrola | Výsledek |
|---|---|
| `npm run format:check` | Všechny soubory odpovídají formátu Prettieru. |
| `npm run check` (`astro check`) | 0 errors, 0 warnings, 0 hints (38 souborů). |
| `npm run lint` | Bez chyb. |
| `npm run build` | 24 stránek, bez chyb a varování. |
| `npm run test` – výchozí build (noindex) | 84 passed. |
| `npm run test` – build pro GitHub Pages (`PUBLIC_BASE_PATH=/3dfox/`) | 84 passed. |
| `npm run test` – produkční build (`PUBLIC_INDEXING=true`) | 83 passed (běh před přidáním 84. testu); `robots.txt` povoluje vše a odkazuje na `https://3dfox.cz/sitemap-index.xml`, meta `index, follow`. |
| Obsah testů | Každá stránka ve všech jazycích vrací 200, konzole bez chyb, `lang`/`canonical`/`hreflang` + `x-default`, přepínač jazyka vede na odpovídající stránku, e-shop podle jazyka (`target=_blank`, `rel=noopener`), unikátní title a description, `/` → `/cs/`, 404 s odkazy na všechny jazyky, sitemap s alternativami, robots.txt, llms.txt, JSON-LD je platný JSON, favicon a OG obrázek, glyfy Space Grotesk, zúžení a roztažení hlavičky, mobilní menu (aria-expanded, fokus, Escape), skip link, 3D se při `prefers-reduced-motion` nenačte, s WebGL se načte, na mobilu až po první interakci, bez vodorovného přetečení na 375 px ve všech jazycích, CLS < 0,1. |
| Písmo | Space Grotesk obsahuje všechny znaky ě š č ř ž ý á í é ů ú ť ď ň ľ ĺ ŕ ô ä ö ü ß (malá i velká písmena). Ověřeno testem v prohlížeči: šířka znaku je stejná při záloze serif i monospace. |
| Kontrast (výpočet WCAG) | `#1D1D1B` na `#F6F7F3` 15,7; `#4B514B` na `#F6F7F3` 7,6; `#1D1D1B` na `#63B521` 6,6; `#1D1D1B` na `#7BC83F` 8,2; `#0A66B5` na `#F6F7F3` 5,5; `#3B7313` na `#F6F7F3` 5,4; `#188EF0` na `#F6F7F3` 3,2 (jen UI a velký text); `#737B73` na `#F6F7F3` 4,1 (okraje prvků); bílá na `#121412` 18,5; `#63B521` na `#121412` 7,2; `#B8BFB8` na `#121412` 9,9; `#B8BFB8` na `#1D211D` 8,7; `#1D1D1B` na `#B8DD9B` 11,1; `#5C4300` na `#FFF3C4` 8,4. |
| Vizuální kontrola 375, 768 a 1440 px | Zkontrolováno ve screenshotech v `docs/screenshots/faze-0/`. Při kontrole jsem opravil tři vady: hamburger byl vidět i na desktopu, nadpis hero byl příliš velký a na 375 px stránka přetékala do šířky (čísla v pásu důvěry a dlouhá německá slova). |
| Nasazení s podsložkou | Build s `base` `/3dfox/`: všechny odkazy, assety a přesměrování obsahují `/3dfox/`. |
| GitHub Pages (repozitář `pro-kop/3dfox`) | Workflow „Náhled na GitHub Pages“ prošel (build, kontroly, testy, nasazení). Ověřeno na https://pro-kop.github.io/3dfox/: `/3dfox/` → `/cs/`, `/cs/`, `/de/auftragsfertigung/`, `robots.txt` a `llms.txt` vrací 200, neexistující stránka 404, `noindex` a canonical na náhledovou doménu. |

**Lighthouse 13.6.0** (mobil, výchozí simulované omezení, nainstalovaný Chrome headless; produkční build `PUBLIC_INDEXING=true`, lokální náhled):

| Stránka | Performance | Accessibility | Best Practices | SEO | Poznámka |
|---|---|---|---|---|---|
| `/cs/` | 100 / 100 | 100 | 100 | 100 | TBT 34–35 ms, LCP 0,9 s, CLS 0 |
| `/sk/` | 100 / 100 | 100 | 100 | 100 | TBT 0–24 ms, LCP 0,9 s, CLS 0 |
| `/de/` | 100 / 100 | 100 | 100 | 100 | TBT 24–25 ms, LCP 0,9 s, CLS 0 |
| `/en/` | 100 / 100 | 100 | 100 | 100 | TBT 22–24 ms, LCP 0,9 s, CLS 0 |
| `/cs/robotika/`, `/sk/kontakt/`, `/de/datenschutz/`, `/en/3d-printer-service/` | 100 | 100 | 100 | 100 | |

Postup k výsledku:
- První měření homepage dalo Performance 85–88, Accessibility 96 a SEO 69. SEO bylo nízké kvůli výchozímu noindex.
- Kontrast štítků `[DOPLNIT]` jsem opravil tak, že animace fotek mění jen měřítko, ne průhlednost.
- TBT 490 ms jsem snížil rozdělením inicializace GSAP do kratších úloh, asynchronním překladem shaderů (`compileAsync`) a zrušením testovacího WebGL kontextu.
- Na mobilu se 3D spouští až po první interakci uživatele.
- Posun layoutu po výměně písma (CLS 0,078) odstranil preload písma.
- Náhled buildu s noindex má SEO 66–69. To je záměr: audit „is-crawlable“ selže kvůli noindex.

**Screenshoty** (`docs/screenshots/faze-0/`):
- homepage `cs`, `sk`, `de`, `en` a stránka `cs/robotika`, vždy na 375, 768 a 1440 px (celá stránka),
- `stav-hlavicka-plovouci-*` (plovoucí hlavička po odscrollování),
- `stav-mobilni-menu-375/768` (otevřené mobilní menu).

## Neověřeno

- **Lighthouse na skutečném hostingu**: měřeno jen lokálně proti `astro preview`. Na GitHub Pages a Webglobe se výsledky můžou lišit podle komprese a cache.
- **Plynulost 60 fps** a chování 3D na skutečných mobilech: ověřeno jen v Chrome na desktopu a emulací šířky 375 px.
- **Safari a Firefox**: testy běží jen v Google Chrome.
- **Vestavěný běh GitHubu „pages build and deployment“** (nasazení přímo z větve přes Jekyll) při prvním pushi selhal. Náhled nasazuje vlastní workflow; pokud se vestavěný běh objevuje dál, je potřeba v Settings → Pages nechat zdroj „GitHub Actions“.
- **Ručně se čtečkou obrazovky** stránka zkontrolovaná není. Pokrývají ji jen automatické testy (aria atributy, fokus, skip link).
- **Odkazy na Heureka**: weby vrací automatickému klientovi 403, URL tedy nejsou ověřené. Trusted Shops vrací 200, Instagram `3dfoxsk` se nepodařilo načíst (curl bez odpovědi).
- **`https://www.3dfoxshop.com/`** neodpovídá (DNS). Odkaz je nastavený podle pokynu, přesměrování zajistíte vy.

## Předpoklady

- Hosting Webglobe servíruje `…/index.html` pro URL zakončené lomítkem a `404.html` pro neexistující stránky (běžné u Apache, neověřeno na konkrétním hostingu).
- Kořen `/` přesměrovává okamžitý meta refresh. Pro produkci doporučuji skutečný 301 v `.htaccess` (až při nasazení).
- Runner `ubuntu-latest` na GitHubu má nainstalovaný Google Chrome (Playwright `channel: 'chrome'`).

## Rozhodnutí

Všechna jsou zapsaná v `docs/CLAUDE.md`, sekce 11:
- barvy a zaoblení z e-shopu,
- hover efekty,
- logo,
- e-shopy po jazycích,
- Robotika a Kurzy jen v `cs`,
- vypuštěné obchodní podmínky,
- hero CTA po jazycích,
- sociální sítě a recenze,
- 25+ barev,
- wireframy místo fotek,
- jazykové routování,
- `trailingSlash`,
- náhled na GitHub Pages.

Technická rozhodnutí bez dopadu na obsah:
- **TypeScript 6.0.3 místo 7.0.2:** TS 7 zatím nepodporuje `@astrojs/check` (peer `^5 || ^6`) ani `typescript-eslint` (`< 6.1`).
- **Bez `eslint-plugin-jsx-a11y`:** volitelný plugin nepodporuje ESLint 10.
- **Playwright s nainstalovaným Chrome:** prohlížeče Playwrightu se nestahují (nic se neinstaluje).
- **Three.js se načítá líně:** samostatný chunk asi 540 kB se načte až po události `load` a v nečinnosti prohlížeče. Limit varování buildu je proto nastavený na 600 kB.
- **Animace hero textu:** text v hero se neanimuje, aby se nezhoršilo LCP. „Wow“ efekt nese 3D scéna.

## Ke kontrole

- **Strojové překlady, ke kontrole rodilým mluvčím:**
  - `src/content/ui/sk.json`, `de.json`, `en.json`,
  - `src/content/pages/sk|de|en/*.json`,
  - `src/content/home/sk.json`, `de.json`, `en.json`,
  - anglické shrnutí v `llms.txt`.
  - Výjimka: německý claim v patičce je převzatý z https://3dfox.cz/de/.
- **Převzaté texty a fakta:** seznam se zdroji je v `docs/zdroje-obsahu.md`. Zkontrolujte hlavně:
  - čísla 43 000 kg+ a 20 000+ zákazníků,
  - „Průměrná doba dodání 1,8 dne“ (z e-shopu),
  - otevírací dobu pobočky,
  - parametry kroužků (počet lekcí, délka, věk).
- **Nadpis hero:** „Filament vyrábíme sami. Ve vlastní výrobě v Liberci.“ je pracovní formulace postavená na faktech ze zdrojů; texty se budou řešit později.

## Otevřené otázky a `[DOPLNIT]`

**Místa se značkou `[DOPLNIT]` na webu:**
- Fotky ve všech jazycích: granulát, výrobní linka, laserový senzor, balení refillu, tým nebo pobočka (wireframy na homepage).
- `cs`: věková skupina kroužku 3D tisku, délka a obsah online kurzu Fusion 360 (`src/content/home/cs.json`).
- Úvodní text všech zástupných podstránek ve všech jazycích (`src/content/pages/*/*.json`). Obsah stránek přijde v dalších fázích.

**Vyřešené otázky (Jan, 2026-12-02):**
- Lighthouse spuštěn (výsledky výše).
- Hero CTA v `de` a `en`: E-shop + Zakázková výroba.
- Adresa pobočky v JSON-LD smí být.
- Náhled na GitHub Pages: push do `pro-kop/3dfox`.

- Logo: na webu zůstává „3D FOX“ z 3dfox.cz (potvrzeno).

## Otevřené věci do dalších fází (zadání Jana)

1. **Fáze 1 – grafika:** hned na začátku barevnost 60/30/10 podle zadání fáze 0 (světlá 60 %, zelená 30 %, modrá 10 % na tlačítka a CTA) a celkový vizuál postavený na reálných fotkách místo ilustrací.
2. **Dodání reálných fotek** (výroba filamentu, pobočka, tým, kurzy) – dodá Jan.
3. **Obsah samotných podstránek webu.**
4. **Právní informace** – až ke konci fází (ochrana osobních údajů; obchodní podmínky byly z webu vypuštěny).

## Další návrhy

- Přihlášky na kurzy a poptávkové formuláře (vyžaduje výběr externí služby, rozhodne Jan).
- Při nasazení na Webglobe: přesměrování 301 ze starých URL podle `docs/url-inventura.md` a `.htaccess` pro `/` → `/cs/`.
- Po dodání fotek nahradit `ImagePlaceholder` komponentou `<Image>` z `astro:assets`.
- Optimalizace 3D: sdílený buffer pro vlákno místo přestavby geometrie každý snímek. Změřit na slabém mobilu.
- Výběr Git-based CMS. Obsah je na to připravený (JSON se schématy v `src/content.config.ts`).
- Analytika a cookies lišta (rozhodne Jan).
