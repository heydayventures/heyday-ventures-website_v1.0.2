import { updateProductSpecs } from "@/app/(admin)/admin/(panel)/products/actions";

export function formatSpecs(specs: Record<string, string>) {
  return Object.entries(specs)
    .map(([key, value]) => `${key}: ${value}`)
    .join("\n");
}

export function ProductSpecsForm({
  slug,
  sku,
  name,
  specs,
  protocolBadges,
  datasheetUrl,
}: {
  slug: string;
  sku: string;
  name: string;
  specs: Record<string, string>;
  protocolBadges: string[];
  datasheetUrl: string | null;
}) {
  return (
    <form action={updateProductSpecs} className="space-y-4 rounded-lg border border-border bg-surface/70 p-4">
      <div>
        <p className="font-mono text-xs text-accent">{sku}</p>
        <h2 className="font-display text-xl font-semibold">{name}</h2>
      </div>
      <input type="hidden" name="slug" value={slug} />
      <label className="block text-sm font-semibold">
        Specs
        <textarea
          name="specs"
          required
          rows={12}
          defaultValue={formatSpecs(specs)}
          className="mt-1 w-full rounded-md border border-border bg-bg px-3 py-2 font-mono text-sm font-normal text-text"
        />
        <span className="mt-1 block font-normal text-text-muted">One spec per line, written as Label: value.</span>
      </label>
      <label className="block text-sm font-semibold">
        Protocol badges
        <input
          name="protocolBadges"
          defaultValue={protocolBadges.join(", ")}
          className="mt-1 w-full rounded-md border border-border bg-bg px-3 py-2 font-normal text-text"
        />
        <span className="mt-1 block font-normal text-text-muted">Comma-separated. Leave blank when the SKU has none.</span>
      </label>
      <label className="block text-sm font-semibold">
        Datasheet URL
        <input
          name="datasheetUrl"
          defaultValue={datasheetUrl ?? ""}
          placeholder="https:// or /path"
          className="mt-1 w-full rounded-md border border-border bg-bg px-3 py-2 font-normal text-text"
        />
        <span className="mt-1 block font-normal text-text-muted">
          Leave blank until a file exists. An empty value clears the download link.
        </span>
      </label>
      <button type="submit" className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white">
        Save specs
      </button>
    </form>
  );
}
