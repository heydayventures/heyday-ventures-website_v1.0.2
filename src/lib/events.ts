/**
 * Exhibitions Heyday Ventures has exhibited at or will exhibit at.
 * Dates and venues are the organisers' published ones; stand numbers come
 * from the team (and the stand fascia in the REI photos). Upcoming stands are
 * left empty until they are confirmed: never guess one.
 */

export type PhotoCredit = {
  author: string;
  license: string;
  licenseUrl: string;
  /** The file's page on Wikimedia Commons (or wherever it came from). */
  source: string;
};

export type EventPhoto = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Required for third-party photos (CC BY-SA needs author, licence and source). */
  credit?: PhotoCredit;
  /** CSS object-position when the photo is cropped (keeps the subject in frame). */
  focus?: string;
};

export type SiteEvent = {
  id: string;
  /** Show name as the organiser writes it. */
  title: string;
  /** Short name used on chips and in the rail. */
  short: string;
  /** ISO dates (inclusive), used for sorting, the date label and schema.org. */
  start: string;
  end: string;
  venue: string;
  city: string;
  country: string;
  /** Empty when not yet confirmed. */
  stand?: string;
  /** Extra placement, e.g. a national pavilion. */
  pavilion?: string;
  organiser: string;
  website: string;
  /** One line for cards. */
  blurb: string;
  /** What we showed (past) or will show (upcoming). */
  highlights: readonly string[];
  /** Products the highlights link to. */
  products: readonly { label: string; href: string }[];
  photos: readonly EventPhoto[];
};

const WFES_2026_PHOTO: EventPhoto = {
  src: "/events/wfes-2026-stand-7443.webp",
  alt: "Heyday Ventures team in a meeting with visitors at stand 7443, India Pavilion, World Future Energy Summit 2026, Abu Dhabi",
  width: 1280,
  height: 960,
};

const SSL_LONDON_2026_PHOTO: EventPhoto = {
  src: "/events/ssl-london-2026-stand-h68.webp",
  alt: "Heyday Ventures stand H68 at Solar & Storage Live London 2026, with weather station, sky imager and central monitoring panels",
  width: 1280,
  height: 960,
};

const REI_2026_STAND_PHOTO: EventPhoto = {
  src: "/events/rei-2026-stand-c101.webp",
  alt: "Visitors at the Heyday Ventures stand C-101 at REI Expo 2026, Greater Noida, with a live SCADA screen and a weather station on display",
  width: 1600,
  height: 1600,
};

const REI_2026_TEAM_PHOTO: EventPhoto = {
  src: "/events/rei-2026-team.webp",
  alt: "The Heyday Ventures team at stand C-101, REI Expo 2026",
  width: 1600,
  height: 1600,
};

/* Venue photos for upcoming shows (we have no stand photos yet), from Wikimedia Commons. */

const ABU_DHABI_SKYLINE_PHOTO: EventPhoto = {
  src: "/events/wfes-2027-abu-dhabi-skyline.webp",
  alt: "Abu Dhabi skyline across the water, host city of the World Future Energy Summit",
  width: 1400,
  height: 769,
  credit: {
    author: "Wadiia",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "https://commons.wikimedia.org/wiki/File:Abu_dhabi_skylines_2014.jpg",
  },
};

const ADNEC_SIGN_PHOTO: EventPhoto = {
  src: "/events/wfes-2027-adnec-sign.webp",
  alt: "Welcome to ADNEC sign at the Abu Dhabi National Exhibition Centre",
  width: 900,
  height: 633,
  credit: {
    author: "Aravind Sivaraj",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    source: "https://commons.wikimedia.org/wiki/File:Abu_Dhabi_National_Exhibitions_Company_(ADNEC),_Abu_Dhabi,_UAE.JPG",
  },
};

