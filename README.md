# KILN Archive

Interactive utilitarian archive streetwear storefront built with **Vite + React + TypeScript**, uniting three editorial web references inside a full-blue architectural color system under **antislop** and **OpenMotion Design Studio** craft discipline.

## Tech Stack

- **Framework:** React 19 + TypeScript (strict mode) + Vite 6
- **Architecture:** Modular typed components in `src/components/`, typed catalog & craft models in `src/types.ts` and `src/data.ts`, and WCAG AA verified blue CSS tokens in `src/styles/tokens.css`.
- **Assets:** 8 distinct AI-generated studio garment flat-lays in `public/assets/` processed with neural AI background segmentation into clean transparent PNG cutouts alongside macro textile crops.

## Highlights

- **Interactive 2D Draggable Studio Floor (`StudioFloor.tsx`):** Inertial drag-to-pan gallery floor across 8 catalogued archive lots with hover spotlight dimming, keyboard arrow panning, and a floating cobalt `filter` HUD.
- **FLIP Shared-Element Split-Screen Detail View (`SplitDetailModal.tsx`):** Clicking any garment transitions smoothly into a 56/44 split product view with `back` return, cutout/macro thumbnail switcher, 1.75x `+` fabric zoom toggle, 2-column spec grid, and native `<details>` accordions.
- **Modular Archival Drops (`DropsCatalog.tsx`):** 50/50 split flagship modules and secondary archive cards with live category filtering, debounced search, loading state, and empty state recovery.
- **Scroll-Choreographed 3D Stage (`CraftStage.tsx`):** Sticky abyssal-navy and glacier-sky perspective stage rotating across 3 construction angles (`01 / Weave`, `02 / Hardware`, `03 / Silhouette`) with clickable step tabs and an explicit pause motion control.
- **Material Inspector & Wear Timeline (`MaterialsInspector.tsx`, `WearTimeline.tsx`):** Interactive macro fabric swatch dossier and five-year patina range scrubber.
- **Cart Drawer & Dispatch Form (`CartDrawer.tsx`, `EditorialSections.tsx`):** Native `<dialog>` cart with quantity controls, empty state, and blur-validated reservation/dispatch forms.

## Run Locally

```bash
npm install
npm run dev
```

## Typecheck & Production Build

```bash
npm run typecheck
npm run build
npm run preview
```
