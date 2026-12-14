/**
 * Proof figures and case studies for the software pages.
 *
 * Fill these in only with figures you are happy to publish. Anything left
 * empty is not shown: the proof bar stays hidden until it has at least one
 * real figure, so no placeholder number can reach the live site.
 *
 * Example:
 *   "sun-scada": {
 *     metrics: [{ value: "1.2 GW", label: "monitored" }, { value: "40", label: "plants" }],
 *     caseStudy: { plant: "Plant name", size: "25 MW", outcome: "One sentence on the result." },
 *   },
 */
export type ProofMetric = { value: string; label: string };
export type CaseStudy = { plant: string; size: string; outcome: string; href?: string };

export const PROOF: Readonly<Record<string, { metrics?: ProofMetric[]; caseStudy?: CaseStudy }>> = {};

export function proofFor(slug: string) {
  const entry = PROOF[slug];
  const metrics = (entry?.metrics ?? []).filter((metric) => metric.value.trim() && metric.label.trim());
  const study = entry?.caseStudy;
  const caseStudy = study && study.plant.trim() && study.outcome.trim() ? study : null;
  return { metrics, caseStudy };
}
