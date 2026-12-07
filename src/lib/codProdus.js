/* =========================================================
   Codul de produs ROBENA (ex. ROBENA1234)
   ---------------------------------------------------------
   Se calculează din numărul produsului în baza de date (id),
   deci nu se schimbă niciodată și e unic. Un produs nou adăugat
   din admin primește singur codul lui.
   Numărul = 1000 + id, ca toate codurile să aibă 4 cifre.
   ========================================================= */

export const PREFIX_COD = "ROBENA";

/** Numărul din cod: id 234 → 1234. */
export function numarCod(id) {
  return 1000 + Number(id);
}

/** Codul afișat: id 234 → „ROBENA1234”. */
export function codProdus(id) {
  return `${PREFIX_COD}${numarCod(id)}`;
}
