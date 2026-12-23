/**
 * One line icon per weather-station measurement (64×48). Strokes follow
 * currentColor; the part that does the measuring is drawn in the accent.
 */
export type WmsIconKind =
  | "pyranometer"
  | "dhi"
  | "dni"
  | "cloud-cover"
  | "rain"
  | "module-temp"
  | "ambient-temp"
  | "wind"
  | "soiling";

function Sun({ x, y, r = 3.2 }: { x: number; y: number; r?: number }) {
  const rays = [0, 45, 90, 135, 180, 225, 270, 315];
  return (
    <g className="wms-ico__sun">
      <circle cx={x} cy={y} r={r} />
      {rays.map((deg) => {
        const a = (deg * Math.PI) / 180;
        return (
          <line
            key={deg}
            x1={x + Math.cos(a) * (r + 1.6)}
            y1={y + Math.sin(a) * (r + 1.6)}
            x2={x + Math.cos(a) * (r + 3.4)}
            y2={y + Math.sin(a) * (r + 3.4)}
          />
        );
      })}
    </g>
  );
}

/** A pyranometer: levelling base, white shield, glass dome. */
function Pyrano({ cx, base, w = 30 }: { cx: number; base: number; w?: number }) {
  const h = w / 2;
  return (
    <g>
      <line x1={cx - h + 4} y1={base} x2={cx - h + 4} y2={base + 4} />
      <line x1={cx + h - 4} y1={base} x2={cx + h - 4} y2={base + 4} />
      <path d={`M${cx - h} ${base} h${w}`} />
      <path d={`M${cx - h + 2} ${base} q0 -5.5 ${h - 2} -5.5 q${h - 2} 0 ${h - 2} 5.5`} />
      <path className="wms-ico__acc" d={`M${cx - 6} ${base - 5.5} a6 6 0 0 1 12 0`} />
    </g>
  );
}

