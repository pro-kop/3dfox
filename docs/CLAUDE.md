# CLAUDE.md – 3D FOX web

Hlavní pravidla a souhrn projektu. Platí pro celou práci na webu.

- Obsah a struktura jednotlivých stránek: `docs/zadani-obsahu.md` (vznikne později).
- Zadání a souhrny fází: `docs/faze-X-zadani.md` a `docs/faze-X-souhrn.md`.

---

## 1. O projektu

- **Zákazník:** 3D FOX
- **Cíl:** sloučit dva stávající WordPress weby do jednoho webu, nakódovaného na míru.
  - https://fox-filaments.cz/ – filamenty a vlastní výroba. Po sloučení **zanikne**.
  - https://3dfox.cz/ – **cílová doména** nového webu.
- **E-shop** (hlavní prodejní kanál, tvoří drtivou většinu obratu):
  - CZ: https://www.3dfoxshop.cz/
  - SK: https://shop.3dfox.sk/
  - DE / EN: zatím neexistuje, ale počítej s tím, že později přibude.
- **Proč odcházíme z WordPressu:** neustálé aktualizace pluginů a obtížné opravy.
- **K čemu web slouží:**
  1. prezentovat firmu a podpořit lokální značku,
  2. dokázat, že si 3D FOX filament vyrábí sám (nejde o překup),
  3. představit kurzy a kroužky (robotika, 3D tisk, modelování) a usnadnit výběr; je to významná obchodní část firmy,
  4. vodit návštěvníky do e-shopu: často a viditelně, ale ne vtíravě.
- **Web je konverzní kanál.** UI a UX mají přednost před vším ostatním.
- **Aktuální stav projektu:** koncept ve vlastním repozitáři, který se pošle zákazníkovi ke schválení. Převod na domény, přesměrování ze starých URL a nasazení zatím neřešíme.

## 2. Technický rámec

- **Výstup:** čistě statický web (HTML, CSS, JS). Žádný server, databáze, přihlašování ani uživatelské účty.
- **Hosting (produkce):** Webglobe, stávající webhosting zákazníka. Nahrávají se tam hotové statické soubory.
- **Úpravy obsahu:** texty bude později upravovat zákazník sám. Obsah proto drž **oddělený od kódu** (content collections / datové soubory po jazycích), aby šlo později připojit editor obsahu (Git-based CMS). Konkrétní CMS se vybere v pozdější fázi, teď ho neinstaluj.
- **Responzivita** je samozřejmost u každé stránky a komponenty, ne samostatný úkol.
- Pokud funkce vyžaduje backend nebo externí službu (formulář, přihláška na kurz, mapa, analytika, cookies lišta), **nevybírej řešení sám**. Popiš možnosti a zeptej se.
- Bez mého schválení nepřidávej externí služby, SaaS ani závislosti mimo stack níže.

### Stack

| Oblast    | Volba                                                                  | Proč                                                                                                                        |
| --------- | ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Framework | **Astro**, statický výstup                                             | Generuje čisté HTML, má vestavěné jazykové routování, sitemapu a content collections. JS se načítá jen tam, kde je potřeba. |
| Jazyk     | **TypeScript**, strict                                                 | Chyby se odhalí při kontrole, ne až v prohlížeči.                                                                           |
| Styly     | **Tailwind CSS** + CSS proměnné pro design tokeny                      | Rychlé ladění UI a jednotný systém.                                                                                         |
| 3D        | **Three.js** (bez dalších obalových knihoven)                          | Skutečné 3D v hero sekci. Načítá se jen na stránkách, které ho používají.                                                   |
| Motion    | **GSAP + ScrollTrigger**                                               | Animace při scrollu a mikrointerakce.                                                                                       |
| Font      | **Space Grotesk**, hostovaný lokálně (Fontsource nebo vlastní soubory) | Kvůli GDPR se nenačítá z Google Fonts.                                                                                      |
| Kvalita   | ESLint, Prettier, `astro check`                                        | Lint, formát, typy.                                                                                                         |
| Testy     | **Playwright** (smoke testy)                                           | Automatická kontrola stránek, konzole a jazykových verzí.                                                                   |
| SEO       | `@astrojs/sitemap`                                                     | Sitemap s jazykovými alternativami.                                                                                         |
| Prostředí | Node.js **aktuální LTS**, npm                                          | Standard, žádný další nástroj navíc.                                                                                        |

