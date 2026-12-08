# 🏷️ Overenie zliav v e-shopoch (JavaScript Bookmarklet)

Jednoduchý a efektívny **custom nástroj do prehliadača** vo forme JavaScript bookmarkletu na **black-box, funkčné a exploračné testovanie** výpočtu zliav v internetových obchodoch. 

Pomáha testerom a zákazníkom rýchlo odhaliť matematické chyby, nepresné zaokrúhľovanie alebo zavádzajúce marketingové zľavy bez nutnosti otvárať kalkulačku či DevTools.

---

## ✨ Hlavné funkcie

* **Okamžité spustenie jedným kliknutím:** Funguje priamo v adresnom riadku/lište záložiek prehliadača bez inštalácie rozšírení.
* **Inteligentné spracovanie textu (Regex):** Zvláda viacriadkové výbery, rôzne formáty mien (`€`, `eur`, `Kč`), medzery v tisíckach (`1 699,00 €`) aj chýbajúce medzery za znakom meny (`€ušetríte:`).
* **Oddelenie úspory od ceny produktu:** Rozpozná texty ako *"ušetríte"*, *"zľava"* alebo *"úspora"* a overí ich samostatne, aby si nezamenil sumu úspory s výslednou zľavnenou cenou.
* **Kompletná validácia:**
  * Vypočíta reálny rozdiel v eurách.
  * Skontroluje zhodu s uvedenou sumou úspory na webe.
  * Vypočíta skutočnú percentuálnu zľavu a porovná ju s deklarovanou zľavou (vrátane tolerancie na bežné obchodné zaokrúhľovanie).

---

## 🛠️ Inštalácia (Ako to sfunkčniť)

1. Otvorte internetový prehliadač (napr. Google Chrome, Microsoft Edge, Brave).
2. Zobrazte lištu záložiek pomocou klávesovej skratky **`Ctrl + Shift + B`** (na Macu `Cmd + Shift + B`).
3. Kliknite pravým tlačidlom myši na voľné miesto na lište záložiek a zvoľte **Pridať stránku...** (alebo **Pridať novú záložku**).
4. Do poľa **Názov** zadajte napríklad: `Overenie zľavy`
5. Do poľa **Adresa URL** skopírujte celý nasledujúci kód a kliknite na **Uložiť**:

```javascript
javascript:(function(){const sel=window.getSelection().toString().trim();if(!sel){alert("Najprv označte myšou text s cenami a zľavou na stránke.");return;}const clean=sel.replace(/\s+/g," ");const pctMatch=clean.match(/(-?\d+(?:[.,]\d+)?)\s*%/);const pct=pctMatch?Math.abs(parseFloat(pctMatch[1].replace(",","."))):null;let textForPrices=clean.replace(/(-?\d+(?:[.,]\d+)?)\s*%/g," ");let savedAmt=null;const savedMatch=textForPrices.match(/(?:ušetr[íi]te|ušetr[íi]š|zľava|zlava|úspora|uspora|šetrite)\s*:?\s*(\d{1,3}(?:[\s\u00A0]\d{3})+|\d+)(?:[.,]\d{1,2})?\s*(?:€|eur|kč)?/i);if(savedMatch){savedAmt=parseFloat(savedMatch[0].replace(/[^\d.,]/g,"").replace(",","."));textForPrices=textForPrices.replace(savedMatch[0]," ");}const numMatches=[...textForPrices.matchAll(/(?:\d{1,3}(?:[\s\u00A0]\d{3})+|\d+)(?:[.,]\d{1,2})?/g)];const nums=numMatches.map(m=>parseFloat(m[0].replace(/[\s\u00A0]/g,"").replace(",","."))).filter(n=>!isNaN(n)&&n>0);if(nums.length<2){alert("Nenašiel som aspoň dve ceny produktu.\nOznačené: "+clean);return;}const pOrig=Math.max(...nums);const pSale=Math.min(...nums);const diffEur=pOrig-pSale;const realPct=(diffEur/pOrig)*100;let msg="Označený text:\n"+clean+"\n\n";msg+="Cena pred zľavou: "+pOrig.toFixed(2)+" €\n";msg+="Cena po zľave: "+pSale.toFixed(2)+" €\n";msg+="Vypočítaná úspora: "+diffEur.toFixed(2)+" €\n";if(savedAmt!==null){msg+="Uvedená úspora na webe: "+savedAmt.toFixed(2)+" € ("+(Math.abs(diffEur-savedAmt)<=0.05?"SEDÍ":"NESEDÍ")+")\n";}msg+="Skutočná zľava z cien: "+realPct.toFixed(2)+" %\n";if(pct!==null){const expectedSale=pOrig*(1-pct/100);const matchPct=Math.abs(realPct-pct)<=0.6||Math.abs(expectedSale-pSale)<=0.5;if(matchPct){msg+="\nVÝSLEDOK: Zľava "+pct+" % SEDÍ (reálne "+realPct.toFixed(2)+" %, zaokrúhlené na "+Math.round(realPct)+" %).";}else{msg+="\nPOZOR / NESÚLAD: Uvedená zľava "+pct+" % nezodpovedá cenám! Očakávaná cena by bola "+expectedSale.toFixed(2)+" €, skutočná zľava je "+realPct.toFixed(2)+" %.";}}else{msg+="\nPoznámka: V označenom texte nebol nájdený údaj v %.";}alert(msg);})();
```

> **⚠️ Poznámka:** Niektoré prehliadače pri vkladaní kódu do adresného poľa automaticky odstránia predponu `javascript:`. Ak po kliknutí na záložku nič nevyskočí, kliknite na ňu pravým tlačidlom -> **Upraviť** a skontrolujte, či kód začína presne reťazcom `javascript:(function()`.

---

## 🚀 Ako nástroj používať

1. Otvorte ľubovoľný e-shop a prejdite na kartu zľavneného produktu.
2. **Označte myšou textový blok**, ktorý obsahuje pôvodnú cenu, cenu po zľave a percentuálnu zľavu (prípadne aj text o úspore).
3. Kliknite na záložku **Overenie zľavy** na lište prehliadača.
4. Prečítajte si výsledok analýzy vo vyskakovacom okne (`alert`).

---

## 🧪 Príklad testovania (Edge Case)

Pri exploračnom testovaní bol nástroj optimalizovaný aj na zložitejšie formáty výpisu cien, napríklad:

**Vstup (označený text na stránke):**
```text
1 699,00 €ušetríte: 110,00 € (-6%)

1 589,00 €
```

**Výstup skriptu:**
```text
Označený text:
1 699,00 €ušetríte: 110,00 € (-6%) 1 589,00 €

Cena pred zľavou: 1699.00 €
Cena po zľave: 1589.00 €
Vypočítaná úspora: 110.00 €
Uvedená úspora na webe: 110.00 € (SEDÍ)
Skutočná zľava z cien: 6.47 %

VÝSLEDOK: Zľava 6 % SEDÍ (reálne 6.47 %, zaokrúhlené na 6 %).
```

---

## ⚠️ Známe obmedzenia

* **Výber viacerých produktov naraz:** Skript vyberá z označeného textu najvyššie a najnižšie číslo ako pôvodnú a zľavnenú cenu. Ak označíte príliš veľkú časť stránky (napr. celú kategóriu produktov, recenzie `4,8/5` alebo cenu za mernú jednotku), výsledok môže byť skreslený. Vždy označujte iba cenový blok konkrétneho produktu.
* **Content Security Policy (CSP):** Na weboch s extrémne prísnou bezpečnostnou politikou môže prehliadač zablokovať vykonávanie inline bookmarkletov.