export function WmsIcon({ kind }: { kind: WmsIconKind }) {
  let body: React.ReactNode;
  switch (kind) {
    case "pyranometer":
      body = (
        <>
          <Sun x={51} y={10} />
          <path className="wms-ico__ray" d="M46 15 L38 23" />
          <Pyrano cx={28} base={34} w={34} />
        </>
      );
      break;
    case "dhi":
      body = (
        <>
          <Sun x={53} y={9} r={2.8} />
          {/* shadow ring over the dome, blocking the direct beam */}
          <path className="wms-ico__ring" d="M12 27 a20 12 0 0 1 40 0" />
          <line x1={12} y1={27} x2={12} y2={38} />
          <line x1={52} y1={27} x2={52} y2={38} />
          <Pyrano cx={32} base={36} w={26} />
          <g className="wms-ico__dots">
            <circle cx={22} cy={9} r={0.9} />
            <circle cx={30} cy={6} r={0.9} />
            <circle cx={38} cy={9} r={0.9} />
          </g>
        </>
      );
      break;
    case "dni":
      body = (
        <>
          <Sun x={53} y={9} />
          <path className="wms-ico__ray" d="M47 14 L40 19" strokeDasharray="2 2.5" />
          {/* pyrheliometer tube aimed at the sun, on a tracker head */}
          <g transform="rotate(-34 28 28)">
            <rect x={14} y={24.5} width={26} height={7} rx={2} />
            <rect className="wms-ico__acc-fill" x={39} y={25.5} width={3} height={5} rx={1} />
          </g>
          <circle cx={24} cy={33} r={3} />
          <path d="M24 36 v4 M16 40 h16" />
        </>
      );
      break;
    case "cloud-cover":
      body = (
        <>
          <path
            className="wms-ico__acc"
            d="M36 18 h12 a5 5 0 0 0 0 -10 a7 7 0 0 0 -13 -1 a5 5 0 0 0 1 11 Z"
          />
          {/* sky imager: fisheye dome on a weatherproof housing */}
          <path d="M14 34 a12 10 0 0 1 24 0" />
          <path className="wms-ico__acc" d="M20 34 a6 6 0 0 1 12 0" />
          <path d="M10 34 h32 v5 h-32 Z" />
          <path className="wms-ico__ray" d="M30 24 L36 19" strokeDasharray="2 2.5" />
        </>
      );
      break;
    case "rain":
      body = (
        <>
          <g className="wms-ico__acc-fill">
            <path d="M16 6 q-2.4 3.4 0 5 q2.4 -1.6 0 -5 Z" />
            <path d="M28 3 q-2.4 3.4 0 5 q2.4 -1.6 0 -5 Z" />
            <path d="M40 7 q-2.4 3.4 0 5 q2.4 -1.6 0 -5 Z" />
          </g>
          {/* collector funnel over a tipping-bucket body */}
          <path d="M13 16 h30 l-9 8 h-12 Z" />
          <path d="M20 24 v15 h16 v-15" />
          <path className="wms-ico__acc" d="M23 33 l5 -3 l5 3" />
          <path d="M16 42 h24" />
        </>
      );
      break;
    case "module-temp":
      body = (
        <>
          {/* tilted PV module with a probe bonded to the back */}
          <path d="M8 30 L22 10 H54 L40 30 Z" />
          <path className="wms-ico__grid" d="M15 20 H47 M30 10 L18 30 M42 10 L30 30" />
          <path d="M40 30 L40 40 M22 10 L22 40" />
          <path className="wms-ico__cable" d="M34 30 q0 6 -6 8 q-4 1.5 -8 1" />
          <rect className="wms-ico__acc-fill" x={31} y={26.5} width={6} height={4} rx={1} />
        </>
      );
      break;
    case "ambient-temp":
      body = (
        <>
          {/* radiation shield: stacked louvred plates */}
          {[10, 15, 20, 25, 30].map((y) => (
            <path key={y} d={`M12 ${y} q12 -3.5 24 0`} />
          ))}
          <path d="M24 30 v10 M16 40 h16" />
          {/* thermometer + humidity drop */}
          <path d="M47 9 a3 3 0 0 1 6 0 v16 a5 5 0 1 1 -6 0 Z" />
          <circle className="wms-ico__acc-fill" cx={50} cy={29} r={2.6} />
          <path className="wms-ico__acc" d="M50 27 V14" />
          <path className="wms-ico__acc-fill" d="M40 34 q-2.6 3.6 0 5.4 q2.6 -1.8 0 -5.4 Z" />
        </>
      );
      break;
    case "wind":
      body = (
        <>
          {/* cup anemometer beside a wind vane, on one crossarm */}
          <path d="M8 22 h48" />
          <path d="M18 22 v-8 M46 22 v-6" />
          <path d="M10 14 h16" />
          <path className="wms-ico__acc" d="M7 14 a3 3 0 0 0 6 0 M23 14 a3 3 0 0 0 6 0" />
          <path d="M46 16 h-8 M46 16 l7 -6 v10 Z" />
          <path className="wms-ico__acc" d="M38 16 l3 -2 v4 Z" />
          <path d="M32 22 v18 M24 40 h16" />
          <path className="wms-ico__grid" d="M4 31 q6 -3 12 0 t12 0 M38 31 q5 -3 10 0 t10 0" />
        </>
      );
      break;
    case "soiling":
      body = (
        <>
          {/* clean reference cell beside a soiled cell */}
          <path d="M6 30 L14 16 H30 L22 30 Z" />
          <path d="M34 30 L42 16 H58 L50 30 Z" />
          <path className="wms-ico__grid" d="M10 23 H26 M38 23 H54" />
          <g className="wms-ico__dust">
            <circle cx={42} cy={20} r={1} />
            <circle cx={48} cy={19} r={0.8} />
            <circle cx={52} cy={22} r={1.1} />
            <circle cx={45} cy={26} r={0.9} />
            <circle cx={40} cy={27} r={1.1} />
            <circle cx={49} cy={27} r={0.8} />
          </g>
          <path className="wms-ico__acc" d="M18 34 l-4 4 M18 34 l4 4 M46 34 l-4 4 M46 34 l4 4" />
          <path d="M8 40 h48" />
          <path className="wms-ico__sparkle" d="M20 8 v5 M17.5 10.5 h5" />
        </>
      );
      break;
  }
  return (
    <svg className="wms-ico" viewBox="0 0 64 48" aria-hidden focusable="false">
      {body}
    </svg>
  );
}
