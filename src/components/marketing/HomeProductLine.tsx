import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import "./HomeProductLine.css";

type Line = {
  id: string;
  href: string;
  kicker: string;
  title: string;
  line: string;
  points: readonly string[];
  image: { src: string; alt: string; width: number; height: number };
  /** "photo" fills the card; "product" sits on a white stage; "screen" is a UI capture. */
  media: "photo" | "product" | "screen";
  /** Software cards get a "Software" badge so hardware and platforms read apart in one grid. */
  software?: boolean;
};

/**
 * One bento for the whole product line, in the order a reading travels:
 * mast → sensors → logger → plant SCADA → fleet → energy management, then the
 * field instruments. BESS is hidden for now (product-visibility.ts).
 */
const LINES: readonly Line[] = [
  {
    id: "wms",
    href: "/products/weather-monitoring-station",
    kicker: "Weather monitoring",
    title: "Weather Monitoring Station",
    line: "Irradiance, wind, rain, module and ambient temperature and soiling on one mast: the reference data for solar power plant performance ratio and IEC 61724-1 monitoring.",
    points: ["Class A pyranometers", "Wind & rain", "Soiling & module temp"],
    image: {
      // Wide version (sky extended either side): crops cleanly into the tall
      // desktop card and the 16:9 phone card with the whole mast in view.
      src: "/products/heyday-wms-station-wide.webp",
      alt: "Heyday weather monitoring station: pyranometers and wind sensors on the cross-arm, a temperature radiation shield, a solar panel and the Heyday data logger enclosure",
      width: 1264,
      height: 790,
    },
    media: "photo",
  },
  {
    id: "loggers",
    href: "/products/dataloggers",
    kicker: "Edge hardware",
    title: "HS-DL dataloggers & gateways",
    line: "Every sensor reading reaches SCADA, even when the network drops: isolated RS-485, analog inputs and store-and-forward.",
    points: ["Modbus RTU / TCP", "Store-and-forward", "CE · RoHS"],
    image: {
      src: "/products/heyday-hs-dl-edge.webp",
      alt: "Heyday HS-DL Edge modular data logger in a DIN-rail housing",
      width: 1200,
      height: 750,
    },
    media: "product",
  },
  {
    id: "heysense",
    href: "/products/heysense",
    kicker: "Heyday in-house sensors",
    title: "Heysense",
    line: "Our own sensor range for the station mast: wind, rain, module and ambient temperature, humidity, pressure and soiling, CE marked.",
    points: ["Wind & rain", "Temperature & humidity", "Soiling stations"],
    image: {
      src: "/products/heysense-hs-uan009.webp",
      alt: "Heysense HS-UAN009 compact anemometer",
      width: 1200,
      height: 750,
    },
    media: "product",
  },
  {
    id: "sun-scada",
    href: "/products/sun-scada",
    kicker: "Plant SCADA",
    title: "SUN-SCADA",
    line: "Live view of the solar power plant: single-line diagram, string monitoring and grid-code power control.",
    points: ["SLD & strings", "Grid-code PPC", "IEC 61850 · Modbus"],
    image: {
      src: "/products/software/scada-01-live-kpis.webp",
      alt: "SUN-SCADA plant overview with live KPIs, generation charts and equipment status",
      width: 1024,
      height: 529,
    },
    media: "screen",
    software: true,
  },
  {
    id: "cms",
    href: "/products/cms",
    kicker: "Central monitoring",
    title: "SUN-CMS",
    line: "Every solar power plant in the fleet on one desk: map, KPIs, site comparison and alarms that escalate.",
    points: ["Fleet health", "Alarm escalation", "Portfolio KPIs"],
    image: {
      src: "/products/software/cms-01-fleet-overview.webp",
      alt: "SUN-CMS fleet overview with map, KPIs and a sites table",
      width: 1600,
      height: 900,
    },
    media: "screen",
    software: true,
  },
  {
    id: "ems",
    href: "/products/ems",
    kicker: "Energy management",
    title: "SUN-EMS",
    line: "Generation, load and storage kept in step: energy flows, charge limits and dispatch against a schedule.",
    points: ["Dispatch", "Schedule", "Forecast feed"],
    image: {
      src: "/products/software/ems-02-battery-status.webp",
      alt: "SUN-EMS battery status with state of charge and pack parameters",
      width: 1024,
      height: 570,
    },
    media: "screen",
    software: true,
  },
  {
    id: "pv-analyzer",
    href: "/products/pv-analyzer",
    kicker: "PV testing",
    title: "PV Analyzer",
    line: "Trace I-V curves on modules and strings up to 1500 V and find the ones losing energy, with reports synced to the cloud.",
    points: ["1500 V · 35 A", "STC correction", "Field case kit"],
    image: {
      src: "/products/heyday-pv-analyzer.webp",
      alt: "Heyday PV Analyzer kit in its rugged field case",
      width: 1200,
      height: 750,
    },
    media: "product",
  },
  {
    id: "sky",
    href: "/products/sky-forecast",
    kicker: "Sky monitoring",
    title: "Solar Forecasting",
    line: "Watch the clouds over your plant, day and night, and see what the next hour will do to output.",
    points: ["180° infrared", "Day & night", "Intra-hour forecast"],
    image: {
      src: "/products/heyday-sky-insight-site.webp",
      alt: "Solar Forecasting all-sky imager on a mast above a Heyday remote panel at a solar power plant",
      width: 1600,
      height: 1000,
    },
    media: "photo",
  },
];

/**
 * Home "Product line": hardware and software in one always-visible bento,
 * each card with a real photo or screen, what it does for the solar power
 * plant in one sentence, three key points and a link to its page.
 */
export function HomeProductLine() {
  return (
    <div className="pl">
      <ul className="pl-grid">
        {LINES.map((item, index) => (
          <li key={item.id} className={`pl-card pl-card--${item.id}`}>
            <Link href={item.href} className="pl-card__link">
              <span className={`pl-card__media pl-card__media--${item.media}`}>
                <Image
                  src={item.image.src}
                  alt={item.image.alt}
                  width={item.image.width}
                  height={item.image.height}
                  sizes={
                    index === 0
                      ? "(min-width: 1024px) 40vw, 100vw"
                      : "(min-width: 1024px) 28vw, (min-width: 640px) 50vw, 100vw"
                  }
                />
              </span>
              <span className="pl-card__body">
                <span className="pl-card__kicker">
                  {item.software ? <span className="pl-card__tag">Software</span> : null}
                  {item.kicker}
                </span>
                <span className="pl-card__title">
                  {item.title}
                  <ArrowUpRight size={18} aria-hidden className="pl-card__arrow" />
                </span>
                <span className="pl-card__line">{item.line}</span>
                <span className="pl-card__points">
                  {item.points.map((point) => (
                    <span key={point}>{point}</span>
                  ))}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

    </div>
  );
}
