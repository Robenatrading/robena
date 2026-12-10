/* =========================================================
   /llms-full.txt – lista completă a produselor pentru
   asistenții AI: nume, adresă, descriere scurtă, coduri CPV.
   Se generează la fiecare publicare (produsele noi apar singure).
   ========================================================= */
import { catalogComplet, cuDe, SITE } from "../lib/catalogAI.js";
import { descriereScurta } from "../lib/descriere.js";
import { denumireCpv } from "../lib/cpv.js";
import { firma } from "../lib/firma.js";
import { codProdus } from "../lib/codProdus.js";

export async function GET() {
  const categorii = (await catalogComplet()).filter((c) => c.produse.length > 0);
  const total = categorii.reduce((s, c) => s + c.produse.length, 0);

  const randuri = [
    `# ${firma.nume} – lista completă a produselor`,
    "",
    `> Toate cele ${cuDe(total, "produse")} de pe ${SITE}/, pe categorii. Prețurile nu sunt publice: oferta se cere pentru fiecare produs din pagina lui (butonul „Solicită ofertă”) sau la ${SITE}/contact/, telefon și WhatsApp ${firma.telefonAfisat}. Fiecare produs are un cod (ex. ROBENA1234), care se poate căuta pe site și se trece în cererea de ofertă. Livrare în toată România; vânzare și prin achiziții publice (SEAP / SICAP).`,
    "",
  ];

  for (const c of categorii) {
    randuri.push(`## ${c.nume}`, "", `Pagina categoriei: ${c.url}`, "");
    for (const p of c.produse) {
      const cpv = p.cpv.length
        ? ` CPV: ${p.cpv.map((cod) => `${cod}${denumireCpv(cod) ? ` (${denumireCpv(cod)})` : ""}`).join("; ")}.`
        : "";
      randuri.push(`- [${p.nume}](${p.url}) (cod ${codProdus(p.id)}): ${descriereScurta(p.descriere, p.nume)}${cpv}`);
    }
    randuri.push("");
  }

  return new Response(randuri.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
