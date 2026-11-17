"use client";

import { SITE_EVENTS } from "@/lib/events";
import { NeuCarousel, PrimeRailCard } from "@/components/marketing/NeuCarousel";

export function HomeEventsRail({ className }: { className?: string }) {
  const exhibitions = [...SITE_EVENTS]
    .filter((e) => e.tag === "Exhibition")
    .sort((a, b) => {
      if (a.timing === b.timing) return 0;
      return a.timing === "upcoming" ? -1 : 1;
    });

  return (
    <NeuCarousel label="Exhibitions" className={className}>
      {exhibitions.map((event) => (
        <PrimeRailCard
          key={event.id}
          id={event.id}
          href={event.href}
          image={event.image}
          title={event.title}
          eyebrow={event.timing === "upcoming" ? "Upcoming" : "Exhibited"}
          meta={`${event.date} · ${event.place}`}
          description={event.blurb}
          cta={event.timing === "upcoming" ? "Meet us" : "Learn more"}
          badge="Exhibition"
        />
      ))}
    </NeuCarousel>
  );
}
