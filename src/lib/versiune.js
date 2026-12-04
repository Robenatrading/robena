/* =========================================================
   Versiunea site-ului = numărul publicării de pe GitHub Actions.
   Se schimbă la fiecare publicare (push, admin, publicarea zilnică).
   Fiecare pagină are versiunea ei scrisă în ea; dacă browserul
   arată o pagină veche din cache, scriptul din Header.astro vede
   că /versiune.json are alt număr și reîncarcă pagina nouă.
   ========================================================= */
export const VERSIUNE = process.env.GITHUB_RUN_ID
  ? `${process.env.GITHUB_RUN_ID}-${process.env.GITHUB_RUN_ATTEMPT ?? "1"}`
  : "local";
