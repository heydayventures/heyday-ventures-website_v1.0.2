import type { ReactNode } from "react";

/**
 * Placeholder for a product that has no photo yet. Sits in the same frame a
 * photo would, so cards with and without photos line up in the grid.
 * Optional children (the product's line drawing) are shown faded behind.
 */
export function PhotoComingSoon({ children }: { children?: ReactNode }) {
  return (
    <div className="photo-soon" role="img" aria-label="Product image coming soon">
      {children ? (
        <div className="photo-soon__art" aria-hidden>
          {children}
        </div>
      ) : null}
      <span className="photo-soon__label" aria-hidden>
        <svg viewBox="0 0 24 24" className="photo-soon__icon">
          <path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.6l1.2-1.8A1.5 1.5 0 0 1 10.55 3.5h2.9a1.5 1.5 0 0 1 1.25.7L15.9 6h1.6A2.5 2.5 0 0 1 20 8.5v8A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5Z" />
          <circle cx="12" cy="12.5" r="3.4" />
        </svg>
        Image coming soon
      </span>
    </div>
  );
}
