/* =========================================================
   Motorul de căutare a produselor (rulează în browser)
   ---------------------------------------------------------
   Folosit de lupa din meniu (Header.astro) și de pagina
   /cautare/. Datele vin din /cautare-produse.json, generat
   la publicarea site-ului (src/pages/cautare-produse.json.js).

   Ce acceptă:
   - fără diacritice: „patura” = „pătură”;
     (dacă se scriu diacritice, „pături” nu mai aduce „paturi”);
   - singular / plural: „pături”, „pătura”, „păturile”;
   - început de cuvânt: „exam” → „examinare”;
   - greșeli de tastare (litere sau cifre greșite, lipsă,
     în plus sau inversate): „ptaura”, „tensiomtru”, „ffp3”;
   - coduri CPV: „33192300” sau „33192300-5”;
   - codul de produs: „ROBENA1234”, „robena 1234”, „Robena-1234”
     sau doar „1234”;
   - cuvinte din descrierea produsului („telecomanda”, „inox”,
     „pliabil”), chiar aproximative; la 3 sau mai multe cuvinte
     nu e nevoie să se potrivească toate.

   Rezultatul are două liste:
   - „potrivite”: produsele care se potrivesc cu ce s-a scris
     (ex. pentru „pat”: întâi paturile, apoi produsele care
     pomenesc patul doar în descriere);
   - „altele”: restul produselor, cele mai apropiate primele.
   ========================================================= */

const CUVINTE_IGNORATE = new Set([
  "de", "din", "pentru", "cu", "si", "sau", "la", "in", "pe", "un", "o",
  "al", "ale", "a", "lui", "lor", "cel", "cea", "cei", "cele", "mai",
  // cuvinte de legătură din frazele scrise în căutare
  "care", "ce", "este", "sunt", "se", "prin", "ca", "cum", "imi", "am",
  "vreau", "caut", "cautam", "doresc", "dorim", "nevoie", "trebuie", "va", "rog",
]);

/** Codul de produs din textul căutat: „ROBENA1234”, „robena 1234” sau doar „1234”. */
function codCautat(text) {
  const simplu = normalizeaza(text);
  const cuPrefix = simplu.match(/(?:^|\s)robena\s?(\d{1,6})(?=\s|$)/);
  if (cuPrefix) return { numar: Number(cuPrefix[1]), cuPrefix: true };
  const doarCifre = simplu.match(/^\d{4,5}$/);
  return doarCifre ? { numar: Number(doarCifre[0]), cuPrefix: false } : null;
}

