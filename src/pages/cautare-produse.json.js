/* =========================================================
   /cautare-produse.json – lista produselor pentru căutare.
   Se generează la fiecare publicare a site-ului, deci un
   produs nou din admin apare singur în căutare.
   Câmpuri scurte, ca fișierul să fie mic:
   n = nume, u = adresa, i = poza, c = categoria,
   d = cuvinte din descriere, p = coduri CPV,
   k = numărul din codul de produs (ROBENA1234 → 1234).
   ========================================================= */
import { supabase, toateRandurile } from "../lib/supabase.js";
import { imagineRapida } from "../lib/imagini.js";
import { normalizeaza } from "../lib/cautare.js";
import { numarCod } from "../lib/codProdus.js";

export async function GET() {
  const [produse, categorii] = await Promise.all([
    toateRandurile(() =>
      supabase
        .from("produse")
        .select("id, nume, slug, imagine, descriere, categorie_id, ordine")
        .order("ordine", { ascending: true })
    ),
    supabase.from("categorii").select("id, nume, slug"),
  ]);

  if (produse.error) throw new Error(`Produsele nu au putut fi încărcate: ${produse.error.message}`);
  if (categorii.error) throw new Error(`Categoriile nu au putut fi încărcate: ${categorii.error.message}`);

  const categorie = new Map((categorii.data ?? []).map((c) => [c.id, c]));
  const lista = (produse.data ?? []).filter((p) => categorie.has(p.categorie_id));

  // Cuvintele care apar la foarte multe produse („spitale”, „oferta”…)
  // nu ajută la căutare, așa că nu le trimitem.
  const cuvinteProdus = lista.map(
    (p) => new Set(normalizeaza(p.descriere).split(" ").filter((c) => c.length >= 4 && !/^\d+$/.test(c)))
  );
  const frecventa = new Map();
  for (const set of cuvinteProdus) for (const c of set) frecventa.set(c, (frecventa.get(c) ?? 0) + 1);
  const limita = Math.max(10, lista.length * 0.15);

  const rezultat = lista.map((p, index) => {
    const cat = categorie.get(p.categorie_id);
    return {
      n: p.nume,
      u: `/produse/${cat.slug}/${p.slug}/`,
      i: imagineRapida(p.imagine) ?? "",
      c: cat.nume,
      d: [...cuvinteProdus[index]].filter((c) => frecventa.get(c) <= limita).join(" "),
      p: [...new Set(String(p.descriere ?? "").match(/\b\d{8}-\d\b/g) ?? [])],
      k: numarCod(p.id),
    };
  });

  return new Response(JSON.stringify(rezultat), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}
