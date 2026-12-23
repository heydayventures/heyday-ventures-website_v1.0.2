# references/: verified documentation and technical specs

Facts the site and its code rely on, each with a source and a verification date. Agents
and contributors take numbers, specs, names and claims **from here** (or from the owner),
never from memory.

## Rules

1. Every file starts with a **Sources** list (URL, document or "owner, date") and a
   **Verified** date.
2. A fact without a source is marked **Unverified** and must not appear on the site.
3. When a source disagrees with the site, record the conflict here and in `MEMORY.md`
   open items; don't silently pick one.
4. Paraphrase third-party pages; don't paste them. Store datasheet PDFs here only if the
   manufacturer allows redistribution, otherwise link them.
5. Update `Verified` whenever you re-check a source.

## Index

| File | Covers | Verified |
|---|---|---|
| [stack.md](stack.md) | Framework and library versions, official docs | 2026-12-21 (package-lock.json) |
| [company.md](company.md) | Company profile, vision, mission, values, leadership, partners, contact details | 2026-12-21 |
| [products/brochure-2026-12.md](products/brochure-2026-12.md) | Product line-up, features and photos from the December 2026 brochure | 2026-12-21 |
| [products/partner-devices.md](products/partner-devices.md) | Internal record of the original sources for the PV Analyzer and Sky InSight (not shown on the site, see D-028) | 2026-12-14 |
| [hosting-godaddy.md](hosting-godaddy.md) | Hosting limits and runtime requirements | 2026-12-21 (repo docs) |
| [standards.md](standards.md) | OWASP, WCAG and the solar measurement standards our content cites | Mixed: see file |

## Still to add

- Manufacturer datasheets (or links) for every catalogue sensor: Kipp & Zonen SMP series,
  Heysense, Barani, EKO, IMT, SEVEN. Until then, spec values stay "Confirm on datasheet".
- HS-DL datalogger specifications from Heyday engineering.
- Station kit bills of materials (`src/lib/station-kits.ts`) confirmed by sales.
