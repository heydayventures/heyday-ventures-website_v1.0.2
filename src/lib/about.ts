/**
 * About Us content, adapted from heyday-ventures.com/about-us.
 * Only figures the company publishes are used; no placeholder counters.
 */

export const ABOUT_HERO = {
  kicker: "About Heyday Ventures",
  title: "Solar equipment, chosen and supported by engineers",
  lede: "We are a solar PV product specialist based in Noida. Before we recommend a sensor, a logger or a SCADA platform, we learn how your procurement and O&M teams work, then supply, pre-engineer and support the system that makes their day simpler.",
} as const;

/** Published facts only (sources: the company's About page). */
export const ABOUT_CREDENTIALS = [
  {
    id: "gw",
    value: "25 GW+",
    label: "of solar projects worldwide run turnkey weather stations built on Kipp & Zonen sensors",
  },
  {
    id: "experience",
    value: "20+ yrs",
    label: "of PV-industry experience leading the company",
  },
  {
    id: "contact",
    value: "1 contact",
    label: "dedicated to every customer, from enquiry to after-sales",
  },
] as const;

export const ABOUT_APPROACH = {
  kicker: "How we work",
  title: "Technical features are only half the job",
  lede: "Working well with solar developers means understanding the people who buy, install and maintain the equipment. Every project follows the same four steps.",
  steps: [
    {
      id: "listen",
      title: "Listen",
      body: "We start with procurement and O&M: what they buy, what fails on site and what slows them down.",
    },
    {
      id: "engineer",
      title: "Pre-engineer",
      body: "We specify the system before the order: sensor class, datalogger, communications and software.",
    },
    {
      id: "supply",
      title: "Supply",
      body: "Original products from authorised brands, with prices updated weekly for regular customers and dealers.",
    },
    {
      id: "support",
      title: "Support",
      body: "Technical help before and after the sale, timely maintenance and one person who knows your project.",
    },
  ],
  lines: [
    { label: "Weather monitoring stations", href: "/products/weather-monitoring-station" },
    { label: "Solar SCADA", href: "/products/software" },
    { label: "PV analyzers", href: "/products/pv-analyzer" },
    { label: "Solar forecasting", href: "/products/sky-forecast" },
    { label: "Dataloggers", href: "/products/dataloggers" },
  ],
} as const;

export const ABOUT_VISION =
  "To be India’s largest solar equipment distribution company for utility-scale and rooftop projects.";

export const ABOUT_MISSION = [
  {
    id: "grow",
    verb: "Grow",
    body: "Become the most trusted solar distributor in the market by putting the customer first and tailoring what we offer.",
  },
  {
    id: "lead",
    verb: "Lead",
    body: "Lead India’s solar equipment market with technology designed in-house, quick service and deep technical expertise.",
  },
  {
    id: "ensure",
    verb: "Ensure",
    body: "Build a presence across the country so every site gets accurate, reliable and robust solutions.",
  },
  {
    id: "fulfil",
    verb: "Fulfil",
    body: "Answer quickly and customise products to the needs of each project and each customer.",
  },
] as const;

export type AboutValueIcon = "local" | "original" | "engage" | "pricing";

export const ABOUT_VALUES: readonly { id: string; icon: AboutValueIcon; title: string; body: string }[] = [
  {
    id: "local",
    icon: "local",
    title: "Local marketing",
    body: "Technical and customer support close to your project, before and after the sale.",
  },
  {
    id: "original",
    icon: "original",
    title: "Responsible supplier",
    body: "Only original products, and only from brands we trust.",
  },
  {
    id: "engage",
    icon: "engage",
    title: "Regular engagement",
    body: "We stay in touch with customers between orders, not only when there is a sale.",
  },
  {
    id: "pricing",
    icon: "pricing",
    title: "Transparent pricing",
    body: "Prices updated every week for regular customers, distributors and dealers.",
  },
];

/** Manufacturers Heyday distributes as an authorised partner. */
export const ABOUT_PARTNERS = [
  { id: "kipp", name: "Kipp & Zonen", supplies: "Pyranometers and pyrheliometers", href: "/products/sensors?type=pyranometer" },
  { id: "lufft", name: "Lufft", supplies: "Compact weather sensors" },
  { id: "redlion", name: "Red Lion", supplies: "Industrial networking and HMIs" },
  { id: "heysense", name: "Heysense", supplies: "Irradiance and temperature sensors", href: "/products/weather-monitoring-station" },
  { id: "reuniwatt", name: "Reuniwatt", supplies: "Sky imagers and solar forecasting", href: "/products/sky-forecast" },
  { id: "entec", name: "Entec", supplies: "PV analyzers", href: "/products/pv-analyzer" },
] as const;

export const ABOUT_LEADERS = [
  {
    id: "rajan-goel",
    photo: "/team/rajan-goel.webp",
    name: "Rajan Goel",
    role: "President & CEO",
    bio: "More than 20 years in the PV industry. Rajan has grown Heyday’s range from modules to weather monitoring, SCADA, forecasting and PV analyzers.",
  },
  {
    id: "manu-paul",
    photo: "/team/manu-paul.webp",
    name: "Manu Paul",
    role: "Vice President",
    bio: "Thermal and solar EPC experience on large energy projects in India. Previously led sales and business development for India at Fichtner GmbH.",
  },
  {
    id: "bharat-kaushik",
    photo: "/team/bharat-kaushik.webp",
    name: "Bharat Kaushik",
    role: "Vice President, Technical",
    bio: "B.Tech, M.Tech and Ph.D. in engineering, with more than 20 years across EV charging, solar weather monitoring and SCADA automation.",
  },
] as const;

export const ABOUT_SUPPORT = [
  {
    id: "authorised",
    title: "Authorised distributor",
    body: "Direct relationships with manufacturers, so you get genuine products with factory backing.",
  },
  {
    id: "technical",
    title: "Strong technical staff",
    body: "Independent advice on what fits your project, and an after-sales team that stays with it.",
  },
  {
    id: "service",
    title: "Comprehensive service",
    body: "Quick assistance, timely maintenance and problems closed, not just logged.",
  },
  {
    id: "contact",
    title: "Dedicated contact",
    body: "One person who knows your project, your history and who to call.",
  },
] as const;
