export type SiteEvent = {
  id: string;
  title: string;
  date: string;
  place: string;
  blurb: string;
  href: string;
  image: string;
  tag: "Exhibition";
  timing: "upcoming" | "past";
};

export const SITE_EVENTS: SiteEvent[] = [
  {
    id: "rees-expo-2026",
    title: "Renewable Energy India Expo",
    date: "Sep 2026",
    place: "Greater Noida",
    blurb: "Upcoming — weather, SCADA, and forecasting demos on the show floor.",
    href: "/contact",
    image:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=1200&auto=format&fit=crop",
    tag: "Exhibition",
    timing: "upcoming",
  },
  {
    id: "intersolar-india-2026",
    title: "Intersolar India",
    date: "Dec 2026",
    place: "Mumbai",
    blurb: "Upcoming — plant monitoring and analytics for utility-scale solar.",
    href: "/contact",
    image:
      "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?q=80&w=1200&auto=format&fit=crop",
    tag: "Exhibition",
    timing: "upcoming",
  },
  {
    id: "energy-india-2025",
    title: "Energy India Expo",
    date: "Nov 2025",
    place: "New Delhi",
    blurb: "Exhibited — SUN-SCADA and field sensing for operators and EPCs.",
    href: "/contact",
    image:
      "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?q=80&w=1200&auto=format&fit=crop",
    tag: "Exhibition",
    timing: "past",
  },
  {
    id: "solar-show-africa-2025",
    title: "The Solar Show Africa",
    date: "Jul 2025",
    place: "Johannesburg",
    blurb: "Exhibited — forecasting and central monitoring for multi-site fleets.",
    href: "/products/sky-forecast",
    image:
      "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?q=80&w=1200&auto=format&fit=crop",
    tag: "Exhibition",
    timing: "past",
  },
  {
    id: "rees-expo-2025",
    title: "REI Expo 2025",
    date: "Oct 2025",
    place: "Greater Noida",
    blurb: "Exhibited — dataloggers, weather stations, and EMS walkthroughs.",
    href: "/products/weather-monitoring-station",
    image:
      "https://images.unsplash.com/photo-1591115765373-5207764f72e7?q=80&w=1200&auto=format&fit=crop",
    tag: "Exhibition",
    timing: "past",
  },
  {
    id: "world-future-energy-2026",
    title: "World Future Energy Summit",
    date: "Jan 2027",
    place: "Abu Dhabi",
    blurb: "Upcoming — BESS coordination and hybrid plant visibility.",
    href: "/products/bess",
    image:
      "https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=1200&auto=format&fit=crop",
    tag: "Exhibition",
    timing: "upcoming",
  },
];