const BITEC_HALL_PHOTO: EventPhoto = {
  src: "/events/ssl-thailand-2027-bitec-hall.webp",
  alt: "Exhibition hall entrance at BITEC Bangna, Bangkok, with national flags and palm trees",
  width: 1400,
  height: 1050,
  credit: {
    author: "กสิณธร ราชโอรส",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "https://commons.wikimedia.org/wiki/File:BITEC_Bangna_(11).jpg",
  },
};

const BITEC_TOWER_PHOTO: EventPhoto = {
  src: "/events/ssl-thailand-2027-bitec-tower.webp",
  alt: "BHIRAJ Tower at BITEC, Bangkok, next to the BTS Skytrain line",
  width: 900,
  height: 675,
  credit: {
    author: "กสิณธร ราชโอรส",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "https://commons.wikimedia.org/wiki/File:BITEC_Bangna_(5).jpg",
  },
};

export const SITE_EVENTS: readonly SiteEvent[] = [
  {
    id: "wfes-2027",
    title: "World Future Energy Summit 2027",
    short: "WFES 2027",
    start: "2027-01-12",
    end: "2027-01-14",
    venue: "ADNEC Centre Abu Dhabi",
    city: "Abu Dhabi",
    country: "United Arab Emirates",
    organiser: "RX, as part of Abu Dhabi Sustainability Week",
    website: "https://www.worldfutureenergysummit.com/",
    blurb: "Back in Abu Dhabi with weather stations, SCADA and solar forecasting for the region's utility-scale plants.",
    highlights: [
      "Bankable weather monitoring stations with Kipp & Zonen and Heysense sensors",
      "SUN-SCADA plant control and central monitoring for multi-site fleets",
      "Sky-imager nowcasting and solar forecasting",
    ],
    products: [
      { label: "Weather Monitoring Station", href: "/products/weather-monitoring-station" },
      { label: "SUN-SCADA", href: "/products/sun-scada" },
      { label: "Solar forecasting", href: "/products/sky-forecast" },
    ],
    photos: [ABU_DHABI_SKYLINE_PHOTO, ADNEC_SIGN_PHOTO],
  },
  {
    id: "ssl-thailand-2027",
    title: "Solar & Storage Live Thailand 2027",
    short: "Solar & Storage Live Thailand",
    start: "2027-03-04",
    end: "2027-03-05",
    venue: "BITEC",
    city: "Bangkok",
    country: "Thailand",
    organiser: "Terrapinn",
    website: "https://www.terrapinn.com/exhibition/future-energy-show-thailand/",
    blurb: "Plant monitoring, PPC and forecasting for solar and storage projects across Southeast Asia.",
    highlights: [
      "Weather monitoring stations for IEC 61724-1 performance monitoring",
      "Solar + BESS SCADA and power plant controller",
      "Central monitoring for portfolios across sites",
    ],
    products: [
      { label: "Weather Monitoring Station", href: "/products/weather-monitoring-station" },
      { label: "SUN-SCADA", href: "/products/sun-scada" },
      { label: "Central Monitoring", href: "/products/cms" },
    ],
    photos: [BITEC_HALL_PHOTO, BITEC_TOWER_PHOTO],
  },
  {
    id: "rei-2026",
    title: "Renewable Energy India Expo 2026",
    short: "REI Expo 2026",
    start: "2026-10-22",
    end: "2026-10-24",
    venue: "India Expo Centre & Mart",
    city: "Greater Noida",
    country: "India",
    stand: "C-101",
    organiser: "Informa Markets in India",
    website: "https://www.renewableenergyindiaexpo.com/",
    blurb: "Our home show: a full weather station, soiling station and live SCADA on the stand, and the whole team on hand.",
    highlights: [
      "A complete weather monitoring station with solar-powered data logger on the stand",
      "Heysense soiling station and sensor range",
      "Live SUN-SCADA dashboards on the stand screen",
    ],
    products: [
      { label: "Weather Monitoring Station", href: "/products/weather-monitoring-station" },
      { label: "Heysense sensors", href: "/products/heysense" },
      { label: "SUN-SCADA", href: "/products/sun-scada" },
    ],
    photos: [REI_2026_STAND_PHOTO, REI_2026_TEAM_PHOTO],
  },
  {
    id: "ssl-london-2026",
    title: "Solar & Storage Live London 2026",
    short: "Solar & Storage Live London",
    start: "2026-04-29",
    end: "2026-04-30",
    venue: "London",
    city: "London",
    country: "United Kingdom",
    stand: "H68",
    organiser: "Terrapinn",
    website: "https://www.terrapinn.com/exhibition/solar-storage-live-london/",
    blurb: "Measure, forecast, perform: weather stations, sky-imager nowcasting and central monitoring for UK solar and storage.",
    highlights: [
      "Weather stations with Kipp & Zonen and Heysense sensors",
      "AI sky-imager nowcasting with Reuniwatt",
      "Central monitoring on SUN-SCADA, from irradiance to insight",
    ],
    products: [
      { label: "Weather Monitoring Station", href: "/products/weather-monitoring-station" },
      { label: "Solar forecasting", href: "/products/sky-forecast" },
      { label: "Central Monitoring", href: "/products/cms" },
    ],
    photos: [SSL_LONDON_2026_PHOTO],
  },
  {
    id: "wfes-2026",
    title: "World Future Energy Summit 2026",
    short: "WFES 2026",
    start: "2026-01-13",
    end: "2026-01-15",
    venue: "ADNEC Centre Abu Dhabi",
    city: "Abu Dhabi",
    country: "United Arab Emirates",
    stand: "7443",
    pavilion: "India Pavilion",
    organiser: "RX, as part of Abu Dhabi Sustainability Week",
    website: "https://www.worldfutureenergysummit.com/",
    blurb: "Weather stations, SCADA and solar forecasting for the UAE's clean-energy build-out, from the India Pavilion.",
    highlights: [
      "Weather stations and sensors with Kipp & Zonen and Heysense",
      "Sky InSight cloud monitoring with Reuniwatt",
      "Smart I-V curve tracing for PV string diagnostics",
    ],
    products: [
      { label: "Weather Monitoring Station", href: "/products/weather-monitoring-station" },
      { label: "Solar forecasting", href: "/products/sky-forecast" },
      { label: "PV Analyzer", href: "/products/pv-analyzer" },
    ],
    photos: [WFES_2026_PHOTO],
  },
];

