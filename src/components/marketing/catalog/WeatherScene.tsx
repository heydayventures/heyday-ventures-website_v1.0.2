"use client";

import "./WeatherScene.css";

/**
 * One weather monitoring station, drawn as an instrument diagram: a single
 * mast carrying every sensor, each called out to a labelled tag.
 *
 * Motion is deliberately small — the cup anemometer turns, the DNI tracker
 * eases, telemetry trickles down the cables, rain falls into the gauge and the
 * logger blinks. Everything is CSS keyframes with a reduced-motion kill switch.
 *
 * The instrument(s) for the page's selected discipline light up in crimson.
 */

const VIEW_X = 120;
const VIEW_W = 1200;
const VIEW_H = 600;
const GROUND = 540;
const MAST_X = 720;

const TAG_W = 214;
const TAG_H = 46;
const LEFT_TAG_X = 136;
const RIGHT_TAG_X = 1090;
const LEFT_ELBOW = 384;
const RIGHT_ELBOW = 1056;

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
  /** Cable from the instrument into the logger. */
  cable: string | null;
};

const INSTRUMENTS: Instrument[] = [
  {
    id: "wind",
    title: "Wind speed",
    sub: "Cup anemometer",
    discipline: null,
    node: [754, 86],
    side: "right",
    tagY: 70,
    cable: null,
  },
  {
    id: "ghi",
    title: "GHI pyranometer",
    sub: "Global horizontal",
    discipline: "pyranometer",
    node: [585, 124],
    side: "left",
    tagY: 124,
    cable: "M585 156 L710 156 L710 410",
  },
  {
    id: "dhi",
    title: "DHI pyranometer",
    sub: "Diffuse · shadow ring",
    discipline: "pyranometer",
    node: [855, 104],
    side: "right",
    tagY: 142,
    cable: "M855 156 L730 156 L730 410",
  },
  {
    id: "dni",
    title: "DNI pyrheliometer",
    sub: "On a sun tracker",
    discipline: "dni",
    node: [574, 200],
    side: "left",
    tagY: 214,
    cable: "M615 264 L713 264 L713 410",
  },
  {
    id: "poa",
    title: "POA reference cell",
    sub: "Plane of array",
    discipline: "reference-cell",
    node: [848, 236],
    side: "right",
    tagY: 240,
    cable: "M845 264 L727 264 L727 410",
  },
  {
    id: "ambient",
    title: "Ambient temp & RH",
    sub: "In a radiation shield",
    discipline: "ambient-temp",
    node: [650, 308],
    side: "left",
    tagY: 314,
    cable: "M672 350 L707 350 L707 410",
  },
  {
    id: "module",
    title: "Module temp",
    sub: "Back-of-module probe",
    discipline: "module-temp",
    node: [806, 362],
    side: "right",
    tagY: 340,
    cable: "M792 378 L733 378 L733 410",
  },
  {
    id: "rain",
    title: "Rain gauge",
    sub: "Tipping bucket",
    discipline: "rain",
    node: [470, 456],
    side: "left",
    tagY: 448,
    cable: "M470 536 L700 536 L700 490",
  },
  {
    id: "soiling",
    title: "Soiling sensor",
    sub: "Soiling ratio",
    discipline: "soiling",
    node: [990, 448],
    side: "right",
    tagY: 450,
    cable: "M990 536 L740 536 L740 490",
  },
];

function leaderPoints({ node, side, tagY }: Instrument) {
  const [x, y] = node;
  const elbow = side === "left" ? LEFT_ELBOW : RIGHT_ELBOW;
  const edge = side === "left" ? LEFT_TAG_X + TAG_W : RIGHT_TAG_X;
  return `${x},${y} ${elbow},${y} ${elbow},${tagY} ${edge},${tagY}`;
}