- Konkrétní verze **neber z paměti**. Při instalaci nainstaluj aktuální stabilní verze, zapiš je sem a do souhrnu fáze. Řiď se dokumentací pro tu verzi, kterou jsi opravdu nainstaloval.
- U každé knihovny před použitím ověř licenci pro komerční použití.

## 3. Příkazy

Po založení projektu je ověř a uprav podle skutečného `package.json`.

- Instalace: `npm install`
- Dev server: `npm run dev` (adresu a port ber z výstupu příkazu)
- Typová kontrola: `npm run check`
- Lint: `npm run lint`
- Formát: `npm run format`
- Build: `npm run build`
- Náhled buildu: `npm run preview`
- Kontrola formátu: `npm run format:check`
- Testy: `npm run test` (Playwright, proti náhledu buildu; nejdřív `npm run build`). Používá nainstalovaný Google Chrome (`channel: 'chrome'`), Playwright si prohlížeče nestahuje.
- Screenshoty (při běžícím `npm run preview` na portu 4321): `node scripts/screenshots.mjs /cs/ /de/` a `node scripts/screenshots-states.mjs` → `docs/screenshots/faze-0/`. V Git Bash spouštět s `MSYS_NO_PATHCONV=1`, jinak se cesty `/cs/` převedou na cesty Windows.
- Běžící náhled ukončí `npx astro preview stop` (Playwright jinak znovu použije starý server).
- Build pro náhled na GitHub Pages: `PUBLIC_SITE_URL=https://pro-kop.github.io PUBLIC_BASE_PATH=/3dfox/ npm run build` (stejně běží workflow `.github/workflows/pages.yml`).
- Proměnné prostředí: viz `.env.example` (`PUBLIC_SITE_URL`, `PUBLIC_BASE_PATH`, `PUBLIC_INDEXING`). Výchozí build je `noindex`; produkce: `PUBLIC_INDEXING=true`.
- Verze (ověřeno 2026-12-02): Node `24.22.1` (instalace Node 26 LTS na firemním PC není možná), npm `11.19.1`, Astro `7.4.14`, `@astrojs/sitemap` `3.7.7`, `@astrojs/check` `0.9.12`, TypeScript `6.0.3` (TS 7 zatím nepodporuje `@astrojs/check` ani `typescript-eslint`), Tailwind CSS `4.3.5` (`@tailwindcss/vite`), Three.js `0.187.0`, GSAP `3.15.1`, `@fontsource-variable/space-grotesk` `5.3.0`, ESLint `10.16.0`, `typescript-eslint` `8.74.0`, `eslint-plugin-astro` `3.2.3`, Prettier `3.10.1`, Playwright `1.65.2`
- Licence: vše MIT / Apache-2.0, font OFL-1.1, GSAP „Standard No Charge License“ (zdarma i pro komerční použití; nesmí se použít v nástroji, který konkuruje Webflow).

## 4. Jazykové mutace

- **Jazyky:** čeština (`cs`, výchozí), slovenština (`sk`), němčina (`de`), angličtina (`en`).
- **Jedna doména, jazyk v cestě:** `3dfox.cz/cs/…`, `3dfox.cz/sk/…`, `3dfox.cz/de/…`, `3dfox.cz/en/…`. Prefix má i čeština.
- `3dfox.cz/` přesměruje na `/cs/`. Automatické přesměrování podle jazyka prohlížeče nepoužívej.
- **Lokalizované slugy:** každý jazyk má vlastní URL, např. `/cs/obchodni-podminky/` a `/de/agb/`. Mapování stránek mezi jazyky je na **jednom místě v kódu**.
- **Přepínač jazyka** vede vždy na stejnou stránku v jiném jazyce, ne na homepage.
- Každá stránka má `<html lang>`, `canonical`, `hreflang` pro všechny jazyky a `x-default`, který vede na `/cs/`.
- **E-shop podle jazyka** je nastavený v jednom konfiguračním souboru: `cs` → 3dfoxshop.cz, `sk` → shop.3dfox.sk, `de` a `en` → žádný odkaz. Pokud jazyk e-shop nemá, tlačítka a odkazy na e-shop se nezobrazí. Až e-shop pro jazyk vznikne, doplní se jen jeho URL.
- **Texty UI** (navigace, tlačítka, patička) jsou ve slovnících po jazycích, ne natvrdo v komponentách.
- **Překlady:** slovenské, německé a anglické texty, které přeložíš ty, jsou strojový překlad. Vždy je uveď v souhrnu fáze jako „ke kontrole rodilým mluvčím“.

