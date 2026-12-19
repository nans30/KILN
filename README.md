# KILN Archive

Interactive utilitarian archive streetwear storefront built with zero-dependency HTML, CSS, and ES modules, uniting three editorial web references under **antislop** and **OpenMotion Design Studio** craft discipline.

## Highlights

- **Interactive 2D Draggable Studio Floor (`#home`):** Inertial drag-to-pan gallery floor across 8 catalogued archive lots with hover spotlight dimming, keyboard arrow panning, and a floating cobalt `filter` HUD.
- **FLIP Shared-Element Split-Screen Detail View:** Clicking any garment transitions smoothly into a 56/44 split product view with `back` return, cutout/macro thumbnail switcher, 1.75x `+` fabric zoom toggle, 2-column spec grid, and native `<details>` accordions.
- **Modular Archival Drops (`#drops`):** 50/50 split flagship modules and secondary archive cards with live category filtering, search, loading state, and honest empty state recovery.
- **Scroll-Choreographed 3D Stage (`#craft`):** Sticky espresso-and-ochre perspective stage rotating across 3 construction angles (`01 / Weave`, `02 / Hardware`, `03 / Silhouette`) with clickable step tabs and an explicit pause motion control.
- **What's Inside? Material Inspector (`#materials`) & Better Over Time (`#timeline`):** Interactive macro fabric swatch dossier and five-year patina range scrubber.
- **Accessible Cart Drawer & Dispatch Form:** Native `<dialog>` cart with quantity controls, empty state, and blur-validated reservation/dispatch forms.

## Run Locally

Serve the repository root with any static HTTP server:

```bash
npx serve .
```

Or open with Node/Python static server and visit `http://localhost:3000`.

## Assets Note

The three base garment studio flat-lays (`garment-tee.png`, `garment-denim.png`, `garment-shell.png`) were generated as original studio photography and processed into transparent cutouts alongside archival colorway grades and macro textile crops in `assets/`.
