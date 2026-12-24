"use client";

import { eventDateLabel, splitEvents } from "@/lib/events";
import { NeuCarousel, PrimeRailCard } from "@/components/marketing/NeuCarousel";

/** Home "Where we exhibit" rail: upcoming shows first, then past stands. Each card opens its section on /exhibitions. */
export function HomeEventsRail({ className }: { className?: string }) {
  const { upcoming, past } = splitEvents();
  const cards = [
    ...upcoming.map((event) => ({ event, upcoming: true })),
    ...past.map((event) => ({ event, upcoming: false })),
  ];

  return (
    <NeuCarousel label="Exhibitions" className={className}>
      {cards.map(({ event, upcoming }) => (
        <PrimeRailCard
          key={event.id}
          id={`rail-${event.id}`}
          href={`/exhibitions#${event.id}`}
          image={event.photos[0].src}
          title={event.title}
          eyebrow={upcoming ? "Upcoming" : "Exhibited"}
          meta={`${eventDateLabel(event)} · ${event.city}${event.stand ? ` · Stand ${event.stand}` : ""}`}
          description={event.blurb}
          cta={upcoming ? "Meet us" : "See the stand"}
          badge="Exhibition"
          credit={
            event.photos[0].credit
              ? `Photo: ${event.photos[0].credit.author}, ${event.photos[0].credit.license}, Wikimedia Commons`
              : undefined
          }
        />
      ))}
    </NeuCarousel>
  );
}
