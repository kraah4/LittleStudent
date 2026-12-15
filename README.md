# Malý školák

Malý školák je vzdělávací aplikace pro děti na začátku základní školy. Procvičuje matematiku, čtení, angličtinu a prvouku v krátkých sadách úloh. Funguje v prohlížeči na telefonu, tabletu i počítači.

## Co si děti procvičí

- **Matematika.** Sčítání a odčítání do 5, 10 a 20, porovnávání množství a čísel, rozklad čísel i desítky a jednotky. S počítáním pomáhají jablíčka a desítkové rámečky.
- **Logika.** Pokračování obrázkových řad, hledání stínů, doplňování tabulek a skládání obrázků.
- **Čtení a psaní.** Rozpoznávání velkých a malých písmen v tiskací i psací podobě.
- **Angličtina.** Tematický obrázkový slovníček s předčítáním, hra **Poslouchej a ukaž** a pexeso. Aplikace dává přednost britské výslovnosti, pokud ji zařízení nabízí.
- **Prvouka.** Části rostlin a stromů, poznávání stromů a keřů z fotografií a pravidla bezpečného chování chodců.

Každé dítě si může bez registrace vytvořit vlastní profil se zvířecím avatarem. Za cvičení získává hvězdičky a odznaky, v přehledu vidí svůj pokrok a může si znovu procvičit chyby. Aplikaci lze přepnout mezi češtinou a angličtinou. Zvuky, animace i předčítání se dají nastavit pro každý profil zvlášť.

Produkční verzi lze přidat na plochu, pokud to prohlížeč podporuje. Po prvním načtení fungují cvičení i bez internetu. Dostupnost předčítání závisí na hlasech zařízení.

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

## Licence

Aplikace je dostupná pod licencí [GNU GPL v3 nebo novější](LICENSE). Licence použitých knihoven a fotografií jsou v aplikaci v **Nastavení → Licence a autoři**.
