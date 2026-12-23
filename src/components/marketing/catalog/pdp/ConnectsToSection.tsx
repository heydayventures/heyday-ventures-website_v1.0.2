import { SignalPath } from "./ConnectsTo";
import type { PathStep } from "./signal-paths";

/** The "Connects to" section, as used on logger and software pages. */
export function ConnectsToSection({ steps, lead }: { steps: PathStep[]; lead: string }) {
  return (
    <section id="connects-to" className="pdp-section" aria-labelledby="connects-to-title">
      <h2 id="connects-to-title" className="pdp-h2">
        Connects to
      </h2>
      <p className="pdp-lead">{lead}</p>
      <SignalPath steps={steps} />
    </section>
  );
}
