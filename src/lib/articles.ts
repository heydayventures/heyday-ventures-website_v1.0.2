import { isHiddenPagePath } from "@/lib/product-visibility";

/**
 * News, knowledge articles and blog posts, kept in code (like the catalog's
 * static fallback) until the admin panel gets an articles model.
 *
 * Body format: one string per block.
 *   "## Heading"      section heading (gets an #anchor for the contents list)
 *   "- a\n- b"        bullet list, one item per line
 *   "1. a\n2. b"      numbered list
 *   "> text"          highlighted note
 *   anything else     paragraph
 * Inline: [label](/href) links and **bold**.
 *
 * Rules: facts about Heyday products come from the catalog or the December
 * 2026 brochure (references/products/brochure-2026-12.md). Outside facts
 * (standards, schemes) carry a dated source in `sources`. No invented
 * customers, figures or quotes.
 */

export type ArticleKind = "news" | "knowledge" | "blog";

export type ArticleImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** "screen" frames a software capture; "product" is a cut-out on white. */
  kind?: "photo" | "product" | "screen";
};

export type Article = {
  kind: ArticleKind;
  slug: string;
  title: string;
  /** Meta description and card summary (about 150 characters). */
  description: string;
  /** ISO date (YYYY-MM-DD). */
  published: string;
  updated?: string;
  /** Short topic label shown on cards, e.g. "Standards" or "Product launch". */
  topic: string;
  image: ArticleImage;
  body: readonly string[];
  /** Products and pages this article is about. */
  related?: readonly { label: string; href: string }[];
  sources?: readonly { label: string; href: string }[];
};

export const ARTICLE_AUTHOR = "Heyday Ventures engineering team";

export const ARTICLE_KINDS: Readonly<
  Record<
    ArticleKind,
    {
      path: string;
      label: string;
      singular: string;
      kicker: string;
      title: string;
      lede: string;
      seoTitle: string;
      seoDescription: string;
      schemaType: "NewsArticle" | "TechArticle" | "BlogPosting";
    }
  >
> = {
  news: {
    path: "/news",
    label: "News",
    singular: "News",
    kicker: "Newsroom",
    title: "News from Heyday Ventures",
    lede: "Product launches, company updates and the scheme and policy changes that matter to solar power plant owners, developers and EPCs.",
    seoTitle: "News: product launches and solar power plant updates",
    seoDescription:
      "Heyday Ventures news: new dataloggers, Heysense sensors and the PM-KUSUM and policy updates that affect solar power plant monitoring in India.",
    schemaType: "NewsArticle",
  },
  knowledge: {
    path: "/knowledge",
    label: "Knowledge articles",
    singular: "Knowledge article",
    kicker: "Knowledge base",
    title: "Guides for solar power plant monitoring",
    lede: "Practical guides for O&M teams, EPCs and asset managers: IEC 61724-1 weather monitoring, performance ratio, soiling and plant communications.",
    seoTitle: "Knowledge articles: solar power plant monitoring guides",
    seoDescription:
      "Guides to IEC 61724-1 weather monitoring, performance ratio, soiling measurement and Modbus communications for solar power plants, from Heyday Ventures.",
    schemaType: "TechArticle",
  },
  blog: {
    path: "/blogs",
    label: "Blogs",
    singular: "Blog",
    kicker: "Blog",
    title: "Perspectives from the field",
    lede: "What our engineers have learned commissioning weather stations, dataloggers and SCADA on solar power plants, and what we would do again.",
    seoTitle: "Blog: perspectives on solar power plant monitoring",
    seoDescription:
      "Field perspectives from Heyday Ventures engineers on weather stations, dataloggers, SCADA and PM-KUSUM solar power plant projects.",
    schemaType: "BlogPosting",
  },
};

const PM_KUSUM_SOURCES = [
  {
    label: "MNRE: PM-KUSUM scheme page",
    href: "https://mnre.gov.in/en/pradhan-mantri-kisan-urja-suraksha-evam-utthaan-mahabhiyaan-pm-kusum/",
  },
  {
    label: "SolarQuarter: MNRE memorandum of 25 Nov 2026",
    href: "https://solarquarter.com/2026/11/28/mnre-extends-pm-kusum-financial-closure-deadline-to-december-31-2026-sets-final-project-completion-date-for-march-2027/",
  },
  {
    label: "Mercom: PM-KUSUM 2.0 agrivoltaics component",
    href: "https://www.mercomindia.com/pm-kusum-2-0-to-have-10-gw-agrivoltaics-component-pralhad-joshi",
  },
] as const;

