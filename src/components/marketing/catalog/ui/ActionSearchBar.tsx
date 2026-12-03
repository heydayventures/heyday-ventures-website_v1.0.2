"use client";

import { useEffect, useState } from "react";
import { useCatalogPalette } from "../CatalogCommandPalette";

export function ActionSearchBar() {
  const openPalette = useCatalogPalette();
  const [mac, setMac] = useState(false);

  useEffect(() => {
    const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
    const platform = nav.userAgentData?.platform ?? navigator.platform ?? "";
    setMac(/mac/i.test(platform));
  }, []);

  return (
    <button
      type="button"
      className="catalog-hub-search"
      onClick={openPalette}
      aria-keyshortcuts="Control+K Meta+K"
    >
      Search
      <kbd>{mac ? "⌘K" : "Ctrl K"}</kbd>
    </button>
  );
}
