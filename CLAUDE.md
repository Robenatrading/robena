# Proiect: robena.ro (ROBENA TRADING)

## Cum vrea Robert explicațiile
- Mereu în română, pas cu pas: „Pasul 1, Pasul 2…”, fiecare cu unde se dă click, ce buton, scurtături de tastatură și un „Ca să verifici” la final.
- Fișierele necesare se atașează/indică din nou de fiecare dată.
- Robert nu e programator: explicații simple, fără jargon.

## Cum e construit site-ul
- Astro 7 + Tailwind 4, găzduit pe GitHub Pages (repo Robenatrading/robena, ramura main).
- Datele (produse, categorii) în Supabase; pozele de produs noi în `public/images/produse/catalog/*.webp`, pozele de categorie în `public/images/categorii/*.webp`.
- Domeniul: ROTLD → Cloudflare (DNS + cache) → GitHub Pages.
- Formular contact: Supabase Edge Function `trimite-solicitare` + Resend.

## Automatizări (gata configurate)
- `.github/workflows/deploy.yml`: publică la push, zilnic (cron) și la `workflow_dispatch`; la final golește cache-ul Cloudflare (secretele CLOUDFLARE_ZONE_ID, CLOUDFLARE_API_TOKEN).
- Supabase: webhook-uri (trigger) pe tabelele `produse` și `categorii` → Edge Function `publica-site` → pornește workflow-ul (secrete GITHUB_TOKEN, WEBHOOK_SECRET). Orice salvare din admin republică site-ul în ~2–3 min.

## Ce s-a făcut (6–7 nov. 2026)
- SEO: descrieri formatate (`src/lib/descriere.js`), texte pe categorii (`src/lib/categoriiSeo.js`), H1 homepage, meta description < 160, 404, noindex pe admin, fără schema Product (nu avem prețuri – Robert nu vrea prețuri).
- Subsol simplu pe un rând (`src/components/Footer.astro`); date firmă în `src/lib/firma.js` (CUI/Reg. Com. lăsate goale intenționat).
- Viteză: poze WebP, `src/lib/imagini.js`; adminul micșorează și scoate fundalul automat la încărcare (`src/lib/comprimaImagine.js`).
- Admin categorii (`src/pages/admin-categorii.astro`); meniul și 404 citesc categoriile din baza de date (`src/lib/categoriiSite.js`).
- Categoriile apar în ordine alfabetică (localeCompare „ro”).
- Categoria „Alte produse” desființată; produsele mutate în Aparatură / Echipamente / Consumabile; redirecționări în `astro.config.mjs`.
- Catalog nou: 5 categorii (Sterilizare, Dezinfectanți, Echipamente de protecție, ATI și urgență, Instrumentar chirurgical) + 53 produse; texte originale, NU copiate de pe site-urile furnizorilor.
- Pozele: generate de Robert în Gemini, câte 4 produse pe imagine (grilă 2×2), tăiate în 4, decupate la obiect, fundal alb → transparent, WebP. Legate de produse prin SQL `update public.produse set imagine = '/images/produse/catalog/<slug>.webp' where slug = '<slug>';`.
- 7 nov. 2026: tranșa 1 de poze (6 categorii + 37 produse) publicată; „Alte produse” desființată efectiv (6 produse mutate, redirecționări adăugate).
- 7 nov. 2026: 50 de produse noi de la un furnizor partener (Robert are acordul lui): pozele lor, decupate fără fundal (WebP, max 800 px), și descrieri SEO originale (nume generice, fără mărci/coduri). Ordine 154–203. Paturile albe pe fundal gri au fost „albite” (fundal → alb) în loc de decupate.
- Pentru texte mari în SQL Editor (Supabase): se încarcă fișierul .sql printr-un input de fișier injectat în pagină, nu prin tastare.
- 9 nov. 2026: încă 50 de produse noi (de la doi furnizori parteneri; Robert are acordul lor), ordine 204–253, descrieri originale, fără mărci.
- 9 nov. 2026: toate pozele de produs standardizate: decupate la obiect, margine egală de 3%, max. 800 px, WebP transparent. Cele 15 poze din Supabase Storage au fost mutate în `public/images/produse/catalog/`. Rămâne de înlocuit poza „Birou profesional în L” (e o fotografie de birou mobilat, nu decupată).
- 9 nov. 2026: descrieri unificate (Caracteristici + Domenii de utilizare + paragraf final ofertă/SEAP). Copie a textelor vechi: `backup/backup-produse-2026-11-09.json`.
- 9 nov. 2026: meniul de categorii e alfabetic (`categoriiSite.js`); meniu nou pentru telefon/tabletă (buton cu 3 linii, sub 1024 px) în `Header.astro`.
- Build-ul local (`astro build`) e blocat de Windows (Application Control blochează binarul nativ Astro); se verifică pe site după publicare.

