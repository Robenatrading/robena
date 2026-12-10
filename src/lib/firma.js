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

  // Telefon (pus la loc în 10 dec. 2026, număr nou). „telefon” e pentru link-ul de apel (tel:),
  // „whatsapp” e același număr fără „+”, pentru link-ul https://wa.me/...
  telefon: "+40750821459",
  telefonAfisat: "0750 821 459",
  whatsapp: "40750821459",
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
    telephone: firma.telefon,
    areaServed: { "@type": "Country", name: "România" },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: firma.telefon,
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
