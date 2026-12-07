/* =========================================================
   Anunță Bing (și celelalte motoare IndexNow) despre paginile
   noi sau modificate de la ultima publicare.
   Rulat de .github/workflows/deploy.yml, după publicare.
   Utilizare: node scripts/indexnow.mjs <lista-veche.json> <versiune-asteptata>
   Nu oprește niciodată publicarea: la orice problemă doar scrie un avertisment.
   ========================================================= */
import fs from "node:fs";

const SITE = "https://robena.ro";
const HOST = "robena.ro";
const CHEIE = "895857e68f2df2ab3dd23a0dd04c9a9b"; // fișierul public/<cheie>.txt
const [, , fisierVechi, versiuneAsteptata] = process.argv;

const pauza = (ms) => new Promise((r) => setTimeout(r, ms));

async function citesteJson(adresa) {
  const raspuns = await fetch(`${adresa}?t=${Date.now()}`, { cache: "no-store" });
  if (!raspuns.ok) throw new Error(`${adresa}: ${raspuns.status}`);
  return raspuns.json();
}

try {
  // 1. Așteptăm ca site-ul să servească varianta nouă (max. ~10 minute).
  let laZi = false;
  for (let i = 0; i < 40 && !laZi; i++) {
    try {
      laZi = (await citesteJson(`${SITE}/versiune.json`)).v === versiuneAsteptata;
    } catch {}
    if (!laZi) await pauza(15000);
  }
  if (!laZi) {
    console.log("::warning::Varianta nouă nu a apărut la timp pe site; IndexNow e sărit de data asta.");
    process.exit(0);
  }

  // 2. Comparăm amprentele paginilor.
  const nou = await citesteJson(`${SITE}/indexnow-pagini.json`);
  let vechi = {};
  try {
    vechi = JSON.parse(fs.readFileSync(fisierVechi, "utf8"));
  } catch {
    console.log("Nu există listă veche: se anunță toate paginile (o singură dată).");
  }

  const schimbate = Object.keys(nou).filter((url) => vechi[url] !== nou[url]);
  // Paginile șterse: le anunțăm și pe ele, ca Bing să afle că nu mai există.
  const sterse = Object.keys(vechi).filter((url) => !(url in nou));
  const lista = [...schimbate, ...sterse].slice(0, 10000);

  console.log(`Pagini noi/modificate: ${schimbate.length}, șterse: ${sterse.length}`);
  if (lista.length === 0) process.exit(0);

  // 3. Trimitem lista la IndexNow (o singură cerere ajunge la toate motoarele participante).
  //    Uneori Bing răspunde temporar 403 („SiteVerificationNotCompleted”)
  //    sau 429 (prea multe cereri): mai încercăm de câteva ori, cu pauză.
  for (let incercare = 1; incercare <= 5; incercare++) {
    const raspuns = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: HOST,
        key: CHEIE,
        keyLocation: `${SITE}/${CHEIE}.txt`,
        urlList: lista,
      }),
    });
    console.log(`IndexNow a răspuns (încercarea ${incercare}): ${raspuns.status} ${await raspuns.text()}`);
    if (raspuns.status < 400) break;
    if (incercare === 5) console.log("::warning::IndexNow a refuzat lista (vezi răspunsurile de mai sus).");
    else await pauza(60000);
  }
} catch (eroare) {
  console.log(`::warning::IndexNow: ${eroare.message}`);
}
