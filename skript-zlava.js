/**
 * Overenie zliav v e-shopoch (Browser Bookmarklet)
 * Použitie: Označte na stránke text s cenami a zľavou a spustite bookmarklet.
 */
function verifyDiscountFromSelection() {
  const selection = window.getSelection().toString().trim();

  if (!selection) {
    alert("Najprv označte myšou text s cenami a zľavou na stránke.");
    return;
  }

  // Zjednotenie medzier a zalomení riadkov
  const cleanText = selection.replace(/\s+/g, " ");

  // Extrakcia percentuálnej zľavy (napr. -6%, -20,5 %)
  const pctMatch = cleanText.match(/(-?\d+(?:[.,]\d+)?)\s*%/);
  const pct = pctMatch
    ? Math.abs(parseFloat(pctMatch[1].replace(",", ".")))
    : null;

  // Odstránenie percent, aby sa čísla v % neplietli so sumami
  let textForPrices = cleanText.replace(/(-?\d+(?:[.,]\d+)?)\s*%/g, " ");

  // Samostatné vyčlenenie uvedenej sumy úspory / zľavy (napr. "ušetríte: 110,00 €")
  let savedAmount = null;
  const savedMatch = textForPrices.match(
    /(?:ušetr[íi]te|ušetr[íi]š|zľava|zlava|úspora|uspora|šetrite)\s*:?\s*(\d{1,3}(?:[\s\u00A0]\d{3})+|\d+)(?:[.,]\d{1,2})?\s*(?:€|eur|kč)?/i
  );

  if (savedMatch) {
    savedAmount = parseFloat(
      savedMatch[0].replace(/[^\d.,]/g, "").replace(",", ".")
    );
    textForPrices = textForPrices.replace(savedMatch[0], " ");
  }

  // Extrakcia všetkých ostatných cien produktu
  const numMatches = [
    ...textForPrices.matchAll(
      /(?:\d{1,3}(?:[\s\u00A0]\d{3})+|\d+)(?:[.,]\d{1,2})?/g
    ),
  ];

  const prices = numMatches
    .map((match) =>
      parseFloat(match[0].replace(/[\s\u00A0]/g, "").replace(",", "."))
    )
    .filter((value) => !isNaN(value) && value > 0);

  if (prices.length < 2) {
    alert(`Nenašiel som aspoň dve ceny produktu.\nOznačené: ${cleanText}`);
    return;
  }

  // Najvyššia cena = predpokladaná cena pred zľavou, najnižšia = cena po zľave
  const originalPrice = Math.max(...prices);
  const salePrice = Math.min(...prices);
  const diffEur = originalPrice - salePrice;
  const realPct = (diffEur / originalPrice) * 100;

  // Zostavenie výstupnej správy
  let message = `Označený text:\n${cleanText}\n\n`;
  message += `Cena pred zľavou: ${originalPrice.toFixed(2)} €\n`;
  message += `Cena po zľave: ${salePrice.toFixed(2)} €\n`;
  message += `Vypočítaná úspora: ${diffEur.toFixed(2)} €\n`;

  if (savedAmount !== null) {
    const isSavedMatch = Math.abs(diffEur - savedAmount) <= 0.05;
    message += `Uvedená úspora na webe: ${savedAmount.toFixed(2)} € (${
      isSavedMatch ? "SEDÍ" : "NESEDÍ"
    })\n`;
  }

  message += `Skutočná zľava z cien: ${realPct.toFixed(2)} %\n`;

  if (pct !== null) {
    const expectedSalePrice = originalPrice * (1 - pct / 100);
    const isPctMatch =
      Math.abs(realPct - pct) <= 0.6 ||
      Math.abs(expectedSalePrice - salePrice) <= 0.5;

    if (isPctMatch) {
      message += `\nVÝSLEDOK: Zľava ${pct} % SEDÍ (reálne ${realPct.toFixed(
        2
      )} %, zaokrúhlené na ${Math.round(realPct)} %).`;
    } else {
      message += `\nPOZOR / NESÚLAD: Uvedená zľava ${pct} % nezodpovedá cenám! Očakávaná cena by bola ${expectedSalePrice.toFixed(
        2
      )} €, skutočná zľava je ${realPct.toFixed(2)} %.`;
    }
  } else {
    message += `\nPoznámka: V označenom texte nebol nájdený údaj v %.`;
  }

  alert(message);
}

verifyDiscountFromSelection();
