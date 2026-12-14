"use client";

import Link from "next/link";
import { useState } from "react";

type Answer = "yes" | "no" | null;

const QUESTIONS = [
  { id: "analog", text: "Will it read analog sensors (4–20 mA or voltage)?" },
  { id: "isolated", text: "Do you need isolated RS-485 ports (long cable runs, electrically noisy site)?" },
  { id: "uplink", text: "Should it send data over Ethernet or 4G, buffering locally if the link drops?" },
] as const;

const MODELS: Record<string, { name: string; why: string }> = {
  "hs-dl-370-pro-analog": {
    name: "HS-DL 370 Pro with Analog",
    why: "It adds analog input channels to the 370 Pro's isolated RS-485, uplink and store-and-forward.",
  },
  "hs-dl-370-pro": {
    name: "HS-DL 370 Pro",
    why: "Four isolated RS-485 ports, Ethernet or 4G uplink and local store-and-forward.",
  },
  "hs-dl-330": {
    name: "HS-DL 330 4X RS485",
    why: "Four RS-485 channels for a simple Modbus sensor set. Confirm its uplink with our team.",
  },
};

/** Three yes/no questions that point to one logger model. */
export function LoggerHelper() {
  const [answers, setAnswers] = useState<Record<string, Answer>>({ analog: null, isolated: null, uplink: null });
  const done = Object.values(answers).every((value) => value !== null);
  const pick =
    answers.analog === "yes"
      ? "hs-dl-370-pro-analog"
      : answers.isolated === "yes" || answers.uplink === "yes"
        ? "hs-dl-370-pro"
        : "hs-dl-330";

  return (
    <section className="logger-helper" aria-labelledby="logger-helper-title">
      <h2 id="logger-helper-title" className="pdp-h2">
        Which logger do I need?
      </h2>
      <ol className="logger-helper__qs">
        {QUESTIONS.map((question) => (
          <li key={question.id}>
            <p>{question.text}</p>
            <div role="radiogroup" aria-label={question.text}>
              {(["yes", "no"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={answers[question.id] === value}
                  className="catalog-chip"
                  onClick={() => setAnswers((current) => ({ ...current, [question.id]: value }))}
                >
                  {value === "yes" ? "Yes" : "No"}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ol>
      <div className="logger-helper__result" role="status" aria-live="polite">
        {done ? (
          <>
            <p>
              Start with the <strong>{MODELS[pick].name}</strong>. {MODELS[pick].why}
            </p>
            <Link href={`/products/dataloggers/${pick}`} scroll={false} className="pdp-btn pdp-btn--primary">
              Show the {MODELS[pick].name}
            </Link>
          </>
        ) : (
          <p>Answer the three questions to see a recommendation.</p>
        )}
      </div>
    </section>
  );
}
