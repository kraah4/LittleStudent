# Malý školák

Malý školák je vzdělávací aplikace pro děti na začátku základní školy. Procvičuje matematiku, čtení, angličtinu a prvouku v krátkých sadách úloh. Funguje v prohlížeči na telefonu, tabletu i počítači.

## Co si děti procvičí

- **Matematika.** Počítání obrázků a čárek, sčítání s obrázky, hádanka „Co je pod hrnkem?“ a skládání vláčků z vagonků. Dále sčítání a odčítání do 5, 10 a 20, porovnávání množství a čísel, rozklad čísel i desítky a jednotky. Výsledek se zkontroluje sám, jakmile má správný počet číslic. Kratší odpověď dítě potvrdí fajfkou. S počítáním pomáhají jablíčka a desítkové rámečky.
- **Logika.** Pokračování obrázkových řad, hledání stínů, doplňování tabulek a skládání obrázků.
- **Čtení a psaní.** Rozpoznávání velkých a malých písmen v tiskací i psací podobě.
- **Angličtina.** Tematický obrázkový slovníček s předčítáním, hra **Poslouchej a ukaž** a pexeso. Aplikace dává přednost britské výslovnosti, pokud ji zařízení nabízí.
- **Prvouka.** Části rostlin a stromů, poznávání stromů a keřů z fotografií a pravidla bezpečného chování chodců.

Každé dítě si může bez registrace vytvořit vlastní profil se zvířecím avatarem. Jméno i zvířátko jde později změnit a profil smazat (**Upravit profily** na úvodní obrazovce). Za cvičení získává hvězdičky a odznaky, v přehledu vidí svůj pokrok a může si znovu procvičit chyby. Aplikaci lze přepnout mezi češtinou a angličtinou. Zvuky, animace i předčítání se dají nastavit pro každý profil zvlášť.

Produkční verzi lze přidat na plochu, pokud to prohlížeč podporuje. Po prvním načtení fungují cvičení i bez internetu. Novou verzi z webu si aplikace stáhne sama: hledá ji při otevření, při návratu do aplikace a každou hodinu. Nasadí ji, až je dítě v nabídce, nikdy uprostřed cvičení. Dostupnost předčítání závisí na hlasech zařízení.

### Témata v jednotlivých předmětech

| Předmět | Témata |
|---|---|
| **Matematika** | Spočítej obrázky · Spočítej jen jeden druh · Čárky · Sčítání s obrázky · Co je pod hrnkem? · Vláčky z vagonků · Sčítání a odčítání do 5 a do 10 · Do 20 bez přechodu a s přechodem přes desítku · Porovnávání (počet, znaménka, těžší do 20) · Rozklad čísel do 5 a do 10 · Desítky a jednotky |
| **Logika** (v Matematice) | Co bude dál? (lehčí a těžší) · Najdi stín · Doplň tabulku 3×3 a 4×4 · Tabulka se šipkami · Doplň kruh |
| **Čtení a psaní** | Písmena velká a malá tiskací · velká a malá psací · tiskací a psací · všechny čtyři tvary |
| **Angličtina** | Ve škole · Barvy · Čísla 1–10 · Ovoce a zelenina · Krajina a město · Halloween · Opaky · Sněhulák a zima (každé téma má slovníček, Poslouchej a ukaž a pexeso) |
| **Prvouka** | Části rostliny · Kterou část ovoce a zeleniny jíme? · Části stromu · Listnatý, jehličnatý, nebo keř? · Čí je to plod? · Poznáš strom? · Jsem chodec |

## Jak aplikaci spustit

Doporučená verze je **Node.js 26** (aktuální LTS) s npm, funguje i Node.js 24. V terminálu v kořeni projektu použij následující příkazy.

```bash
npm ci
npm run dev
```

Otevři v prohlížeči adresu, kterou vypíše terminál. Po spuštění vyber nebo vytvoř profil a zvol předmět a cvičení.

### Produkční sestavení a testy

Následující příkaz sestaví produkční verzi a po úspěšném sestavení spustí místní náhled. V něm lze vyzkoušet i režim offline.

```bash
npm run build && npm run preview
```

Testy spustíš příkazem `npm test`.

## Verze

| Verze | Build |
|---|---|
| **0.3.0** | `20261216-001` |

Verze je v `package.json`, build v `build-info.json`. Při vydání nové verze se mění obě místa i tato tabulka. V aplikaci jsou verze a build vidět v **Nastavení**.

## Licence

Aplikace je dostupná pod licencí [GNU GPL v3 nebo novější](LICENSE). Licence použitých knihoven a fotografií jsou v aplikaci v **Nastavení → Licence a autoři**.