## 5. Design základ

- **Charakter:** technický, moderní web s funkčními motion prvky. Žádná nuda, ale animace musí mít účel a nesmí zdržovat.
- **Barvy:**
  - Hlavní / pozadí: světlý odstín, ne čistě bílá (přesnou hodnotu navrhni a zapiš do sekce 11).
  - Sekundární (konverzní): `#57ab1f`
  - Akcent: `#0086FF`
- **Kontrast (WCAG 2.2 AA) je povinný.** Ověřené hodnoty:
  - bílý text na `#57ab1f` má kontrast jen 2,9 : 1, **nepoužívat**; tmavý text na `#57ab1f` je v pořádku,
  - `#0086FF` na světlém pozadí má kontrast kolem 3,3 : 1. Stačí na velký text, ikony a UI prvky. Pro běžný text a odkazy použij tmavší odstín.
  - Každou novou kombinaci barev ověř výpočtem.
- **Písmo:** Space Grotesk. Ověř, že obsahuje všechny znaky češtiny, slovenštiny a němčiny (ě š č ř ž ý á í é ů ú ť ď ň ľ ĺ ŕ ô ä ö ü ß).
- **Zaoblení:** tlačítka a prvky 10–12 px, sladěné s e-shopem.
- **Hover efekty:** navrhni sám a zapiš je do sekce 11.
- **Motion musí respektovat `prefers-reduced-motion`.** 3D musí mít statický záložní obrázek, pokud chybí WebGL nebo je omezený pohyb.
- **Výkon:** 3D a těžké skripty se načítají až po zobrazení hlavního obsahu. Animace mimo obrazovku se pozastaví.

## 6. Pravidla proti halucinacím (nejvyšší priorita)

- **Nevymýšlej.** Platí to pro API, komponenty, props, konfigurační volby, CSS vlastnosti, názvy balíčků i verze. Pokud si nejsi jistý, že něco v použité verzi existuje, ověř to: ve zdrojovém kódu v `node_modules`, v oficiální dokumentaci pro danou verzi, nebo spuštěním. Když to ověřit nejde, napiš „nevím“ a zeptej se.
- Před úpravou souboru ho přečti. Nepředpokládej obsah souborů, které jsi neotevřel.
- Neodkazuj na soubory, funkce ani proměnné, které jsi v repozitáři nenašel.
- **Přílohy, složky, odkazy a přístupy:** pokud něco z toho nemůžeš otevřít, přečíst nebo stáhnout, okamžitě mi to řekni. Uveď, co přesně nejde a proč. Nikdy nedoplňuj obsah odhadem.
- **Obsah o firmě** ber jen z `docs/zadani-obsahu.md`, ze stávajících webů (sekce 1) a z podkladů, které ti dám. U každého převzatého textu nebo obrázku zapiš zdroj do `docs/zdroje-obsahu.md`.
- Nevymýšlej ceny, termíny, kontakty, adresy, recenze, reference, čísla, tvrzení o výrobě, materiálech ani certifikacích, právní texty, URL ani obrázky. Co chybí, označ viditelně jako `[DOPLNIT: …]`.
- **Nejasnost:** když má zadání víc výkladů nebo chybí informace, zeptej se dřív, než začneš.

## 7. Povinné ověření po každé změně

