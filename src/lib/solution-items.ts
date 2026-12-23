/**
 * One page per solution menu item: /solutions/<solution>/<item>.
 * Keyed "<solution slug>/<item id>"; item ids match SOLUTIONS in site-nav.ts
 * (the overview pages keep their #anchors too).
 *
 * Owner decisions (23 Dec 2026): all items of the three live solutions get a
 * page; PPC is a module of SUN-SCADA, Advanced Analytics and AMS/CMMS are
 * modules of SUN-CMS; pages for SCADA, CMS and EMS focus on use cases and
 * link to the product pages for screens and specifications.
 *
 * Facts about schemes and grid codes carry sources. No invented customers,
 * figures or performance claims.
 */

export type ItemImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  kind?: "photo" | "product" | "screen";
};

export type SolutionItemContent = {
  seoTitle: string;
  seoDescription: string;
  title: string;
  lede: string;
  image: ItemImage;
  /** The Heyday product this item is, or is a module of. */
  product: { name: string; href: string; relation: string };
  /** What people use it for. */
  uses: readonly { title: string; body: string }[];
  /** What it does, as short capability lines. */
  capabilities: readonly string[];
  /** Who it is for. */
  audience: readonly string[];
  faqs: readonly { q: string; a: string }[];
  sources?: readonly { label: string; href: string }[];
};

const SCADA_SCREEN: ItemImage = {
  src: "/products/software/scada-01-live-kpis.webp",
  alt: "SUN-SCADA plant overview with live KPIs, generation charts and equipment status",
  width: 1024,
  height: 529,
  kind: "screen",
};
const WMS_PHOTO: ItemImage = {
  src: "/products/heyday-wms-station-wide.webp",
  alt: "Heyday weather monitoring station with pyranometers, wind sensors, a solar panel and the data logger enclosure",
  width: 1264,
  height: 790,
};

const CEA_SOURCES = [
  {
    label: "CEA: Technical Standards for Connectivity to the Grid (draft 2026)",
    href: "https://cea.nic.in/wp-content/uploads/2021/03/Draft_CEA_Connectivity_to_Grid_Reg._1.pdf",
  },
  {
    label: "CEA working group on RE grid-connectivity compliance (May 2023)",
    href: "https://cea.nic.in/wp-content/uploads/gm_and_npc/2023/08/Minutes_of_the_Meeting_of_Working_Group_on_24.05.23.pdf",
  },
] as const;

const KUSUM_SOURCES = [
  { label: "MNRE: PM-KUSUM scheme page", href: "https://mnre.gov.in/en/pradhan-mantri-kisan-urja-suraksha-evam-utthaan-mahabhiyaan-pm-kusum/" },
  { label: "PM-KUSUM portal: FAQ", href: "https://pmkusum.mnre.gov.in/landing-faq.html" },
  { label: "PM-KUSUM portal: guidelines and RMS specifications", href: "https://pmkusum.mnre.gov.in/landing-documents.html" },
] as const;