/** Fără diacritice, litere mici: „Pătură” → „patura”. */
export function normalizeaza(text) {
  return String(text ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Cu diacritice, litere mici: „Pătură” → „pătură” (ş/ţ → ș/ț). */
function cuDiacritice(text) {
  return String(text ?? "")
    .normalize("NFC")
    .toLowerCase()
    .replace(/ş/g, "ș")
    .replace(/ţ/g, "ț")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

function pastreaza(cuvant) {
  return cuvant && !CUVINTE_IGNORATE.has(cuvant) && (cuvant.length >= 2 || /\d/.test(cuvant));
}

/** Cuvintele căutate: { simplu: „paturi”, diacritice: „pături” | null }. */
export function cuvinteCautare(text) {
  const rezultat = [];
  // cod CPV întreg: „33192300-5” → „331923005” (un singur cuvânt)
  const faraCratimaCpv = String(text ?? "").replace(/(\d{8})\s*-\s*(\d)(?!\d)/g, "$1$2");
  for (const cuvant of cuDiacritice(faraCratimaCpv).split(" ")) {
    const simplu = normalizeaza(cuvant).replace(/ /g, "");
    if (!pastreaza(simplu)) continue;
    rezultat.push({ simplu, diacritice: cuvant !== simplu ? cuvant : null });
  }
  return rezultat;
}

/* Rădăcini posibile pentru română: „pături” → pătur / păt, „pătură” → pătur.
   Două cuvinte „au aceeași rădăcină” dacă au cel puțin una comună. */
const SUFIXE = [
  "urilor", "ilor", "elor", "ului", "urile", "iile", "uri", "ele", "ile",
  "lor", "ul", "ua", "le", "ii", "ea", "ei", "i", "e", "a", "ă", "u",
];

const memorieRadacini = new Map();

function radacini(cuvant) {
  let rezultat = memorieRadacini.get(cuvant);
  if (rezultat) return rezultat;
  rezultat = [cuvant];
  if (cuvant.length > 3 && !/\d/.test(cuvant)) {
    for (const sufix of SUFIXE) {
      if (cuvant.endsWith(sufix) && cuvant.length - sufix.length >= 3) {
        rezultat.push(cuvant.slice(0, -sufix.length));
      }
    }
  }
  memorieRadacini.set(cuvant, rezultat);
  return rezultat;
}

/* Câte greșeli (litere înlocuite, lipsă, în plus, inversate) separă două cuvinte.
   Se oprește devreme când depășește „maxim”. */
function distanta(a, b, maxim) {
  if (Math.abs(a.length - b.length) > maxim) return maxim + 1;
  let dinainte = null;
  let anterior = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const curent = [i];
    let minimRand = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let valoare = Math.min(anterior[j] + 1, curent[j - 1] + 1, anterior[j - 1] + cost);
      if (dinainte && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        valoare = Math.min(valoare, dinainte[j - 2] + 1);
      }
      curent[j] = valoare;
      if (valoare < minimRand) minimRand = valoare;
    }
    if (minimRand > maxim) return maxim + 1;
    dinainte = anterior;
    anterior = curent;
  }
  return anterior[b.length];
}

/* Câte greșeli acceptăm, după lungimea cuvântului căutat. */
function toleranta(lungime) {
  if (lungime >= 9) return 3;
  if (lungime >= 5) return 2;
  if (lungime >= 4) return 1;
  return 0;
}

/* Cât de bine se potrivește un cuvânt căutat cu un cuvânt din produs (0…1). */
const memorie = new Map();

function potrivireCuvant(cautat, cuvant) {
  const cheie = `${cautat}|${cuvant}`;
  const salvat = memorie.get(cheie);
  if (salvat !== undefined) return salvat;

  let scor = 0;
  const rc = radacini(cautat);
  const rw = radacini(cuvant);
  const maxim = toleranta(cautat.length);

  if (cautat === cuvant) scor = 1;
  else if (rc.some((r) => rw.includes(r))) scor = 0.95;
  else if (cuvant.startsWith(cautat)) scor = 0.85;
  else if (cuvant.length >= 4 && cautat.startsWith(cuvant) && cautat.length - cuvant.length <= 3) scor = 0.75;
  else if (cautat.length >= 3 && cuvant.includes(cautat)) scor = 0.65;
  else if (maxim > 0) {
    const d = distanta(rc.at(-1), rw.at(-1), maxim);
    const dIntreg = distanta(cautat, cuvant, maxim);
    const celMaiMic = Math.min(d, dIntreg);
    if (celMaiMic <= maxim) {
      scor = 0.8 - 0.08 * celMaiMic;
    } else if (cuvant.length > cautat.length) {
      // cuvânt scris pe jumătate și cu greșeli: „tensiom” → „tensiometru”
      const d2 = distanta(cautat, cuvant.slice(0, cautat.length), maxim);
      if (d2 <= maxim) scor = 0.7 - 0.08 * d2;
    }
  } else if (cautat.length === 3 && cuvant.length >= 3) {
    // cuvinte scurte: o singură literă greșită, doar la început de cuvânt
    if (distanta(cautat, cuvant.slice(0, 3), 1) <= 1) scor = 0.45;
  }

  memorie.set(cheie, scor);
  return scor;
}

/* Asemănare aproximativă (perechi de litere), pentru ordonarea restului. */
function perechi(text) {
  const rezultat = new Set();
  for (let i = 0; i < text.length - 1; i++) rezultat.add(text.slice(i, i + 2));
  return rezultat;
}

function asemanare(a, b) {
  const pa = perechi(a);
  const pb = perechi(b);
  if (!pa.size || !pb.size) return 0;
  let comune = 0;
  for (const p of pa) if (pb.has(p)) comune++;
  return (2 * comune) / (pa.size + pb.size);
}

const cuvinteDin = (text) => text.split(" ").filter(Boolean);

/* Pregătește produsele o singură dată (cuvintele normalizate). */
export function pregatesteProduse(produse) {
  return produse.map((p) => ({
    ...p,
    _nume: normalizeaza(p.n),
    _cuvinteNume: cuvinteDin(normalizeaza(p.n)),
    _cuvinteNumeD: cuvinteDin(cuDiacritice(p.n)),
    _cuvinteCategorie: cuvinteDin(normalizeaza(p.c)),
    _cuvinteCategorieD: cuvinteDin(cuDiacritice(p.c)),
    _cuvinteDescriere: cuvinteDin(p.d ?? ""),
    _cpv: (p.p ?? []).map((cod) => cod.replace(/\D/g, "")),
  }));
}

function celMaiBun(cautat, cuvinte) {
  let maxim = 0;
  for (const cuvant of cuvinte) {
    const scor = potrivireCuvant(cautat, cuvant);
    if (scor > maxim) {
      maxim = scor;
      if (maxim === 1) break;
    }
  }
  return maxim;
}

/* Potrivirea unui cuvânt căutat cu o listă de cuvinte, ținând cont
   de diacritice dacă au fost scrise („pături” ≠ „paturi”). */
function potrivire(cuvantCautat, cuvinteSimple, cuvinteDiacritice) {
  const simplu = celMaiBun(cuvantCautat.simplu, cuvinteSimple);
  if (!cuvantCautat.diacritice) return simplu;
  const exact = celMaiBun(cuvantCautat.diacritice, cuvinteDiacritice);
  return Math.max(exact, simplu * 0.8);
}

// Potrivire „sigură” (cuvânt exact, plural/singular, început de cuvânt)
// și potrivire „cu greșeli”. Greșelile contează doar pentru cuvintele
// la care nu există nicio potrivire sigură (ex. „masca” nu aduce și „masă”).
const PRAG_SIGUR = 0.85;
const PRAG_GRESELI = 0.6;

function principalProdus(cuvantCautat, produs) {
  const inNume = potrivire(cuvantCautat, produs._cuvinteNume, produs._cuvinteNumeD);
  const categorie = potrivire(cuvantCautat, produs._cuvinteCategorie, produs._cuvinteCategorieD);
  const inCategorie = categorie * 0.8;
  const cifre = cuvantCautat.simplu.replace(/\D/g, "");
  const inCpv =
    /^\d{3,}$/.test(cuvantCautat.simplu) && produs._cpv.some((cod) => cod.startsWith(cifre))
      ? 0.9
      : 0;
  // „gasit”: cuvântul e în nume, în categorie („chirurgicală” → Instrumentar chirurgical) sau în CPV
  return { inNume, principal: Math.max(inNume, inCategorie, inCpv), gasit: Math.max(inNume, categorie, inCpv) };
}

/* Cât de bine trebuie să se potrivească un cuvânt în descriere ca să conteze:
   - când cuvântul există undeva fără greșeli: exact / aceeași rădăcină,
     iar începutul de cuvânt doar la cuvinte de 5+ litere („inox” ≠ „inoxidabil” e ok, „pat” ≠ „patru”);
   - altfel (cuvânt scris cu greșeli): o singură greșeală, la cuvinte de 5+ litere. */
function pragDescriere(cuvant, prag) {
  const lung = cuvant.simplu.length >= 5;
  if (prag === PRAG_SIGUR) return lung ? 0.85 : 0.95;
  return lung ? 0.72 : 0.95;
}

/* Câte cuvinte trebuie găsite: toate până la 2 cuvinte; la fraze mai lungi
   se acceptă câteva lipsă (3 → 2, 4 → 3, 5 → 3, 6 → 4). */
function cuvinteNecesare(numar) {
  return numar <= 2 ? numar : numar - Math.floor((numar - 1) / 2);
}

export function cauta(produsePregatite, text) {
  const cuvinte = cuvinteCautare(text);
  if (!cuvinte.length) return { cuvinte, potrivite: [], altele: [] };

  // Codul de produs („ROBENA1234”): produsul acela, direct
  const cod = codCautat(text);
  const produsCod = cod ? produsePregatite.find((p) => p.k === cod.numar) : undefined;
  if (produsCod && cod.cuPrefix) return { cuvinte, potrivite: [produsCod], altele: [] };

  const frazaCautata = cuvinte.map((c) => c.simplu).join(" ");

  const praguri = cuvinte.map((cuvant) => {
    const pragD = pragDescriere(cuvant, PRAG_SIGUR);
    return produsePregatite.some(
      (p) =>
        principalProdus(cuvant, p).gasit >= PRAG_SIGUR ||
        celMaiBun(cuvant.simplu, p._cuvinteDescriere) >= pragD
    )
      ? PRAG_SIGUR
      : PRAG_GRESELI;
  });

  const necesare = cuvinteNecesare(cuvinte.length);

  const evaluate = produsePregatite.map((produs) => {
    let scor = 0;
    let importante = 0;
    let apropiere = 0;

    for (const [index, cuvant] of cuvinte.entries()) {
      const { principal, gasit } = principalProdus(cuvant, produs);
      const inDescriere = celMaiBun(cuvant.simplu, produs._cuvinteDescriere);

      if (gasit >= praguri[index] || inDescriere >= pragDescriere(cuvant, praguri[index])) {
        importante++;
      }
      scor += principal * 10 + inDescriere * 2;

      // primul cuvânt din nume contează mai mult („pat” → „Pat de spital…”)
      const primul = potrivire(cuvant, produs._cuvinteNume.slice(0, 1), produs._cuvinteNumeD.slice(0, 1));
      if (primul >= praguri[index]) scor += 3 * primul;

      let celMaiApropiat = 0;
      for (const cuvantNume of produs._cuvinteNume) {
        celMaiApropiat = Math.max(celMaiApropiat, asemanare(cuvant.simplu, cuvantNume));
      }
      apropiere += celMaiApropiat;
    }

    if (produs._nume.startsWith(frazaCautata)) scor += 5;
    else if (cuvinte.length > 1 && produs._nume.includes(frazaCautata)) scor += 3;

    return {
      produs,
      scor,
      importante,
      complet: importante >= necesare,
      ordine: scor + apropiere * 3,
    };
  });

  const dupaNume = (a, b) => a.produs.n.localeCompare(b.produs.n, "ro");

  const potrivite = evaluate
    .filter((e) => e.complet)
    .sort((a, b) => b.importante - a.importante || b.scor - a.scor || dupaNume(a, b))
    .map((e) => e.produs);

  const altele = evaluate
    .filter((e) => !e.complet)
    .sort((a, b) => b.ordine - a.ordine || dupaNume(a, b))
    .map((e) => e.produs);

  // Doar cifre („1234”) care sunt codul unui produs: produsul acela primul
  if (produsCod) {
    return {
      cuvinte,
      potrivite: [produsCod, ...potrivite.filter((p) => p !== produsCod)],
      altele: altele.filter((p) => p !== produsCod),
    };
  }

  return { cuvinte, potrivite, altele };
}

/* Datele se descarcă o singură dată, prima dată când e nevoie de ele. */
let promisiuneDate;

export function incarcaProduse() {
  promisiuneDate ??= fetch("/cautare-produse.json", { cache: "no-cache" }) // mereu lista cea nouă
    .then((raspuns) => {
      if (!raspuns.ok) throw new Error(`HTTP ${raspuns.status}`);
      return raspuns.json();
    })
    .then(pregatesteProduse)
    .catch((eroare) => {
      promisiuneDate = undefined;
      throw eroare;
    });
  return promisiuneDate;
}
