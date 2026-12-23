"use client";

import type { KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { sensorDisciplineHref } from "@/lib/catalog";
import "./WeatherScene.css";


/**
 * One weather monitoring station, drawn as an instrument diagram: a single
 * mast carrying the sky-facing sensors, a concrete pad beside it for the
 * rain gauge and the shaded (DHI) pyranometer, each called out to a tag.
 *
 * Motion is deliberately small — the cups turn and the vane yaws, the DNI
 * tracker eases, the DHI shadow ring's shadow slides across the dome, telemetry trickles through the cables, rain falls into the gauge and
 * the logger blinks. All CSS keyframes, with a reduced-motion kill switch.
 *
 * The instrument(s) for the page's selected discipline light up in crimson.
 */

const VIEW_X = 120;
const VIEW_W = 1200;
const VIEW_H = 600;
const GROUND = 540;
const MAST_X = 720;

/* The svg draws past its viewBox so the ground runs the full card width
   when the stage is height-bound and the drawing is narrower than the card. */
const BLEED = 1400;
const EXT_X = VIEW_X - BLEED;
const EXT_W = VIEW_W + BLEED * 2;

const TAG_W = 224;
const TAG_H = 46;
const LEFT_TAG_X = 130;
const RIGHT_TAG_X = 1086;
const LEFT_ELBOW = 384;
const RIGHT_ELBOW = 1056;

/* DHI pyranometer under its shadow ring, on the right footing; cloud sensor on the pad. */
const DHI_X = 912;
const CLOUD_X = 448;
const PAD_TOP = 524;

type Instrument = {
  id: string;
  title: string;
  sub: string;
  /** Catalog discipline this instrument belongs to, if any. */
  discipline: string | null;
  /** Point the callout leader starts from. */
  node: [number, number];
  side: "left" | "right";
  /** Vertical centre of the label tag. */
  tagY: number;
  /** Custom leader polyline, when the straight elbow would cross hardware. */
  leader?: string;
  /** Cable from the instrument into the logger. */
  cable: string | null;
};

const INSTRUMENTS: Instrument[] = [
  {
    id: "wind",
    title: "Wind speed & direction",
    sub: "Cup anemometer · vane",
    discipline: null,
    node: [898, 172],
    side: "right",
    tagY: 140,
    cable: "M856 156 L730 156 L730 410",
  },
  {
    id: "ghi",
    title: "GHI pyranometer",
    sub: "Global horizontal",
    discipline: "pyranometer",
    node: [585, 124],
    side: "left",
    tagY: 112,
    cable: "M585 156 L710 156 L710 410",
  },
  {
    id: "gti",
    title: "GTI pyranometer",
    sub: "Global tilted",
    discipline: "pyranometer",
    node: [614, 226],
    side: "left",
    tagY: 210,
    cable: "M614 264 L713 264 L713 410",
  },
  {
    id: "dni",
    title: "DNI pyrheliometer",
    sub: "Direct beam",
    discipline: "dni",
    node: [814, 204],
    side: "right",
    tagY: 236,
    cable: "M848 264 L727 264 L727 410",
  },
  {
    id: "ambient",
    title: "Ambient temp & RH",
    sub: "Temperature & humidity",
    discipline: "ambient-temp",
    node: [790, 300],
    side: "right",
    tagY: 314,
    cable: "M770 346 L733 346 L733 410",
  },
  {
    id: "rain",
    title: "Rain gauge",
    sub: "Tipping bucket",
    discipline: "rain",
    node: [510, 452],
    side: "left",
    tagY: 380,
    leader: `510,452 510,380 ${LEFT_TAG_X + TAG_W},380`,
    cable: "M536 524 L536 560 L712 560 L712 490",
  },
  {
    id: "cloud",
    title: "Cloud cover sensor",
    sub: "Sky imager",
    discipline: "cloud-cover",
    node: [CLOUD_X - 15, PAD_TOP - 30],
    side: "left",
    tagY: 468,
    cable: `M${CLOUD_X} ${PAD_TOP} L${CLOUD_X} 552 L704 552 L704 490`,
  },
  {
    id: "dhi",
    title: "DHI pyranometer",
    sub: "Diffuse · shadow ring",
    discipline: "dhi",
    node: [DHI_X, 460],
    side: "right",
    tagY: 392,
    leader: `${DHI_X},460 ${DHI_X},392 ${RIGHT_TAG_X},392`,
    cable: `M${DHI_X} ${PAD_TOP} L${DHI_X} 548 L740 548 L740 490`,
  },
  {
    id: "soiling",
    title: "Soiling sensor",
    sub: "Soiling ratio",
    discipline: "soiling",
    node: [990, 448],
    side: "right",
    tagY: 452,
    cable: "M990 530 L990 556 L736 556 L736 490",
  },
];

function leaderPoints(item: Instrument) {
  if (item.leader) return item.leader;
  const [x, y] = item.node;
  const elbow = item.side === "left" ? LEFT_ELBOW : RIGHT_ELBOW;
  const edge = item.side === "left" ? LEFT_TAG_X + TAG_W : RIGHT_TAG_X;
  return `${x},${y} ${elbow},${y} ${elbow},${item.tagY} ${edge},${item.tagY}`;
}

/* ---------- ground texture, generated once (deterministic for SSR) ---------- */

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

const f = (n: number) => n.toFixed(1);

/* Concrete the grass must not grow over (pad, mast footing, soiling footing). */
const BARE: readonly [number, number][] = [
  [386, 590],
  [678, 762],
  [850, 1012],
];

const GRASS = (() => {
  const rand = seeded(11);
  let back = "";
  let front = "";
  let x = EXT_X;
  while (x < EXT_X + EXT_W) {
    const cx = x;
    x += 7 + rand() * 12;
    if (rand() < 0.1) x += 12 + rand() * 18; // occasional bare patch
    if (BARE.some(([a, b]) => cx > a - 8 && cx < b + 8)) continue;
    const blades = 2 + Math.floor(rand() * 3);
    for (let i = 0; i < blades; i += 1) {
      const bx = cx + (i - blades / 2) * 2.2;
      const isBack = rand() < 0.4;
      const h = (4 + rand() * 7) * (isBack ? 0.7 : 1);
      const lean = (rand() - 0.5) * 7;
      const d = `M${f(bx)} ${GROUND}q${f(lean * 0.2)} ${f(-h * 0.6)} ${f(lean)} ${f(-h)}`;
      if (isBack) back += d;
      else front += d;
    }
  }
  return { back, front };
})();

const PEBBLES = (() => {
  const rand = seeded(29);
  return Array.from({ length: 170 }, () => ({
    cx: f(EXT_X + rand() * EXT_W),
    cy: f(GROUND + 8 + rand() * (VIEW_H - GROUND - 12)),
    rx: f(1.4 + rand() * 2.8),
    ry: f(1 + rand() * 1.4),
  }));
})();

/* Distant tree line, drawn only in the side bleed (outside the core viewBox),
   so it only shows up where the card is wide enough to overflow — a 13" or
   desktop viewport — and is naturally absent on phones/tablets, where the
   svg already fills the card edge to edge. */
const TREE_MARGIN = 36;
const TREE_LEFT: [number, number] = [EXT_X, VIEW_X - TREE_MARGIN];
const TREE_RIGHT: [number, number] = [VIEW_X + VIEW_W + TREE_MARGIN, EXT_X + EXT_W];

const TREES = (() => {
  const rand = seeded(53);
  const out: { x: number; scale: number; lean: number; far: boolean }[] = [];
  for (const [lo, hi] of [TREE_LEFT, TREE_RIGHT]) {
    let x = lo;
    while (x < hi) {
      x += 34 + rand() * 46;
      if (x >= hi) break;
      const far = rand() < 0.4;
      out.push({ x, scale: (far ? 0.65 : 1) * (0.85 + rand() * 0.45), lean: (rand() - 0.5) * 6, far });
    }
  }
  return out;
})();

function strata(y: number, amp: number) {
  const waves = Math.ceil(EXT_W / 60);
  return `M${EXT_X} ${y} q30 ${amp} 60 0${" t60 0".repeat(waves)}`;
}

export function WeatherScene({
  activeDiscipline,
  activeLabel,
}: {
  /** Instrument to light up (the sensor detail page); none on the station page. */
  activeDiscipline?: string;
  activeLabel?: string;
} = {}) {
  const isHot = (item: Instrument) => Boolean(activeDiscipline) && item.discipline === activeDiscipline;
  const hot = (id: string) =>
    INSTRUMENTS.some((item) => item.id === id && isHot(item)) ? " is-hot" : "";

  /** Tapping an instrument's label opens that measurement's sensor cards. */
  const router = useRouter();
  const select = (discipline: string) => router.push(sensorDisciplineHref(discipline));

  return (
    <div className="ws" data-active={activeDiscipline || undefined}>
      <svg
        className="ws__svg"
        viewBox={`${VIEW_X} 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label={`Weather monitoring station: a mast carrying a cup anemometer and wind vane, a GHI pyranometer, a tilted GTI pyranometer, a DNI pyrheliometer on a tracker and an ambient temperature and humidity sensor in a radiation shield; beside it a concrete pad holds a rain gauge and a cloud cover sensor, with a DHI pyranometer under a shadow ring and a soiling sensor on a shared footing nearby, all wired to a Heyday datalogger.${activeLabel ? ` ${activeLabel} is selected.` : ""}`}
      >
        <defs>
          <linearGradient id="ws-soil" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="ws-soil-top" />
            <stop offset="1" className="ws-soil-deep" />
          </linearGradient>
          <clipPath id="ws-dhi-dome">
            <path d={`M${DHI_X - 16} 488 a16 16 0 0 1 32 0 Z`} />
          </clipPath>
        </defs>

        <rect x={EXT_X} y="0" width={EXT_W} height={VIEW_H} className="ws-backdrop" />

        {/* ---------- distant tree line, off the sides of the station ---------- */}
        <g className="ws-treeline" aria-hidden>
          {TREES.map((t, index) => {
            const h = 48 * t.scale;
            const w = 42 * t.scale;
            return (
              <g
                key={index}
                className={t.far ? "ws-tree ws-tree--far" : "ws-tree"}
                transform={`translate(${f(t.x)} ${GROUND}) rotate(${f(t.lean)})`}
              >
                <line className="ws-tree__trunk" x1="0" y1="0" x2="0" y2={f(-h * 0.55)} />
                <ellipse className="ws-tree__canopy" cx="0" cy={f(-h * 0.62)} rx={f(w * 0.52)} ry={f(h * 0.5)} />
                <ellipse
                  className="ws-tree__canopy"
                  cx={f(-w * 0.3)}
                  cy={f(-h * 0.46)}
                  rx={f(w * 0.36)}
                  ry={f(h * 0.36)}
                />
                <ellipse
                  className="ws-tree__canopy"
                  cx={f(w * 0.32)}
                  cy={f(-h * 0.5)}
                  rx={f(w * 0.4)}
                  ry={f(h * 0.4)}
                />
              </g>
            );
          })}
        </g>

        {/* ---------- ground: soil, strata, stones ---------- */}
        <g className="ws-ground-layer" aria-hidden>
          <rect className="ws-earth" x={EXT_X} y={GROUND} width={EXT_W} height={VIEW_H - GROUND + 40} />
          <path className="ws-strata" d={strata(566, 3)} />
          <path className="ws-strata ws-strata--deep" d={strata(586, -2.5)} />
          {PEBBLES.map((p, index) => (
            <ellipse key={index} className="ws-pebble" cx={p.cx} cy={p.cy} rx={p.rx} ry={p.ry} />
          ))}
          <line className="ws-ground" x1={EXT_X} y1={GROUND} x2={EXT_X + EXT_W} y2={GROUND} />
        </g>

        {/* ---------- cables (behind the hardware, buried runs show in the soil) ---------- */}
        <g className="ws-cables">
          {INSTRUMENTS.filter((item) => item.cable).map((item) => (
            <g key={item.id} className={`ws-cable${isHot(item) ? " is-hot" : ""}`}>
              <path className="ws-cable__base" d={item.cable!} />
              <path className="ws-cable__flow" d={item.cable!} />
            </g>
          ))}
        </g>

        {/* ---------- foundations ---------- */}
        <g aria-hidden>
          {/* instrument pad */}
          <rect className="ws-concrete" x="392" y={PAD_TOP} width="192" height={GROUND - PAD_TOP + 2} rx="2" />
          <line className="ws-concrete__lip" x1="394" y1={PAD_TOP + 1.5} x2="582" y2={PAD_TOP + 1.5} />
          {[408, 431, 470, 497, 523, 561, 574].map((x, index) => (
            <circle key={x} className="ws-concrete__fleck" cx={x} cy={PAD_TOP + 7 + (index % 3) * 3} r="1.2" />
          ))}
          {/* mast footing */}
          <rect className="ws-concrete" x="684" y="522" width="72" height="20" rx="2" />
          <line className="ws-concrete__lip" x1="686" y1="523.5" x2="754" y2="523.5" />
          {/* footing shared by the DHI and soiling sensors */}
          <rect className="ws-concrete" x="856" y={PAD_TOP} width="150" height={GROUND - PAD_TOP + 2} rx="2" />
          <line className="ws-concrete__lip" x1="858" y1={PAD_TOP + 1.5} x2="1004" y2={PAD_TOP + 1.5} />
          {[868, 897, 931, 958, 983].map((x, index) => (
            <circle key={x} className="ws-concrete__fleck" cx={x} cy={PAD_TOP + 8 + (index % 2) * 3} r="1.2" />
          ))}
        </g>

        <path className="ws-grass ws-grass--back" d={GRASS.back} aria-hidden />
        <path className="ws-grass" d={GRASS.front} aria-hidden />

        {/* ---------- mast ---------- */}
        <g className="ws-mast" aria-hidden>
          <line className="ws-rod" x1={MAST_X} y1="22" x2={MAST_X} y2="66" />
          <line className="ws-mast__pole" x1={MAST_X} y1="66" x2={MAST_X} y2="516" />
          <rect className="ws-body" x={MAST_X - 20} y="516" width="40" height="6" rx="1" />
          <line className="ws-mast__arm" x1="556" y1="156" x2="884" y2="156" />
          <line className="ws-mast__arm" x1="596" y1="264" x2="864" y2="264" />
          <line className="ws-mast__bracket" x1={MAST_X} y1="346" x2="778" y2="346" />
        </g>

        {/* ---------- wind speed (on top) + direction (underneath), stacked on one point of the arm ---------- */}
        <g className={`ws-inst${hot("wind")}`} aria-hidden>
          {/* cup anemometer above the arm, same x as the vane below */}
          <line className="ws-stroke" x1="856" y1="155" x2="856" y2="124" />
          <g className="ws-rotor">
            {[0, 120, 240].map((angle) => {
              const rad = (angle * Math.PI) / 180;
              const cx = 856 + Math.cos(rad) * 20;
              const cy = 124 + Math.sin(rad) * 20;
              return (
                <g key={angle}>
                  <line className="ws-stroke" x1="856" y1="124" x2={f(cx)} y2={f(cy)} />
                  <circle className="ws-body" cx={f(cx)} cy={f(cy)} r="6" />
                </g>
              );
            })}
            <circle className="ws-body" cx="856" cy="124" r="4.5" />
          </g>
          {/* wind vane hung below the arm */}
          <line className="ws-stroke" x1="856" y1="157" x2="856" y2="170" />
          <g className="ws-vane">
            <line className="ws-stroke" x1="832" y1="172" x2="890" y2="172" />
            <polygon className="ws-body" points="825,172 836,166 836,178" />
            <polygon className="ws-body" points="882,164 898,160 898,184 882,180" />
            <circle className="ws-body" cx="856" cy="172" r="3.5" />
          </g>
        </g>

        {/* ---------- GHI pyranometer ---------- */}
        <g className={`ws-inst${hot("ghi")}`} aria-hidden>
          <rect className="ws-body" x="562" y="142" width="46" height="12" rx="2" />
          <path className="ws-glass" d="M569 142 a16 16 0 0 1 32 0 Z" />
          <path className="ws-glass ws-glass--inner" d="M577 142 a8 8 0 0 1 16 0 Z" />
        </g>

        {/* ---------- GTI pyranometer: the GHI body, tilted to the plane of array ---------- */}
        <g className={`ws-inst${hot("gti")}`} aria-hidden>
          <line className="ws-stroke" x1="614" y1="263" x2="614" y2="252" />
          <rect className="ws-body" x="606" y="250" width="16" height="4" rx="1" />
          {/* body rim, then its top face tipped toward the viewer */}
          <path className="ws-body" d="M591 242 a23 8 0 0 0 46 0 v4 a23 8 0 0 1 -46 0 Z" />
          <ellipse className="ws-body" cx="614" cy="242" rx="23" ry="8" />
          {/* dome, foreshortened so it reads as facing the viewer */}
          <ellipse className="ws-glass" cx="614" cy="238" rx="15" ry="12" />
          <ellipse className="ws-glass ws-glass--inner" cx="614" cy="236.5" rx="7.5" ry="6" />
        </g>

        {/* ---------- DNI pyrheliometer on a tracker ---------- */}
        <g className={`ws-inst${hot("dni")}`} aria-hidden>
          <rect className="ws-body" x="829" y="236" width="38" height="26" rx="4" />
          <g className="ws-tracker">
            <line className="ws-tube" x1="848" y1="238" x2="816" y2="206" />
            <circle className="ws-body" cx="814" cy="204" r="6" />
          </g>
        </g>

        {/* ---------- ambient temperature & RH: right of the mast, mounted at its base ---------- */}
        <g className={`ws-inst${hot("ambient")}`} aria-hidden>
          <rect className="ws-body" x="765" y="288" width="10" height="5" rx="1.5" />
          {[0, 1, 2, 3, 4].map((index) => (
            <ellipse
              key={index}
              className="ws-body"
              cx="770"
              cy={296 + index * 8}
              rx={18 + index}
              ry="4.5"
            />
          ))}
          {/* base mount: stem from the shield's bottom onto the bracket */}
          <line className="ws-stroke ws-stroke--post" x1="770" y1="333" x2="770" y2="346" />
          {/* clamp on the mast */}
          <rect className="ws-body" x={MAST_X - 7} y="339" width="14" height="14" rx="2" />
        </g>

        {/* ---------- datalogger ---------- */}
        <g className="ws-logger" aria-hidden>
          <rect className="ws-logger__box" x="668" y="410" width="104" height="80" rx="7" />
          <line className="ws-logger__seam" x1="668" y1="424" x2="772" y2="424" />
          <line className="ws-logger__vent" x1="682" y1="440" x2="726" y2="440" />
          <line className="ws-logger__vent" x1="682" y1="450" x2="716" y2="450" />
          <circle className="ws-logger__led ws-logger__led--power" cx="756" cy="440" r="4.5" />
          <circle className="ws-logger__led ws-logger__led--link" cx="756" cy="455" r="4.5" />
          <text className="ws-logger__tag" x="682" y="478">
            HS-DL PRO
          </text>
        </g>

        {/* ---------- rain gauge on the pad ---------- */}
        <g className={`ws-inst${hot("rain")}`} aria-hidden>
          <g className="ws-drops">
            {[0, 1, 2].map((index) => (
              <line
                key={index}
                className="ws-drop"
                style={{ animationDelay: `${index * 0.6}s` }}
                x1={526 + index * 10}
                y1="412"
                x2={526 + index * 10}
                y2="422"
              />
            ))}
          </g>
          <polygon className="ws-body" points="510,452 562,452 554,464 518,464" />
          <rect className="ws-body" x="518" y="464" width="36" height={PAD_TOP - 464} rx="3" />
          <line className="ws-stroke" x1="524" y1="494" x2="548" y2="494" />
        </g>

        {/* ---------- DHI pyranometer under a shadow ring, on the pad ---------- */}
        <g className={`ws-inst${hot("dhi")}`} aria-hidden>
          <line className="ws-rail" x1={DHI_X - 50} y1={PAD_TOP - 1.5} x2={DHI_X + 50} y2={PAD_TOP - 1.5} />
          <ellipse className="ws-cast" cx={DHI_X} cy={PAD_TOP + 0.5} rx="30" ry="2.4" />
          <rect className="ws-body" x={DHI_X - 7} y="500" width="14" height={PAD_TOP - 500} rx="2" />
          <rect className="ws-body" x={DHI_X - 23} y="488" width="46" height="12" rx="2" />
          <path className="ws-glass" d={`M${DHI_X - 16} 488 a16 16 0 0 1 32 0 Z`} />
          <path className="ws-glass ws-glass--inner" d={`M${DHI_X - 8} 488 a8 8 0 0 1 16 0 Z`} />
          <g clipPath="url(#ws-dhi-dome)">
            <ellipse className="ws-ring-shadow" cx={DHI_X} cy="480" rx="6" ry="11" />
          </g>
          <g>
            <line className="ws-stroke" x1={DHI_X - 34} y1="494" x2={DHI_X - 34} y2={PAD_TOP - 3} />
            <line className="ws-stroke" x1={DHI_X + 34} y1="494" x2={DHI_X + 34} y2={PAD_TOP - 3} />
            <rect className="ws-body" x={DHI_X - 38} y={PAD_TOP - 5} width="8" height="4" rx="1" />
            <rect className="ws-body" x={DHI_X + 30} y={PAD_TOP - 5} width="8" height="4" rx="1" />
            <path className="ws-ring" d={`M${DHI_X - 34} 494 A34 34 0 0 1 ${DHI_X + 34} 494`} />
          </g>
        </g>

        {/* ---------- cloud cover sensor: a passive detector box on the pad — a glass
             dome over its optics on one side, a round sun/sky sensor on the other ---------- */}
        <g className={`ws-inst${hot("cloud")}`} aria-hidden>
          {/* enclosure, flush on the pad */}
          <rect
            className="ws-body"
            x={CLOUD_X - 29}
            y={PAD_TOP - 20}
            width="58"
            height="20"
            rx="2.5"
          />
          <line className="ws-concrete__lip" x1={CLOUD_X - 27} y1={PAD_TOP - 18.5} x2={CLOUD_X + 27} y2={PAD_TOP - 18.5} />
          {/* glass dome over the optics, left of centre */}
          <path
            className="ws-glass"
            d={`M${CLOUD_X - 25} ${PAD_TOP - 20} a10 10 0 0 1 20 0 Z`}
          />
          <path
            className="ws-glass ws-glass--inner"
            d={`M${CLOUD_X - 19} ${PAD_TOP - 20} a4 4 0 0 1 8 0 Z`}
          />
          {/* small circuit board under the dome */}
          <rect className="ws-cell" x={CLOUD_X - 18} y={PAD_TOP - 15} width="8" height="6" rx="1" />
          {/* round sky sensor, right of centre */}
          <circle className="ws-ring" cx={CLOUD_X + 17} cy={PAD_TOP - 20} r="6.5" />
          <circle className="ws-glass" cx={CLOUD_X + 17} cy={PAD_TOP - 20} r="4" />
          {/* cable gland on the left face */}
          <line className="ws-stroke" x1={CLOUD_X - 29} y1={PAD_TOP - 8} x2={CLOUD_X - 36} y2={PAD_TOP - 6} />
          <circle className="ws-body" cx={CLOUD_X - 37} cy={PAD_TOP - 6} r="2.2" />
        </g>

        {/* ---------- soiling sensor ---------- */}
        <g className={`ws-inst${hot("soiling")}`} aria-hidden>
          <line className="ws-stroke ws-stroke--post" x1="990" y1="474" x2="990" y2={PAD_TOP} />
          <polygon className="ws-body" points="956,468 1018,446 1026,466 964,488" />
          <polygon className="ws-cell" points="964,467 986,459 990,469 968,477" />
          <polygon className="ws-cell ws-cell--soiled" points="993,457 1015,449 1019,459 997,467" />
        </g>

        {/* ---------- callouts ---------- */}
        <g className="ws-callouts">
          {INSTRUMENTS.map((item) => {
            const tagX = item.side === "left" ? LEFT_TAG_X : RIGHT_TAG_X;
            const [nx, ny] = item.node;
            return (
              <g
                key={item.id}
                className={`ws-callout${isHot(item) ? " is-hot" : ""}${item.discipline ? " is-link" : ""}`}
                {...(item.discipline
                  ? {
                      role: "link",
                      tabIndex: 0,
                      "aria-label": `Show sensors: ${item.title}`,
                      onClick: () => select(item.discipline!),
                      onKeyDown: (event: KeyboardEvent) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          select(item.discipline!);
                        }
                      },
                    }
                  : {})}
              >
                <polyline className="ws-leader" points={leaderPoints(item)} />
                <circle className="ws-callout__halo" cx={nx} cy={ny} r="16" />
                <circle className="ws-callout__dot" cx={nx} cy={ny} r="4.5" />
                <rect
                  className="ws-tag"
                  x={tagX}
                  y={item.tagY - TAG_H / 2}
                  width={TAG_W}
                  height={TAG_H}
                  rx="10"
                />
                <text className="ws-tag__title" x={tagX + 16} y={item.tagY - 3}>
                  {item.title}
                </text>
                <text className="ws-tag__sub" x={tagX + 16} y={item.tagY + 14}>
                  {item.sub}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