- 2 dec. 2026: coduri CPV adăugate ca ultim rând în descrierea fiecărui produs (226), format „Cod CPV: <cod> – <denumire>” sau „Coduri CPV: …; …”, alese de mine pe tip de produs. Pagina /coduri-cpv/ (ce este CPV + 45 de diviziuni + codurile produselor ROBENA) și /coduri-cpv/<diviziune>/ cu toate cele 9.454 de coduri (sursa oficială UE; date în `src/data/cpv.json`, funcții în `src/lib/cpv.js`); link discret în subsol; codurile din descrieri devin legături (`src/lib/descriere.js`). Copie înainte: `backup/backup-produse-2026-12-02.json`. La produse noi: adaugă tu rândul „Cod CPV: …” la final în descriere.
- Supabase: Robert are mai multe conturi; proiectul e pe contul cu organizația „ROBENA TRADING” („Robenatrading's Project”). Editorul SQL avertizează fals „UPDATE without WHERE” la texte lungi pe mai multe rânduri.
- 2 dec. 2026: căutare nouă. Logica în `src/lib/cautare.js` (fără diacritice, dar „pături” ≠ „paturi” când se scriu diacritice; singular/plural; greșeli de tastare; coduri CPV). Datele vin din `/cautare-produse.json` (generat la publicare, `src/pages/cautare-produse.json.js`), lupa nu mai cere Supabase. Enter în lupă → `/cautare/?q=…` (noindex, scos din sitemap): întâi produsele potrivite, apoi toate celelalte. Testare locală: motorul se poate rula cu node pe produsele descărcate din Supabase (build-ul Astro local tot nu merge).

- 3 dec. 2026: 125 de produse noi (paturi de spital, pătuțuri și paturi pediatrice, canapele de consultație și tratament, saltele, masă de operație, sistem de cântărire), preluate de la un furnizor partener (Robert are acordul lui). **Numele furnizorului nu se scrie nicăieri** (texte, fișiere, commit-uri, notițe). Ordine 254–378; texte originale, fără mărci/coduri de model; fiecare pat are scris tipul acționării (electric / mecanic / hidraulic), numărul exact de funcții și de motoare sau manivele. Categorii: Mobilier medical (111), Echipamente (9: saltele antiescară, sistem de cântărire), Textile (5: saltele din spumă). 27 de paturi au doar fotografii în cameră (nedecupate). „Canapea portabilă de consultație și masaj cu 4 secțiuni” e adăugată **inactivă, fără poză** (singura poză avea filigranul furnizorului) — se activează când avem o poză curată. Copie înainte: `backup/backup-produse-2026-12-03.json`.
- 3 dec. 2026 (a doua tranșă): 94 de produse noi din categoria mese și noptiere, de la același furnizor partener: 5 mese de operație, 21 de mese / scaune / canapele ginecologice, 33 de mese de instrumentar, Mayo, de lucru și suporturi pentru colectoare de pansamente, 21 de noptiere, 14 mese de servit la pat. Toate în Mobilier medical, ordine 379–472. La fiecare masă ginecologică / de operație e scris tipul acționării (electrică / mecanică / hidraulică / mixtă), numărul de motoare sau manete și numărul de funcții; la mesele de servit, cum se reglează înălțimea. 10 produse au doar fotografii în cameră (nedecupate). Siglele producătorilor de pe poze au fost șterse. Copie înainte: `backup/backup-produse-2026-12-03-b.json`.
- 3 dec. 2026 (a treia tranșă): restul catalogului aceluiași furnizor partener, adică **730 de produse noi**, ordine 473–1202. Pe categorii: Mobilier medical 175, Recuperare și mobilitate 88, Cântare medicale 73, Aparatură medicală 62, Diagnostic 56, ATI și urgență 55, Consumabile 51, Mobilier metalic 45, Analizoare și teste rapide 36, Lămpi medicale 36, Mobilier de birou 19, Echipamente de protecție 17, Instrumentar 9, Sterilizare 4, Echipamente 3, Dezinfectanți 1. Categorii noi: 14 Diagnostic, 15 Cântare medicale, 16 Analizoare și teste rapide, 17 Recuperare și mobilitate, 18 Lămpi medicale (poze în `public/images/categorii/`, texte în `categoriiSeo.js`). Modelele foarte asemănătoare au fost unite într-un singur produs („variante”), iar produsele care existau deja pe robena ca produs generic au fost sărite (ex.: aspiratoare și nebulizatoare simple, laringoscoape standard, stetoscoape, pulsoximetre și termometre obișnuite, consumabile de bază). Siglele de pe aparate au fost șterse; pe unele ambalaje (consumabile, teste, pansamente) marca tipărită a rămas. Suprapuneri parțiale cu produsele generice mai vechi (Robert poate decide să ascundă genericul): tensiometre, ecografe, monitoare, EKG, holter, doppler fetal, spirometre, injectomat / pompă volumetrică, incubator, defibrilatoare, tărgi, cântar sugari, termometru, dermatoscop, cadre de mers, scaune WC. Copie înainte: `backup/backup-produse-2026-12-03-c.json`.
- 3 dec. 2026: **Supabase dă cel mult 1000 de rânduri la o cerere.** Cu peste 1000 de produse, ultimele nu mai primeau pagină și nu apăreau în căutare. Orice citire a tuturor produselor trebuie făcută prin `toateRandurile(() => supabase.from("produse")…)` din `src/lib/supabase.js` (folosită deja în paginile de produs, căutare, CPV și admin).
- 4 dec. 2026: meniul „Produse” (desktop) arată 10 categorii, restul cu derulare; bara de derulare e mereu vizibilă (clasa `.lista-categorii-meniu` din `src/styles/global.css`, 10 × 44 px). Site-ul are 1.240 de pagini în sitemap (1 acasă, despre, contact, 17 categorii, 1.174 produse, 1 + 45 pagini CPV).
- 4 dec. 2026: **cache**. GitHub Pages trimite paginile cu „păstrează 10 minute” (Cache-Control: max-age=600) și nu se poate schimba de acolo; Cloudflare nu ține paginile HTML (DYNAMIC) și e golit automat la fiecare publicare. Ca vizitatorii să nu vadă pagini vechi din browser: fiecare pagină are scris numărul publicării (`src/lib/versiune.js`, din GITHUB_RUN_ID), iar scriptul din `Header.astro` îl compară cu `/versiune.json`; dacă diferă, pagina se reîncarcă o dată din server. `/cautare-produse.json` se descarcă cu `cache: "no-cache"`. Ce mai poate rămâne vechi până la 10 min: o poză înlocuită cu același nume de fișier (soluție: nume nou de fișier sau regulă Cloudflare Cache-Control: no-cache, pentru care Robert trebuie să se conecteze el în Cloudflare).

- 4 dec. 2026: în pagina categoriei, sub fiecare produs se trimit doar ~240 de caractere din descriere (`descriereCard` din `src/lib/descriere.js`; pe ecran se văd oricum 3 rânduri). Mobilier medical: 822 KB → 580 KB. Toate produsele erau și înainte în pagină; „doar 39 de produse” venea de la unelte care citesc doar începutul paginii. Descrierea completă rămâne pe pagina produsului.

- 7 dec. 2026: erori Google Search Console. 404: `/produse/mobilier-birou`, `/produse/mobilier-medical/masa-instrumentar-inox`, `/produse/mobilier-medical/noptiera-medicala` (pagini vechi) → redirecționări în `astro.config.mjs`; poza combinezonului tip 4/5/6 avea alt nume de fișier decât în baza de date (redenumită). `/cdn-cgi/l/email-protection` (Cloudflare ascunde e-mailul; Robert vrea să rămână ascuns) → `Disallow: /cdn-cgi/` în robots.txt. Adminul rămâne blocat în robots.txt (intenționat). Butonul „Solicită ofertă” duce acum la `/contact/#produs=…` (nu `?produs=`), ca Google să nu mai vadă sute de adrese de contact „alternative”; contactul citește ambele forme. Normale, nu se repară: redirecționări www/http, paginile vechi „alte-produse” (noindex / dublură), 3 produse „accesate – neindexate” (decizia Google).

- 7 dec. 2026: vizibilitate în AI (ChatGPT, Claude, Perplexity) și Bing. `/llms.txt` și `/llms-full.txt` (toate produsele: nume, link, descriere scurtă, CPV) se generează la publicare (`src/pages/llms*.txt.js`, date din `src/lib/catalogAI.js`); vechiul `public/llms.txt` a fost șters. **E-mailul nu apare intenționat** în llms și nici în datele schema.org (`firma.js`): Robert vrea să rămână ascuns (în pagină îl ascunde Cloudflare). IndexNow: cheia e `public/895857e68f2df2ab3dd23a0dd04c9a9b.txt`; `/indexnow-pagini.json` are o amprentă pe pagină, iar ultimul pas din `deploy.yml` (`scripts/indexnow.mjs`) anunță la Bing doar paginile noi/modificate/șterse.
- 7 dec. 2026: **500 de produse noi** de la un furnizor partener (al doilea; numele nu se scrie nicăieri), ordine 1203–1702. Categorie nouă **19 Ortopedie și orteze** (`ortopedie-orteze`, poză în `public/images/categorii/`, text în `categoriiSeo.js`). Pe categorii: Recuperare și mobilitate 155, Ortopedie și orteze 133, Mobilier medical 86, Diagnostic 32, Echipamente 25, Aparatură 21, ATI 15, Textile 10, Consumabile 8, Lămpi 5, Sterilizare 3, Mobilier metalic 2, Cântare 2, Analizoare/Protecție/Instrumentar câte 1. Produsele care existau deja pe robena au fost sărite; variantele de culoare/mărime sunt unite, dar modele cu construcție diferită (ex. cu roți / fără roți, compresie forte) sunt produse separate. Pozele cu produse albe pe alb sau cu oameni în haine albe au rămas fotografii pe fundal alb (nedecupate). Siglele puse peste poze au fost șterse; pe unele aparate a rămas marca tipărită pe carcasă (pulsoximetre, electrocautere, debitmetru, cântar de dietă). Copie înainte: `backup/backup-produse-2026-12-07.json`.
- 7 dec. 2026 (după-amiază): **4.049 de produse noi** de la un al treilea furnizor partener (numele nu se scrie nicăieri), ordine 1703–5751; total 5.723 de produse. **9 categorii noi** (id 20–28): Oftalmologie, Neurologie, Cardiologie, Ecografie și imagistică, Fizioterapie și hidroterapie, Ginecologie și neonatologie, Kinetoterapie, ORL și audiologie, Endoscopie (poze în `public/images/categorii/`, texte în `categoriiSeo.js`). Pe categorii: Instrumentar chirurgical 2.007, Kinetoterapie 282, ATI 255, Aparatură 217, Fizioterapie 208, Consumabile 161, Mobilier medical 151, Oftalmologie 155, Sterilizare 132, Lămpi 82, Diagnostic 74, ORL 69, Cardiologie 58, Ecografie 55, Endoscopie 38, Neurologie 25, Ginecologie/neonatologie 25, Cântare 17, Dezinfectanți 14 și câteva în alte categorii. Instrumentele chirurgicale păstrează numele eponime (Kocher, Metzenbaum etc.), care nu sunt mărci. Sărite: produsele care existau deja pe robena (și tipurile generice), dublurile interne, suplimentele/cosmeticele, accesoriile care au sens doar cu marca aparatului compatibil. Din texte s-au scos mărcile altor firme, codurile de model, prețurile și garanțiile. **163 de produse nu sunt publicate pentru că nu au poză bună** (filigranul furnizorului, doar simbol/logo, tabel): lista și pozele-model sunt pe Desktop în `robena-fara-poza` (Robert le face cu Gemini); se adaugă când există poză. Pe unele aparate/ambalaje a rămas marca tipărită pe produs. Copie înainte: `backup/backup-produse-2026-12-07-b.json`.
- 7 dec. 2026 (seara): **cod de produs** pentru fiecare produs: `ROBENA` + (1000 + id), ex. ROBENA1234 (`src/lib/codProdus.js`; nu e coloană în baza de date, se calculează din id, deci e fix și unic, iar produsele noi îl primesc singure). Apare sub titlu în pagina produsului, în rezultatele căutării, în `/llms-full.txt` și în cererea de ofertă: butonul „Solicită ofertă” trimite „ROBENA1234 – Nume” în câmpul `produs`, iar funcția `trimite-solicitare` îl pune în subiectul și în corpul e-mailului. Căutarea (`src/lib/cautare.js`) găsește acum și după cod („ROBENA1234”, „robena 1234”, „1234”), după cuvinte din descriere sau din categorie (și cu o greșeală de tastare), iar la 3+ cuvinte acceptă câteva lipsă. **Telefonul a fost scos de pe tot site-ul** la cererea lui Robert (pagina produsului, contact, subsol, schema.org, llms); câmpul „Telefon” din formular (al clientului) a rămas.

## Ce mai e de făcut
- Poze pentru cele 163 de produse din `Desktop/robena-fara-poza/LISTA.txt` (apoi se adaugă pe site).
- Poză curată pentru „Canapea portabilă de consultație și masaj cu 4 secțiuni” (inactivă până atunci).
- Lipsesc pozele Gemini pentru: categoriile Aparatură medicală, Consumabile, Echipamente, Instrumentar chirurgical, Mobilier medical, Sterilizare (format orizontal 3:2) și grilele de produse vechi P02, P04, P06, P08, P10, P12, P14:
  - P02: scaun transport pacienți, scaun WC, aspirator chirurgical, defibrilator AED
  - P04: bureți curățenie, folie stretch, lavete, mănuși
  - P06: cărucior cu sertare, saltea antidecubit, birou în L, birou PAL
  - P08: masă instrumentar, măsuță Mayo, cărucior inox cu bol, paravan pliabil
  - P10: suport perfuzii, taburet medical, banchetă PVC, banchetă metalică
  - P12: aleză, bonetă TNT, câmpuri TNT, cearșaf bumbac
  - P14: husă pernă, halat polar, halat spital, halat TNT
- Slug-urile corespunzătoare sunt în tabelul `produse` (Supabase); grila e mereu: stânga sus, dreapta sus, stânga jos, dreapta jos.

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
