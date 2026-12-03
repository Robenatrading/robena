/* =========================================================
   Coduri CPV (Vocabularul comun privind achizițiile publice)
   ---------------------------------------------------------
   Lista completă, în română, vine din fișierul oficial al
   Uniunii Europene (Regulamentul CE nr. 213/2008), salvat în
   src/data/cpv.json ca perechi [cod, denumire].
   Paginile /coduri-cpv/ și /coduri-cpv/<diviziune>/ o afișează.
   ========================================================= */
import lista from "../data/cpv.json";
import { supabase, toateRandurile } from "./supabase.js";

const denumiri = new Map(lista);

// Codul CPV arată așa: 8 cifre, cratimă, cifra de control (ex. 33195100-4).
export const MODEL_COD_CPV = /\b(\d{8}-\d)\b/g;

export function denumireCpv(cod) {
  return denumiri.get(cod) ?? "";
}

export function adresaCpv(cod) {
  return `/coduri-cpv/${cod.slice(0, 2)}/#cpv-${cod}`;
}

/**
 * Nivelul în arbore: 0 = diviziune (33000000), 1 = grupă (33100000),
 * 2 = clasă (33110000), 3 = categorie (33111000), 4+ = subcategorii.
 */
export function nivelCpv(cod) {
  const cifre = cod.slice(0, 8);
  let ultima = 1;
  for (let i = 2; i < 8; i++) if (cifre[i] !== "0") ultima = i;
  return Math.max(0, ultima - 1);
}

/** Cele 45 de diviziuni (primele 2 cifre), în ordinea codurilor. */
export function diviziuniCpv() {
  const rezultat = [];
  for (const [cod, denumire] of lista) {
    const prefix = cod.slice(0, 2);
    let diviziune = rezultat.at(-1);
    if (!diviziune || diviziune.prefix !== prefix) {
      diviziune = { prefix, cod, denumire, numar: 0 };
      rezultat.push(diviziune);
    }
    diviziune.numar++;
  }
  return rezultat;
}

/** Toate codurile unei diviziuni, ca { cod, denumire, nivel }. */
export function coduriDiviziune(prefix) {
  return lista
    .filter(([cod]) => cod.startsWith(prefix))
    .map(([cod, denumire]) => ({ cod, denumire, nivel: nivelCpv(cod) }));
}

export const numarTotalCpv = lista.length;

/**
 * Produsele ROBENA grupate după codurile CPV scrise în descriere.
 * Rezultat: Map(cod → [{ nume, url }]).
 */
let promisiuneProduse;

export function produseDupaCpv() {
  promisiuneProduse ??= Promise.all([
    toateRandurile(() =>
      supabase.from("produse").select("id, nume, slug, descriere, categorie_id, ordine").order("ordine")
    ),
    supabase.from("categorii").select("id, slug"),
  ]).then(([produse, categorii]) => {
    if (produse.error) throw new Error(`Produsele nu au putut fi încărcate: ${produse.error.message}`);
    if (categorii.error) throw new Error(`Categoriile nu au putut fi încărcate: ${categorii.error.message}`);

    const slugCategorie = new Map((categorii.data ?? []).map((c) => [c.id, c.slug]));
    const harta = new Map();

    for (const p of produse.data ?? []) {
      const categorie = slugCategorie.get(p.categorie_id);
      if (!categorie) continue;
      const coduri = new Set(String(p.descriere ?? "").match(MODEL_COD_CPV) ?? []);
      for (const cod of coduri) {
        if (!denumiri.has(cod)) continue;
        if (!harta.has(cod)) harta.set(cod, []);
        harta.get(cod).push({ nume: p.nume, url: `/produse/${categorie}/${p.slug}/` });
      }
    }
    return harta;
  });

  return promisiuneProduse;
}
