"use client";

import { ScrollRow } from "@/components/ScrollRow";
import { visibleLinks } from "@/lib/product-visibility";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import "./EnergyLandscape.css";

type StageId = "measure" | "generate" | "transmit" | "store" | "control" | "consume";

type Stage = {
  id: StageId;
  label: string;
  tagline: string;
  x0: number;
  x1: number;
  body: string;
  links: { label: string; href: string }[];
  cta: { label: string; href: string };
};

const VIEW_W = 1850;
const VIEW_H = 400;
/** Bus ends at the Town & EV riser — no stub past the turn-up. */
const SCENE_RIGHT = 1783;
const TOUR_MS = 5200;
const STORE_CYCLE_MS = 6000;
const HOLD_AFTER_SELECT_MS = 15000;
const HOLD_AFTER_HOVER_MS = 3000;

/** Everything from the substation rightwards is drawn in its original space and shifted by this much. */
const GRID_DX = 250;
/** Solar and wind are drawn in their original space and shifted by this much. */
const GEN_DX = 250;

const ALL_STAGES: Stage[] = [
  {
    id: "measure",
    label: "Measure",
    tagline: "Sense the site",
    x0: 0,
    x1: 250,
    body: "A weather station and Heyday datalogger capture the site conditions that every forecast and KPI depends on.",
    links: [
      { label: "Weather Sensors", href: "/products/weather-monitoring-station" },
      { label: "Dataloggers", href: "/products/dataloggers" },
    ],
    cta: { label: "Field hardware", href: "/products/weather-monitoring-station" },
  },
  {
    id: "generate",
    label: "Generate",
    tagline: "Convert & analyse",
    x0: 250,
    x1: 870,
    body: "Inverters convert plant output, and solar and wind performance is analysed against an expected baseline so every lost kWh has a cause.",
    links: [
      { label: "PV Analyzer", href: "/products/pv-analyzer" },
      { label: "Solar Forecasting", href: "/products/sky-forecast" },
    ],
    cta: { label: "Advanced Analytics", href: "/solutions/unified-renewable-solution/advance-analytics" },
  },
  {
    id: "transmit",
    label: "Transmit",
    tagline: "Export to the grid",
    x0: 870,
    x1: 1110,
    body: "Grid-code compliant export, with plant control at the point of connection and engineered panels in between.",
    links: [
      { label: "Power Plant Controller", href: "/solutions/unified-renewable-solution/ppc" },
      { label: "Electrical Panels", href: "/solutions/electrical-panels" },
    ],
    cta: { label: "Unified Renewable Solution", href: "/solutions/unified-renewable-solution" },
  },
  {
    id: "store",
    label: "Store",
    tagline: "Charge & dispatch",
    x0: 1110,
    x1: 1310,
    body: "Battery systems charge on surplus and dispatch on demand, coordinated with generation and load.",
    links: [
      { label: "BESS", href: "/products/bess" },
      { label: "Energy Management System", href: "/products/ems" },
    ],
    cta: { label: "Energy management", href: "/solutions/unified-renewable-solution/ems-bess" },
  },
  {
    id: "control",
    label: "Control",
    tagline: "Monitor & command",
    x0: 1310,
    x1: 1510,
    body: "Field data flows up into one SCADA and fleet view; setpoints and commands flow back down to the solar power plant.",
    links: [
      { label: "SUN-SCADA", href: "/products/sun-scada" },
      { label: "Central Monitoring System", href: "/products/cms" },
      { label: "Mobile Apps", href: "/products/mobile-apps" },
    ],
    cta: { label: "Unified Renewable Solution", href: "/solutions/unified-renewable-solution" },
  },
  {
    id: "consume",
    label: "Consume",
    tagline: "Power the load",
    x0: 1510,
    x1: 1850,
    body: "Industry, water systems, farms and towns: metered, monitored and kept running.",
    links: [
      { label: "PM-KUSUM", href: "/solutions/pm-kusum" },
      { label: "Water Solutions", href: "/solutions/water-solutions" },
      { label: "Industrial IoT", href: "/solutions/industrial-iot" },
      { label: "Infrastructure", href: "/solutions/infrastructure-solutions" },
    ],
    cta: { label: "All solutions", href: "/solutions" },
  },
];

/** Stage links without hidden products (product-visibility.ts). */
const STAGES: Stage[] = ALL_STAGES.map((stage) => ({ ...stage, links: visibleLinks(stage.links) }));

type Caption = {
  stage: StageId;
  x: number;
  y: number;
  text: string;
  sub?: boolean;
  /** Text side relative to the fixed mark. Default `end` (right). */
  side?: "start" | "end";
  /** Wrap sooner so a long name stays next to its checkbox. */
  narrow?: boolean;
};