const IEC_61724_SOURCES = [
  {
    label: "IEC webstore: IEC 61724-1:2021",
    href: "https://webstore.iec.ch/en/publication/70170",
  },
  {
    label: "Standards Australia: summary of the 2021 changes",
    href: "https://store.standards.org.au/product/iec-61724-1-2021",
  },
] as const;

const ALL_ARTICLES: readonly Article[] = [
  /* ------------------------------------------------------------------ News */
  {
    kind: "news",
    slug: "pm-kusum-commissioning-deadline-march-2027",
    title: "PM-KUSUM: 31 March 2027 is the final commissioning date",
    description:
      "MNRE has extended financial closure for PM-KUSUM Components A and C to 31 December 2026 and set 31 March 2027 as the last date to commission.",
    published: "2026-12-22",
    topic: "Policy update",
    image: {
      src: "/products/heyday-wms-station-wide.webp",
      alt: "Heyday weather monitoring station: pyranometers and wind sensors on the cross-arm, a temperature radiation shield, a solar panel and the Heyday data logger enclosure",
      width: 1264,
      height: 790,
    },
    body: [
      "The Ministry of New and Renewable Energy (MNRE) issued a memorandum on 25 November 2026 that changes the timeline for PM-KUSUM projects. For developers and EPCs still building Component A plants or feeder-level solarisation under Component C, the dates below now set the pace.",
      "## What changed",
      "- **Financial closure** for Components A and C is extended to 31 December 2026.\n- Projects whose PPA or notice to proceed (NTP) was issued on or before 31 December 2025 must be **commissioned by 31 March 2027**.\n- MNRE has said **no further extension** will be granted.",
      "## What it means on site",
      "Commissioning a grid-connected solar power plant is more than energising the inverters. The DISCOM and the state agency need the plant's generation and weather data, and the remote monitoring link has to work before the plant counts as complete. Equipment that arrives late, or a data link that is configured in the last week, is now a schedule risk with no extension to absorb it.",
      "> If your plant is in the March 2027 window, order the weather monitoring station, data logger and SCADA together with the inverters, not after them, and test the data link during pre-commissioning.",
      "## What comes next",
      "MNRE is preparing PM-KUSUM 2.0, with an announced 10 GW agri-PV component; battery storage is under discussion. We will update this page when the guidelines are published.",
      "Our [PM-KUSUM solution page](/solutions/pm-kusum) lists what a Component A or C plant needs for monitoring, with ready kits you can add to a quote.",
    ],
    related: [
      { label: "PM-KUSUM solution", href: "/solutions/pm-kusum" },
      { label: "Weather monitoring station", href: "/products/weather-monitoring-station" },
    ],
    sources: PM_KUSUM_SOURCES,
  },
  {
    kind: "news",
    slug: "hs-dl-edge-x-lite-dataloggers",
    title: "HS-DL Edge, HS-DL X and HS-DL Lite join the HS-DL range",
    description:
      "Three new Heyday dataloggers and gateways: a modular edge logger, an industrial protocol gateway and a compact gateway for legacy equipment.",
    published: "2026-12-22",
    topic: "Product launch",
    image: {
      src: "/products/heyday-hs-dl-edge.webp",
      alt: "Heyday HS-DL Edge modular data logger in a DIN-rail housing",
      width: 1200,
      height: 750,
      kind: "product",
    },
    body: [
      "Our December 2026 catalogue adds three models to the HS-DL family of dataloggers. They sit alongside the HS-DL 4X RS485 and HS-DL Pro that already collect weather station data on solar power plants, and they extend the range to equipment beyond the weather mast.",
      "## The three new models",
      "- **HS-DL Edge**: a modular edge logger with flexible I/O and industrial connectivity, for sites where the number and type of inputs will grow.\n- **HS-DL X**: an industrial gateway with broad protocol support, for connecting inverters, meters and controllers to SCADA.\n- **HS-DL Lite**: a compact gateway that bridges legacy and modern equipment and transfers data securely to the cloud.",
      "All three are CE and RoHS marked.",
      "## Where they fit",
      "On a solar power plant, the HS-DL Pro remains the logger for the weather monitoring station. HS-DL X and HS-DL Lite suit plant equipment and retrofits, where older devices need to reach a modern SCADA or cloud platform. HS-DL Edge suits industrial IoT projects that start small and add inputs over time.",
      "See the full comparison on the [dataloggers page](/products/dataloggers), or the [Industrial IoT solution](/solutions/industrial-iot) for how the gateways are used beyond solar.",
    ],
    related: [
      { label: "HS-DL Edge", href: "/products/dataloggers/hs-dl-edge" },
      { label: "HS-DL X", href: "/products/dataloggers/hs-dl-x" },
      { label: "HS-DL Lite", href: "/products/dataloggers/hs-dl-lite" },
      { label: "All dataloggers", href: "/products/dataloggers" },
    ],
  },
  {
    kind: "news",
    slug: "heysense-in-house-sensor-range",
    title: "Heysense: our own sensor range for the weather station mast",
    description:
      "Heysense wind, rain, temperature, humidity, pressure and soiling sensors now have their own page, alongside the Kipp & Zonen pyranometers we supply.",
    published: "2026-12-22",
    topic: "Company update",
    image: {
      src: "/products/heysense-hs-uan009.webp",
      alt: "Heysense HS-UAN009 compact anemometer",
      width: 1200,
      height: 750,
      kind: "product",
    },
    body: [
      "Heysense is Heyday's in-house sensor brand. It covers the measurements on a solar power plant's weather station other than irradiance, where we supply Kipp & Zonen pyranometers. Heysense now has its own page, so you can see the whole range in one place.",
      "## The range",
      "- **Wind**: HS-UAN009 (wind speed and direction, weatherproof, real-time) and HS-AN009 (cups and vane).\n- **Module temperature**: HS-MTS0012 and HS-MTS0010 back-of-module sensors.\n- **Ambient**: HS-ATHB009 for air temperature, humidity and barometric pressure.\n- **Rain**: HS-RF010 dual tipping-bucket rain gauge with RS-485 Modbus output.\n- **Soiling**: the HS-DUST soiling station, for dust accumulation and the energy it costs.",
      "Each sensor is CE marked and is wired to the same HS-DL logger, so one weather station uses one data path into SCADA.",
      "Browse the range on the [Heysense page](/products/heysense) or build a full station on the [weather monitoring station page](/products/weather-monitoring-station).",
    ],
    related: [
      { label: "Heysense sensors", href: "/products/heysense" },
      { label: "Weather monitoring station", href: "/products/weather-monitoring-station" },
    ],
  },

  /* ------------------------------------------------------------- Knowledge */
  {
    kind: "knowledge",
    slug: "iec-61724-1-weather-monitoring-solar-power-plant",
    title: "Weather monitoring for a solar power plant: what IEC 61724-1 asks for",
    description:
      "IEC 61724-1:2021 explained for solar power plants: Class A and B monitoring, which sensors a weather station needs and why each one matters.",
    published: "2026-12-22",
    topic: "Standards",
    image: {
      src: "/products/kipp-zonen-smp10x.webp",
      alt: "Kipp & Zonen SMP10 pyranometer",
      width: 960,
      height: 600,
      kind: "product",
    },
    body: [
      "IEC 61724-1 is the international standard for monitoring the performance of photovoltaic systems. Lenders, owners' engineers and tender documents refer to it when they specify a solar power plant's weather monitoring station, so it is worth knowing what it actually asks for.",
      "## Two accuracy classes",
      "The current edition, IEC 61724-1:2021, defines two classes of monitoring system. **Class A** is high accuracy and is what utility-scale plants and most tenders specify. **Class B** is medium accuracy. The 2017 edition also had a Class C; the 2021 edition removed it, and the old Class C is roughly the new Class B.",
      "The class sets the accuracy of each sensor, how often it is sampled and recorded, and how it is maintained. A Class A system needs a higher class of pyranometer and measures to stop dew and frost on the sensor from distorting the reading.",
      "## What a weather station measures",
      "- **In-plane irradiance (POA)**: sunlight reaching the modules at their tilt. This is the input to the performance ratio.\n- **Global horizontal irradiance (GHI)**: sunlight on a flat surface, used for comparison with satellite data and the energy yield model.\n- **Module temperature**: back-of-module temperature, to correct performance for heat.\n- **Ambient temperature, wind speed and direction**: for temperature models and for safety (wind stow on trackers).\n- **Soiling**: the energy lost to dust, measured as a soiling ratio.\n- **Albedo (rear-side irradiance)**: new in 2021, for bifacial modules.",
      "Rain and humidity are not core IEC 61724-1 measurements, but most Indian tenders ask for them because they explain soiling and cleaning cycles.",
      "## How many stations",
      "The standard gives guidance, not a hard rule, on how many sensor sets a plant needs; the number rises with plant size, and large plants have several stations so a passing cloud over one does not decide the whole plant's numbers. Check your tender: many state and central tenders set their own count.",
      "## Getting it right on site",
      "1. Mount the POA pyranometer at exactly the module tilt and azimuth.\n2. Keep sensors clean and level, and record each cleaning.\n3. Recalibrate pyranometers on the schedule the manufacturer and the standard set.\n4. Log at a fixed interval with time-synchronised timestamps, and keep data when the network drops.",
      "Heyday supplies Class A pyranometers from Kipp & Zonen, [Heysense](/products/heysense) sensors for everything else and the [HS-DL Pro](/products/dataloggers/hs-dl-370-pro) logger, configured as one [weather monitoring station](/products/weather-monitoring-station).",
    ],
    related: [
      { label: "Weather monitoring station", href: "/products/weather-monitoring-station" },
      { label: "Heysense sensors", href: "/products/heysense" },
    ],
    sources: IEC_61724_SOURCES,
  },
  {
    kind: "knowledge",
    slug: "performance-ratio-solar-power-plant",
    title: "Performance ratio: how to calculate it and why irradiance decides it",
    description:
      "How to calculate the performance ratio (PR) of a solar power plant, a worked example, and why a small irradiance error moves PR by the same amount.",
    published: "2026-12-22",
    topic: "Plant performance",
    image: {
      src: "/products/software/scada-01-live-kpis.webp",
      alt: "SUN-SCADA plant overview with live KPIs including performance ratio",
      width: 1024,
      height: 529,
      kind: "screen",
    },
    body: [
      "Performance ratio (PR) is the number most contracts, O&M agreements and lender reports use to judge a solar power plant. It compares the energy the plant delivered with the energy it should have delivered from the sunlight it actually received, so a cloudy month does not look like a bad plant.",
      "## The formula",
      "PR = final yield ÷ reference yield.",
      "- **Final yield** = AC energy delivered (kWh) ÷ installed DC capacity (kWp). It is the number of hours the plant would have run at full rated power to deliver that energy.\n- **Reference yield** = in-plane irradiation (kWh/m²) ÷ 1 kW/m² (the irradiance at standard test conditions). It is the number of hours of full sun the modules received.",
      "## A worked example",
      "A 1,000 kWp plant delivers 4,400 kWh in a day. The in-plane pyranometer recorded 5.5 kWh/m² of irradiation.",
      "- Final yield = 4,400 ÷ 1,000 = 4.4 hours\n- Reference yield = 5.5 ÷ 1 = 5.5 hours\n- PR = 4.4 ÷ 5.5 = **80%**",
      "## Why the weather station decides PR",
      "The irradiation is the denominator. If the pyranometer reads 3% high, the reference yield is 3% high and PR comes out 3% low, even though the plant did nothing wrong. A dirty, tilted or out-of-calibration sensor can turn a healthy plant into a contract dispute.",
      "> PR is only as good as the in-plane irradiance behind it. Treat the weather station as revenue-grade metering, not an accessory.",
      "## Temperature-corrected PR",
      "Modules produce less when hot, so plain PR drops in summer and rises in winter. A temperature-corrected PR uses module temperature to remove that seasonal swing, which makes month-to-month comparison and guarantee testing fairer. That needs a module temperature sensor on the weather station.",
      "[SUN-SCADA](/products/sun-scada) calculates PR live from the station's in-plane irradiance and the plant's meters, and [SUN-CMS](/products/cms) compares it across every plant in a fleet.",
    ],
    related: [
      { label: "SUN-SCADA", href: "/products/sun-scada" },
      { label: "Weather monitoring station", href: "/products/weather-monitoring-station" },
    ],
  },
  {
    kind: "knowledge",
    slug: "soiling-ratio-measurement-solar",
    title: "Measuring soiling on a solar power plant: the soiling ratio explained",
    description:
      "What the soiling ratio is, how a clean and a soiled reference measure it, and how to use it to decide when to clean a solar power plant.",
    published: "2026-12-22",
    topic: "Soiling",
    image: {
      src: "/products/heysense-hs-dust.webp",
      alt: "Heysense HS-DUST soiling station",
      width: 1200,
      height: 750,
      kind: "product",
    },
    body: [
      "Dust on the modules is one of the largest avoidable losses on Indian solar power plants, and cleaning costs water, labour and money. Measuring soiling tells you how much energy the dust is costing, so you clean when it pays and not on a fixed calendar.",
      "## The soiling ratio",
      "IEC 61724-1 measures soiling with two matched reference devices. One is kept clean; the other is left to collect dust like the rest of the plant. The soiling ratio (SR) is the soiled device's output divided by the clean device's output.",
      "- SR = 1.00: no soiling loss.\n- SR = 0.95: the dust is costing 5% of output.\n- SR = 0.90: a 10% loss.",
      "The 2017 edition of the standard made soiling measurement mandatory for Class A monitoring where soiling losses were expected to exceed 2%; the 2021 edition updated the measurement methods.",
      "## The weak point: the clean reference",
      "If the clean reference gets dirty, the ratio reads better than the truth and the plant loses energy without anyone noticing. Clean the reference device on a strict schedule, record every cleaning, and check the ratio jumps back to 1.00 after the whole plant is cleaned.",
      "## Deciding when to clean",
      "1. Track the soiling ratio daily from the weather station.\n2. Convert the loss into energy and revenue: plant output × (1 − SR) × tariff.\n3. Compare that with the cost of one cleaning cycle.\n4. Clean when the accumulated loss since the last cleaning passes the cleaning cost. Rain resets the clock, so log rainfall next to soiling.",
      "The [Heysense HS-DUST](/products/sensors/hs-dust) soiling station and the [HS-RF010](/products/sensors/hs-rf010) rain gauge connect to the same logger as the rest of the [weather monitoring station](/products/weather-monitoring-station).",
    ],
    related: [
      { label: "HS-DUST soiling station", href: "/products/sensors/hs-dust" },
      { label: "Weather monitoring station", href: "/products/weather-monitoring-station" },
    ],
    sources: [
      {
        label: "Kipp & Zonen: soiling measurement in IEC 61724-1",
        href: "https://www.kippzonen.com/News.aspx?id=952",
      },
      ...IEC_61724_SOURCES,
    ],
  },
  {
    kind: "knowledge",
    slug: "modbus-rtu-vs-tcp-solar-power-plant",
    title: "Modbus RTU or Modbus TCP on a solar power plant?",
    description:
      "Where Modbus RTU over RS-485 and Modbus TCP over Ethernet each fit on a solar power plant, and the wiring rules that keep sensor data clean.",
    published: "2026-12-22",
    topic: "Communications",
    image: {
      src: "/products/heyday-hs-dl-x.webp",
      alt: "Heyday HS-DL X industrial gateway",
      width: 1200,
      height: 750,
      kind: "product",
    },
    body: [
      "Almost every sensor, meter and inverter on a solar power plant speaks Modbus. The question is which flavour: Modbus RTU over an RS-485 serial bus, or Modbus TCP over Ethernet. Most plants use both, joined by a datalogger or gateway.",
      "## Modbus RTU over RS-485",
      "One master (the logger) polls devices one at a time on a shared two-wire bus. Each device has an address from 1 to 247.",
      "- Long cable runs: up to about 1,200 m at the lower baud rates typical of sensors (9,600 or 19,200 baud).\n- Cheap and robust: ideal for the weather station mast and string combiner boxes.\n- A standard RS-485 segment carries up to 32 unit loads; add a repeater or a second port for more devices.",
      "## Modbus TCP over Ethernet",
      "Modbus messages travel over a normal IP network, usually on port 502. Several clients can read the same device.",
      "- Fast, and fits naturally with switches, fibre rings and SCADA servers.\n- Distance per copper segment is limited to about 100 m; fibre covers the long runs between inverter blocks.",
      "## Where each fits",
      "Use **RTU** for field sensors, where wiring is simple and distances are long. Use **TCP** for the plant network that connects inverters, meters, the power plant controller and SCADA. A logger such as the [HS-DL Pro](/products/dataloggers/hs-dl-370-pro) reads the RTU sensors and serves them to SCADA over TCP; a gateway such as [HS-DL X](/products/dataloggers/hs-dl-x) does the same for other equipment.",
      "## Wiring rules that prevent bad data",
      "1. Daisy-chain RS-485 from device to device; avoid star wiring and long stubs.\n2. Terminate both ends of the bus with 120 Ω resistors.\n3. Use shielded twisted pair, and earth the shield at one end only.\n4. Give every device a unique address and the same baud rate, parity and stop bits.\n5. Use isolated RS-485 ports on long outdoor runs, where lightning and earth potential differences are common.",
      "> Most \"sensor faults\" reported at commissioning are wiring, termination or address clashes, not faulty sensors.",
    ],
    related: [
      { label: "Dataloggers and gateways", href: "/products/dataloggers" },
      { label: "HS-DL X", href: "/products/dataloggers/hs-dl-x" },
    ],
  },

  /* ------------------------------------------------------------------ Blog */
  {
    kind: "blog",
    slug: "weather-station-cheapest-insurance-solar-power-plant",
    title: "The weather station is the cheapest insurance on a solar power plant",
    description:
      "A weather station costs a tiny share of a solar power plant, yet every performance number depends on it. Why we treat it like revenue metering.",
    published: "2026-12-22",
    topic: "Perspective",
    image: {
      src: "/products/heyday-wms-station-wide.webp",
      alt: "Heyday weather monitoring station: pyranometers and wind sensors on the cross-arm, a temperature radiation shield, a solar panel and the Heyday data logger enclosure",
      width: 1264,
      height: 790,
    },
    body: [
      "On a multi-megawatt solar power plant, the weather station is one of the cheapest line items in the bill of materials. It is also the one that decides whether the plant is judged a success.",
      "## Every number divides by irradiance",
      "Performance ratio, guarantee tests, availability-adjusted energy and the monthly report to the owner all compare what the plant produced with what the sun offered. The sun's side of that comparison comes from one or two pyranometers on a mast. If they read 3% high, the plant looks 3% worse, every day, for as long as nobody notices.",
      "## Where we see it go wrong",
      "- **Tilt and orientation**: an in-plane sensor mounted a few degrees off the module tilt.\n- **Cleaning**: modules are cleaned on schedule, the pyranometer dome is not.\n- **Calibration**: certificates expire and nobody recalibrates.\n- **Data gaps**: the station is fine, but the network drops and the readings are lost.",
      "None of these is a hardware failure. All of them cost money in disputes, in missed bonuses and in faults that hide behind bad data.",
      "## What we do differently",
      "We supply the weather station as a system: Class A pyranometers, [Heysense](/products/heysense) sensors and an [HS-DL](/products/dataloggers) logger that stores readings when the network drops and sends them when it returns. We commission it with the SCADA it feeds, so the numbers on the screen are checked against the sensors on the mast before handover.",
      "> Spend on the weather station as if it were the revenue meter. For the plant's reputation, it is.",
    ],
    related: [
      { label: "Weather monitoring station", href: "/products/weather-monitoring-station" },
      { label: "Performance ratio guide", href: "/knowledge/performance-ratio-solar-power-plant" },
    ],
  },
  {
    kind: "blog",
    slug: "datalogger-never-drop-a-reading",
    title: "Why a datalogger must never drop a reading",
    description:
      "Rural solar power plants lose their network more often than anyone admits. Store-and-forward logging is what keeps the data, and the plant's record, complete.",
    published: "2026-12-22",
    topic: "Perspective",
    image: {
      src: "/products/heyday-hs-dl-pro.webp",
      alt: "Heyday HS-DL Pro datalogger board",
      width: 1200,
      height: 750,
      kind: "product",
    },
    body: [
      "Most solar power plants in India are not in places with perfect connectivity. A PM-KUSUM plant on farmland or a feeder-level project at a rural substation may run on a 4G router that drops several times a week. The plant keeps generating. The question is whether its data survives.",
      "## A gap is not a zero",
      "When readings go missing, reports either skip the period or fill it with estimates. Either way, the record no longer shows what the plant did. Availability looks worse than it was, a fault during the gap goes unexplained, and an owner or a state portal that expects continuous data starts asking questions.",
      "## Store-and-forward",
      "A logger with store-and-forward keeps every reading in local memory with its timestamp, and sends the backlog to SCADA when the link returns. Nothing is estimated and nothing is lost. Three details make it work:",
      "1. **Enough memory** for the longest outage you expect, at the logging interval you need.\n2. **Accurate time**: the logger keeps its clock synchronised, so back-filled readings land in the right minute.\n3. **SCADA that accepts back-filled data** and recalculates the affected KPIs, instead of treating late data as new.",
      "## Our view",
      "Every [HS-DL](/products/dataloggers) logger stores and forwards, and [SUN-SCADA](/products/sun-scada) back-fills the gap when the data arrives. We test it at commissioning by unplugging the network and checking the record is complete when it comes back.",
    ],
    related: [
      { label: "Dataloggers and gateways", href: "/products/dataloggers" },
      { label: "SUN-SCADA", href: "/products/sun-scada" },
    ],
  },
  {
    kind: "blog",
    slug: "one-supplier-sensor-to-scada-pm-kusum",
    title: "One supplier from sensor to SCADA: lessons for PM-KUSUM projects",
    description:
      "With a fixed March 2027 deadline, interfaces between suppliers are the biggest monitoring risk on a PM-KUSUM solar power plant. How to reduce them.",
    published: "2026-12-22",
    topic: "Perspective",
    image: {
      src: "/products/software/cms-01-fleet-overview.webp",
      alt: "SUN-CMS fleet overview with a map of solar power plants, KPIs and a sites table",
      width: 1600,
      height: 900,
      kind: "screen",
    },
    body: [
      "PM-KUSUM Component A plants are small by utility standards, but they have the same monitoring needs as a large plant: a weather station, a logger, SCADA and a data link to the DISCOM and the state. On many projects these come from three or four suppliers. Each hand-over between them is a place where the schedule slips.",
      "## Where projects stall",
      "- The sensor supplier delivers, but the logger is configured by someone else and the register maps do not match.\n- SCADA is ready, but the weather data arrives in the wrong units or with the wrong timestamps.\n- Everything works locally, but the remote link to the state portal is configured in the last week and fails its test.",
      "With MNRE's final commissioning date fixed at 31 March 2027 and no further extension, there is no slack left to absorb that.",
      "## Questions to ask any monitoring supplier",
      "1. Who configures the logger, and who tests the data path from sensor to screen?\n2. Can the station, logger and SCADA be factory-tested together before dispatch?\n3. Who sets up and tests the remote monitoring link to the state's specification, and when?\n4. Who do we call when something is wrong after handover?",
      "## How we approach it",
      "We supply the [weather monitoring station](/products/weather-monitoring-station), the [HS-DL](/products/dataloggers) logger and [SUN-SCADA](/products/sun-scada) with [SUN-CMS](/products/cms) from one team, configure them together and commission them together. Our [PM-KUSUM page](/solutions/pm-kusum) has kits for a weather station alone or a weather station with SCADA.",
    ],
    related: [
      { label: "PM-KUSUM solution", href: "/solutions/pm-kusum" },
      { label: "PM-KUSUM deadline news", href: "/news/pm-kusum-commissioning-deadline-march-2027" },
    ],
    sources: PM_KUSUM_SOURCES,
  },
];

