"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { catalogProductHref } from "@/lib/catalog";
import { useBom } from "./BomProvider";

export type CatalogPaletteProduct = {
  slug: string;
  categorySlug: string;
  categoryTitle: string;
  name: string;
  sku: string;
  manufacturer: string;
  subDiscipline: string;
  protocolBadges: string[];
};

const PaletteContext = createContext<(() => void) | null>(null);

export function useCatalogPalette() {
  const openPalette = useContext(PaletteContext);
  if (!openPalette) {
    throw new Error("useCatalogPalette must be used inside CatalogCommandPalette");
  }
  return openPalette;
}

function searchValue(product: CatalogPaletteProduct) {
  return [
    product.name,
    product.sku,
    product.manufacturer,
    product.categoryTitle,
    product.protocolBadges.join(" "),
    product.slug,
  ].join(" ");
}

export function CatalogCommandPalette({
  products,
  children,
}: {
  products: CatalogPaletteProduct[];
  children: ReactNode;
}) {
  const router = useRouter();
  const { add } = useBom();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== "k" || event.altKey) return;
      if (!event.metaKey && !event.ctrlKey) return;
      if (document.documentElement.dataset.siteSearchOpen === "true") return;
      event.preventDefault();
      setOpen((current) => !current);
    }
    function onSiteSearch() {
      setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("heyday-site-search-open", onSiteSearch);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("heyday-site-search-open", onSiteSearch);
    };
  }, []);

  const groups = useMemo(() => {
    const order: { slug: string; title: string; items: CatalogPaletteProduct[] }[] = [];
    for (const product of products) {
      let group = order.find((entry) => entry.slug === product.categorySlug);
      if (!group) {
        group = { slug: product.categorySlug, title: product.categoryTitle, items: [] };
        order.push(group);
      }
      group.items.push(product);
    }
    return order;
  }, [products]);

  function go(product: CatalogPaletteProduct) {
    setOpen(false);
    router.push(catalogProductHref(product));
  }

  function addLine(product: CatalogPaletteProduct) {
    setOpen(false);
    add({ productId: product.slug, sku: product.sku, name: product.name });
  }

  return (
    <PaletteContext.Provider value={() => setOpen(true)}>
      {children}
      <Command.Dialog
        open={open}
        onOpenChange={setOpen}
        label="Search the product catalog"
        vimBindings={false}
        loop
        overlayClassName="catalog-command__overlay"
        contentClassName="catalog-command"
      >
        <Command.Input placeholder="Search name, SKU, OEM, or protocol" />
        <Command.List>
          <Command.Empty>No matching products.</Command.Empty>
          {groups.map((group) => (
            <Command.Group key={group.slug} heading={group.title}>
              {group.items.map((product) => (
                <Command.Item
                  key={product.slug}
                  value={searchValue(product)}
                  onSelect={() => go(product)}
                >
                  <span className="catalog-command__copy">
                    <span className="catalog-command__name">{product.name}</span>
                    <span className="catalog-command__meta">
                      <span className="catalog-command__sku">{product.sku}</span>
                      <span>{product.manufacturer}</span>
                      {product.protocolBadges.slice(0, 2).map((badge) => (
                        <span key={badge}>{badge}</span>
                      ))}
                    </span>
                  </span>
                  <button
                    type="button"
                    className="catalog-command__add"
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      addLine(product);
                    }}
                  >
                    Add to quote
                  </button>
                </Command.Item>
              ))}
            </Command.Group>
          ))}
        </Command.List>
      </Command.Dialog>
    </PaletteContext.Provider>
  );
}
