/* =========================================================
   /llms.txt – prezentarea site-ului pentru asistenții AI
   (ChatGPT, Claude, Perplexity, Gemini...), după propunerea
   de pe llmstxt.org. Se generează la fiecare publicare, deci
   categoriile noi și numărul de produse sunt mereu la zi.
   Adresa de e-mail NU apare aici intenționat (rămâne ascunsă).
   ========================================================= */
import { catalogComplet, cuDe, SITE } from "../lib/catalogAI.js";
import { seoCategorie } from "../lib/categoriiSeo.js";
import { firma } from "../lib/firma.js";

export async function GET() {
  const categorii = (await catalogComplet()).filter((c) => c.produse.length > 0);
  const total = categorii.reduce((s, c) => s + c.produse.length, 0);

  const randuri = [
    `# ${firma.nume}`,
    "",
    `> ${firma.nume} (robena.ro) este furnizor din România de mobilier medical, aparatură și echipamente medicale, consumabile, instrumentar, produse pentru sterilizare și dezinfecție, echipamente de protecție, mobilier metalic și de birou. Vinde către spitale, clinici, cabinete medicale, laboratoare, instituții publice, școli și companii, inclusiv prin achiziții publice (SEAP / SICAP). Catalogul are ${cuDe(total, "produse")} în ${cuDe(categorii.length, "categorii")}.`,
    "",
    "Informații importante:",
    "",
    "- Prețurile nu sunt afișate pe site: oferta se face la cerere, pentru fiecare produs, împreună cu fișa tehnică.",
    "- Livrare în toată România.",
    "- Produsele pot fi adaptate (dimensiuni, materiale, configurații) cerințelor beneficiarului sau ale caietului de sarcini.",
    "- Fiecare produs are scris codul CPV, util pentru achiziții publice.",
    "- Limba site-ului: română.",
    "",
    "## Categorii de produse",
    "",
    ...categorii.map(
      (c) => `- [${c.nume}](${c.url}): ${seoCategorie(c).descriere} (${cuDe(c.produse.length, "produse")})`
    ),
    "",
    "## Pagini utile",
    "",
    `- [Lista completă a produselor](${SITE}/llms-full.txt): toate produsele, cu adresa, o descriere scurtă și codurile CPV`,
    `- [Cerere de ofertă / contact](${SITE}/contact/): formular pentru cererea de ofertă`,
    `- [Despre ${firma.nume}](${SITE}/despre/)`,
    `- [Coduri CPV](${SITE}/coduri-cpv/): ce este codul CPV și codurile produselor ROBENA TRADING`,
    `- [Sitemap](${SITE}/sitemap-index.xml)`,
    "",
    "## Contact",
    "",
    `- Telefon și WhatsApp: ${firma.telefonAfisat} (${firma.telefon})`,
    `- Formular de ofertă: ${SITE}/contact/`,
    `- Site: ${SITE}/`,
    "",
  ];

  return new Response(randuri.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