1. `check`, `lint` a `build` musí projít bez chyb.
2. `test` (Playwright) musí projít. Testy kontrolují minimálně:
   - každá stránka ve všech jazycích vrací 200,
   - konzole prohlížeče je bez chyb,
   - `lang`, `canonical` a `hreflang` jsou správně,
   - přepínač jazyka vede na odpovídající stránku,
   - odkaz na e-shop odpovídá jazyku, případně chybí.
3. U změn UI zkontroluj stránku vizuálně (screenshot) na šířkách 375, 768 a 1440 px.
4. Co ověřit nejde (chybí prostředí, přístup, podklady), výslovně uveď v reportu.

## 8. Zakázané zkratky

- Neupravuj ani nemaž testy jen proto, aby prošly.
- Žádné `@ts-ignore`, `any`, `eslint-disable` ani `!important` jako obejití problému bez mého souhlasu.
- Žádný zakomentovaný nebo vypnutý kód místo opravy.
- Žádný lorem ipsum ani vymyšlený text bez značky `[DOPLNIT]`.
- Žádné globální instalace ani změny systému bez mého souhlasu.

## 9. Práce po fázích

- Všechny podklady fází jsou přímo ve složce `docs/`:
  - `docs/faze-X-zadani.md`: zadání fáze X (číslování od 0),
  - `docs/faze-X-souhrn.md`: souhrn po dokončení fáze X (píšeš ty).
- Na začátku fáze přečti tento soubor, zadání aktuální fáze a souhrny všech předchozích fází.
- Pracuj jen na rozsahu aktuální fáze. Co do ní nepatří, zapiš do souhrnu jako návrh a neimplementuj to.
- Rozhodnutí, která platí pro celý projekt, zapiš do sekce 11. Pokud rozhodnutí není dané zadáním, nejdřív se mě zeptej.
- **Git:** commituj po logických krocích, se srozumitelnou zprávou v češtině. Push a nasazení dělej jen na můj pokyn.

### Struktura `faze-X-souhrn.md`

- **Cíl fáze:** jedna věta.
- **Co se udělalo:** změněné a nové soubory, ke každému jedna věta.
- **Ověřeno:** každý spuštěný příkaz nebo kontrola a jeho skutečný výsledek.
- **Neověřeno:** co se nespustilo nebo nezkontrolovalo a proč.
- **Předpoklady:** co bylo předpokládáno bez ověření.
- **Rozhodnutí:** co jsme rozhodli a proč.
- **Ke kontrole:** strojové překlady a převzaté texty.
- **Otevřené otázky a `[DOPLNIT]`:** seznam chybějících podkladů.
- **Návrhy na další fáze.**

## 10. Komunikace a report

- Odpovídej česky, stručně a věcně.
- Slova „hotovo“, „funguje“ a „opraveno“ používej jen tehdy, když to dokládá výstup z ověření (sekce 7).
- Na konci každého úkolu uveď: co se změnilo, co je ověřeno, co ověřeno není.

## 11. Rozhodnutí projektu (průběžně doplňovat)

