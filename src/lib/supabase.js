import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  import.meta.env.PUBLIC_SUPABASE_URL,
  import.meta.env.PUBLIC_SUPABASE_ANON_KEY
);

/**
 * Supabase trimite cel mult 1000 de rânduri la o cerere.
 * Funcția cere rândurile în pagini de câte 1000 până le ia pe toate.
 * `cerere` construiește interogarea de la zero la fiecare pagină, de ex.:
 *   toateRandurile(() => supabase.from("produse").select("id, nume").order("ordine"))
 * Ordinea după id e adăugată la final, ca paginile să nu se suprapună.
 */
export async function toateRandurile(cerere, marimePagina = 1000) {
  const toate = [];
  for (let de = 0; ; de += marimePagina) {
    const { data, error } = await cerere()
      .order("id", { ascending: true })
      .range(de, de + marimePagina - 1);
    if (error) return { data: null, error };
    toate.push(...(data ?? []));
    if (!data || data.length < marimePagina) return { data: toate, error: null };
  }
}
