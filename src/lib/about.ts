/** Static About Us content (story, vision, mission, values, team). */

export const ABOUT_INTRO =
  "From Noida, we design and deliver sensing, SCADA, analytics and forecasting systems that help energy operators run solar and hybrid plants with confidence.";

export const ABOUT_STORY = {
  kicker: "Who we are",
  title: "Technology built for how plants actually run",
  body: [
    "Heyday Ventures sits at the intersection of field hardware and operational software. Weather stations, dataloggers, SUN-SCADA, analytics and forecasting are engineered as one stack — so irradiance on the roof and alarms in the control room speak the same language.",
    "We work with utilities, IPPs, EPCs and industrial operators across utility-scale and rooftop projects. The brief is always the same: bankable measurement, clear visibility, and support that shows up when the site needs it.",
  ],
  pillars: [
    {
      id: "sense",
      label: "Sense",
      detail: "Irradiance, wind, temperature and site conditions captured where generation starts.",
    },
    {
      id: "see",
      label: "See",
      detail: "SCADA, CMS and analytics that turn streams into decisions operators can act on.",
    },
    {
      id: "support",
      label: "Support",
      detail: "Pre- and post-sales engineering that stays with the plant through commissioning and beyond.",
    },
  ],
  image: {
    src: "https://images.unsplash.com/photo-1509391366360-2e959784a276?q=70&w=1400&auto=format&fit=crop",
    alt: "Utility-scale solar array under clear sky",
  },
} as const;

export const ABOUT_PRESENCE = [
  {
    id: "hq",
    label: "Headquarters",
    value: "Gold Tower, Wave One · Noida",
  },
  {
    id: "focus",
    label: "Focus",
    value: "Utility & rooftop solar · hybrid plants",
  },
  {
    id: "reach",
    label: "Delivery",
    value: "India-first · projects across growing fleets",
  },
] as const;

export const ABOUT_VISION = {
  kicker: "Our vision",
  headline:
    "To be India’s largest solar equipment distribution company for Solar Utility Scale and Rooftop Projects.",
  lede: "Scale with partnership, stay close to the customer, and keep service at the centre of every deployment.",
  bands: [
    {
      id: "largest",
      label: "The Happiest and the Largest",
      tone: "accent" as const,
      detail:
        "We aim to become India’s largest solar distribution company for the renewable energy sector — known for reliability as much as reach.",
    },
    {
      id: "partnerships",
      label: "Growth through partnerships",
      tone: "mid" as const,
      detail:
        "Comprehensive service support keeps systems operating smoothly, with partners who share a long view of plant performance.",
    },
    {
      id: "customer",
      label: "Voice of the customer",
      tone: "soft" as const,
      detail:
        "A customer-centric approach: customised solutions shaped by how each site measures, monitors and maintains.",
    },
  ],
} as const;

export const ABOUT_MISSION = {
  kicker: "Our mission",
  lede: "Three commitments that guide how we grow, lead and deliver for every operator we serve.",
  items: [
    {
      id: "grow",
      title: "Grow",
      body: "To grow as the most trusted and coveted solar distribution company through a customer-centric approach and offering customised solutions in the solar market.",
    },
    {
      id: "lead",
      title: "Lead",
      body: "To lead India’s solar equipment market with innovative, in-house designed technologies, supported by quick service, strong technical expertise, and the ability to tailor solutions to the unique operational needs of every customer.",
    },
    {
      id: "ensure",
      title: "Ensure",
      body: "To ensure every customer receives reliable products, responsive support, and lasting value across the full project lifecycle — from first measurement to fleet-wide oversight.",
    },
  ],
} as const;

export const ABOUT_VALUES = {
  kicker: "Our values",
  lede: "How we show up for distributors, EPCs and the operators who run the plants.",
  items: [
    {
      id: "01",
      title: "Responsible supplier",
      body: "We supply original products and associate only with the most trusted brands — integrity first, always.",
    },
    {
      id: "02",
      title: "Local marketing",
      body: "Technical and customer support before and after sales, close to the projects that depend on us.",
    },
    {
      id: "03",
      title: "Transparent pricing",
      body: "We update prices every week for regular customers, distributors and dealers — no guesswork.",
    },
    {
      id: "04",
      title: "Regular customer engagements",
      body: "Ongoing conversations that keep delivery aligned with how sites actually run day to day.",
    },
  ],
} as const;

export const ABOUT_TEAM = {
  kicker: "Meet the team",
  lede: "Cross-functional groups that design, deliver and support Heyday systems from the drawing board to the field.",
  members: [
    {
      id: "leadership",
      name: "Leadership",
      role: "Strategy & partnerships",
      focus: ["Market growth", "Brand alliances", "Utility & rooftop"],
      bio: "Sets direction for distribution, technology partnerships and expansion across India’s renewable landscape.",
    },
    {
      id: "engineering",
      name: "Engineering",
      role: "Products & platforms",
      focus: ["Sensing", "SCADA", "Analytics"],
      bio: "Designs sensing, SCADA, analytics and forecasting systems built for the realities of plant operations.",
    },
    {
      id: "delivery",
      name: "Delivery",
      role: "Projects & commissioning",
      focus: ["Integration", "Handover", "Field install"],
      bio: "Takes solutions from proposal through field install, integration and a clean handover to ops teams.",
    },
    {
      id: "support",
      name: "Support",
      role: "Service & customers",
      focus: ["Pre-sales", "Aftercare", "Uptime"],
      bio: "Keeps sites running with responsive technical support before and after every sale.",
    },
  ],
} as const;
