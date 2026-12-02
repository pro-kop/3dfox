# Fáze 0 – Základ webu, jazykové mutace a nástřel homepage

**Cíl:** připravit funkční kostru webu 3dfox.cz ve 4 jazycích, s hlavičkou, patičkou, technickým SEO a prvním návrhem homepage. Na homepage se pak bude ladit grafika a motion prvky, které se přenesou na celý web.

Před začátkem si přečti `CLAUDE.md`. Všechna pravidla z něj platí i tady.

---

## 1. Pracovní prostředí

- Pracovní složka a kořen repozitáře: `Users/jan.prokop/3dfox`.
- Strukturu složek a souborů navrhni sám podle zvyklostí Astra. Výslednou strukturu popiš v souhrnu.
- Pokud do složky nemáš přístup nebo v ní nemůžeš zapisovat, okamžitě se zastav a dej mi vědět.

## 2. Postup a kontrolní bod

### Krok A – Průzkum (před jakýmkoli kódováním)

1. **Prostředí:** ověř, co je nainstalované (Node.js, npm, git) a v jakých verzích. Pokud něco chybí, napiš mi, co je potřeba. Nic neinstaluj globálně.
2. **Inventura stávajících webů:** projdi https://3dfox.cz/ a https://fox-filaments.cz/. Začni u jejich sitemap (pokud existují) a vytvoř `docs/url-inventura.md` se seznamem všech URL obou webů (adresa, název stránky, stručný obsah). Bude sloužit pro pozdější přesměrování.
3. **Podklady pro homepage:** z obou webů vyber texty a obrázky, které se hodí pro homepage (vlastní výroba filamentu, kurzy a kroužky, služby, o firmě). Obrázky a logo stáhni do projektu. Každý zdroj zapiš do `docs/zdroje-obsahu.md` (co, odkud, kde je v projektu). Co stáhnout nejde, vypiš a já to dodám.
4. **E-shop jako vizuální reference:** prohlédni https://www.3dfoxshop.cz/ a zjisti skutečné zaoblení tlačítek a použité barvy. Výsledek zapiš do souhrnu, ať se web s e-shopem vizuálně neliší.

**→ Kontrolní bod:** po kroku A mi pošli krátký report: co jsi zjistil, co chybí, co nešlo otevřít a otázky. Na kódování pokračuj až po mém potvrzení.

### Krok B – Implementace

Pořadí kroků je doporučené. Po každém kroku commit.

1. Založení projektu podle stacku v `CLAUDE.md` (sekce 2). Doplň skutečné verze a příkazy do `CLAUDE.md` (sekce 3).
2. Design tokeny: barvy, písmo, velikosti, zaoblení, stíny a časování animací. Vše jako CSS proměnné a v konfiguraci Tailwindu.
3. Jazyková infrastruktura (bod 3).
4. Layout: hlavička, patička, přepínač jazyka, mobilní menu (body 4 a 5).
5. Stránky: homepage a zástupné stránky ve všech jazycích (bod 6).
6. Technické SEO a AI (bod 7).
7. Nástřel homepage s 3D hero a motion prvky (bod 8).
8. Testy, ověření a souhrn (body 9 a 10).

## 3. Jazykové mutace

- Implementuj podle `CLAUDE.md` (sekce 4): `/cs/`, `/sk/`, `/de/`, `/en/`, kořen `/` přesměruje na `/cs/`.
- V konfiguraci Astra nastav statický výstup, produkční URL `https://3dfox.cz` a jednotné zakončení URL lomítkem. Zvolené nastavení zdůvodni v souhrnu a ověř, že funguje na běžném statickém hostingu (soubory `…/index.html`).
- Mapování stránek mezi jazyky (návrh slugů, můžeš je upravit, ale změnu zdůvodni):

| ID stránky       | cs                       | sk                        | de                     | en                     |
| ---------------- | ------------------------ | ------------------------- | ---------------------- | ---------------------- |
| home             | `/cs/`                   | `/sk/`                    | `/de/`                 | `/en/`                 |
| robotika         | `robotika`               | `robotika`                | `robotik`              | `robotics`             |
| zakazkova-vyroba | `zakazkova-vyroba`       | `zakazkova-vyroba`        | `auftragsfertigung`    | `custom-manufacturing` |
| kurzy            | `kurzy-a-skoleni`        | `kurzy-a-skolenia`        | `kurse-und-schulungen` | `courses-and-training` |
| servis           | `servis-tiskaren`        | `servis-tlaciarni`        | `3d-drucker-service`   | `3d-printer-service`   |
| kontakt          | `kontakt`                | `kontakt`                 | `kontakt`              | `contact`              |
| gdpr             | `ochrana-osobnich-udaju` | `ochrana-osobnych-udajov` | `datenschutz`          | `privacy-policy`       |
| podminky         | `obchodni-podminky`      | `obchodne-podmienky`      | `agb`                  | `terms-and-conditions` |