export function WeatherScene({
  activeDiscipline,
  activeLabel,
}: {
  activeDiscipline: string;
  activeLabel: string;
}) {
  const isHot = (item: Instrument) => item.discipline === activeDiscipline;
  const hot = (id: string) =>
    INSTRUMENTS.some((item) => item.id === id && isHot(item)) ? " is-hot" : "";

  return (
    <div className="ws" data-active={activeDiscipline}>
      <svg
        className="ws__svg"
        viewBox={`${VIEW_X} 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`Weather monitoring station: one mast carrying a cup anemometer, GHI and DHI pyranometers with a shadow ring, a DNI pyrheliometer on a tracker, a POA reference cell, ambient and module temperature sensors, with a rain gauge and soiling sensor beside it, all wired to a Heyday datalogger. ${activeLabel} is selected.`}
      >
        <defs>
          <pattern id="ws-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="1" className="ws-grid__dot" />
          </pattern>
        </defs>

        <rect x={VIEW_X} y="0" width={VIEW_W} height={VIEW_H} className="ws-backdrop" />
        <rect x={VIEW_X} y="0" width={VIEW_W} height={GROUND} fill="url(#ws-grid)" />

        {/* ---------- ground ---------- */}
        <rect className="ws-earth" x={VIEW_X} y={GROUND} width={VIEW_W} height={VIEW_H - GROUND} />
        <line className="ws-ground" x1={VIEW_X} y1={GROUND} x2={VIEW_X + VIEW_W} y2={GROUND} />

        {/* ---------- cables (behind the hardware) ---------- */}
        <g className="ws-cables">
          {INSTRUMENTS.filter((item) => item.cable).map((item) => (
            <g key={item.id} className={`ws-cable${isHot(item) ? " is-hot" : ""}`}>
              <path className="ws-cable__base" d={item.cable!} />
              <path className="ws-cable__flow" d={item.cable!} />
            </g>
          ))}
        </g>

        {/* ---------- mast ---------- */}
        <g className="ws-mast" aria-hidden>
          <line className="ws-rod" x1={MAST_X} y1="26" x2={MAST_X} y2="70" />
          <line className="ws-mast__pole" x1={MAST_X} y1="100" x2={MAST_X} y2={GROUND} />
          <line className="ws-mast__arm" x1="556" y1="156" x2="884" y2="156" />
          <line className="ws-mast__arm" x1="596" y1="264" x2="864" y2="264" />
          <line className="ws-mast__bracket" x1="672" y1="350" x2={MAST_X} y2="350" />
          <line className="ws-mast__bracket" x1={MAST_X} y1="378" x2="792" y2="378" />
          <polygon
            className="ws-mast__foot"
            points={`${MAST_X - 44},${GROUND} ${MAST_X + 44},${GROUND} ${MAST_X + 26},${GROUND - 16} ${MAST_X - 26},${GROUND - 16}`}
          />
        </g>

        {/* ---------- cup anemometer ---------- */}
        <g className={`ws-inst${hot("wind")}`} aria-hidden>
          <line className="ws-stroke" x1={MAST_X} y1="86" x2={MAST_X} y2="100" />
          <g className="ws-rotor">
            {[0, 120, 240].map((angle) => {
              const rad = (angle * Math.PI) / 180;
              const cx = MAST_X + Math.cos(rad) * 30;
              const cy = 86 + Math.sin(rad) * 30;
              return (
                <g key={angle}>
                  <line className="ws-stroke" x1={MAST_X} y1="86" x2={cx} y2={cy} />
                  <circle className="ws-body" cx={cx} cy={cy} r="7" />
                </g>
              );
            })}
            <circle className="ws-body" cx={MAST_X} cy="86" r="5" />
          </g>
        </g>

        {/* ---------- GHI pyranometer ---------- */}
        <g className={`ws-inst${hot("ghi")}`} aria-hidden>
          <rect className="ws-body" x="562" y="142" width="46" height="12" rx="2" />
          <path className="ws-glass" d="M569 142 a16 16 0 0 1 32 0 Z" />
          <path className="ws-glass ws-glass--inner" d="M577 142 a8 8 0 0 1 16 0 Z" />
        </g>

        {/* ---------- DHI pyranometer under a shadow ring ---------- */}
        <g className={`ws-inst${hot("dhi")}`} aria-hidden>
          <line className="ws-stroke" x1="822" y1="154" x2="822" y2="140" />
          <line className="ws-stroke" x1="888" y1="154" x2="888" y2="140" />
          <path className="ws-ring" d="M822 140 A33 33 0 0 1 888 140" />
          <rect className="ws-body" x="832" y="142" width="46" height="12" rx="2" />
          <path className="ws-glass" d="M839 142 a16 16 0 0 1 32 0 Z" />
          <path className="ws-glass ws-glass--inner" d="M847 142 a8 8 0 0 1 16 0 Z" />
        </g>

        {/* ---------- DNI pyrheliometer on a tracker ---------- */}
        <g className={`ws-inst${hot("dni")}`} aria-hidden>
          <rect className="ws-body" x="597" y="236" width="38" height="26" rx="4" />
          <g className="ws-tracker">
            <line className="ws-tube" x1="614" y1="238" x2="582" y2="206" />
            <circle className="ws-body" cx="580" cy="204" r="6" />
          </g>
        </g>

        {/* ---------- POA reference cell ---------- */}
        <g className={`ws-inst${hot("poa")}`} aria-hidden>
          <line className="ws-stroke" x1="846" y1="262" x2="846" y2="252" />
          <polygon className="ws-cell" points="822,252 862,236 874,248 834,264" />
          <line className="ws-cell__line" x1="836" y1="247" x2="848" y2="259" />
          <line className="ws-cell__line" x1="849" y1="242" x2="861" y2="254" />
        </g>

        {/* ---------- ambient temperature & RH in a radiation shield ---------- */}
        <g className={`ws-inst${hot("ambient")}`} aria-hidden>
          {[0, 1, 2, 3, 4].map((index) => (
            <ellipse
              key={index}
              className="ws-body"
              cx="650"
              cy={318 + index * 8}
              rx={22 - index}
              ry="4.5"
            />
          ))}
          <line className="ws-stroke" x1="650" y1="352" x2="650" y2="360" />
        </g>

        {/* ---------- back-of-module temperature probe ---------- */}
        <g className={`ws-inst${hot("module")}`} aria-hidden>
          <rect className="ws-body" x="792" y="368" width="28" height="18" rx="4" />
          <circle className="ws-probe" cx="806" cy="377" r="4" />
          <path className="ws-lead" d="M820 377 q14 0 14 12 t14 12" />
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
            HS-DL-370
          </text>
        </g>

        {/* ---------- rain gauge ---------- */}
        <g className={`ws-inst${hot("rain")}`} aria-hidden>
          <g className="ws-drops">
            {[0, 1, 2].map((index) => (
              <line
                key={index}
                className="ws-drop"
                style={{ animationDelay: `${index * 0.6}s` }}
                x1={460 + index * 10}
                y1="414"
                x2={460 + index * 10}
                y2="424"
              />
            ))}
          </g>
          <polygon className="ws-body" points="444,462 496,462 488,474 452,474" />
          <rect className="ws-body" x="452" y="474" width="36" height="62" rx="3" />
          <line className="ws-stroke" x1="458" y1="500" x2="482" y2="500" />
        </g>

        {/* ---------- soiling sensor ---------- */}
        <g className={`ws-inst${hot("soiling")}`} aria-hidden>
          <line className="ws-stroke ws-stroke--post" x1="990" y1="474" x2="990" y2={GROUND} />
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
              <g key={item.id} className={`ws-callout${isHot(item) ? " is-hot" : ""}`}>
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