- 2026-12-02 – Statický web na Astru, hosting Webglobe – bez backendu, žádné pluginy na údržbu.
- 2026-12-02 – Jazyky na jedné doméně s prefixem i pro češtinu (`/cs/`), lokalizované slugy – jednodušší správa, jedna doména pro SEO, prefixy jsou konzistentní.
- 2026-12-02 – Obsah oddělený od kódu – zákazník bude texty později upravovat sám, CMS se vybere později.
- 2026-12-02 – Hero se skutečným 3D (Three.js) a statickým záložním obrázkem – výrazný technický dojem bez ztráty přístupnosti.
- ~~2026-12-02 – Barvy: sekundární `#57ab1f`, akcent `#0086FF` – zadání od Jana.~~ Nahrazeno rozhodnutím níže.
- 2026-12-02 – Odstíny barev převzaté z e-shopu a loga: zelená `#63B521`, modrá `#188EF0` (Jan). **Role barev (upřesnění Jana, platí od fáze 1): poměr 60/30/10 – světlá je hlavní barva (60 %), zelená doplňková (30 %), modrá je akcent (10 %) pro tlačítka a CTA.** Kontrast: bílý text na `#188EF0` má 3,4 : 1, tedy jen pro velký/tučný text (od cca 19 px tučně), jinak tmavší modrá (např. `#0B6DC2`, 5,3 : 1); bílý text na zelené nikdy (2,6 : 1). Implementace fáze 0 (`src/styles/global.css`) tomu neodpovídá – CTA jsou zelená a modrá je jen v odkazech; opraví fáze 1.
- 2026-12-02 – Zaoblení: tlačítka 10 px (jako e-shop), karty 12 px, velké panely 24 px.
- 2026-12-02 – Hover efekty (fáze 0, k revizi ve fázi 1): tlačítka zesvětlí/vyplní, posunou se o 1 px nahoru a šipka o 3 px doprava; textové odkazy podtržení vykreslené zleva; karty se zvednou o 4 px, okraj zezelená a pod kurzorem svítí zelená stopa; ikony se natočí. Vše 150–600 ms s `ease-out-expo`, při `prefers-reduced-motion` vypnuto.
- 2026-12-02 – Logo webu je „3D FOX“ z 3dfox.cz (`src/assets/logo/`), potvrzeno Janem; dodaný `3dfox-logo.svg` je logo FOX FILAMENTS (použit jen jako zdroj značky pro favicon).
- 2026-12-02 – E-shopy: `cs` 3dfoxshop.cz, `sk` shop.3dfox.sk, `de` 3dfoxshop.de, `en` 3dfoxshop.com (doména zatím neodpovídá, přesměrování zajistí zákazník) – Jan.
- 2026-12-02 – Stránky Robotika a Kurzy a školení jen v `cs`; v `sk`, `de`, `en` se nezobrazují ani v menu – Jan.
- 2026-12-02 – Stránka Obchodní podmínky vypuštěna (web nic neprodává, e-shop má vlastní VOP); Ochrana osobních údajů zůstává – Jan.
- 2026-12-02 – Hero CTA: `cs` Kurzy a kroužky + E-shop, `sk`/`de`/`en` E-shop + Zakázková výroba – Jan.
- 2026-12-02 – Sociální sítě stejné pro všechny jazyky: FB 3dfoxcz, IG 3dfoxcz, IG 3dfoxsk; social proof: Heureka.cz (cs), Heureka.sk (sk), Trusted Shops (de) – Jan.
- 2026-12-02 – Počet barevných variant: „25+“ – Jan.
- 2026-12-02 – Chybějící fotky: wireframe s popisem `[DOPLNIT: …]` (`ImagePlaceholder`) s pevným poměrem stran – Jan dodá fotky později.
- 2026-12-02 – Vizuální směr (Jan): web staví na reálných fotkách zakomponovaných do layoutu; žádné kreslené/„AI“ ilustrace. Grafika fáze 0 (kreslený záložní obrázek hero, obrysové ikony, procedurální 3D hero) tomu neodpovídá a řeší se ve fázi 1.
- 2026-12-02 – Jazykové routování: mapa stránek v `src/i18n/routes.ts`, kořen `/` přesměruje meta refreshem (statický hosting neumí 301 bez konfigurace serveru); pokud stránka v jazyce chybí, přepínač vede na homepage jazyka.
- 2026-12-02 – `trailingSlash: 'always'` + `build.format: 'directory'` – každá stránka je `…/index.html`, funguje na Webglobe i GitHub Pages bez přepisovacích pravidel.
- 2026-12-02 – Náhled konceptu na GitHub Pages (`pro-kop/3dfox`) přes GitHub Actions, vždy `noindex`.
- 2026-12-02 – 3D hero na mobilu (odlehčená verze) se spouští až po první interakci (scroll, dotyk, klávesa); do té doby statický obrázek. Na desktopu po načtení stránky v nečinnosti prohlížeče. Důvod: vytvoření WebGL kontextu a překlad shaderů blokovaly hlavní vlákno (Lighthouse mobil 85–88 → 100).
- 2026-12-02 – Preload písma Space Grotesk (latin + latin-ext) – bez posunu layoutu po výměně písma (CLS 0,078 → 0).
- 2026-12-02 – Adresa pobočky (Srbská 497, Liberec) smí být v JSON-LD, v patičce ne – Jan.
