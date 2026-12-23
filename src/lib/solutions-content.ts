/**
 * Long-form content for the live solution pages (/solutions/<slug>).
 * Menu labels and item anchors come from SOLUTIONS in site-nav.ts; this file
 * adds what a buyer needs on the page itself.
 *
 * PM-KUSUM facts were checked against MNRE and trade-press coverage of MNRE
 * office memoranda in December 2026 (sources listed on the page). Re-check
 * dates and targets whenever MNRE issues a new memorandum or PM-KUSUM 2.0
 * guidelines.
 */
export type SolutionContent = {
  slug: string;
  /** SEO title (the suffix " · Heyday Ventures" is added). */
  seoTitle: string;
  seoDescription: string;
  kicker: string;
  title: string;
  lede: string;
  /**
   * Hero image with its real pixel size: the frame takes the image's own
   * aspect ratio, so it is never letterboxed or cropped. "product" puts a
   * cut-out product on white; "screen" frames a software capture on the hub.
   */
  image: { src: string; alt: string; width: number; height: number; kind?: "photo" | "product" | "screen" };
  /** Short proof points under the hero. */
  facts: readonly { value: string; label: string }[];
  /** Detail for each SOLUTIONS item, keyed by its id (the menu's #anchor). */
  items: Readonly<
    Record<string, { detail: string; points: readonly string[]; products: readonly { label: string; href: string }[] }>
  >;
  steps: { title: string; lead: string; list: readonly { title: string; body: string }[] };
  why: { title: string; list: readonly { title: string; body: string }[] };
  /** Optional dated context block (scheme status, standards). */
  context?: {
    title: string;
    asOf: string;
    list: readonly { label: string; body: string }[];
    sources: readonly { label: string; href: string }[];
  };
  /** Kit ids from station-kits.ts shown on this page. */
  kits?: readonly string[];
  faqs: readonly { q: string; a: string }[];
};

