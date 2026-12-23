/**
 * Company contact details: one source for the footer, About, Careers and
 * Contact pages and their structured data. Change them here only.
 */
export const COMPANY = {
  name: "Heyday Ventures",
  legalName: "Heyday Ventures",
  address: {
    /** As printed on the site (footer, Contact, Privacy), linked to `mapsUrl`. */
    display: "31/25 - 31/30 | 33rd Floor, Gold Tower, Wave One, Noida, Gautam Buddha Nagar, Uttar Pradesh - 201301 | India",
    short: "Gold Tower, Wave One, Noida",
    street: "31/25 - 31/30, 33rd Floor, Gold Tower, Wave One",
    locality: "Noida",
    region: "Uttar Pradesh",
    postalCode: "201301",
    country: "IN",
  },
  /** Google Maps pin for the head office (shared by the owner). */
  mapsUrl: "https://maps.app.goo.gl/JTwEnmAoNeifWAhz6",
  email: "support@heydayventures.co.in",
  tollFree: { display: "1800 890 8577", tel: "tel:18008908577", e164: "+91-1800-890-8577" },
  social: {
    instagram: "https://www.instagram.com/heyday_ventures_heysol_energy/",
    linkedin: "https://in.linkedin.com/company/heyday-ventureswms",
  },
} as const;