export const SOLUTION_ITEMS: Readonly<Record<string, SolutionItemContent>> = {
  /* ============================================ Unified Renewable Solution */
  "unified-renewable-solution/scada": {
    seoTitle: "Solar power plant SCADA: live monitoring, alarms and control",
    seoDescription:
      "SCADA for solar power plants: live single-line diagram, inverter and string monitoring, alarms, historian and reports with SUN-SCADA from Heyday Ventures.",
    title: "SCADA for solar power plants",
    lede: "The control room of the plant: every inverter, string, meter, relay and weather sensor on one live screen, with alarms that tell the O&M team what failed, where, and when.",
    image: SCADA_SCREEN,
    product: { name: "SUN-SCADA", href: "/products/sun-scada", relation: "Delivered with SUN-SCADA, our plant SCADA" },
    uses: [
      {
        title: "Run the plant day to day",
        body: "Operators see generation, availability and equipment status in real time and act on alarms instead of walking the site.",
      },
      {
        title: "Find losses early",
        body: "String and inverter monitoring shows a tripped inverter or an under-performing string the same day, not at month end.",
      },
      {
        title: "Prove performance",
        body: "A historian keeps every reading, so performance ratio, availability and grid events can be reported to owners, lenders and the DISCOM.",
      },
      {
        title: "Meet grid requirements",
        body: "Meter data, breaker status and the power plant controller sit in the same system the grid operator's signals reach.",
      },
    ],
    capabilities: [
      "Live single-line diagram with breaker and equipment status",
      "Inverter, string and combiner-box monitoring",
      "Weather station data next to generation, for performance ratio",
      "Alarms and events with time stamps, acknowledgement and history",
      "Historian, trends and scheduled reports",
      "Modbus TCP/IP, IEC 61850, OPC UA and IEC 60870-5-104 links",
    ],
    audience: ["Plant owners and IPPs", "EPC contractors", "O&M teams"],
    faqs: [
      {
        q: "What is the difference between SCADA and a monitoring portal?",
        a: "A monitoring portal shows data, usually with a delay. Plant SCADA connects to the equipment on site in real time, raises alarms as they happen and, with a power plant controller, can also send setpoints back to the plant.",
      },
      {
        q: "Does SCADA run on site or in the cloud?",
        a: "SUN-SCADA can run on an industrial PC on site, in a private cloud or as a hybrid. Many grid-connected plants keep control on site and send data to the cloud for the fleet view.",
      },
      {
        q: "Can it connect to equipment we already have?",
        a: "Yes, as long as the equipment speaks a standard protocol such as Modbus, IEC 61850 or IEC 60870-5-104. We map the registers during engineering.",
      },
    ],
  },

  "unified-renewable-solution/ppc": {
    seoTitle: "Power plant controller (PPC) for solar: grid-code control",
    seoDescription:
      "Power plant controller for solar power plants in India: active and reactive power, voltage and ramp-rate control at the point of connection, in SUN-SCADA.",
    title: "Power plant controller (PPC) for solar power plants",
    lede: "A PPC keeps the whole plant's output at the point of connection inside the limits the grid operator sets, by sending setpoints to every inverter many times a minute.",
    image: {
      src: "/products/software/scada-02-inverter.webp",
      alt: "SUN-SCADA inverter view with active and reactive power for each inverter",
      width: 1600,
      height: 900,
      kind: "screen",
    },
    product: { name: "SUN-SCADA", href: "/products/sun-scada", relation: "A module of SUN-SCADA" },
    uses: [
      {
        title: "Follow grid setpoints",
        body: "Curtailment and dispatch instructions from the load despatch centre or DISCOM reach the plant as one setpoint, shared across the inverters.",
      },
      {
        title: "Support grid voltage",
        body: "The plant supplies or absorbs reactive power to hold power factor or voltage at the point of connection, as India's grid-connectivity standards require.",
      },
      {
        title: "Smooth the ramp",
        body: "Ramp-rate limits stop the plant's output jumping when clouds pass or curtailment is lifted.",
      },
      {
        title: "Pass compliance tests",
        body: "Logged setpoints and responses give the evidence needed for grid-code compliance testing.",
      },
    ],
    capabilities: [
      "Active power limit and setpoint control",
      "Reactive power, power factor and voltage control at the point of connection",
      "Ramp-rate control, up and down",
      "Frequency response settings",
      "Setpoints from SLDC/RLDC, DISCOM or the plant SCADA",
      "Closed loop on the meter at the point of connection",
    ],
    audience: ["Utility-scale solar power plants", "Hybrid solar and storage plants", "EPCs facing grid-code tests"],
    faqs: [
      {
        q: "Why does a solar power plant need a PPC?",
        a: "Each inverter controls only itself. The grid operator judges the plant at the point of connection, so a controller has to measure there and share out setpoints for active and reactive power across all inverters.",
      },
      {
        q: "Which grid rules apply in India?",
        a: "The Central Electricity Authority's technical standards for connectivity to the grid cover reactive power capability, active power setpoint control, ramp-rate control, frequency response and fault ride-through for solar plants. CEA's 2026 draft regulations define the power plant controller as the equipment that maintains the plant's reference active and reactive power.",
      },
      {
        q: "Does the PPC replace SCADA?",
        a: "No. In Heyday's stack the PPC is a module of SUN-SCADA: SCADA monitors and records, the PPC controls output at the point of connection.",
      },
    ],
    sources: CEA_SOURCES,
  },

  "unified-renewable-solution/cms": {
    seoTitle: "Central monitoring system (CMS) for solar power plant fleets",
    seoDescription:
      "Central monitoring for portfolios of solar power plants: fleet KPIs, plant-to-plant comparison and escalating alarms on one operations desk with SUN-CMS.",
    title: "Central monitoring for solar power plant fleets",
    lede: "When you run more than one solar power plant, a central monitoring system puts the whole portfolio on one desk: which plants are healthy, which are losing energy and who is dealing with it.",
    image: {
      src: "/products/software/cms-01-fleet-overview.webp",
      alt: "SUN-CMS fleet overview with a map of solar power plants, KPIs and a sites table",
      width: 1600,
      height: 900,
      kind: "screen",
    },
    product: { name: "SUN-CMS", href: "/products/cms", relation: "Delivered with SUN-CMS, our central monitoring system" },
    uses: [
      {
        title: "One operations centre for many plants",
        body: "A small central team watches every plant, so each site no longer needs a full control room.",
      },
      {
        title: "Compare plants fairly",
        body: "Performance ratio, availability and specific yield side by side show which plants under-perform for the sun they got.",
      },
      {
        title: "Escalate before it costs",
        body: "Alarms go to the right person and climb to the next level if nobody acts, with a record of who did what.",
      },
      {
        title: "Report to owners and lenders",
        body: "Portfolio reports come from the same data the operators use, not from spreadsheets assembled at month end.",
      },
    ],
    capabilities: [
      "Portfolio map and fleet health at a glance",
      "Fleet KPIs: generation, performance ratio, availability",
      "Plant-to-plant comparison",
      "Alarm routing and escalation",
      "Portfolio reports",
      "Mobile app for alarms and status in the field",
    ],
    audience: ["IPPs and asset owners", "O&M service companies", "Corporate and C&I solar portfolios"],
    faqs: [
      {
        q: "How is CMS different from plant SCADA?",
        a: "SCADA runs one plant in real time and can control it. A central monitoring system collects data from many plants' SCADA or loggers and adds fleet comparison, escalation and portfolio reporting.",
      },
      {
        q: "Can CMS include plants that don't use SUN-SCADA?",
        a: "Yes, where the plant's SCADA or loggers can share data over a standard interface such as MQTT, OPC UA or Modbus TCP/IP. We confirm this during engineering.",
      },
    ],
  },

  "unified-renewable-solution/advance-analytics": {
    seoTitle: "Solar power plant performance analytics: loss attribution",
    seoDescription:
      "Performance analytics for solar power plants: expected versus actual energy, loss attribution for soiling, clipping and outages, and degradation in SUN-CMS.",
    title: "Performance analytics for solar power plants",
    lede: "Monitoring tells you a plant produced less. Analytics tells you why: how much energy went to soiling, clipping, outages, curtailment or weak strings, so the team fixes what pays back first.",
    image: {
      src: "/products/software/cms-03-fleet-analytics.webp",
      alt: "SUN-CMS fleet analytics with performance charts across solar power plants",
      width: 1024,
      height: 587,
      kind: "screen",
    },
    product: { name: "SUN-CMS", href: "/products/cms", relation: "A module of SUN-CMS" },
    uses: [
      {
        title: "Expected versus actual",
        body: "Expected energy from the measured irradiance and temperature, compared with what the meters recorded, shows the true gap.",
      },
      {
        title: "Loss attribution",
        body: "The gap is split into causes, such as soiling, clipping, inverter outages, grid curtailment and string faults, so each has an owner.",
      },
      {
        title: "Cleaning and maintenance decisions",
        body: "Soiling losses in money terms show when cleaning pays; fault losses rank the repairs.",
      },
      {
        title: "Long-term health",
        body: "Performance ratio and degradation trends show whether a plant is ageing as the yield model expected.",
      },
    ],
    capabilities: [
      "Expected-energy baseline from weather station data",
      "Loss attribution by cause",
      "Performance ratio, temperature-corrected",
      "Degradation and availability trends",
      "Under-performing string and inverter ranking",
      "Fleet-wide comparison",
    ],
    audience: ["Asset managers", "O&M performance engineers", "Owners' engineers and lenders"],
    faqs: [
      {
        q: "What data does performance analytics need?",
        a: "Accurate in-plane irradiance and module temperature from the weather station, plus inverter and meter data. The weather station is the baseline, which is why we supply and commission it with the software.",
      },
      {
        q: "Is analytics a separate product?",
        a: "No. Advanced Analytics is a module of SUN-CMS and works on the data the fleet already sends to it.",
      },
    ],
  },

  "unified-renewable-solution/ams-cmms": {
    seoTitle: "Maintenance management (CMMS) for solar power plants",
    seoDescription:
      "Asset and maintenance management for solar power plant O&M: work orders from alarms, preventive maintenance plans, spares and SLA tracking in SUN-CMS.",
    title: "Asset and maintenance management (AMS/CMMS)",
    lede: "Maintenance that starts from the alarm that triggered it: a work order, the technician who took it, the spare used and how long the plant was losing energy, all in one record.",
    image: {
      src: "/products/software/cms-02-alarm-fleet.webp",
      alt: "SUN-CMS fleet alarm list with status, severity and site for each alarm",
      width: 1024,
      height: 575,
      kind: "screen",
    },
    product: { name: "SUN-CMS", href: "/products/cms", relation: "A module of SUN-CMS" },
    uses: [
      {
        title: "Close the loop on faults",
        body: "An alarm becomes a work order; the work order closes only when the equipment is back, so nothing is forgotten between shifts.",
      },
      {
        title: "Plan preventive maintenance",
        body: "Cleaning, inspections, thermography and calibration are scheduled per plant and per asset.",
      },
      {
        title: "Keep spares in stock",
        body: "Spares are tracked by site, so a failed part can be replaced from stock instead of waiting for a purchase order.",
      },
      {
        title: "Measure the service",
        body: "Response and resolution times against the O&M contract's service levels, for owners and contractors alike.",
      },
    ],
    capabilities: [
      "Work orders created from alarms",
      "Preventive maintenance calendars",
      "Asset register with history",
      "Spares and stock by site",
      "SLA and downtime tracking",
      "Field updates from the mobile app",
    ],
    audience: ["O&M contractors", "Asset owners with in-house teams", "Multi-site portfolios"],
    faqs: [
      {
        q: "Why tie maintenance to monitoring?",
        a: "Because the energy lost while a fault is open is the real cost. Linking work orders to alarms shows that cost, and the time to fix, for every fault.",
      },
      {
        q: "Can technicians use it on site?",
        a: "Yes. Alarms and work-order updates reach the Heyday mobile app on Android and iOS.",
      },
    ],
  },

  "unified-renewable-solution/ems-bess": {
    seoTitle: "Energy management system (EMS) for solar and battery storage",
    seoDescription:
      "Energy management for hybrid solar power plants with battery storage: dispatch against schedules and forecasts, charge limits and energy flows with SUN-EMS.",
    title: "Energy management for solar and storage",
    lede: "When a site has solar, batteries, loads and a grid connection, an energy management system decides every few seconds where the energy goes: store it, use it or export it.",
    image: {
      src: "/products/software/ems-02-battery-status.webp",
      alt: "SUN-EMS battery status with state of charge and pack parameters",
      width: 1024,
      height: 570,
      kind: "screen",
    },
    product: { name: "SUN-EMS", href: "/products/ems", relation: "Delivered with SUN-EMS, our energy management system" },
    uses: [
      {
        title: "Shift solar into the evening",
        body: "Charge the battery from midday surplus and discharge when the tariff or the schedule asks for it.",
      },
      {
        title: "Meet a dispatch schedule",
        body: "Hybrid and round-the-clock contracts set a delivery profile; the EMS uses solar and storage together to follow it.",
      },
      {
        title: "Cut peak demand",
        body: "For commercial and industrial sites, storage covers the peaks that drive demand charges.",
      },
      {
        title: "Protect the battery",
        body: "State-of-charge windows and charge limits keep the battery inside its warranty terms.",
      },
    ],
    capabilities: [
      "Energy flows across PV, storage, loads and grid",
      "Dispatch against schedules",
      "Forecast input for planning the day",
      "Charge and discharge limits, state-of-charge windows",
      "Modbus TCP/IP, IEC 61850 and MQTT links",
      "Hand-off to SUN-CMS for the fleet view",
    ],
    audience: ["Hybrid solar and storage plants", "Commercial and industrial sites", "Microgrids"],
    faqs: [
      {
        q: "Is EMS the same as a battery management system (BMS)?",
        a: "No. The BMS protects the battery cells. The EMS decides when the battery charges and discharges, based on solar, load, tariff and schedule.",
      },
      {
        q: "Does the EMS work with any battery?",
        a: "It works with storage systems whose power conversion system and BMS share data over a standard protocol. We confirm the integration during engineering.",
      },
    ],
  },

  /* =================================================================== PM-KUSUM */
  "pm-kusum/component-a": {
    seoTitle: "PM-KUSUM Component A: monitoring for solar power plants up to 2 MW",
    seoDescription:
      "Weather monitoring station, data logger, SCADA and remote monitoring for PM-KUSUM Component A decentralised grid-connected solar power plants up to 2 MW.",
    title: "PM-KUSUM Component A: grid-connected solar power plants",
    lede: "Component A supports decentralised, grid-connected solar power plants of up to 2 MW on farmers' land. Each plant sells power to the DISCOM, so its generation has to be measured, logged and reported reliably from day one.",
    image: WMS_PHOTO,
    product: {
      name: "PM-KUSUM kits",
      href: "/solutions/pm-kusum#kits",
      relation: "Weather station and SCADA kits on the PM-KUSUM page",
    },
    uses: [
      {
        title: "Commission on time",
        body: "Weather station, logger and SCADA arrive configured together, so the monitoring is ready when the plant is energised.",
      },
      {
        title: "Report to the DISCOM and the state",
        body: "Generation and weather data in the format the remote monitoring specifications ask for.",
      },
      {
        title: "Protect the farmer's income",
        body: "Alarms and daily performance numbers catch faults before they turn into lost energy sales.",
      },
    ],
    capabilities: [
      "Weather monitoring station with irradiance and temperature",
      "HS-DL Pro data logger with store-and-forward",
      "SUN-SCADA for the plant, SUN-CMS across many plants",
      "Remote monitoring link to the state's specification",
      "Commissioning and support from our team",
    ],
    audience: ["Developers and farmer groups under Component A", "EPC contractors", "DISCOMs and state agencies"],
    faqs: [
      {
        q: "How big can a Component A plant be?",
        a: "Up to 2 MW per plant, set up on farmers' land as decentralised ground- or stilt-mounted, grid-connected solar.",
      },
      {
        q: "What is the commissioning deadline?",
        a: "As of December 2026, projects with a PPA or notice to proceed issued on or before 31 December 2025 must be commissioned by 31 March 2027. See our news item for the details.",
      },
    ],
    sources: KUSUM_SOURCES,
  },

  "pm-kusum/component-b": {
    seoTitle: "PM-KUSUM Component B: remote monitoring for standalone solar pumps",
    seoDescription:
      "Remote monitoring for PM-KUSUM Component B standalone solar agriculture pumps up to 7.5 HP: pump status, run hours and water delivered, sent to state servers.",
    title: "PM-KUSUM Component B: standalone solar pumps",
    lede: "Component B helps farmers without a grid connection install standalone solar pumps of up to 7.5 HP, often replacing diesel. Every pump under the component is to be fitted with a remote monitoring system.",
    image: {
      src: "/products/heyday-hs-dl-lite.webp",
      alt: "Heyday HS-DL Lite industrial gateway in a DIN-rail housing",
      width: 1200,
      height: 750,
      kind: "product",
    },
    product: { name: "HS-DL Lite", href: "/products/dataloggers/hs-dl-lite", relation: "Remote monitoring built on HS-DL gateways" },
    uses: [
      {
        title: "Know every pump is running",
        body: "Run status, run hours and faults from pumps spread across villages, without a site visit.",
      },
      {
        title: "Show what the scheme delivered",
        body: "Energy generated and water pumped, collected for the implementing agency's reports.",
      },
      {
        title: "Plan field service",
        body: "Faults reported remotely, so technicians travel with the right part.",
      },
    ],
    capabilities: [
      "Pump status, run hours and fault alerts",
      "Energy and water delivered",
      "Cellular link from remote farms, with local buffering",
      "Data to the state-level server",
      "Dashboards and mobile alerts",
    ],
    audience: ["Empanelled pump vendors", "State implementing agencies", "Farmer groups and cooperatives"],
    faqs: [
      {
        q: "Is remote monitoring required under Component B?",
        a: "Yes. MNRE's scheme material states that all solar pumps installed under Component B will be provided with remote monitoring systems.",
      },
      {
        q: "Can larger pumps be installed?",
        a: "Pumps above 7.5 HP may be allowed, but the central financial assistance is limited to that for a 7.5 HP pump.",
      },
    ],
    sources: [
      ...KUSUM_SOURCES,
      {
        label: "PIB: PM-KUSUM, a new green revolution (Component B remote monitoring)",
        href: "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2021/oct/doc202110110.pdf",
      },
    ],
  },

  "pm-kusum/component-c": {
    seoTitle: "PM-KUSUM Component C: pump and feeder-level solarisation monitoring",
    seoDescription:
      "Monitoring for PM-KUSUM Component C: individual pump solarisation and feeder-level solarisation (C-FLS) solar power plants, with RMS to state specifications.",
    title: "PM-KUSUM Component C: pump and feeder solarisation",
    lede: "Component C solarises existing grid-connected agricultural pumps, either one pump at a time (individual pump solarisation) or a whole agricultural feeder from a central solar power plant (feeder-level solarisation).",
    image: WMS_PHOTO,
    product: {
      name: "PM-KUSUM kits",
      href: "/solutions/pm-kusum#kits",
      relation: "Weather station and SCADA kits on the PM-KUSUM page",
    },
    uses: [
      {
        title: "Feeder-level plants",
        body: "A central solar power plant feeding an agricultural feeder needs the same weather station, logger and SCADA as any grid-connected plant.",
      },
      {
        title: "Individual pumps",
        body: "Solarised pumps report generation, consumption and export, so the farmer's surplus can be measured.",
      },
      {
        title: "State reporting",
        body: "Data reaches the state-level server through the remote monitoring architecture the scheme specifies.",
      },
    ],
    capabilities: [
      "Weather monitoring station for feeder-level plants",
      "HS-DL data loggers and gateways",
      "SUN-SCADA per plant, SUN-CMS across feeders",
      "Remote monitoring to state specifications",
      "Generation, consumption and export reports",
    ],
    audience: ["Feeder-level solarisation developers", "DISCOMs", "State implementing agencies"],
    faqs: [
      {
        q: "What is the difference between IPS and FLS?",
        a: "Individual pump solarisation puts solar panels on one grid-connected pump. Feeder-level solarisation builds a central solar power plant that powers all the agricultural pumps on a feeder.",
      },
      {
        q: "How much solar can be added to one pump?",
        a: "Under individual pump solarisation, solar PV of up to two times the pump capacity in kW is allowed, for pumps up to 7.5 HP; states may set a lower limit.",
      },
    ],
    sources: KUSUM_SOURCES,
  },

  /* ============================================================ Industrial IoT */
  "industrial-iot/remote-monitoring": {
    seoTitle: "Remote asset monitoring for distributed equipment",
    seoDescription:
      "Remote monitoring for pumps, DG sets, compressors and panels: live status, run hours, faults and mobile alerts over Heyday HS-DL gateways.",
    title: "Remote asset monitoring",
    lede: "Status, run hours and faults from equipment spread across sites, such as pumps, DG sets, compressors and electrical panels, without sending someone to look.",
    image: {
      src: "/products/heyday-hs-dl-lite.webp",
      alt: "Heyday HS-DL Lite industrial gateway in a DIN-rail housing",
      width: 1200,
      height: 750,
      kind: "product",
    },
    product: { name: "HS-DL Lite", href: "/products/dataloggers/hs-dl-lite", relation: "Built on HS-DL gateways" },
    uses: [
      { title: "Fewer site visits", body: "See which machines are running, idle or faulted from one screen." },
      { title: "Faster response", body: "Fault alerts reach the right person's phone as they happen." },
      { title: "Maintenance by use", body: "Run hours drive service schedules instead of fixed calendar dates." },
    ],
    capabilities: [
      "Live status and alarms",
      "Run hours and fault history",
      "Old and new equipment on one gateway",
      "Secure transfer to the cloud",
      "Alerts on the mobile app",
    ],
    audience: ["Facility and utility operators", "OEMs offering service contracts", "Water and infrastructure operators"],
    faqs: [
      {
        q: "Does it work with old equipment?",
        a: "HS-DL Lite is a gateway for legacy and modern equipment; machines with a serial or Ethernet interface, or simple contact outputs, can usually be connected.",
      },
    ],
  },

  "industrial-iot/energy-metering": {
    seoTitle: "Energy metering and sub-metering for factories and buildings",
    seoDescription:
      "Sub-metering across feeders, buildings and machines: multi-meter collection over RS-485, consumption by area and shift, and monthly energy reports.",
    title: "Energy metering and sub-metering",
    lede: "One bill tells you what the site spent. Sub-metering tells you where: by feeder, building, line or machine, so savings can be found and proven.",
    image: {
      src: "/products/heyday-hs-dl-x.webp",
      alt: "Heyday HS-DL X industrial communication gateway in a DIN-rail housing",
      width: 1200,
      height: 750,
      kind: "product",
    },
    product: { name: "HS-DL X", href: "/products/dataloggers/hs-dl-x", relation: "Built on HS-DL X gateways and SUN-CMS" },
    uses: [
      { title: "Cost by area", body: "Allocate energy cost to departments, tenants or production lines." },
      { title: "Find waste", body: "Out-of-hours consumption and idle loads show where energy is lost." },
      { title: "Prove savings", body: "Before-and-after data for efficiency projects and solar self-consumption." },
    ],
    capabilities: [
      "Many meters read over RS-485 Modbus",
      "Consumption by area, shift and day",
      "Solar generation and grid import side by side",
      "Monthly energy reports",
      "Fleet view across sites in SUN-CMS",
    ],
    audience: ["Factories and plants", "Commercial buildings and campuses", "C&I solar owners"],
    faqs: [
      {
        q: "Can we use the meters we already have?",
        a: "Usually yes, if they have an RS-485 Modbus or Ethernet interface. We check the meter models and their register maps first.",
      },
    ],
  },

  "industrial-iot/gateways": {
    seoTitle: "Industrial IoT gateways and edge data loggers",
    seoDescription:
      "Industrial gateways and edge data loggers from Heyday: protocol conversion, local buffering when the network drops and secure forwarding to SCADA or the cloud.",
    title: "Industrial IoT gateways and edge loggers",
    lede: "The box between the field and the software: it speaks the equipment's protocols, keeps data when the network drops and forwards it securely when the link returns.",
    image: {
      src: "/products/heyday-hs-dl-edge.webp",
      alt: "Heyday HS-DL Edge modular edge data logger in a DIN-rail housing",
      width: 1200,
      height: 750,
      kind: "product",
    },
    product: { name: "HS-DL Edge", href: "/products/dataloggers/hs-dl-edge", relation: "HS-DL Edge, X and Lite" },
    uses: [
      { title: "Connect mixed equipment", body: "Bring devices with different protocols into one data stream." },
      { title: "Survive bad networks", body: "Local buffering means no gaps in the record when the link drops." },
      { title: "Start small, grow", body: "Modular I/O on HS-DL Edge lets a project add inputs over time." },
    ],
    capabilities: [
      "Industrial protocol support",
      "Local buffering and store-and-forward",
      "Secure forwarding to SCADA or the cloud",
      "Modular, flexible I/O (HS-DL Edge)",
      "DIN-rail housings; CE and RoHS",
    ],
    audience: ["System integrators", "OEMs", "Industrial and utility operators"],
    faqs: [
      {
        q: "Which gateway should I choose?",
        a: "HS-DL Edge for projects that need flexible inputs and may grow, HS-DL X for broad protocol support across field devices, and HS-DL Lite for bridging legacy equipment to the cloud. The dataloggers page compares them.",
      },
    ],
  },
};

export function solutionItemKey(solution: string, item: string) {
  return `${solution}/${item}`;
}

export function getSolutionItem(solution: string, item: string) {
  return SOLUTION_ITEMS[solutionItemKey(solution, item)];
}

export function hasItemPage(solution: string, item: string) {
  return Boolean(getSolutionItem(solution, item));
}

/** URL of an item's own page, or the overview anchor when it has none. */
export function solutionItemHref(solution: string, item: string) {
  return hasItemPage(solution, item) ? `/solutions/${solution}/${item}` : `/solutions/${solution}#${item}`;
}