export const SOLUTION_CONTENT: Readonly<Record<string, SolutionContent>> = {
  "pm-kusum": {
    slug: "pm-kusum",
    seoTitle: "PM-KUSUM weather monitoring and SCADA for solar power plants",
    seoDescription:
      "Weather monitoring station, data logger, SCADA and remote monitoring for PM-KUSUM Component A and C (feeder level solarisation) solar power plants, supplied and commissioned by Heyday Ventures.",
    kicker: "Solution · PM-KUSUM",
    title: "Weather monitoring and SCADA for PM-KUSUM solar power plants",
    lede: "For developers and EPCs building Component A plants and feeder-level solarisation under PM-KUSUM: the weather station, data logger, SCADA and remote monitoring link from one team, so the plant is commissioned on time and its data is ready for the DISCOM and the state portal.",
    image: {
      src: "/products/heyday-wms-station-wide.webp",
      alt: "Heyday weather monitoring station: pyranometers and wind sensors on the cross-arm, a temperature radiation shield, a solar panel and the Heyday data logger enclosure",
      width: 1264,
      height: 790,
    },
    facts: [
      { value: "Component A", label: "Decentralised grid-connected plants on farmers' land" },
      { value: "Component C", label: "Pump and feeder-level solarisation (C-FLS)" },
      { value: "31 Mar 2027", label: "Commissioning deadline for eligible projects" },
    ],
    items: {
      "component-a": {
        detail:
          "Small grid-connected solar power plants on or near farmland sell every unit to the DISCOM, so generation, availability and irradiance have to be measured and reported from day one.",
        points: [
          "Weather station with a plane-of-array pyranometer, module and ambient temperature and wind",
          "HS-DL logger reading inverters, the generation meter and the weather station over RS-485",
          "SUN-SCADA plant view with performance ratio, CUF, alarms and daily energy reports",
        ],
        products: [
          { label: "Weather Monitoring Station", href: "/products/weather-monitoring-station" },
          { label: "HS-DL dataloggers", href: "/products/dataloggers" },
          { label: "SUN-SCADA", href: "/products/sun-scada" },
        ],
      },
      "component-b": {
        detail:
          "Standalone solar pumps are spread over thousands of farms. What matters is knowing which pumps run, how much water and energy they deliver and where a service visit is due.",
        points: [
          "Pump-controller data collected through industrial gateways where the controller exposes it over Modbus",
          "One fleet view of every pump with alarms and run-hours in SUN-CMS",
          "Field status and alarms on the Android and iOS app",
        ],
        products: [
          { label: "HS-DL Lite gateway", href: "/products/dataloggers/hs-dl-lite" },
          { label: "SUN-CMS", href: "/products/cms" },
          { label: "Mobile app", href: "/products/mobile-apps" },
        ],
      },
      "component-c": {
        detail:
          "Feeder-level solarisation puts a solar power plant at the substation to supply the agricultural feeder. The plant needs the same weather, metering and SCADA as Component A, with feeder supply on top.",
        points: [
          "Weather station and logger for the solar power plant at the substation",
          "Plant and feeder energy in one SCADA, with export and availability reports",
          "Every C-FLS plant of a developer or agency in one SUN-CMS portfolio view",
        ],
        products: [
          { label: "Weather Monitoring Station", href: "/products/weather-monitoring-station" },
          { label: "SUN-SCADA", href: "/products/sun-scada" },
          { label: "SUN-CMS", href: "/products/cms" },
        ],
      },
    },
    steps: {
      title: "How a PM-KUSUM plant is monitored",
      lead: "From the sensor on the mast to the state's dashboard, each link is ours to supply and commission.",
      list: [
        {
          title: "Measure",
          body: "Pyranometer in the plane of the modules, module and ambient temperature and wind speed: the inputs for performance ratio and expected energy.",
        },
        {
          title: "Log",
          body: "An HS-DL logger reads the weather station, inverters and meters over RS-485 / Modbus and keeps the data when the mobile link drops.",
        },
        {
          title: "Monitor",
          body: "SUN-SCADA shows the plant live: generation, PR, CUF, inverter status and alarms, with daily and monthly reports.",
        },
        {
          title: "Report",
          body: "SUN-CMS brings every KUSUM plant into one view and the remote monitoring (RMS) data goes to the endpoint your implementing agency specifies.",
        },
      ],
    },
    why: {
      title: "Why developers choose Heyday for PM-KUSUM",
      list: [
        {
          title: "One supplier, one point of contact",
          body: "Sensors, logger, SCADA and fleet software come from one team, so commissioning does not wait on three vendors.",
        },
        {
          title: "Instruments the tender asks for",
          body: "Kipp & Zonen Class A and Class C pyranometers alongside our own Heysense sensors, with datasheets for the technical bid.",
        },
        {
          title: "Built for many small plants",
          body: "A developer with twenty 2 MW plants sees all of them in SUN-CMS instead of twenty separate logins.",
        },
        {
          title: "Engineers in India",
          body: "Site visits, commissioning and support from our team in Noida.",
        },
      ],
    },
    context: {
      title: "PM-KUSUM at a glance",
      asOf: "As of December 2026",
      list: [
        {
          label: "Component A",
          body: "Decentralised grid-connected solar power plants on farmers' land, with an allocation of 10,000 MW.",
        },
        {
          label: "Component B",
          body: "Standalone solar pumps for farms without a grid connection.",
        },
        {
          label: "Component C",
          body: "Solarisation of existing grid-connected agricultural pumps, one pump at a time or for a whole feeder (feeder-level solarisation).",
        },
        {
          label: "Deadlines",
          body: "Projects with a PPA or NTP issued on or before 31 December 2025 must be commissioned by 31 March 2027; MNRE has said there will be no further extension. Financial closure for Components A and C was extended to 31 December 2026.",
        },
        {
          label: "Monitoring",
          body: "MNRE's Solar Energy Data Management (SEDM) platform brings remote monitoring data from plants and pumps into state and national portals over an encrypted channel.",
        },
        {
          label: "What's next",
          body: "MNRE is preparing PM-KUSUM 2.0, with an announced 10 GW agri-PV component; battery storage is under discussion.",
        },
      ],
      sources: [
        { label: "MNRE: PM-KUSUM scheme page", href: "https://mnre.gov.in/en/pradhan-mantri-kisan-urja-suraksha-evam-utthaan-mahabhiyaan-pm-kusum/" },
        { label: "PM-KUSUM portal: guidelines and RMS specifications", href: "https://pmkusum.mnre.gov.in/landing-documents.html" },
        { label: "SolarQuarter: MNRE memorandum of 25 Nov 2026", href: "https://solarquarter.com/2026/11/28/mnre-extends-pm-kusum-financial-closure-deadline-to-december-31-2026-sets-final-project-completion-date-for-march-2027/" },
        { label: "Mercom: PM-KUSUM 2.0 agrivoltaics component", href: "https://www.mercomindia.com/pm-kusum-2-0-to-have-10-gw-agrivoltaics-component-pralhad-joshi" },
      ],
    },
    kits: ["pm-kusum-wms", "pm-kusum-wms-scada"],
    faqs: [
      {
        q: "What does a PM-KUSUM solar power plant need to monitor?",
        a: "Generation and export energy from the meter, inverter status, and the weather at the plant: plane-of-array irradiance, module and ambient temperature and usually wind speed. Your PPA and the state's remote monitoring specification set the exact list; send it to us and we will match the kit to it.",
      },
      {
        q: "Which pyranometer should a PM-KUSUM plant use?",
        a: "It depends on the tender. Many specify an ISO 9060 Class A or Class C pyranometer. We supply Kipp & Zonen SMP 10 (Class A) and SMP 3 (Class C) with datasheets for the bid.",
      },
      {
        q: "Can the data go to the state's SEDM portal?",
        a: "State portals follow MNRE's remote monitoring architecture, and each implementing agency publishes its own connection details. Tell us your state and we will configure the RMS data link to the format and endpoint your agency specifies.",
      },
      {
        q: "What is the deadline for current PM-KUSUM projects?",
        a: "Projects whose PPA or NTP was issued on or before 31 December 2025 must be commissioned by 31 March 2027. Monitoring is part of commissioning, so order the weather station and SCADA with the inverters.",
      },
      {
        q: "We are building several plants. Can we see all of them together?",
        a: "Yes. Each plant runs SUN-SCADA, and SUN-CMS brings all of them into one portfolio view with KPIs, comparisons and alarms.",
      },
    ],
  },

  "unified-renewable-solution": {
    slug: "unified-renewable-solution",
    seoTitle: "SCADA, PPC and fleet monitoring for solar power plants (URS)",
    seoDescription:
      "Heyday's Unified Renewable Solution: SCADA, power plant controller, central monitoring, analytics, maintenance and energy management for solar and hybrid power plants as one system.",
    kicker: "Solution · Unified Renewable Solution",
    title: "One system to run the solar power plant, from SCADA to the fleet desk",
    lede: "URS joins plant SCADA, the power plant controller, central monitoring, analytics, maintenance and energy management, so operators, asset managers and the grid all work from the same data.",
    image: {
      src: "/products/software/scada-01-live-kpis.webp",
      alt: "SUN-SCADA plant overview with live KPIs, generation charts and equipment status",
      width: 1024,
      height: 529,
      kind: "screen",
    },
    facts: [
      { value: "Plant to fleet", label: "SUN-SCADA on site, SUN-CMS across sites" },
      { value: "Grid-code ready", label: "Active and reactive power control" },
      { value: "On-prem or cloud", label: "Deployed where your policy needs it" },
    ],
    items: {
      scada: {
        detail: "The plant's control room: live single-line diagram, inverters and strings, meters and the weather station, with alarms and a historian.",
        points: ["Live SLD and equipment status", "String and inverter monitoring", "Alarms, events and historian"],
        products: [{ label: "SUN-SCADA", href: "/products/sun-scada" }],
      },
      ppc: {
        detail: "A power plant controller keeps the plant's output at the point of connection inside the limits the grid operator sets.",
        points: ["Active power limits and ramp rates", "Reactive power, power factor and voltage control", "Setpoints from the SLDC or DISCOM"],
        products: [{ label: "SUN-SCADA", href: "/products/sun-scada" }],
      },
      cms: {
        detail: "Every solar power plant in the portfolio on one desk, with fleet KPIs, comparisons and alarms that escalate to the right person.",
        points: ["Portfolio map and KPIs", "Plant-to-plant comparison", "Escalating alarms"],
        products: [{ label: "SUN-CMS", href: "/products/cms" }],
      },
      "advance-analytics": {
        detail: "Turns weather and plant data into where energy was lost and why: soiling, clipping, outages and under-performing strings.",
        points: ["Expected vs actual energy", "Loss attribution", "Performance ratio and degradation trends"],
        products: [{ label: "Weather Monitoring Station", href: "/products/weather-monitoring-station" }],
      },
      "ams-cmms": {
        detail: "Maintenance tied to the alarms that triggered it: work orders, spares and service levels for O&M teams.",
        points: ["Work orders from alarms", "Preventive maintenance plans", "Spares and SLA tracking"],
        products: [{ label: "Mobile app", href: "/products/mobile-apps" }],
      },
      "ems-bess": {
        detail: "For hybrid sites: keeps generation, load and storage in step, charging on surplus and dispatching when it pays.",
        points: ["Energy flows across sources and loads", "Charge and discharge limits", "Dispatch schedules"],
        products: [{ label: "SUN-EMS", href: "/products/ems" }],
      },
    },
    steps: {
      title: "How URS fits together",
      lead: "Each layer works on its own and gets more useful with the next one.",
      list: [
        { title: "Field", body: "Weather station, inverters, meters and protection relays, read by HS-DL loggers and gateways." },
        { title: "Plant", body: "SUN-SCADA and the power plant controller run the solar power plant and meet the grid code." },
        { title: "Fleet", body: "SUN-CMS and analytics compare plants and show where energy is being lost." },
        { title: "Operations", body: "Maintenance, energy management and the mobile app close the loop in the field." },
      ],
    },
    why: {
      title: "Why one system",
      list: [
        { title: "One data model", body: "The same tags from the sensor to the fleet report, so KPIs match everywhere." },
        { title: "Fewer integrations", body: "SCADA, PPC and fleet monitoring from one supplier instead of three interfaces." },
        { title: "Starts small", body: "Begin with SCADA on one plant and add CMS, analytics or EMS as the portfolio grows." },
        { title: "Supported in India", body: "Commissioning, training and support from our engineers." },
      ],
    },
    faqs: [
      {
        q: "Can we start with SCADA only?",
        a: "Yes. SUN-SCADA runs on its own for one solar power plant; SUN-CMS, analytics and EMS can be added later without replacing it.",
      },
      {
        q: "Does it work with our existing inverters and meters?",
        a: "SUN-SCADA reads equipment over standard protocols such as Modbus RTU and Modbus TCP/IP. Send us the equipment list and we will confirm the drivers.",
      },
      {
        q: "Can it be hosted on our own servers?",
        a: "Yes. SUN-SCADA can run on an on-site industrial PC, in a private cloud or as a hybrid of both.",
      },
    ],
  },

  "industrial-iot": {
    slug: "industrial-iot",
    seoTitle: "Industrial IoT gateways and remote monitoring for plants and sites",
    seoDescription:
      "Heyday HS-DL gateways, remote asset monitoring and energy metering that bring machine, energy and environment data from plants and facilities into one view.",
    kicker: "Solution · Industrial IoT",
    title: "Remote monitoring for plants, pumps and facilities",
    lede: "Our HS-DL gateways connect legacy and modern equipment, send data securely to the cloud and put energy, machine and site data in one view, the same way we monitor solar power plants.",
    image: {
      src: "/products/heyday-hs-dl-edge.webp",
      alt: "Heyday HS-DL Edge modular edge data logger in a DIN-rail housing",
      width: 1200,
      height: 750,
      kind: "product",
    },
    facts: [
      { value: "HS-DL X · Lite · Edge", label: "Industrial gateways and edge loggers" },
      { value: "Modbus RTU / TCP", label: "Reads meters, PLCs and controllers" },
      { value: "CE · RoHS", label: "Gateway hardware" },
    ],
    items: {
      "remote-monitoring": {
        detail: "Status, run-hours and alarms from distributed equipment such as pumps, DG sets, compressors and panels, without a site visit.",
        points: ["Live status and alarms", "Run-hours and fault history", "Alerts on the mobile app"],
        products: [
          { label: "HS-DL Lite", href: "/products/dataloggers/hs-dl-lite" },
          { label: "Mobile app", href: "/products/mobile-apps" },
        ],
      },
      "energy-metering": {
        detail: "Sub-metering across feeders, buildings and machines, so energy use and cost can be traced to where it happens.",
        points: ["Multi-meter collection over RS-485", "Consumption by area and shift", "Monthly energy reports"],
        products: [
          { label: "HS-DL X", href: "/products/dataloggers/hs-dl-x" },
          { label: "SUN-CMS", href: "/products/cms" },
        ],
      },
      gateways: {
        detail: "Edge acquisition that keeps working when the network does not, and forwards data securely when it is back.",
        points: ["Industrial protocol support", "Local buffering", "Secure cloud forwarding"],
        products: [
          { label: "HS-DL Edge", href: "/products/dataloggers/hs-dl-edge" },
          { label: "HS-DL X", href: "/products/dataloggers/hs-dl-x" },
        ],
      },
    },
    steps: {
      title: "From the machine to the dashboard",
      lead: "",
      list: [
        { title: "Connect", body: "Meters, PLCs and controllers are wired to an HS-DL gateway over RS-485 or Ethernet." },
        { title: "Collect", body: "The gateway reads them on a schedule and stores the data locally." },
        { title: "Send", body: "Data goes securely to the cloud or your server when the link is up." },
        { title: "Act", body: "Dashboards, reports and alarms in SUN-CMS and on the mobile app." },
      ],
    },
    why: {
      title: "Why Heyday for industrial IoT",
      list: [
        { title: "Proven on solar power plants", body: "The same gateways and software already run plant monitoring in the field." },
        { title: "Our own hardware", body: "HS-DL gateways are designed and supported by Heyday, not resold." },
        { title: "Open protocols", body: "Modbus RTU and TCP/IP, so existing equipment does not need replacing." },
        { title: "Support in India", body: "Engineering and commissioning from Noida." },
      ],
    },
    faqs: [
      {
        q: "Which equipment can the gateways read?",
        a: "Anything that talks Modbus RTU over RS-485 or Modbus TCP over Ethernet, such as energy meters, PLCs, pump controllers and DG controllers. Send us the list and we will confirm.",
      },
      {
        q: "What happens when the internet connection drops?",
        a: "The gateway keeps reading and stores the data locally, then forwards it when the connection is back.",
      },
    ],
  },
};

export function solutionContent(slug: string) {
  return SOLUTION_CONTENT[slug];
}