/**
 * Published articles, newest first; on the same day the order above wins, so
 * the first one listed is featured. Links to hidden pages are dropped.
 */
export const ARTICLES: readonly Article[] = [...ALL_ARTICLES]
  .map((article) => ({
    ...article,
    related: article.related?.filter((link) => !isHiddenPagePath(link.href)),
  }))
  .sort((a, b) => b.published.localeCompare(a.published));

export function articlesOf(kind: ArticleKind): Article[] {
  return ARTICLES.filter((article) => article.kind === kind);
}

export function getArticle(kind: ArticleKind, slug: string): Article | undefined {
  return ARTICLES.find((article) => article.kind === kind && article.slug === slug);
}

export function articleHref(article: Pick<Article, "kind" | "slug">) {
  return `${ARTICLE_KINDS[article.kind].path}/${article.slug}`;
}

/** Reading time at about 200 words a minute, at least one minute. */
export function readMinutes(article: Pick<Article, "body">) {
  const words = article.body.join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/** Heading blocks, with the anchor id each one gets. */
export function articleHeadings(article: Pick<Article, "body">) {
  return article.body
    .filter((block) => block.startsWith("## "))
    .map((block) => {
      const text = block.slice(3).trim();
      return { text, id: headingId(text) };
    });
}

export function headingId(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** "22 December 2026" for an ISO date, independent of the server's locale. */
export function formatArticleDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  const MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  return `${day} ${MONTHS[month - 1]} ${year}`;
}
