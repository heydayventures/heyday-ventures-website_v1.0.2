/** Line drawings used wherever a product has no photo yet. */

export type Silhouette =
  | "pyranometer"
  | "dni"
  | "rain"
  | "cell"
  | "probe"
  | "soiling"
  | "logger"
  | "scada"
  | "iv"
  | "sky";

export function silhouetteFor(subDiscipline: string, categorySlug: string): Silhouette {
  if (categorySlug === "dataloggers" || subDiscipline === "logger") return "logger";
  if (categorySlug === "software" || subDiscipline === "platform") return "scada";
  if (subDiscipline === "iv-curve") return "iv";
  if (subDiscipline === "forecast") return "sky";
  if (subDiscipline === "dni") return "dni";
  if (subDiscipline === "rain") return "rain";
  if (subDiscipline === "module-temp" || subDiscipline === "ambient-temp") return "probe";
  if (subDiscipline === "soiling") return "soiling";
  return "pyranometer";
}

export function BayArt({ kind }: { kind: Silhouette }) {
  return (
    <svg className="hub-card__art" viewBox="0 0 160 96" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
      {kind === "pyranometer" ? (
        <>
          <path d="M46 64h68" />
          <path d="M52 64c0-18 12-30 28-30s28 12 28 30" />
          <circle cx="80" cy="50" r="3" />
        </>
      ) : null}
      {kind === "dni" ? (
        <>
          <path d="M38 72 108 34" />
          <path d="M34 66 102 28" />
          <circle cx="112" cy="30" r="8" />
          <path d="M48 78h28" />
        </>
      ) : null}
      {kind === "rain" ? (
        <>
          <path d="M52 28h56L90 52H70Z" />
          <path d="M68 52h24v22H68Z" />
          <path d="M62 74h36" />
        </>
      ) : null}
      {kind === "cell" ? (
        <>
          <path d="M46 62 108 40l14 22-62 22Z" />
          <path d="M62 56l14 22M80 50l14 22M98 44l14 22" />
        </>
      ) : null}
      {kind === "probe" ? (
        <>
          <path d="M80 22v40" />
          <circle cx="80" cy="22" r="6" />
          <path d="M48 64h64v10H48Z" />
        </>
      ) : null}
      {kind === "soiling" ? (
        <>
          <path d="M40 58 96 42l10 16-56 16Z" />
          <path d="M58 66 114 50l10 16-56 16Z" />
        </>
      ) : null}
      {kind === "logger" ? (
        <>
          <path d="M28 70h104" />
          <path d="M44 36h72v28H44Z" />
          <path d="M54 44h8v12H54ZM68 44h8v12H68ZM82 44h8v12H82ZM96 44h8v12H96Z" />
        </>
      ) : null}
      {kind === "scada" ? (
        <>
          <path d="M28 68h104" />
          <path d="M28 58 48 58 58 34 74 72 90 46 104 46 116 58 132 58" />
        </>
      ) : null}
      {kind === "iv" ? (
        <>
          <path d="M36 24v48h96" />
          <path d="M36 32c28 0 48 4 62 18 10 10 22 16 34 18" />
        </>
      ) : null}
      {kind === "sky" ? (
        <>
          <path d="M36 70c8-28 28-42 44-42s36 14 44 42" />
          <path d="M28 70h104" />
          <path d="M78 40c6-8 16-8 20 0 6 0 10 4 10 8H74c0-4 2-8 4-8Z" />
        </>
      ) : null}
    </svg>
  );
}
