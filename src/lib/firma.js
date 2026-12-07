/* =========================================================
   Datele firmei — folosite în subsol și în datele
   structurate pentru Google (schema.org).
   ---------------------------------------------------------
   COMPLETEAZĂ câmpurile goale ("") cu datele reale.
   Câmpurile goale nu apar pe site.
   ========================================================= */

export const firma = {
  nume: "ROBENA TRADING",
  // Denumirea completă din Registrul Comerțului, ex. "ROBENA TRADING SRL"
  denumireLegala: "",
  cui: "", // ex. "RO12345678"
  regCom: "", // ex. "J33/123/2020"

  // Telefonul a fost scos intenționat de pe site (dec. 2026): contactul se face prin formularul de ofertă.
  email: "robena.trading@yahoo.com",

  adresa: {
    strada: "", // ex. "Str. Exemplu nr. 1"
    localitate: "", // ex. "Suceava"
    judet: "", // ex. "Suceava"
    codPostal: "",
  },
};

/** Datele firmei în format schema.org (Organization). */
export function organizationSchema(siteUrl, descriere) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: firma.nume,
    url: siteUrl,
    logo: {
      "@type": "ImageObject",
      url: `${siteUrl}/images/logo-robena.png`,
    },
    description: descriere,
    areaServed: { "@type": "Country", name: "România" },
    contactPoint: {
      "@type": "ContactPoint",
      url: `${siteUrl}/contact/`,
      contactType: "sales",
      areaServed: "RO",
      availableLanguage: ["Romanian"],
    },
  };

  if (firma.denumireLegala) schema.legalName = firma.denumireLegala;
  if (firma.cui) schema.vatID = firma.cui;

  if (firma.adresa.strada) {
    schema.address = {
      "@type": "PostalAddress",
      streetAddress: firma.adresa.strada,
      addressLocality: firma.adresa.localitate,
      addressRegion: firma.adresa.judet,
      postalCode: firma.adresa.codPostal || undefined,
      addressCountry: "RO",
    };
  }

  return schema;
}
