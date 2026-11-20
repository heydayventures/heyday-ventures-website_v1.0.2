"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const MorphSlider = dynamic(() => import("@/components/MorphSlider"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-bg" aria-hidden />,
});

type HeroSlide = {
  image: string;
  poster?: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
};

/** Looping hero media — MorphSlider accepts .gif, .mp4, .webm (WebGL uploads on real frames). */
const SLIDE_MEDIA = [
  {
    image: "/hero/hero-weather.mp4?v=17",
    poster: "/hero/hero-weather-poster.jpg?v=17",
    // Mast sits slightly right/high — bias cover so sensors aren't clipped.
    coverFocus: [0.54, 0.42] as [number, number],
  },
  {
    image: "/hero/hero-solar-wind.mp4?v=2",
    poster: "/hero/hero-solar-wind-poster.jpg?v=2",
    coverFocus: [0.5, 0.5] as [number, number],
  },
  {
    image: "/hero/hero-energy-management.mp4?v=8",
    poster: "/hero/hero-energy-management-poster.jpg?v=8",
    coverFocus: [0.42, 0.52] as [number, number],
  },
  {
    image: "/hero/hero-software.mp4?v=9",
    poster: "/hero/hero-software-poster.jpg?v=9",
    coverFocus: [0.55, 0.48] as [number, number],
  },
] as const;

export function HomeHero({
  ctaLabel,
  ctaHref,
}: {
  headline?: string;
  subhead?: string;
  ctaLabel: string;
  ctaHref: string;
}) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);

  const slides = useMemo<HeroSlide[]>(
    () => [
      {
        image: SLIDE_MEDIA[0].image,
        poster: SLIDE_MEDIA[0].poster,
        title: "Weather monitoring system",
        description:
          "Irradiance, wind, temperature and site sensors feeding a Heyday datalogger — the inputs every forecast depends on.",
        ctaLabel: ctaLabel || "Explore",
        ctaHref: ctaHref || "/products/weather-sensors",
      },
      {
        image: SLIDE_MEDIA[1].image,
        poster: SLIDE_MEDIA[1].poster,
        title: "Solar + wind generation",
        description:
          "Hybrid plants monitored end to end — PV and turbine performance in one operational view.",
        ctaLabel: "Explore",
        ctaHref: "/industries/solar",
      },
      {
        image: SLIDE_MEDIA[2].image,
        poster: SLIDE_MEDIA[2].poster,
        title: "Energy management",
        description:
          "EMS and BESS that charge on surplus, dispatch on demand, and keep generation and load in step.",
        ctaLabel: "Explore",
        ctaHref: "/products/energy-management-system",
      },
      {
        image: SLIDE_MEDIA[3].image,
        poster: SLIDE_MEDIA[3].poster,
        title: "Monitor + control software",
        description:
          "SUN-SCADA, central monitoring and mobile apps — field data up, setpoints down, one language for the plant.",
        ctaLabel: "Explore",
        ctaHref: "/products/sun-scada",
      },
    ],
    [ctaLabel, ctaHref],
  );

  const morphItems = useMemo(
    () =>
      slides.map((s, i) => ({
        image: s.image,
        poster: s.poster,
        caption: s.title,
        coverFocus: SLIDE_MEDIA[i].coverFocus,
      })),
    [slides],
  );

  const active = slides[index] ?? slides[0];

  return (
    <section className="relative w-full min-h-[100dvh] overflow-hidden bg-bg">
      <div className="absolute inset-0">
        <MorphSlider
          items={morphItems}
          autoplay={!reduce}
          autoplayDelay={6}
          loop
          transition="melt"
          duration={1.15}
          intensity={0.5}
          drift={0.12}
          showCaptions={false}
          showControls
          showIndicators
          showProgress={!reduce}
          showPlayPause
          controlsPlacement="bottom-left"
          pauseOnHover={false}
          radius={0}
          overlayColor="#0b0b0c"
          onIndexChange={setIndex}
          className="h-full min-h-[100dvh] w-full"
        />
      </div>

      <div className="site-shell pointer-events-none relative z-10 flex min-h-[100dvh] items-end pb-[clamp(7.5rem,12vw,9.5rem)] pt-28">
        <div className="w-full max-w-2xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.title}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -10 }}
              transition={
                reduce
                  ? { duration: 0 }
                  : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
              }
            >
              <h1 className="font-display text-[clamp(1.85rem,4.6vw,3.75rem)] font-bold uppercase leading-[1.05] tracking-[0.02em] text-white">
                {active.title}
              </h1>

              <div
                aria-hidden
                className="mt-5 h-px w-[min(100%,22rem)] bg-white/85"
              />

              <p className="mt-5 max-w-xl text-[0.95rem] leading-relaxed text-white/90 sm:text-base">
                {active.description}
              </p>

              <Link
                href={active.ctaHref}
                className="pointer-events-auto mt-7 inline-flex items-center gap-2 border-b border-white pb-0.5 text-sm font-medium text-white transition-opacity hover:opacity-80"
              >
                {active.ctaLabel === "Talk to us" ? "Explore" : active.ctaLabel}
                <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden />
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