/** Whole days: an event is upcoming until its last day has passed. */
export function isUpcoming(event: SiteEvent, today: Date = new Date()) {
  const lastDay = new Date(`${event.end}T23:59:59`);
  return lastDay.getTime() >= today.getTime();
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

/** "12–14 Jan 2027", "29–30 Apr 2026", or "30 Sep – 2 Oct 2026" across months. */
export function eventDateLabel(event: Pick<SiteEvent, "start" | "end">) {
  const [sy, sm, sd] = event.start.split("-").map(Number);
  const [ey, em, ed] = event.end.split("-").map(Number);
  if (sy === ey && sm === em) {
    return sd === ed ? `${sd} ${MONTHS[sm - 1]} ${sy}` : `${sd}–${ed} ${MONTHS[sm - 1]} ${sy}`;
  }
  if (sy === ey) return `${sd} ${MONTHS[sm - 1]} – ${ed} ${MONTHS[em - 1]} ${sy}`;
  return `${sd} ${MONTHS[sm - 1]} ${sy} – ${ed} ${MONTHS[em - 1]} ${ey}`;
}

/** Upcoming first (soonest first), then past (most recent first). */
export function splitEvents(today: Date = new Date()) {
  const upcoming = SITE_EVENTS.filter((e) => isUpcoming(e, today)).sort((a, b) => a.start.localeCompare(b.start));
  const past = SITE_EVENTS.filter((e) => !isUpcoming(e, today)).sort((a, b) => b.start.localeCompare(a.start));
  return { upcoming, past };
}

export const eventAnchor = (event: SiteEvent) => `/exhibitions#${event.id}`;
