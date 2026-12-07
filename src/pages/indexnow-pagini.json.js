/* =========================================================
   /indexnow-pagini.json – câte o „amprentă” pentru fiecare pagină
   importantă (se schimbă doar când se schimbă conținutul paginii).
   La publicare, scriptul scripts/indexnow.mjs compară lista veche
   cu cea nouă și anunță Bing (IndexNow) DOAR paginile noi sau
   modificate. Bing împarte aceste date cu ChatGPT, Copilot,
   DuckDuckGo, Yandex și alte motoare care folosesc IndexNow.
   ========================================================= */
import { createHash } from "node:crypto";
import { catalogComplet, SITE } from "../lib/catalogAI.js";

const amprenta = (date) =>
  createHash("sha1").update(JSON.stringify(date)).digest("hex").slice(0, 16);

export async function GET() {
  const categorii = await catalogComplet();
  const pagini = {};

  // Prima pagină și meniul se schimbă când apare sau dispare o categorie.
  const listaCategorii = categorii.map((c) => [c.nume, c.slug, c.produse.length]);
  pagini[`${SITE}/`] = amprenta(listaCategorii);

  for (const c of categorii) {
    if (c.produse.length === 0) continue;
    pagini[c.url] = amprenta([c.nume, c.produse.map((p) => [p.nume, p.slug, p.imagine])]);
    for (const p of c.produse) {
      pagini[p.url] = amprenta([p.nume, p.descriere, p.imagine, c.slug]);
    }
  }

  return new Response(JSON.stringify(pagini), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}
