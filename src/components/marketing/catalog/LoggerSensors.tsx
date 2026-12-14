import Link from "next/link";
import { catalogProductHref, type CatalogProduct } from "@/lib/catalog";
import { outputKind } from "./pdp/specs";

/** Sensors from the catalog that a logger model reads, by output type. */
export function LoggerSensors({ model, sensors }: { model: CatalogProduct; sensors: CatalogProduct[] }) {
  const hasAnalog = model.protocolBadges.some((badge) => /4.20 ?ma/i.test(badge));
  const rs485 = sensors.filter((sensor) => outputKind(sensor) === "rs485");
  const analog = sensors.filter((sensor) => outputKind(sensor) === "analog");
  const other = sensors.filter((sensor) => outputKind(sensor) === "other");
  const reads = hasAnalog ? [...rs485, ...analog] : rs485;

  return (
    <section className="logger-sensors" aria-labelledby="logger-sensors-title">
      <h2 id="logger-sensors-title" className="pdp-h2">
        Sensors the {model.name} reads
      </h2>
      <p className="pdp-lead">
        {hasAnalog ? "RS-485 Modbus and analog sensors from the catalog." : "RS-485 Modbus sensors from the catalog."}
      </p>
      <ul className="logger-sensors__list">
        {reads.map((sensor) => (
          <li key={sensor.slug}>
            <Link href={catalogProductHref(sensor)}>{sensor.name}</Link>
            <span>{sensor.manufacturer}</span>
          </li>
        ))}
      </ul>
      {other.length > 0 ? (
        <p className="pdp-pending">
          Pulse and other outputs ({other.map((sensor) => sensor.name).join(", ")}) depend on the input
          set at commissioning. <Link href="/contact?topic=datasheet&product=Datalogger%20inputs">Ask our team</Link>{" "}
          which model fits.
        </p>
      ) : null}
    </section>
  );
}