## 4. Hlavička

- **Sticky.** Na začátku stránky je hlavička přes celou šířku. Při scrollu dolů se plynule **zúží ze stran do středu** a změní se v plovoucí lištu se zaoblením a jemným rozostřením pozadí. Při návratu nahoru se zase roztáhne.
- **Obsah zleva doprava:** logo (odkaz na homepage daného jazyka) → navigace (Robotika, Zakázková výroba, Kurzy a školení, Servis tiskáren, Kontakt) → přepínač jazyka → **tlačítko E-shop** v konverzní barvě.
- **Tlačítko E-shop:** URL podle jazyka z konfigurace (`cs` → https://www.3dfoxshop.cz/, `sk` → https://shop.3dfox.sk/). V `de` a `en` se nezobrazí. Otevírá se v nové kartě (`rel="noopener"`).
- **Mobil:** hamburger menu přes celou obrazovku s animací. Obsahuje navigaci, přepínač jazyka a E-shop.
- **Přístupnost:** ovládání klávesnicí, viditelný focus, odkaz „Přeskočit na obsah“, správné `aria` atributy u menu a přepínače.

## 5. Patička

- **Obsah:**
  - logo a krátký claim (převzatý ze stávajících webů, jinak `[DOPLNIT]`),
  - navigace: stejných 5 stránek jako v hlavičce,
  - právní informace: Ochrana osobních údajů, Obchodní podmínky,
  - odkaz na e-shop (jen `cs` a `sk`),
  - odkaz **„Pro AI asistenty“** na `/llms.txt`,
  - přepínač jazyka, © rok a název firmy.
- **Nedávej tam:** kontakty, telefon, e-mail, adresu ani newsletter.
- Zarovnání do přehledných sloupců. Na mobilu do jednoho sloupce.

## 6. Stránky

- **Homepage** ve 4 jazycích (bod 8).
- **Zástupné stránky** pro všechna ID z tabulky v bodu 3, ve všech jazycích. Mají jen nadpis, krátký úvod `[DOPLNIT]`, hlavičku a patičku. Obsah přijde v dalších fázích.
- **Stránka 404** s odkazy na homepage všech jazyků.

## 7. Technické SEO a AI

- **Meta:** unikátní `title` a `description` pro každou stránku a jazyk, Open Graph a Twitter karty, výchozí OG obrázek, favicon (z loga).
- **`canonical` a `hreflang`** na každé stránce podle `CLAUDE.md`.
- **Sitemap:** generovaná přes `@astrojs/sitemap` s jazykovými alternativami.
- **`robots.txt`:** povolí indexaci všem, včetně AI crawlerů, a odkáže na skutečný soubor sitemapy (ověř jeho název po buildu).
  - Přidej přepínač přes proměnnou prostředí, který pro náhledová nasazení konceptu nastaví `noindex` (v `robots.txt` i v meta). Výchozí hodnota pro lokální vývoj a náhled je **noindex**.
- **Strukturovaná data (JSON-LD):** `Organization` s ověřenými údaji (název, URL, logo, odkazy na e-shopy). Žádné vymyšlené údaje.
- **`/llms.txt`:** shrnutí firmy a webu pro AI asistenty podle aktuální specifikace na https://llmstxt.org/ (formát si ověř).
  - Obsah: kdo je 3D FOX, vlastní výroba filamentu, kurzy a kroužky, služby, e-shopy, odkazy na hlavní stránky všech jazyků.
  - Jazyk: čeština, na začátku krátké shrnutí v angličtině.
  - Fakta jen ze zdrojů (bod 2A). Chybějící údaje nevkládej.
- **Výkon (cíl):** Lighthouse mobil – Performance ≥ 90, Accessibility ≥ 95, SEO 100. Pokud Lighthouse spustit nejde, uveď to v souhrnu jako neověřené.

## 8. Homepage – nástřel

Cíl: technický, moderní a „wow“ dojem, který zároveň vede ke konverzi. Všechny texty ber ze zdrojů (bod 2A). Co chybí, označ `[DOPLNIT]`.

1. **Hero se skutečným 3D (Three.js):**
   - Koncept: 3D cívka filamentu v barvách značky, ze které se odvíjí vlákno. Vlákno vytváří tiskovou dráhu nebo „tiskne“ prvek vrstvu po vrstvě. Scéna reaguje na pohyb myši (jemné natočení) a scroll (odvíjení a přechod do další sekce).
   - Model vytvoř přímo v kódu (procedurálně), bez externích 3D souborů.
   - Nadpis a podnadpis zdůrazňují vlastní výrobu. Dvě CTA:
     - `cs` a `sk`: Kurzy a kroužky + E-shop,
     - `de` a `en`: Zakázková výroba + Kontakt.
   - Statický záložní obrázek pro zařízení bez WebGL a pro `prefers-reduced-motion`. Na mobilu odlehčená verze scény.
2. **Pás důvěry:** krátká fakta o firmě. Čísla jen ověřená ze zdrojů, jinak `[DOPLNIT]`. Animace načítání čísel.
3. **„Od granulátu po cívku“:** scrollem řízený příběh vlastní výroby, jednotlivé kroky postupně. Hlavní důkaz, že nejde o překup. Fakta a fotky z fox-filaments.cz.
4. **Rozcestník služeb:** 4 karty (Robotika, Zakázková výroba, Kurzy a školení, Servis tiskáren) s interaktivním hover efektem.
5. **Kurzy a kroužky:** přehled typů kurzů podle 3dfox.cz a výrazná CTA na stránku kurzů.
6. **E-shop pás** (jen `cs` a `sk`): proč nakupovat přímo od výrobce a odkaz do e-shopu. Bez vymyšlených produktů a cen.
7. **Lokální značka / o nás:** kdo za značkou stojí a odkud je.
8. **Závěrečná CTA** před patičkou.

Motion pravidla: animace jsou plynulé (60 fps), nespouštějí posun layoutu (CLS) a respektují `prefers-reduced-motion`. Na mobilu se těžké efekty zjednoduší.

## 9. Definice hotovo

- [ ] `check`, `lint`, `build` a `test` prochází bez chyb.
- [ ] Všechny stránky z bodu 3 existují ve všech 4 jazycích a vrací 200.
- [ ] Přepínač jazyka vede na odpovídající stránku. `lang`, `canonical` a `hreflang` jsou správně.
- [ ] Tlačítko E-shop vede na správný e-shop v `cs` a `sk` a v `de` a `en` chybí.
- [ ] Hlavička se při scrollu zužuje a roztahuje plynule na všech šířkách.
- [ ] Hero 3D funguje, má záložní obrázek a respektuje `prefers-reduced-motion`.
- [ ] Sitemap, `robots.txt`, `llms.txt`, JSON-LD, favicon a OG obrázek existují a jsou platné.
- [ ] Konzole prohlížeče je bez chyb. Screenshoty na 375, 768 a 1440 px jsou zkontrolované.
- [ ] Kontrast všech použitých barevných kombinací splňuje WCAG AA.
- [ ] `docs/url-inventura.md`, `docs/zdroje-obsahu.md` a `docs/faze-0-souhrn.md` existují.

## 10. Výstup fáze

- `docs/faze-0-souhrn.md` podle struktury v `CLAUDE.md` (sekce 9).
- Do souhrnu přidej: strukturu projektu, skutečné verze, výsledky Lighthouse, screenshoty homepage (uložené v `docs/screenshots/faze-0/`) a seznam míst s `[DOPLNIT]`.
- Doplněné sekce 3 a 11 v `CLAUDE.md`.

## 11. Mimo rozsah fáze 0

- obsah podstránek (kromě zástupného textu),
- formuláře a přihlášky na kurzy,
- CMS pro zákazníka,
- analytika a cookies lišta,
- nasazení na Webglobe, převod domén a přesměrování ze starých URL.

## 12. Otevřené otázky

Zeptej se, až na ně narazíš. Neodhaduj.

1. Jaké právní stránky jsou potřeba (stačí ochrana osobních údajů a obchodní podmínky)?
2. Mají se kurzy nabízet i v `de` a `en`, nebo tam bude jen informace?
3. Je k dispozici logo ve vektoru (SVG)?
4. Mají být v patičce odkazy na sociální sítě?
