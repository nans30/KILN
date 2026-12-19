# KILN Archive: Design System & Full-Blue Direction Spec

## Design Read
Reading this as: editorial archive streetwear storefront for garment collectors and daily wearers, uniting the 2D draggable studio floor and FLIP split view (`inmysho.es`), modular spec blocks (`wattspet.com`), and scroll-choreographed garment perspective (`eathungrytiger.com`) inside a single unified full-blue architectural color system, dial **ENERGY 3 / RHYTHM 3 / MOTION 3**.

## Brand Identity
- **Name:** KILN (Archive Garments & Small-Batch Utilitarian Wear)
- **Voice:** Direct, material-literate, unsentimental. Describes weight in gsm/oz, loom origin, hardware alloy, and wear patina. Zero marketing buzzwords, zero em dashes, zero fabricated customer quotes or stats.
- **Identity Motif:** Industrial lot numbers (`LOT-014`), studio garment cutouts floating on cool blueprint grey, and high-contrast monochromatic blue chapter shifts (Ice Studio Grey -> Paper White -> Abyssal Navy -> Glacier Blueprint -> Archive Cobalt).

## Color System (R-29: Unified Full-Blue System, all WCAG AA verified)
| Token | Hex | Role | Verified Contrast | Reason (R-31) |
|---|---|---|---|---|
| `--ground-gallery` | `#E8EBF0` | Studio floor & timeline backdrop | `#0B1220` on it: 15.67:1 | Cool blue-tinted architectural studio ground so cobalt, indigo, navy, and ice-wash garments harmonize cleanly. |
| `--ground-paper` | `#F8FAFC` | Spec panels, product modules, swatch cards | `#0B1220` on it: 17.89:1 | Crisp blueprint paper surface for maximum legibility on technical measurements and care specs. |
| `--ground-ink` | `#0B1220` | Structural bands, wordmark bridge, inspection deck | `#FFFFFF` on it: 18.72:1 | Deep midnight navy-black replacing warm black to keep the entire page strictly within the blue family. |
| `--ink-muted` | `#3D4B63` | Secondary metadata & labels | on `#E8EBF0`: 7.37:1 | Slate-navy secondary ink comfortably clearing WCAG AA normal text (4.5:1). |
| `--core-cobalt` | `#1438D6` | Primary CTAs, flagship block, filter pill, `+` zoom, footer | `#FFFFFF` on it: 8.18:1 | Signature electric archive cobalt anchoring the entire brand identity with AAA white contrast. |
| `--core-navy` | `#091533` | Scroll choreography 3D stage ground | `#93C5FD` on it: 9.98:1 | Deep abyssal indigo-navy framing the 3D rotating Cobalt Storm Shell without introducing warm hues. |
| `--core-sky-display` | `#93C5FD` | Condensed display type on abyssal navy | `#091533` on it: 9.98:1 | Crisp glacier sky blue for high-impact condensed poster headlines on dark navy. |
| `--core-ice-surface` | `#C7DBFF` | Editorial manifesto band & spec seals | `#091533` on it: 12.86:1 | Cool pale cerulean band echoing editorial color-field breaks while staying 100% cohesive in blue. |

## Typography (R-06 & OpenMotion Editorial Hierarchy)
- **Display Condensed (`--font-display`):** `Barlow Condensed` (700, 800), tight negative tracking (`-0.03em`), line-height `0.94`. Chosen for archival poster scale and architectural wordmark impact.
- **UI & Editorial Body (`--font-sans`):** `Instrument Sans` (400, 500, 600, 700), line-height `1.6` body, `60-68ch` measure. Utilitarian grotesk outside the AI default roster.
- **Lot Codes & Specs (`--font-mono`):** `IBM Plex Mono` (400, 500), strictly `12px-13px` for garment weights, lot numbers, and timestamps, never as large headings.

## Radii, Elevation & Dose Caps (R-10, R-11, R-12, R-13)
- **Glassmorphism (R-10):** Strictly 1 element: the floating top-right navigation pill (`backdrop-filter: blur(16px)`). All other surfaces stay solid.
- **Border Radius (R-11):** Varied deliberately by hierarchy: sharp `4px` on inputs & spec tags, `10px` on cobalt filter/action controls, `20px` on modular product cards, `999px` only on primary nav pill and circular zoom button.
- **Shadows (R-12):** Flat surfaces by default. Contact drop-shadows appear only on floating garment cutouts and open modal drawers.
- **Glow (R-13):** Zero decorative glow anywhere.

## Visual Assets
All 8 archive garments are distinct AI-generated studio photographs processed into clean transparent cutouts (`garment-tee`, `garment-denim`, `garment-shell`, `garment-flight`, `garment-ice-denim`, `garment-chore`, `garment-hoodie`, `garment-overshirt`), paired with macro fabric crops (`swatch-*.jpg`, `wear-*.jpg`).