const CAPTIONS: Caption[] = [
  /* Mark sits in open sky beside the object; text runs away from the artwork. */
  { stage: "measure", x: 112, y: 108, text: "Weather station" },
  { stage: "measure", x: 168, y: 248, text: "Control Panel", narrow: true },
  { stage: "generate", x: 268, y: 258, text: "Inverter" },
  /* Checkbox sits just right of the pyranometer dome; words run right in open sky. */
  { stage: "generate", x: 434, y: 214, text: "Solar Forecasting" },
  { stage: "generate", x: 470, y: 270, text: "Solar PV" },
  /* Checkbox sits above the analyzer cabinet; words run left, clear of the array. */
  { stage: "generate", x: 738, y: 260, text: "PV Analyzer", side: "start" },
  /* Small turbine rotor is near y=226 — keep the mark above the blades. */
  { stage: "generate", x: 604 + GEN_DX - 8, y: 150, text: "Wind" },
  { stage: "transmit", x: 1008, y: 100, text: "Substation & grid", narrow: true },
  { stage: "store", x: 1160, y: 258, text: "Battery storage" },
  { stage: "control", x: 1360, y: 246, text: "Command centre" },
  { stage: "consume", x: 1496, y: 158, text: "Industry" },
  { stage: "consume", x: 1628, y: 198, text: "Water & agri" },
  { stage: "consume", x: 1804, y: 248, text: "Town & EV", side: "start" },
];

// Original-space paths, drawn inside the GRID_DX group.
const WIRE_SUB_TOP = "M640 316 Q690 230 744 178";
const WIRE_SUB_LOW = "M660 316 Q706 252 752 216";
const WIRE_OUT_TOP = "M816 178 Q1050 230 1290 200";
const WIRE_OUT_LOW = "M808 216 Q1050 255 1290 214";
/** I-V trace inside the analyzer screen: flat Isc, knee at MPP, steep drop to Voc. */
const IV_CURVE = "M476 325 H489 C495 325 497.4 328.2 498.8 334.2 L500.4 338";
/** Uplink from the Solar Forecasting sky imager while the satellite holds overhead. */
const DATA_SKY_A = "M398 226 L398 48";
const DATA_SKY_B = "M403 226 L403 48";
/**
 * One left-to-right pass, faster than the clouds.
 * Fades at the edges, then a short hold over the forecast (x=400).
 */
const SAT_LAP = "32s";
const SAT_MOTION = "-80 42;400 42;400 42;1900 42";
const SAT_MOTION_TIMES = "0;0.223;0.303;1";

// Scene-space paths.
/** Equipment stands on y=360. Energy bus, then the data bus, share the ground band. */
const BUS_Y = 378;
const DATA_BUS_Y = 393;
const BUS = `M188 ${BUS_Y} H${SCENE_RIGHT}`;
const DATA_RAIL = `M188 ${DATA_BUS_Y} H${SCENE_RIGHT}`;
const DATA_LEFT_IN = `M188 ${DATA_BUS_Y} H1410`;
const DATA_RIGHT_IN = `M${SCENE_RIGHT} ${DATA_BUS_Y} H1410`;
const CMD_OUT_LEFT = `M1410 ${DATA_BUS_Y} H188`;
const CMD_OUT_RIGHT = `M1410 ${DATA_BUS_Y} H${SCENE_RIGHT}`;
/** Logger, solar, storage, command centre, water, Town & EV. */
const DATA_TAPS = [188, 552, 1208, 1410, 1632, SCENE_RIGHT];

const FEEDERS: { x: number; dir: "down" | "up" | "store" }[] = [
  { x: 188, dir: "down" },
  { x: 312, dir: "down" },
  { x: 400, dir: "down" },
  { x: 552, dir: "down" },
  { x: 728, dir: "down" },
  { x: 820, dir: "down" },
  { x: 900, dir: "up" },
  { x: 1166, dir: "store" },
  { x: 1252, dir: "store" },
  { x: 1410, dir: "up" },
  { x: 1556, dir: "up" },
  { x: 1632, dir: "up" },
  { x: SCENE_RIGHT, dir: "up" },
];

const CLOUD = "M0 26 a16 16 0 0 1 30 -8 a20 20 0 0 1 36 6 a13 13 0 0 1 2 26 h-64 a12 12 0 0 1 -4 -24 z";

function Blade() {
  return <path d="M-3 -4 C-6 -30 -3 -60 0 -80 C2 -60 4 -30 3 -4 Z" />;
}

function Rotor() {
  return (
    <g className="ef-blades">
      <Blade />
      <g transform="rotate(120)">
        <Blade />
      </g>
      <g transform="rotate(240)">
        <Blade />
      </g>
      <circle r="5" className="ef-hub" />
    </g>
  );
}

