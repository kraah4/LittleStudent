# Malý školák 🦊

**Verze:** viz `package.json` · **Build:** viz `build-info.json` (formát `RRRRMMDD-###`). V aplikaci: ⚙️ Nastavení → dole.

Vzdělávací **PWA pro děti**: procvičování po jednotlivých příkladech, s hvězdičkami, animacemi a předčítáním.
Funguje na telefonu, tabletu i počítači (Android, iOS, Windows, Linux, macOS) a po první návštěvě i **offline**.

## Co aplikace umí (MVP)

- **Profily dětí** – jméno a zvířátko, bez registrace a hesla. Data zůstávají jen v zařízení (`localStorage`).
- **Matematika** – sčítání a odčítání do 5 (1–5, bez nuly), do 10 (0–10), do 20 bez přechodu přes desítku a do 20 s přechodem. Nápověda: jablíčka do 5, nad 5 desítkové rámečky.
- **Angličtina** – slovní zásoba podle týdenních plánů 1. třídy (`src/domain/englishVocabulary.ts`), britská výslovnost (hlas en-GB, britský pravopis). Téma probírané tento týden (nebo naposledy) je zvýrazněné.
  - **Slovníček** – obrázkové kartičky podle témat, klepnutím se slovo přečte; i „všechna témata“ s rychlou navigací.
  - **Poslouchej a ukaž** – slovo zazní, dítě vybírá ze 4 obrázků; 2 pokusy, každé slovo 2× s jinými obrázky, hvězdičky jen za napoprvé.
  - **Pexeso** – 6 dvojic, při otočení karty zazní slovo; hvězdičky podle počtu tahů.
- **Matematika – porovnávání** – porovnám počet (skupinky obrázků), píšu znaménka (do 10) a těžší varianta (do 20, blízká čísla, příklady na jedné straně). Jen jeden pokus – ze 3 znamének by šlo tipovat; po chybě názorné vysvětlení tečkami.
- **Matematika – rozklad čísel** – školní „domeček“ (celek ve střeše, dvě části v patře) do 5, do 10 a na desítky a jednotky.
- **Matematika – logika** – úlohy podle ukázek Logické olympiády pro MŠ a 1. třídu (kategorie A1), všechny se generují (`src/domain/logic.ts`):
  - co bude dál? (řady obrázků, v těžší variantě i otáčení šipek),
  - najdi stín (stín se vytváří z emoji, takže vždy přesně sedí),
  - doplň tabulku 3×3 a 4×4 a tabulka se šipkami (v každém řádku i sloupci je každý symbol jednou; chytáky se liší jen barvou, obrysem, směrem nebo podkladem),
  - doplň kruh (chybějící čtvrtka musí sedět obrázkem i natočením).
- **Čtení a psaní** – čtyři tvary písmen (velká/malá, tiskací/psací). Psací písmo je klasické školní, font Playwrite CZ (licence OFL, `src/index.css`). Mezi možnostmi je vždy aspoň jedno písmeno, které si děti pletou (b/d/p, m/n…).
- **Prvouka** – části rostliny (kořen, stonek, list, květ, plod) a „kterou část jíme?“ u ovoce a zeleniny (`src/domain/plants.ts`). Sporné případy (brambora, cibule, hrášek) záměrně chybí.
  - **Stromy** – části stromu (kreslený strom) a 13 stromů a keřů na skutečných fotkách z Wikimedia Commons: listnatý / jehličnatý / keř, čí je to plod a poznávání stromů podle stromu nebo listu (`src/domain/trees.ts`, fotky v `public/photos/trees/`).
  - **Jsem chodec** – semafory, dopravní značky, kde bezpečně přejít, jak se rozhlédnout a reflexní prvky (`src/domain/pedestrian.ts`). Po chybě se vždy vysvětlí proč.
- **Jazyk aplikace** – čeština / angličtina (Nastavení nebo přepínač na výběru profilu). Texty v `src/i18n/messages.ts`.
- **Cvičení** – 20 příkladů postupně, odpověď přes velkou číselnou klávesnici (na počítači i z klávesnice: číslice, Backspace, Enter).
  - 3 pokusy na příklad: po chybě povzbuzení („Skoro!“ jen když je odpověď vedle o 1), před posledním pokusem upozornění.
  - 3. chyba: ukáže se správný výsledek i s nápovědou z jablíček.
  - Každých 5 správně v řadě extra oslava 🔥.
- **Vyhodnocení** – 0–3 ⭐ podle příkladů vyřešených napoprvé (19–20 ⇒ 3, 15–18 ⇒ 2, 10–14 ⇒ 1), souhrn chyb a tlačítko **Procvičit chyby**.
- **Moje úspěchy** (🏆) – souhrn (hvězdičky, vyřešené příklady, nejdelší řada, dny cvičení), 13 odznáčků s ukazatelem pokroku a přehled témat. Nově získané odznáčky se oslaví na obrazovce výsledku. Definice v `src/domain/badges.ts`.
- **Nastavení pro každý profil** – animace, zvuky a předčítání lze vypnout zvlášť.

## Vývoj

```bash
npm install
npm run dev        # vývojový server
npm test           # unit testy doménové logiky (Vitest)
npm run build      # typová kontrola + produkční build do dist/
npm run preview    # náhled produkčního buildu (včetně service workeru)
```

## Verze a build

Aplikace má dvě čísla, obě jsou vidět v ⚙️ Nastavení dole:

- **Verze** (`package.json`) – co se změnilo pro uživatele, ve tvaru `hlavní.vedlejší.oprava`. Do verze 1.0 zůstáváme na `0.x`: aplikace se teprve rodí.
- **Build** (`build-info.json`) – ve tvaru `RRRRMMDD-###`, kde `###` je pořadí buildu v daném dni (`20261214-001`, `20261214-002`, další den zase `-001`).

### Jak zvýšit verzi

| Změna | Příkaz | Příklad |
|---|---|---|
| Oprava chyby, drobnost | `npm version patch --no-git-tag-version` | 0.1.1 → 0.1.2 |
| Nová aktivita nebo předmět | `npm version minor --no-git-tag-version` | 0.1.1 → 0.2.0 |
| Velký milník (první „hotová“ verze) | `npm version major --no-git-tag-version` | 0.9.0 → 1.0.0 |

`--no-git-tag-version` zabrání, aby npm sám vytvořil commit a tag – verzi commitujeme spolu se změnami.

### Jak očíslovat build

```
npm run bump-build
```

Skript `scripts/bump-build.mjs` přečte `build-info.json`: když je v něm dnešní datum, zvýší pořadí o 1, jinak začne dnešním datem a `001`. Spouští se před každým vydáním (nasazením na GitHub Pages).

### Postup vydání

1. Podle rozsahu změn zvýšit verzi (tabulka výše) – jen když se vydává něco nového pro uživatele.
2. `npm run bump-build`
3. `npm test` a `npm run build`
4. Commitnout `package.json`, `package-lock.json` a `build-info.json` spolu se změnami.

Ikony PWA se generují z `public/logo.svg` příkazem `npm run generate-icons`.

## Architektura

| Vrstva | Kde | Poznámka |
|---|---|---|
| Obsah (předměty, témata) | `src/domain/topics.ts` | Nové téma = nový záznam s pravidly, obrazovky se nemění. |
| Pravidla hry | `src/domain/` | Čistý TypeScript bez Reactu: generátor příkladů, stavový automat cvičení, hodnocení, hlášky. Pokryto testy. |
| Úložiště | `src/storage/profileStore.ts` | Verzovaný klíč v `localStorage`, poškozená data aplikaci neshodí. |
| Efekty | `src/services/` | Zvuky syntetizované přes Web Audio (žádné soubory), předčítání přes Web Speech API (český hlas), konfety. |
| UI | `src/screens/`, `src/components/` | React + Tailwind, mobile first; telefon na šířku má příklad a klávesnici vedle sebe. |

Navigace je napojená na historii prohlížeče, takže systémové „zpět“ na Androidu/iOS vrací o obrazovku a nezavírá aplikaci.

## Nasazení na GitHub Pages

1. Založ na GitHubu repozitář (např. `little_student`) a nahraj do něj tento kód (větev `main`).
2. V repozitáři: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Každý push do `main` spustí `.github/workflows/deploy.yml`: testy, build a nasazení.
4. Aplikace poběží na `https://<uživatel>.github.io/<repozitář>/`. Díky relativní cestě (`base: './'`) nezáleží na názvu repozitáře.

**Instalace na zařízení:** Android/Chrome – nabídka *Nainstalovat aplikaci*; iOS – v Safari *Sdílet → Přidat na plochu*.

## Poznámky

- Angličtina se čte britským hlasem (en-GB). Když ho zařízení nemá, použije se jiný anglický hlas a Nastavení na to upozorní. Ve Windows: Nastavení → Čas a jazyk → Řeč → Přidat hlasy → English (United Kingdom).
- Předčítání vyžaduje český hlas v systému. Na iOS/Androidu/Windows obvykle je, na Linuxu nemusí – aplikace pak jen mlčí.
- Projekt leží ve složce synchronizované Nextcloudem; `.sync-exclude.lst` vyřazuje `node_modules` a `dist` ze synchronizace.
- **`overrides` v `package.json`:** `workbox-build` 7.4.1 (přes `vite-plugin-pwa`) chce `glob` 11, který má zranitelnosti hlášené `npm audit` (glob ≤ 14.0.5, minimatch 7–11.0.7). Proto je vynucený `glob` 15, z něhož `workbox-build` volá jen `globSync`, a to se nezměnilo. `npm audit fix --force` by místo toho snížil `vite-plugin-pwa` na 1.1.0. Až vyjde `workbox-build` s novějším `glob`, dá se `overrides` smazat.

## Licence

Copyright © 2026 Lukáš Tomeňuk

Aplikace je svobodný software pod licencí **GNU GPL v3 nebo novější** (`GPL-3.0-or-later`), plné znění je v souboru [LICENSE](LICENSE).

V aplikaci jsou licence vidět v **Nastavení → Licence a autoři**. Seznamy jsou v kódu na dvou místech:

- **Komponenty třetích stran** jsou v `src/domain/thirdPartyLicenses.ts`. Všechny jsou pod licencemi slučitelnými s GPL v3 (MIT, ISC, SIL OFL 1.1). Při přidání nové závislosti do `dependencies` je potřeba seznam doplnit, nástroje jen pro vývoj (`devDependencies`) se neuvádějí.
- **Fotky stromů** z Wikimedia Commons jsou v `src/domain/photoCredits.ts`. Jsou pod licencemi CC BY / CC BY-SA, nebo volné dílo. U každé fotky je uvedený autor, licence a odkaz na zdroj.
