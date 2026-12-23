/** Careers page content. Edit openings here when a requisition opens or closes. */

export type CareerTrack = "software" | "hardware" | "analytics" | "field";

export const CAREER_TRACKS: readonly {
  id: CareerTrack | "all";
  label: string;
}[] = [
  { id: "all", label: "All roles" },
  { id: "software", label: "Software" },
  { id: "hardware", label: "Hardware" },
  { id: "analytics", label: "Analytics" },
  { id: "field", label: "Field" },
] as const;

export const CAREER_TITLE = "Build the systems solar power plants run on";

export const CAREER_INTRO =
  "Engineering roles across sensing, SCADA, analytics and commissioning — based in Noida, working on plants that are already in the field.";

export const CAREER_FACTS = [
  { id: "base", label: "Base", value: "Noida", hint: "Gold Tower, Wave One" },
  { id: "work", label: "Work", value: "Plant systems", hint: "Hardware and software, one stack" },
  { id: "hire", label: "Hiring", value: "Direct", hint: "A short technical loop, no agency maze" },
] as const;

export const CAREER_DISCIPLINES = [
  {
    id: "sense",
    index: "01",
    title: "Sensing & edge",
    body: "Weather stations, dataloggers and the protocols that get irradiance, wind and site alarms off the roof and into a historian.",
  },
  {
    id: "control",
    index: "02",
    title: "SCADA & control",
    body: "SUN-SCADA, fleet monitoring and the screens operators actually use when a plant needs a decision, not a dashboard.",
  },
  {
    id: "analyse",
    index: "03",
    title: "Analytics & forecast",
    body: "PV performance, loss diagnostics and solar forecasts that have to stand up to a lender and a control room.",
  },
  {
    id: "field",
    index: "04",
    title: "Commissioning",
    body: "Site work with EPCs and operators: bring-up, point lists, and the last mile between a drawing and a live plant.",
  },
] as const;

export type CareerOpening = {
  id: string;
  index: string;
  title: string;
  track: CareerTrack;
  trackLabel: string;
  location: string;
  type: string;
  summary: string;
  scope: readonly string[];
  bring: readonly string[];
};

export const CAREER_OPENINGS: readonly CareerOpening[] = [
  {
    id: "scada-software",
    index: "HV-01",
    title: "SCADA Software Engineer",
    track: "software",
    trackLabel: "Software",
    location: "Noida",
    type: "Full-time",
    summary:
      "Build supervisory screens, alarm logic and data paths for SUN-SCADA and fleet monitoring.",
    scope: [
      "Plant screens, alarm models and historian queries used by operators",
      "Integrations over Modbus, IEC 61850 and the site protocols we already ship",
      "Reviews with commissioning so the software matches the point list on site",
    ],
    bring: [
      "Shipped software that operators or engineers rely on daily",
      "Comfort with industrial protocols or a willingness to learn them on real plants",
      "Clear writing — specs, release notes and the odd site query",
    ],
  },
  {
    id: "embedded-edge",
    index: "HV-02",
    title: "Embedded Systems Engineer",
    track: "hardware",
    trackLabel: "Hardware",
    location: "Noida",
    type: "Full-time",
    summary:
      "Firmware and board-level work for dataloggers and weather stations that sit in the field for years.",
    scope: [
      "Acquisition, buffering and uplink firmware on our edge devices",
      "Bring-up with the hardware team, including calibration and fault cases",
      "Field issues traced back to a build, not a guess",
    ],
    bring: [
      "C or C++ on microcontrollers, with a board you can talk about in detail",
      "Serial, Modbus or similar field buses",
      "Care for power, watchdogs and what happens when the link drops",
    ],
  },
  {
    id: "pv-analyst",
    index: "HV-03",
    title: "PV Performance Analyst",
    track: "analytics",
    trackLabel: "Analytics",
    location: "Noida",
    type: "Full-time",
    summary:
      "Turn plant data into loss diagnostics and forecasts that asset managers can defend.",
    scope: [
      "Performance baselines, availability and loss attribution on live fleets",
      "Forecast checks against irradiance and the deviation operators care about",
      "Notes that a technical advisor can read without a walkthrough",
    ],
    bring: [
      "Solar performance, resource assessment or energy-analytics experience",
      "Comfort with time-series data and a spreadsheet that is not the whole job",
      "Judgement about when a number is bankable and when it is not",
    ],
  },
  {
    id: "commissioning",
    index: "HV-04",
    title: "Commissioning Engineer",
    track: "field",
    trackLabel: "Field",
    location: "India · site travel",
    type: "Full-time",
    summary:
      "Take weather, logging and SCADA from the drawing to a signed-off plant.",
    scope: [
      "Point-to-point checks, communications and the first clean historian day",
      "Handover packs for the EPC and the operator’s control room",
      "Feedback into product when the site does not match the spec",
    ],
    bring: [
      "Solar or substation commissioning, protection, or SCADA site experience",
      "Willingness to travel to plants across India",
      "A habit of writing down what was tested and what was left open",
    ],
  },
] as const;

export const CAREER_PROCESS = [
  {
    id: "intro",
    title: "Introduction",
    body: "A conversation about the work you have done and the role you are applying for. Thirty to forty minutes.",
  },
  {
    id: "technical",
    title: "Technical review",
    body: "A practical discussion of a system you know — a protocol, a plant, a dataset, or a board. No puzzle theatre.",
  },
  {
    id: "team",
    title: "Team conversation",
    body: "You meet the people you would work with. We talk through how a site issue actually gets closed.",
  },
  {
    id: "offer",
    title: "Offer",
    body: "Role, location and compensation in writing. We aim to close the loop within two weeks of the first call.",
  },
] as const;
