# KILN Archive — Design System & Direction Spec

## Design Read
Reading this as: editorial archive streetwear storefront for garment collectors and daily wearers, uniting gallery cutout minimalism (`inmysho.es`), modular spec blocks (`wattspet.com`), and scroll-choreographed garment perspective (`eathungrytiger.com`), dial **ENERGY 3 / RHYTHM 3 / MOTION 3**.

## Brand Identity
- **Name:** KILN (Archive Garments & Small-Batch Utilitarian Wear)
- **Voice:** Direct, material-literate, unsentimental. Describes weight in gsm/oz, loom origin, hardware alloy, and wear patina. Zero marketing buzzwords, zero em dashes, zero fabricated customer quotes or stats.
- **Identity Motif:** Industrial lot numbers (`LOT-014`), studio garment cutouts with realistic floor shadows, and high-contrast color-field chapter shifts (Gallery Grey -> Crisp White -> Roasted Espresso -> Kiln Terracotta).

## Color System (R-29: 3 Core + 1 Accent + Neutrals, all WCAG AA verified)
| Token | Hex | Role | Verified Contrast | Reason (R-31) |
|---|---|---|---|---|
| `--ground-gallery` | `#E7E6E3` | Hero & timeline studio backdrop | `#111110` on it: 15.14:1 | Architectural gallery concrete tone from `inmysho.es` that lets colored garments float cleanly. |
| `--ground-paper` | `#FAF9F6` | Product modules & fabric cards | `#111110` on it: 17.95:1 | Crisp off-white technical sheet surface inspired by `wattspet.com` spec modules. |
| `--ink-primary` | `#111110` | Primary text & structural borders | on `#FAF9F6`: 17.95:1 | Deep carbon black for unmistakable legibility and sharp modular framing. |
| `--ink-muted` | `#4A4945` | Secondary metadata & specs | on `#E7E6E3`: 7.22:1 | Warm dark charcoal that stays comfortably above AA normal text (4.5:1). |
| `--core-terracotta` | `#B83714` | Primary CTAs, flagship block, footer | `#FFFFFF` on it: 5.84:1 | Kiln-fired burnt vermilion adapted from `wattspet.com`, deepened to guarantee AA white text contrast. |
| `--core-espresso` | `#2D170E` | Scroll choreography chapter ground | `#D99B26` on it: 6.99:1 | Deep roasted umber adapted from `eathungrytiger.com` to frame dramatic 3D garment rotation. |
| `--core-ochre` | `#D99B26` | Condensed display type on espresso | `#2D170E` on it: 6.99:1 | Warm ochre display pigment from `eathungrytiger.com` for maximum poster scale impact. |
| `--core-ochre-surface` | `#E5A538` | Editorial manifesto band | `#2D170E` on it: 7.88:1 | Warm daylight ochre band echoing `eathungrytiger.com` "WHY THE JAR" editorial break. |
| `--accent-cobalt` | `#1438D6` | Deliberate accent (wordmark, active nav, focus ring) | on `#E7E6E3`: 6.56:1 | Signature electric archive cobalt from `inmysho.es`, strictly capped to 1-2 focal moments per viewport. |

## Typography (R-06 & OpenMotion Editorial Hierarchy)
- **Display Condensed (`--font-display`):** `Barlow Condensed` (700, 800), tight negative tracking (`-0.03em`), line-height `0.94`. Chosen for archival poster scale and architectural wordmark impact.
- **UI & Editorial Body (`--font-sans`):** `Instrument Sans` (400, 500, 600, 700), line-height `1.6` body, `60-68ch` measure. Clean utilitarian grotesk outside the AI default font roster.
- **Lot Codes & Specs (`--font-mono`):** `IBM Plex Mono` (400, 500), strictly `12px-13px` for garment weights, lot numbers, and timestamps, never as large headings.

## Radii, Elevation & Dose Caps (R-10, R-11, R-12, R-13)
- **Glassmorphism (R-10):** Strictly 1 element: the floating top-right navigation pill (`backdrop-filter: blur(16px)`), directly referencing `inmysho.es`. All other surfaces stay solid.
- **Border Radius (R-11):** Varied deliberately by hierarchy: sharp `4px` on spec inputs & lot tags, `20px` on modular product cards (`wattspet.com`), `999px` ONLY on the primary nav pill and full-width terracotta action buttons.
- **Shadows (R-12):** Flat surfaces by default. Contact drop-shadows appear ONLY on floating garment cutouts to ground them on the studio floor, plus a subtle lift on open modals/drawers.
- **Glow (R-13):** Zero decorative glow anywhere.

## Motion Choreography (R-19 & OpenMotion Animation Discipline)
- **Dial:** MOTION 3 (Scroll-driven perspective + spring micro-interactions).
- **Hero:** Subtle pointer/scroll parallax drift on the 4 perimeter garment cutouts to create gallery depth without blocking clicks.
- **Craft Stage:** Scroll-linked 3D perspective tilt, rotation, and scale shift on the centerpiece garment across 3 construction angles, paired with clickable angle step buttons (`01`, `02`, `03`) and a pause/static toggle.
- **Micro-interactions:** 150ms `cubic-bezier(0.2, 0, 0, 1)` (M3 standard) for button presses, swatch selection, and modal/drawer transitions.
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` disables all parallax, transforms, and scroll-driven movement, preserving crisp opacity/color transitions and direct click-step navigation.

## Section Rhythm Plan (R-05, RHYTHM 3)
1. **Hero Gallery Cutout Stage** (`#E7E6E3`, open spacious perimeter cutouts + centered cobalt mark + floating glass nav).
2. **Oversized Wordmark Band + Split 50/50 Flagship Drops & Filterable Catalog** (`#111110` band -> `#FAF9F6` high-density modular grid with interactive search, category filters, and `<dialog>` garment inspector).
3. **Scroll-Choreographed 3D Perspective Stage** (`#2D170E` dark espresso immersive sticky track with `#D99B26` condensed display type).
4. **What's Inside? Material Swatch Strip** (`#FAF9F6` crisp horizontal macro swatch selector + live dossier panel).
5. **Better Over Time Wear Timeline** (`#E7E6E3` interactive polaroid stack + range scrubber from Day 001 to Year 05).
6. **Scattered Hardware Breather ("Archival. Daily.") + Editorial Ochre Manifesto & Inspection Log** (`#FAF9F6` airy pause -> `#E5A538` editorial craft notes -> `#111110` asymmetric photo-spec grid).
7. **Drop Dispatch Form & Rounded Terracotta Footer** (`#B83714` rounded-top architectural footer with edge-to-edge `KILN` wordmark).
