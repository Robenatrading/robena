/* =========================================================
   Catalogul complet (categorii + produse), citit o singură dată
   din Supabase la publicare. Îl folosesc fișierele pentru
   asistenții AI (/llms.txt, /llms-full.txt) și lista pentru
   anunțarea lui Bing (/indexnow-pagini.json).
   ========================================================= */
import { supabase, toateRandurile } from "./supabase.js";

export const SITE = "https://robena.ro";

/** „17 categorii”, dar „36 de produse”, „1174 de produse” (regula din română). */
export function cuDe(n, cuvant) {
  const r = n % 100;
  return `${n} ${r >= 20 || (r === 0 && n > 0) ? "de " : ""}${cuvant}`;
}

let promisiune;

export function catalogComplet() {
  promisiune ??= (async () => {
    const [produse, categorii] = await Promise.all([
      toateRandurile(() =>
        supabase
          .from("produse")
          .select("id, nume, slug, descriere, imagine, categorie_id, ordine")
          .order("ordine", { ascending: true })
      ),
      supabase.from("categorii").select("id, nume, slug"),
    ]);

    if (produse.error) throw new Error(`Produsele nu au putut fi încărcate: ${produse.error.message}`);
    if (categorii.error) throw new Error(`Categoriile nu au putut fi încărcate: ${categorii.error.message}`);

    const lista = (categorii.data ?? [])
      .map((c) => ({
        ...c,
        url: `${SITE}/produse/${c.slug}/`,
        produse: [],
      }))
      .sort((a, b) => a.nume.localeCompare(b.nume, "ro", { sensitivity: "base" }));

    const dupaId = new Map(lista.map((c) => [c.id, c]));

    for (const p of produse.data ?? []) {
      const cat = dupaId.get(p.categorie_id);
      if (!cat) continue;
      cat.produse.push({
        ...p,
        url: `${SITE}/produse/${cat.slug}/${p.slug}/`,
        cpv: [...new Set(String(p.descriere ?? "").match(/\b\d{8}-\d\b/g) ?? [])],
      });
    }

    return lista;
  })();

  return promisiune;
}
