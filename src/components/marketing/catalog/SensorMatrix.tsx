"use client";

import { useMemo, useState, type ReactNode } from "react";
import { ScrollRow } from "@/components/ScrollRow";
import {
  columnPinningFeature,
  createSortedRowModel,
  flexRender,
  rowSortingFeature,
  sortFn_alphanumeric,
  tableFeatures,
  useTable,
  type Header,
  type Row,
} from "@tanstack/react-table";
import type { CatalogProduct } from "@/lib/catalog";
import { BorderBeam } from "./ui/BorderBeam";

const CONFIRM = "Confirm on datasheet";

const features = tableFeatures({
  columnPinningFeature,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric },
});

type SensorRow = {
  slug: string;
  model: string;
  oem: string;
  iso: string;
  output: string;
  range: string;
  accuracy: string;
  heating: string;
};

const SPEC_KEYS = ["iso", "output", "range", "accuracy", "heating"] as const;
type SpecKey = (typeof SPEC_KEYS)[number];

const columns = [
  { id: "model", accessorKey: "model", header: "Model" },
  { id: "oem", accessorKey: "oem", header: "OEM" },
  { id: "iso", accessorKey: "iso", header: "ISO 9060 class" },
  { id: "output", accessorKey: "output", header: "Output interface" },
  { id: "range", accessorKey: "range", header: "Range", enableSorting: false },
  { id: "accuracy", accessorKey: "accuracy", header: "Accuracy", enableSorting: false },
  { id: "heating", accessorKey: "heating", header: "Heating", enableSorting: false },
] as const;

function specValue(product: CatalogProduct, key: string) {
  const value = product.specs[key]?.trim();
  return value ? value : CONFIRM;
}

function pinClass(id: string) {
  if (id === "model") return "sensor-matrix__pin sensor-matrix__model";
  if (id === "oem") return "sensor-matrix__pin sensor-matrix__oem";
  return undefined;
}

export function SensorMatrix({
  products,
  compare,
}: {
  products: CatalogProduct[];
  compare: string[];
}) {
  const [highlight, setHighlight] = useState(false);
  const data = useMemo<SensorRow[]>(
    () =>
      products.map((product) => ({
        slug: product.slug,
        model: product.name,
        oem: product.manufacturer,
        iso: specValue(product, "ISO 9060 class"),
        output: specValue(product, "Output interface"),
        range: specValue(product, "Measurement range"),
        accuracy: specValue(product, "Accuracy"),
        heating: specValue(product, "Heating / ventilation"),
      })),
    [products],
  );

  const table = useTable({
    features,
    data,
    columns: [...columns],
    getRowId: (row) => row.slug,
    enableMultiSort: false,
    initialState: {
      columnPinning: { start: ["model", "oem"], end: [] },
    },
  });

  const compared = useMemo(
    // With no picks, the whole discipline is compared.
    () => (compare.length > 0 ? data.filter((row) => compare.includes(row.slug)).slice(0, 3) : data),
    [compare, data],
  );
  const canHighlight = compared.length >= 2;
  const activeSlug = [...compare].reverse().find((slug) => data.some((row) => row.slug === slug));
  const differing = useMemo(() => {
    const keys = new Set<SpecKey>();
    if (compared.length < 2) return keys;
    for (const key of SPEC_KEYS) {
      const values = new Set(compared.map((row) => row[key]));
      if (values.size > 1) keys.add(key);
    }
    return keys;
  }, [compared]);
  const showDiff = highlight && canHighlight;

  return (
    <section className="catalog-compare" aria-labelledby="wms-compare-title">
      <div className="sensor-matrix__toolbar">
        <h2 id="wms-compare-title">Comparison</h2>
        {canHighlight ? (
          <button
            type="button"
            className="sensor-matrix__toggle"
            aria-pressed={highlight}
            onClick={() => setHighlight((on) => !on)}
          >
            Highlight differences only
          </button>
        ) : (
          <p>One sensor is listed here.</p>
        )}
      </div>
      {data.length === 0 ? (
        <p className="catalog-empty">No sensors are listed for this discipline.</p>
      ) : (
        <ScrollRow className="catalog-table-wrap sensor-matrix-wrap" rowClassName="scroll-row--plain">
          <table className="sensor-matrix">
            <thead>
              {table.getHeaderGroups().map((group) => (
                <tr key={group.id}>
                  {group.headers.map((header) => (
                    <MatrixHeader key={header.id} header={header} />
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <MatrixRow
                  key={row.id}
                  row={row}
                  showDiff={showDiff}
                  compared={compared.some((item) => item.slug === row.original.slug)}
                  differing={differing}
                  activeSlug={activeSlug}
                />
              ))}
            </tbody>
          </table>
        </ScrollRow>
      )}
    </section>
  );
}

function MatrixHeader({ header }: { header: Header<typeof features, SensorRow, unknown> }) {
  const sorted = header.column.getIsSorted();
  const canSort = header.column.getCanSort();
  return (
    <th
      scope="col"
      className={pinClass(header.column.id)}
      aria-sort={
        !canSort ? undefined : sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : "none"
      }
    >
      {canSort ? (
        <button type="button" className="sensor-matrix__sort" onClick={header.column.getToggleSortingHandler()}>
          {flexRender(header.column.columnDef.header, header.getContext())}
          <span aria-hidden>{sorted === "asc" ? "↑" : sorted === "desc" ? "↓" : "↕"}</span>
        </button>
      ) : (
        flexRender(header.column.columnDef.header, header.getContext())
      )}
    </th>
  );
}

function MatrixRow({
  row,
  showDiff,
  compared,
  differing,
  activeSlug,
}: {
  row: Row<typeof features, SensorRow>;
  showDiff: boolean;
  compared: boolean;
  differing: Set<SpecKey>;
  activeSlug?: string;
}) {
  const allMatch = compared && SPEC_KEYS.every((key) => !differing.has(key));
  const dimRow = showDiff && (!compared || allMatch);

  return (
    <tr className={dimRow ? "sensor-matrix__dim" : undefined}>
      {[...row.getStartVisibleCells(), ...row.getCenterVisibleCells(), ...row.getEndVisibleCells()].map((cell) => {
        const id = cell.column.id;
        const specKey = SPEC_KEYS.find((key) => key === id);
        const differs = Boolean(specKey && differing.has(specKey));
        const text = String(cell.getValue() ?? "");
        const emphasize = showDiff && compared && differs;
        const quiet = showDiff && compared && specKey && !differs && !dimRow;
        let content: ReactNode = text;
        if (id === "model" && row.original.slug === activeSlug) {
          content = <BorderBeam>{text}</BorderBeam>;
        } else if (emphasize) {
          content = <span className="sensor-matrix__diff">{text}</span>;
        }
        return (
          <td key={cell.id} className={[pinClass(id), quiet ? "sensor-matrix__quiet" : undefined].filter(Boolean).join(" ") || undefined}>
            {content}
          </td>
        );
      })}
    </tr>
  );
}