/** Heyday mark: red tile with the interlocking white diamonds. Drawn in an 18×18 box. */
function HeydayMark({ x, y, size = 18 }: { x: number; y: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 18})`}>
      <path d="M3.5 0 H18 V12 Q18 18 12 18 H0 V3.5 Q0 0 3.5 0 Z" fill="url(#ef-brand)" />
      <polygon points="6.4,5.4 10,9 6.4,12.6 2.8,9" fill="#ffffff" />
      <polygon points="11.6,5.4 15.2,9 11.6,12.6 8,9" fill="#ffffff" />
      <polygon points="9,7.2 10.8,9 9,10.8 7.2,9" fill="#d3121f" />
    </g>
  );
}

function Packets({
  path,
  count,
  dur,
  r = 3,
  className = "ef-packet",
  reverse = false,
}: {
  path: string;
  count: number;
  dur: number;
  r?: number;
  className?: string;
  reverse?: boolean;
}) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <circle key={i} r={r} className={className}>
          <animateMotion
            dur={`${dur}s`}
            begin={`${-(dur / count) * i}s`}
            repeatCount="indefinite"
            path={path}
            {...(reverse ? { keyPoints: "1;0", keyTimes: "0;1", calcMode: "linear" } : {})}
          />
        </circle>
      ))}
    </>
  );
}

export function EnergyLandscape() {
  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const holdUntil = useRef(0);
  const hovering = useRef(false);

  const [active, setActive] = useState<StageId>("measure");
  const [running, setRunning] = useState(false);
  const [touring, setTouring] = useState(true);
  const [storeMode, setStoreMode] = useState<"charge" | "discharge">("charge");

  useEffect(() => {
    const root = rootRef.current;
    const svg = svgRef.current;
    if (!root || !svg) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const sync = () => {
      const run = visible && !reduce.matches && !document.hidden;
      root.dataset.paused = run ? "false" : "true";
      if (reduce.matches) {
        const sat = svg.querySelector(".ef-sat");
        if (sat && sat.getAttribute("data-still") !== "true") {
          sat.querySelectorAll("animate, animateTransform").forEach((node) => node.remove());
          sat.setAttribute("transform", "translate(400 42)");
          sat.setAttribute("opacity", "1");
          sat.setAttribute("data-still", "true");
        }
      }
      if (run) svg.unpauseAnimations();
      else svg.pauseAnimations();
      setRunning(run);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { rootMargin: "120px 0px" },
    );
    io.observe(root);
    reduce.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      io.disconnect();
      reduce.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setStoreMode((m) => (m === "charge" ? "discharge" : "charge"));
    }, STORE_CYCLE_MS);
    return () => window.clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const held = hovering.current || Date.now() < holdUntil.current;
      setTouring(!held);
      if (held) return;
      setActive((cur) => STAGES[(STAGES.findIndex((s) => s.id === cur) + 1) % STAGES.length].id);
    }, TOUR_MS);
    return () => window.clearInterval(id);
  }, [running]);

  const revealZone = useCallback((stage: Stage) => {
    const el = scrollRef.current;
    if (!el || el.scrollWidth <= el.clientWidth + 1) return;
    const scale = el.scrollWidth / VIEW_W;
    const center = ((stage.x0 + stage.x1) / 2) * scale;
    el.scrollTo({ left: center - el.clientWidth / 2, behavior: "smooth" });
  }, []);

  // Keep the active stage in view when the scene is horizontally scrollable (mobile).
  useEffect(() => {
    const stage = STAGES.find((s) => s.id === active);
    if (stage) revealZone(stage);
  }, [active, revealZone]);

  const select = useCallback((id: StageId) => {
    holdUntil.current = Date.now() + HOLD_AFTER_SELECT_MS;
    setTouring(false);
    setActive(id);
  }, []);

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const delta = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (index + delta + STAGES.length) % STAGES.length;
    tabRefs.current[next]?.focus();
    select(STAGES[next].id);
  };

  const on = (id: StageId) => ({ "data-stage": id, "data-on": active === id ? "true" : undefined });
  const current = STAGES.find((s) => s.id === active) ?? STAGES[0];

  return (
    <div
      ref={rootRef}
      className="ef"
      data-paused="true"
      data-store={storeMode}
      style={{ ["--ef-cols" as string]: STAGES.map((s) => `${s.x1 - s.x0}fr`).join(" ") }}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") hovering.current = true;
      }}
      onPointerLeave={() => {
        hovering.current = false;
        holdUntil.current = Math.max(holdUntil.current, Date.now() + HOLD_AFTER_HOVER_MS);
      }}
    >
      <ScrollRow trackRef={scrollRef} className="ef__scroll thin-scroll">
        <div className="ef__stage">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            className="ef__svg"
            role="img"
            aria-label="Energy value chain: weather station and datalogger, inverter room, solar and wind generation, grid transmission, battery storage, a SCADA command centre and the loads it powers, linked by energy flow and two-way data"
          >
            <defs>
              <linearGradient id="ef-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" className="ef-stop-sky-a" />
                <stop offset="1" className="ef-stop-sky-b" />
              </linearGradient>
              <radialGradient id="ef-halo" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0" className="ef-stop-halo" />
                <stop offset="1" className="ef-stop-halo-end" />
              </radialGradient>
              <radialGradient id="ef-sunglow" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0%" stopColor="#fffbeb" />
                <stop offset="22%" stopColor="#fef08a" />
                <stop offset="45%" stopColor="#fbbf24" stopOpacity="0.45" />
                <stop offset="70%" stopColor="#f59e0b" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="ef-panel" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" className="ef-stop-panel-a" />
                <stop offset="1" className="ef-stop-panel-b" />
              </linearGradient>
              <linearGradient id="ef-brand" x1="1" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--palette-accent)" />
                <stop offset="1" stopColor="var(--palette-accent-hover)" />
              </linearGradient>
              <linearGradient id="ef-beam" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0" className="ef-stop-beam" />
                <stop offset="1" className="ef-stop-beam-end" />
              </linearGradient>
              <pattern id="ef-dots" width="28" height="28" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1" className="ef-dot" />
              </pattern>
              <filter id="ef-glow" x="-200%" y="-200%" width="500%" height="500%">
                <feGaussianBlur stdDeviation="2.2" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="ef-sun-glow" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="3.2" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <clipPath id="ef-tank-clip">
                <rect x={1401 + GRID_DX - 38} y="252" width="36" height="28" rx="5" />
              </clipPath>
            </defs>

            <rect width={VIEW_W} height={VIEW_H} fill="url(#ef-sky)" />
            <rect width={VIEW_W} height="360" fill="url(#ef-dots)" />
            {/* Sky layer: sun rays and drifting clouds stay visible regardless of stage */}
            <g className="ef-sky" aria-hidden>
              <g className="ef-sun-pack">
                <circle cx="620" cy="86" r="52" fill="url(#ef-sunglow)" className="ef-sunglow" />
                <g transform="translate(620 86)">
                  <g className="ef-rays">
                    {Array.from({ length: 16 }, (_, i) => (
                      <line
                        key={i}
                        x1="0"
                        y1="-24"
                        x2="0"
                        y2={i % 2 ? -34 : -44}
                        transform={`rotate(${i * 22.5})`}
                        className="ef-ray"
                      />
                    ))}
                  </g>
                  <circle r="20" className="ef-sun" />
                </g>
              </g>
              <g className="ef-clouds">
                <g className="ef-cloud ef-cloud--a">
                  <path d={CLOUD} transform="translate(0 48)" className="ef-cloud__shape" />
                </g>
                <g className="ef-cloud ef-cloud--b">
                  <path d={CLOUD} transform="translate(0 112) scale(0.72)" className="ef-cloud__shape" />
                </g>
                <g className="ef-cloud ef-cloud--c">
                  <path d={CLOUD} transform="translate(0 28) scale(0.55)" className="ef-cloud__shape" />
                </g>
              </g>
              <g className="ef-sat" transform="translate(400 42)">
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  dur={SAT_LAP}
                  repeatCount="indefinite"
                  values={SAT_MOTION}
                  keyTimes={SAT_MOTION_TIMES}
                  calcMode="linear"
                />
                <animate
                  attributeName="opacity"
                  dur={SAT_LAP}
                  repeatCount="indefinite"
                  values="0;1;1;0"
                  keyTimes="0;0.05;0.94;1"
                />
                <circle r="8" className="ef-sat__glow" />
                <rect x="-34" y="-7" width="16" height="14" rx="1" className="ef-sat__panel" />
                  <rect x="18" y="-7" width="16" height="14" rx="1" className="ef-sat__panel" />
                  <g className="ef-sat__cells">
                    <line x1="-29" y1="-7" x2="-29" y2="7" />
                    <line x1="-24" y1="-7" x2="-24" y2="7" />
                    <line x1="-19" y1="-7" x2="-19" y2="7" />
                    <line x1="23" y1="-7" x2="23" y2="7" />
                    <line x1="28" y1="-7" x2="28" y2="7" />
                    <line x1="33" y1="-7" x2="33" y2="7" />
                  </g>
                  <line x1="-18" y1="0" x2="-8" y2="0" className="ef-sat__boom" />
                  <line x1="8" y1="0" x2="18" y2="0" className="ef-sat__boom" />
                  <rect x="-8" y="-6" width="16" height="12" rx="1.6" className="ef-struct" />
                  <rect x="-6" y="-4.2" width="12" height="3.4" rx="0.6" className="ef-sat__deck" />
                  <path d="M-6 6 Q0 13 6 6" className="ef-sat__dish" />
                  <line x1="0" y1="6" x2="0" y2="9.5" className="ef-sat__boom" />
                  <circle cx="0" cy="-1" r="1.7" className="ef-sat__beacon" />
              </g>
            </g>

            {/* Measure: weather station + datalogger */}
            <g className="ef-scene" {...on("measure")}>
              <line x1="78" y1="360" x2="78" y2="160" className="ef-struct-line" strokeWidth="3" />
              <line x1="48" y1="160" x2="112" y2="160" className="ef-struct-line" strokeWidth="2" />
              <line x1="53" y1="160" x2="53" y2="150" className="ef-struct-line" strokeWidth="2" />
              <line x1="106" y1="160" x2="106" y2="150" className="ef-struct-line" strokeWidth="2" />
              <g transform="translate(53 148)">
                <g className="ef-anemo">
                  {[0, 120, 240].map((a) => (
                    <g key={a} transform={`rotate(${a})`}>
                      <line x1="0" y1="0" x2="12" y2="0" className="ef-struct-line" strokeWidth="1.5" />
                      <circle cx="13" cy="0" r="3.5" className="ef-accent-fill" />
                    </g>
                  ))}
                </g>
              </g>
              <g transform="translate(106 148)">
                <g className="ef-vane">
                  <path d="M-12 0 L10 0 M6 -5 L12 0 L6 5 M-12 0 L-16 -6 L-16 6 Z" className="ef-struct-line" strokeWidth="1.6" />
                </g>
              </g>
              <line x1="78" y1="200" x2="122" y2="200" className="ef-struct-line" strokeWidth="2" />
              <rect x="112" y="194" width="18" height="4" rx="1" className="ef-struct" />
              <g className="ef-pyrano">
                <path d="M115 194 a6 6 0 0 1 12 0 Z" className="ef-glass ef-pyrano__dome" />
              </g>
              <g transform="rotate(-18 78 246)">
                <rect x="60" y="236" width="36" height="20" rx="1" fill="url(#ef-panel)" className="ef-struct" />
                <g className="ef-cells">
                  <line x1="69" y1="236" x2="69" y2="256" />
                  <line x1="78" y1="236" x2="78" y2="256" />
                  <line x1="87" y1="236" x2="87" y2="256" />
                  <line x1="60" y1="246" x2="96" y2="246" />
                </g>
              </g>
              <rect x="67" y="292" width="22" height="28" rx="2" className="ef-struct" />

              <path d="M89 310 H168" className="ef-cable" />

              <rect x="168" y="298" width="40" height="62" rx="2.5" className="ef-struct" />
              <HeydayMark x={179} y={308} size={20} />
              {[178, 188, 198].map((x, i) => (
                <circle key={x} cx={x} cy="340" r="1.6" className="ef-blink" style={{ animationDelay: `${i * 0.3}s` }} />
              ))}
              <line x1="176" y1="348" x2="200" y2="348" className="ef-rib" />
              <line x1="176" y1="354" x2="200" y2="354" className="ef-rib" />
            </g>

            {/* Generate: ICR, Solar Forecasting, solar and wind */}
            <g className="ef-scene" {...on("generate")}>
              <path d="M208 330 H250" className="ef-cable" />
              <rect x="250" y="286" width="118" height="7" rx="1.5" className="ef-struct" />
              <rect x="254" y="292" width="110" height="68" rx="2" className="ef-struct" />
              {[302, 308, 314, 320].map((y) => (
                <line key={y} x1="264" y1={y} x2="290" y2={y} className="ef-rib" strokeWidth="1.6" />
              ))}
              <rect x="266" y="330" width="18" height="30" rx="1" className="ef-door" />
              {[300, 330].map((x, i) => (
                <g key={x}>
                  <rect x={x} y="302" width="24" height="40" rx="2" className="ef-unit" />
                  <rect x={x + 5} y="308" width="14" height="3" rx="1" className="ef-accent-fill" />
                  <circle cx={x + 12} cy="326" r="6" className="ef-fan" />
                  <g transform={`translate(${x + 12} 326)`}>
                    <g className="ef-fan__blades" style={{ animationDelay: `${i * -0.2}s` }}>
                      <line x1="-4.5" y1="0" x2="4.5" y2="0" />
                      <line x1="0" y1="-4.5" x2="0" y2="4.5" />
                    </g>
                  </g>
                </g>
              ))}

              <line x1="400" y1="360" x2="400" y2="238" className="ef-struct-line" strokeWidth="2.5" />
              <rect x="393" y="256" width="14" height="18" rx="1.5" className="ef-struct" />
              <rect x="389" y="236" width="22" height="6" rx="1.2" className="ef-struct" />
              <path d="M389 236 a11 11 0 0 1 22 0 Z" className="ef-sky-dome" />
              <circle cx="400" cy="228" r="1.8" className="ef-glint" />
              <g className="ef-sky-link">
                <circle r="2" className="ef-sky-packet" opacity="0">
                  <animateMotion
                    dur={SAT_LAP}
                    repeatCount="indefinite"
                    path={DATA_SKY_A}
                    keyPoints="0;0;1;1"
                    keyTimes="0;0.23;0.295;1"
                    calcMode="linear"
                  />
                  <animate
                    attributeName="opacity"
                    dur={SAT_LAP}
                    repeatCount="indefinite"
                    values="0;0;1;0;0"
                    keyTimes="0;0.23;0.258;0.31;1"
                  />
                </circle>
                <circle r="1.7" className="ef-sky-packet" opacity="0">
                  <animateMotion
                    dur={SAT_LAP}
                    repeatCount="indefinite"
                    path={DATA_SKY_B}
                    keyPoints="0;0;1;1"
                    keyTimes="0;0.242;0.307;1"
                    calcMode="linear"
                  />
                  <animate
                    attributeName="opacity"
                    dur={SAT_LAP}
                    repeatCount="indefinite"
                    values="0;0;1;0;0"
                    keyTimes="0;0.242;0.27;0.322;1"
                  />
                </circle>
              </g>

              <g transform={`translate(${GEN_DX} 0)`}>
                <polygon points="202,292 402,292 412,312 190,312" fill="url(#ef-panel)" className="ef-struct" />
                <polygon points="190,322 412,322 426,350 176,350" fill="url(#ef-panel)" className="ef-struct" />
                <g className="ef-cells">
                  {Array.from({ length: 6 }, (_, i) => {
                    const t = (i + 1) / 7;
                    return (
                      <g key={i}>
                        <line x1={202 + 200 * t} y1="292" x2={190 + 222 * t} y2="312" />
                        <line x1={190 + 222 * t} y1="322" x2={176 + 250 * t} y2="350" />
                      </g>
                    );
                  })}
                  <line x1="196" y1="302" x2="407" y2="302" />
                  <line x1="183" y1="336" x2="419" y2="336" />
                </g>
                {[224, 314, 394].map((x) => (
                  <g key={x}>
                    <line x1={x} y1="312" x2={x} y2="322" className="ef-struct-line" />
                    <line x1={x} y1="350" x2={x} y2="360" className="ef-struct-line" />
                  </g>
                ))}
                <path d="M426 340 H468" className="ef-cable" />
                <rect x="468" y="316" width="40" height="44" rx="2.5" className="ef-struct" />
                <rect x="474" y="322" width="28" height="18" rx="1.2" className="ef-screen" />
                <path d="M475.8 324.2 V338.6 H501" className="ef-iv-axis" />
                <path d={IV_CURVE} className="ef-iv" />
                <circle r="1.6" className="ef-iv-dot">
                  <animateMotion dur="3.2s" repeatCount="indefinite" path={IV_CURVE} />
                  <animate attributeName="r" values="1.6;1.6;2.15;1.6;1.6" keyTimes="0;0.55;0.66;0.78;1" dur="3.2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.9;0.9;1;0.9;0.9" keyTimes="0;0.55;0.66;0.78;1" dur="3.2s" repeatCount="indefinite" />
                </circle>
                <rect x="478" y="346" width="20" height="4" rx="0.8" className="ef-accent-fill" />
                <circle cx="488" cy="356" r="2.2" className="ef-blink" />
                <polygon points="534,360 546,360 542,112 538,112" className="ef-struct" />
                <rect x="534" y="104" width="20" height="10" rx="4" className="ef-struct" />
                <g transform="translate(537 110) scale(0.7)">
                  <g className="ef-spin ef-spin--a">
                    <Rotor />
                  </g>
                </g>
                <polygon points="602,360 612,360 609,228 605,228" className="ef-struct" />
                <rect x="602" y="222" width="13" height="7" rx="3" className="ef-struct" />
                <g transform="translate(604 226) scale(0.5)">
                  <g className="ef-spin ef-spin--b">
                    <Rotor />
                  </g>
                </g>
              </g>
            </g>

            {/* Transmit */}
            <g className="ef-scene" {...on("transmit")}>
              <g transform={`translate(${GRID_DX} 0)`}>
                <rect x="628" y="318" width="44" height="42" rx="2" className="ef-struct" />
                {[634, 642, 650, 658, 666].map((x) => (
                  <line key={x} x1={x} y1="324" x2={x} y2="354" className="ef-rib" />
                ))}
                <line x1="640" y1="318" x2="640" y2="310" className="ef-struct-line" strokeWidth="2" />
                <line x1="660" y1="318" x2="660" y2="310" className="ef-struct-line" strokeWidth="2" />
                <g className="ef-tower">
                  <polyline points="752,360 773,150 780,132 787,150 808,360" />
                  <polyline points="752,360 804,320 760,280 796,240 768,200 788,160" />
                  <polyline points="808,360 756,320 800,280 764,240 792,200 772,160" />
                  <line x1="742" y1="172" x2="818" y2="172" />
                  <line x1="750" y1="210" x2="810" y2="210" />
                  <line x1="744" y1="172" x2="744" y2="178" />
                  <line x1="816" y1="172" x2="816" y2="178" />
                  <line x1="752" y1="210" x2="752" y2="216" />
                  <line x1="808" y1="210" x2="808" y2="216" />
                </g>
                <line x1="1290" y1="360" x2="1290" y2="192" className="ef-struct-line" strokeWidth="3" />
                <line x1="1278" y1="200" x2="1302" y2="200" className="ef-struct-line" strokeWidth="2" />
                <line x1="1280" y1="214" x2="1300" y2="214" className="ef-struct-line" strokeWidth="2" />
                {[WIRE_SUB_TOP, WIRE_SUB_LOW, WIRE_OUT_TOP, WIRE_OUT_LOW].map((d) => (
                  <path key={d} d={d} className="ef-wire" />
                ))}
                <Packets path={WIRE_SUB_TOP} count={1} dur={1.4} />
                <Packets path={WIRE_SUB_LOW} count={1} dur={1.6} />
                <Packets path={WIRE_OUT_TOP} count={1} dur={3.4} />
                <Packets path={WIRE_OUT_LOW} count={1} dur={3.8} />
              </g>
            </g>

            {/* Store */}
            <g className="ef-scene" {...on("store")}>
              <g transform={`translate(${GRID_DX} 0)`}>
                {[880, 966].map((x) => (
                  <g key={x}>
                    <rect x={x} y="312" width="72" height="48" rx="2" className="ef-struct" />
                    {Array.from({ length: 8 }, (_, i) => (
                      <line key={i} x1={x + 6 + i * 8.5} y1="316" x2={x + 6 + i * 8.5} y2="356" className="ef-rib" />
                    ))}
                    <rect x={x + 20} y="322" width="32" height="16" rx="2" className="ef-battery" />
                    <rect x={x + 52} y="327" width="3" height="6" rx="1" className="ef-accent-fill" />
                    {Array.from({ length: 4 }, (_, i) => (
                      <rect
                        key={i}
                        x={x + 23 + i * 7.2}
                        y="325"
                        width="5.4"
                        height="10"
                        rx="0.8"
                        className="ef-charge"
                        style={{ ["--i" as string]: i }}
                      />
                    ))}
                  </g>
                ))}
                <text x="958" y="304" textAnchor="middle" className="ef-status">
                  {storeMode === "charge" ? "▲ Charging" : "▼ Discharging"}
                </text>
              </g>
            </g>

            {/* Control */}
            <g className="ef-scene" {...on("control")}>
              <circle cx={1360} cy={268} r={4} className="ef-cmd-ripple" />
              <circle cx={1360} cy={268} r={4} className="ef-cmd-ripple ef-cmd-ripple--b" />
              <g transform={`translate(${GRID_DX} 0)`}>
                <rect x="1078" y="286" width="164" height="6" rx="1.5" className="ef-struct" />
                <rect x="1084" y="290" width="152" height="70" rx="2" className="ef-struct" />
                <rect x="1094" y="298" width="132" height="26" rx="2" className="ef-screen" />
                <path
                  d="M1100 314 L1122 314 L1128 304 L1136 320 L1144 300 L1152 314 L1176 314 L1182 308 L1188 314 L1220 314"
                  className="ef-pulse"
                />
                {Array.from({ length: 6 }, (_, c) => (
                  <rect
                    key={c}
                    x={1096 + c * 22}
                    y="334"
                    width="12"
                    height="10"
                    rx="1"
                    className="ef-window"
                  />
                ))}
                <rect x="1152" y="346" width="16" height="14" rx="1" className="ef-door" />
                <g className="ef-antenna">
                  <line x1="1110" y1="286" x2="1110" y2="270" />
                  <line x1="1100" y1="276" x2="1120" y2="276" />
                  <line x1="1104" y1="282" x2="1116" y2="282" />
                  <circle cx="1110" cy="268" r="2.1" className="ef-antenna__tip" />
                </g>
              </g>
            </g>

            {/* Consume — kept inset so Town & EV label/art never clip */}
            <g className="ef-scene" {...on("consume")}>
              <g transform={`translate(${GRID_DX - 38} 0)`}>
                {/* Industry */}
                <path d="M1300 296 L1300 276 L1322 296 L1322 276 L1344 296 L1344 276 L1366 296 L1366 276 L1388 296 Z" className="ef-struct" />
                <g className="ef-steam" aria-hidden>
                  <path d="M1377 248 C1374 242 1381 238 1378 232" className="ef-steam__wisp" />
                  <path d="M1381 250 C1384 244 1379 240 1382 234" className="ef-steam__wisp ef-steam__wisp--b" />
                </g>
                <rect x="1376" y="246" width="8" height="50" className="ef-struct" />
                <rect x="1300" y="296" width="88" height="64" rx="1.5" className="ef-struct" />
                {[1308, 1328, 1348].map((x) => (
                  <rect key={x} x={x} y="312" width="13" height="10" rx="1" className="ef-window ef-window--works" />
                ))}
                <rect x="1365" y="338" width="16" height="22" rx="1" className="ef-door" />

                {/* Water & agri — shifted toward industry so the town cluster has more room */}
                <g transform="translate(-24 0)">
                <rect x="1425" y="252" width="36" height="28" rx="5" className="ef-struct" />
                <g clipPath="url(#ef-tank-clip)">
                  <rect x="1425" y="274" width="36" height="24" className="ef-water-fill">
                    <animate attributeName="y" values="274;254;274" dur="5s" repeatCount="indefinite" />
                  </rect>
                  <line x1="1428" y1="274" x2="1458" y2="274" className="ef-water-line">
                    <animate attributeName="y1" values="274;254;274" dur="5s" repeatCount="indefinite" />
                    <animate attributeName="y2" values="274;254;274" dur="5s" repeatCount="indefinite" />
                  </line>
                </g>
                <line x1="1429" y1="280" x2="1429" y2="360" className="ef-struct-line" strokeWidth="2" />
                <line x1="1457" y1="280" x2="1457" y2="360" className="ef-struct-line" strokeWidth="2" />
                <line x1="1429" y1="310" x2="1457" y2="310" className="ef-struct-line" />
                <rect x="1464" y="274" width="22" height="12" rx="1.2" transform="rotate(-18 1475 280)" fill="url(#ef-panel)" className="ef-struct" />
                <line x1="1475" y1="288" x2="1475" y2="336" className="ef-struct-line" strokeWidth="2" />
                <rect x="1467" y="336" width="16" height="24" rx="2" className="ef-struct" />
                <path d="M1467 352 H1450 V280" className="ef-water" />
                </g>

                {/* Town & EV — nudged left so the cluster clears the right edge and the agri pump */}
                <g transform="translate(-28 0)">
                <path d="M1524 360 V322 L1538 310 L1552 322 V360 Z" className="ef-struct" />
                <rect x="1533" y="330" width="10" height="9" rx="1" className="ef-window ef-window--town" />
                <path d="M1558 360 V330 L1570 320 L1582 330 V360 Z" className="ef-struct" />
                <rect x="1566" y="338" width="9" height="8" rx="1" className="ef-window ef-window--town" />
                <rect x="1592" y="324" width="14" height="36" rx="2" className="ef-struct" />
                <rect x="1595" y="329" width="8" height="6" rx="1" className="ef-screen" />
                <rect x="1596" y="340" width="1.8" height="4" rx="0.4" className="ef-ev__bar" />
                <rect x="1599.2" y="338" width="1.8" height="6" rx="0.4" className="ef-ev__bar ef-ev__bar--b" />
                <path d="M1609 356 H1613 L1616 350 H1625 L1628 356 H1631 V360 H1609 Z" className="ef-struct" />
                <circle cx="1615" cy="360" r="1.7" className="ef-ev__wheel" />
                <circle cx="1626" cy="360" r="1.7" className="ef-ev__wheel" />
                <path d="M1606 336 Q1616 328 1618 350" className="ef-ev__cable" />
                <line x1="1634" y1="360" x2="1634" y2="300" className="ef-struct-line" strokeWidth="2" />
                <path d="M1634 300 H1624" className="ef-struct-line" strokeWidth="2" />
                <circle cx="1624" cy="303" r="3" className="ef-lamp" />
                </g>
              </g>
            </g>

            {/* Ground band: lip, horizon, data bus, then the energy bus above it. */}
            <rect x="0" y="360" width={VIEW_W} height={VIEW_H - 360} className="ef-ground" />
            <rect x="0" y="360" width={VIEW_W} height="10" className="ef-ground-lip" />
            <line x1="0" y1="360" x2={VIEW_W} y2="360" className="ef-horizon" />
            <line x1="0" y1="364" x2={VIEW_W} y2="364" className="ef-horizon ef-horizon--soft" />
            {DATA_TAPS.map((x) => (
              <line key={x} x1={x} y1={360} x2={x} y2={DATA_BUS_Y} className="ef-data-tap" />
            ))}
            <g
              className="ef-data-layer"
              data-stage="control"
              data-on={active === "control" ? "true" : undefined}
            >
              <path d={DATA_RAIL} className="ef-data-rail" />
              <path d={DATA_LEFT_IN} pathLength={100} className="ef-data-beam" />
              <path d={DATA_LEFT_IN} pathLength={100} className="ef-data-beam ef-data-beam--lag" />
              <path d={DATA_RIGHT_IN} pathLength={100} className="ef-data-beam" />
              <path d={DATA_RIGHT_IN} pathLength={100} className="ef-data-beam ef-data-beam--lag" />
            </g>
            <g className="ef-cmd-layer" data-on={active === "control" ? "true" : undefined}>
              <path d={CMD_OUT_LEFT} pathLength={100} className="ef-cmd-beam" />
              <path d={CMD_OUT_LEFT} pathLength={100} className="ef-cmd-beam ef-cmd-beam--lag" />
              <path d={CMD_OUT_RIGHT} pathLength={100} className="ef-cmd-beam" />
              <path d={CMD_OUT_RIGHT} pathLength={100} className="ef-cmd-beam ef-cmd-beam--lag" />
            </g>
            {DATA_TAPS.map((x) => (
              <circle key={x} cx={x} cy={DATA_BUS_Y} r={2.5} className="ef-data-tap__node" />
            ))}
            <g className="ef-cmd-layer" data-on={active === "control" ? "true" : undefined}>
              <circle cx={1208} cy={DATA_BUS_Y} r={2.5} className="ef-cmd-ack ef-cmd-ack--store" />
              <circle cx={188} cy={DATA_BUS_Y} r={2.5} className="ef-cmd-ack ef-cmd-ack--logger" />
            </g>
            <path d={BUS} className="ef-bus" />
            <path d={BUS} className="ef-flow" />
            {FEEDERS.map(({ x, dir }) => (
              <g key={x}>
                <line x1={x} y1={360} x2={x} y2={BUS_Y} className="ef-bus" />
                {dir === "store" ? (
                  <line x1={x} y1={BUS_Y} x2={x} y2={360} className="ef-flow ef-flow--store" />
                ) : null}
                <circle cx={x} cy={BUS_Y} r="3" className="ef-node" />
              </g>
            ))}

            {STAGES.map((s) => (
              <rect
                key={s.id}
                x={s.x0}
                y="0"
                width={s.x1 - s.x0}
                height="360"
                className="ef-hit"
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") select(s.id);
                }}
                onClick={() => select(s.id)}
              />
            ))}
          </svg>

          <ul className="ef__captions" aria-hidden>
            {CAPTIONS.map((c) => (
              <li
                key={c.text}
                className={c.sub ? "ef-caption ef-caption--sub" : "ef-caption"}
                data-stage={c.stage}
                data-side={c.side ?? "end"}
                data-narrow={c.narrow ? "true" : undefined}
                data-on={active === c.stage ? "true" : undefined}
                style={{ left: `${(c.x / VIEW_W) * 100}%`, top: `${(c.y / VIEW_H) * 100}%` }}
              >
                {c.sub ? null : <span className="ef-caption__mark" />}
                <span className="ef-caption__text">{c.text}</span>
              </li>
            ))}
          </ul>

          <div className="ef__legend" aria-hidden>
            <span>
              <i className="ef__legend-energy" /> Energy
            </span>
            <span>
              <i className="ef__legend-data" /> Telemetry
            </span>
            <span>
              <i className="ef__legend-cmd" /> Commands
            </span>
          </div>
        </div>
      </ScrollRow>

      <div className="ef__chain" role="tablist" aria-label="Energy value chain stages">
        {STAGES.map((s, i) => (
          <button
            key={s.id}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`ef-tab-${s.id}`}
            aria-selected={active === s.id}
            aria-controls="ef-panel"
            tabIndex={active === s.id ? 0 : -1}
            className="ef-tab"
            onClick={() => select(s.id)}
            onKeyDown={(e) => onTabKey(e, i)}
          >
            <span className="ef-tab__bar">
              {active === s.id && touring && running ? (
                <span key={s.id} className="ef-tab__progress" style={{ animationDuration: `${TOUR_MS}ms` }} />
              ) : null}
            </span>
            <span className="ef-tab__label">{s.label}</span>
            <span className="ef-tab__tagline">{s.tagline}</span>
          </button>
        ))}
      </div>

      <div id="ef-panel" role="tabpanel" aria-labelledby={`ef-tab-${current.id}`} className="ef__panel">
        <div key={current.id} className="ef__panel-inner">
          <div>
            <p className="ef__panel-eyebrow">{current.tagline}</p>
            <h3 className="ef__panel-title">{current.label}</h3>
            <p className="ef__panel-body">{current.body}</p>
          </div>
          <div className="ef__panel-side">
            <ul className="ef__chips">
              {current.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="ef-chip">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href={current.cta.href} className="ef__cta">
              <span>{current.cta.label}</span>
              <ArrowUpRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
