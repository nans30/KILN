/* KILN Archive Structured Catalog & Craft Data (8 Archive Lots)
 * Honest prototype catalog data. Zero fictional reviews, zero invented claims.
 */

export const GARMENTS = [
  {
    id: 'lot-022-tee',
    lot: 'LOT-022',
    name: 'Loopwheel Jersey Tee',
    titleLines: ['LOOPWHEEL', 'JERSEY TEE'],
    batchLabel: 'BATCH 04',
    category: 'Jersey',
    featured: false,
    featuredTheme: 'paper',
    sealText: '340 GSM LOOPWHEEL',
    price: 95,
    era: 'Archive Batch 04',
    color: 'Unbleached Ecru',
    fabric: '340 gsm loopwheel cotton',
    origin: 'Wakayama, Japan',
    condition: 'Garment washed once',
    storyLine: 'Tubular-knit on suspended gravity frames. Zero side seams, heavy bound collar.',
    summary:
      'Tubular-knit heavyweight t-shirt with zero side seams and a 2.5 cm bound ribbed collar that resists collar distortion after repeated washes.',
    detailNote:
      'Knit slowly by gravity tension on suspended circular machines, giving the yarn an uneven slub texture that softens rather than thins.',
    careNote: 'Cold gentle wash inside out. Lay flat on a towel to keep collar geometry intact.',
    image: 'assets/garment-tee.png',
    width: 983,
    height: 891,
    detailCrop: 'assets/swatch-cotton.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    canvas: { x: -490, y: -95, rot: -8, w: 325 },
    measurements: [
      { size: 'S', chest: '54 cm', length: '66 cm', shoulder: '48 cm' },
      { size: 'M', chest: '57 cm', length: '68 cm', shoulder: '50 cm' },
      { size: 'L', chest: '60 cm', length: '71 cm', shoulder: '52 cm' },
      { size: 'XL', chest: '63 cm', length: '73 cm', shoulder: '54 cm' }
    ]
  },
  {
    id: 'lot-019-denim',
    lot: 'LOT-019',
    name: 'Kojima Red-Line Selvedge',
    titleLines: ['KOJIMA', 'SELVEDGE DENIM'],
    batchLabel: 'BATCH 04',
    category: 'Denim',
    featured: true,
    featuredTheme: 'paper',
    sealText: '14.5 OZ SHUTTLE SELVEDGE',
    price: 265,
    era: 'Archive Batch 04',
    color: 'Raw Rope Indigo',
    fabric: '14.5 oz shuttle-loom twill',
    origin: 'Kojima, Okayama',
    condition: 'Raw unsanforized deadstock',
    storyLine: 'Woven at low tension in Kojima. Uncoated copper rivets and chain-stitched cuffs.',
    summary:
      'Straight-leg archival work trouser woven at low tension on vintage shuttle looms. Uncoated copper rivets, chain-stitched hem, and crisp red-line selvedge ID built to hold high-contrast wear lines.',
    detailNote:
      'Heavy 10 oz unbleached ecru pocket bags replace thin shirting lining so keys and pocket knives never wear through the seam.',
    careNote: 'Spot clean for the first 6 months, then cold soak inside out and hang dry.',
    image: 'assets/garment-denim.png',
    width: 752,
    height: 787,
    detailCrop: 'assets/swatch-selvedge.jpg',
    sizes: ['28', '30', '32', '34'],
    canvas: { x: 495, y: -90, rot: 7, w: 305 },
    measurements: [
      { size: '28', chest: '74 cm waist', length: '79 cm inseam', shoulder: '21 cm hem' },
      { size: '30', chest: '79 cm waist', length: '80 cm inseam', shoulder: '21.5 cm hem' },
      { size: '32', chest: '84 cm waist', length: '81 cm inseam', shoulder: '22 cm hem' },
      { size: '34', chest: '89 cm waist', length: '82 cm inseam', shoulder: '22.5 cm hem' }
    ]
  },
  {
    id: 'lot-027-coal-shell',
    lot: 'LOT-027',
    name: 'Overdyed Coal Storm Parka',
    titleLines: ['OVERDYED COAL', 'STORM PARKA'],
    batchLabel: 'A/W ARCHIVE',
    category: 'Outerwear',
    featured: false,
    featuredTheme: 'paper',
    sealText: 'GARMENT-DYED COAL CANVAS',
    price: 365,
    era: 'Archive Batch 04',
    color: 'Vat-Dyed Coal',
    fabric: '12 oz waxed cotton canvas',
    origin: 'Kurashiki, Okayama',
    condition: 'Small-batch vat dyed',
    storyLine: 'Dense charcoal pigment pooled inside four bellows pockets. Ready for winter layering.',
    summary:
      'Vat-dyed charcoal version of our four-pocket field shell. Pigment collects densely inside the pocket bellows and seams, fading slowly toward slate along high-friction edges.',
    detailNote:
      'Finished with solid brass concealed snaps under a wind baffle and reinforced double-layer cuffs.',
    careNote: 'Brush dry grit with a soft horsehair brush. Do not machine wash or dry clean.',
    image: 'assets/garment-shell-coal.png',
    width: 773,
    height: 842,
    detailCrop: 'assets/swatch-seam.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    canvas: { x: -230, y: 385, rot: -5, w: 330 },
    measurements: [
      { size: 'S', chest: '58 cm', length: '70 cm', shoulder: '47 cm' },
      { size: 'M', chest: '61 cm', length: '72 cm', shoulder: '49 cm' },
      { size: 'L', chest: '64 cm', length: '74 cm', shoulder: '51 cm' },
      { size: 'XL', chest: '67 cm', length: '76 cm', shoulder: '53 cm' }
    ]
  },
  {
    id: 'lot-014-shell',
    lot: 'LOT-014',
    name: 'Kiln Waxed Field Shell',
    titleLines: ['KILN WAXED', 'FIELD SHELL'],
    batchLabel: 'BATCH 04',
    category: 'Outerwear',
    featured: true,
    featuredTheme: 'terracotta',
    sealText: '12 OZ DRY-WAXED RIPSTOP',
    price: 340,
    era: 'Archive Batch 04',
    color: 'Kiln Terracotta',
    fabric: '12 oz dry-waxed ripstop',
    origin: 'Kurashiki, Okayama',
    condition: 'Deadstock archive sample',
    storyLine: 'Cut from 12 oz dry-waxed Japanese cotton ripstop. Matte finish, blackened brass snaps.',
    summary:
      'Four-pocket hooded field shell cut with articulated elbow darts and matte blackened brass snaps. Dry wax finish repels light rain without sticky oil transfer and creases along the sleeves within the first month.',
    detailNote:
      'Storm placket lined with 8 oz herringbone tape. Double-needle felled shoulder seams hold structure over heavyweight knitwear.',
    careNote: 'Sponge with cold water only. Re-proof lightly with dry wax bar after two winters.',
    image: 'assets/garment-shell.png',
    width: 773,
    height: 842,
    detailCrop: 'assets/swatch-waxed.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    canvas: { x: 315, y: 390, rot: 6, w: 330 },
    measurements: [
      { size: 'S', chest: '58 cm', length: '70 cm', shoulder: '47 cm' },
      { size: 'M', chest: '61 cm', length: '72 cm', shoulder: '49 cm' },
      { size: 'L', chest: '64 cm', length: '74 cm', shoulder: '51 cm' },
      { size: 'XL', chest: '67 cm', length: '76 cm', shoulder: '53 cm' }
    ]
  },
  {
    id: 'lot-031-ice-denim',
    lot: 'LOT-031',
    name: 'Salt-Wash Vintage Selvedge',
    titleLines: ['SALT-WASH', 'SELVEDGE DENIM'],
    batchLabel: 'ARCHIVE LOT',
    category: 'Denim',
    featured: false,
    featuredTheme: 'paper',
    sealText: '14 OZ ENZYME WASHED',
    price: 285,
    era: 'Archive Batch 03',
    color: 'Glacier Sky Wash',
    fabric: '14 oz shuttle selvedge cotton',
    origin: 'Kojima, Okayama',
    condition: 'Pre-faded archival sample',
    storyLine: 'Two-year sun-bleach and salt rinse study on our straight selvedge pattern.',
    summary:
      'Enzyme-rinsed light sky-blue edition of the Kojima straight cut. Retains thick twill structure and crisp red-line cuff roping with broken-in softness from day one.',
    detailNote:
      'Oxidized silver-tone pocket rivets and tonal ecru topstitching keep the wash cohesive.',
    careNote: 'Cold machine wash inside out with mild soap. Line dry out of direct midday sun.',
    image: 'assets/garment-denim-ice.png',
    width: 752,
    height: 787,
    detailCrop: 'assets/swatch-selvedge.jpg',
    sizes: ['28', '30', '32', '34'],
    canvas: { x: 40, y: 810, rot: -10, w: 315 },
    measurements: [
      { size: '28', chest: '74 cm waist', length: '79 cm inseam', shoulder: '21 cm hem' },
      { size: '30', chest: '79 cm waist', length: '80 cm inseam', shoulder: '21.5 cm hem' },
      { size: '32', chest: '84 cm waist', length: '81 cm inseam', shoulder: '22 cm hem' },
      { size: '34', chest: '89 cm waist', length: '82 cm inseam', shoulder: '22.5 cm hem' }
    ]
  },
  {
    id: 'lot-035-olive-shell',
    lot: 'LOT-035',
    name: 'Field Olive Utility Shell',
    titleLines: ['FIELD OLIVE', 'UTILITY SHELL'],
    batchLabel: 'BATCH 03',
    category: 'Outerwear',
    featured: false,
    featuredTheme: 'paper',
    sealText: '12 OZ FIELD OLIVE',
    price: 350,
    era: 'Archive Batch 03',
    color: 'Surplus Olive',
    fabric: '12 oz dry-waxed cotton',
    origin: 'Kurashiki, Okayama',
    condition: 'Unworn archive stock',
    storyLine: 'Surplus-dyed dry waxed parka with four bellowed utility pockets and storm hood.',
    summary:
      'Deep olive-drab pigment dyed over 12 oz dry-waxed cotton. Engineered with drawcord storm hood, double-layer cuff tabs, and interior map pocket.',
    detailNote:
      'Heavy tonal bar-tacks reinforce every pocket corner against daily tool or camera carry.',
    careNote: 'Wipe down with cold damp cloth. Air dry completely before hanging.',
    image: 'assets/garment-shell-olive.png',
    width: 773,
    height: 842,
    detailCrop: 'assets/swatch-seam.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    canvas: { x: -720, y: 340, rot: 9, w: 320 },
    measurements: [
      { size: 'S', chest: '58 cm', length: '70 cm', shoulder: '47 cm' },
      { size: 'M', chest: '61 cm', length: '72 cm', shoulder: '49 cm' },
      { size: 'L', chest: '64 cm', length: '74 cm', shoulder: '51 cm' },
      { size: 'XL', chest: '67 cm', length: '76 cm', shoulder: '53 cm' }
    ]
  },
  {
    id: 'lot-038-slate-tee',
    lot: 'LOT-038',
    name: 'Pigment Slate Heavy Tee',
    titleLines: ['PIGMENT SLATE', 'HEAVY TEE'],
    batchLabel: 'BATCH 04',
    category: 'Jersey',
    featured: false,
    featuredTheme: 'paper',
    sealText: '340 GSM PIGMENT DYED',
    price: 105,
    era: 'Archive Batch 04',
    color: 'Mineral Slate',
    fabric: '340 gsm pigment loopwheel',
    origin: 'Wakayama, Japan',
    condition: 'Garment dyed and rinsed',
    storyLine: 'Mineral pigment dye settles into collar ribbing and shoulder seams for soft halo fades.',
    summary:
      'Heavyweight tubular-knit jersey dipped in mineral slate pigment. Seam ridges gradually lighten over wash cycles while the body stays dense and structured.',
    detailNote:
      'Bound 2.5 cm neckline stitched with heavy twin-needle coverstitch for long-term recovery.',
    careNote: 'Wash separately on first cold cycle to avoid pigment transfer onto pale fabrics.',
    image: 'assets/garment-tee-slate.png',
    width: 983,
    height: 891,
    detailCrop: 'assets/swatch-cotton.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    canvas: { x: 760, y: 330, rot: -6, w: 325 },
    measurements: [
      { size: 'S', chest: '54 cm', length: '66 cm', shoulder: '48 cm' },
      { size: 'M', chest: '57 cm', length: '68 cm', shoulder: '50 cm' },
      { size: 'L', chest: '60 cm', length: '71 cm', shoulder: '52 cm' },
      { size: 'XL', chest: '63 cm', length: '73 cm', shoulder: '54 cm' }
    ]
  },
  {
    id: 'lot-041-espresso-shell',
    lot: 'LOT-041',
    name: 'Roasted Espresso Work Parka',
    titleLines: ['ROASTED ESPRESSO', 'WORK PARKA'],
    batchLabel: 'ARCHIVE LOT',
    category: 'Outerwear',
    featured: false,
    featuredTheme: 'paper',
    sealText: '12 OZ UMBER WAXED',
    price: 360,
    era: 'Archive Batch 03',
    color: 'Roasted Espresso',
    fabric: '12 oz umber waxed canvas',
    origin: 'Kurashiki, Okayama',
    condition: 'Small-batch archive sample',
    storyLine: 'Deep roasted umber wax coating that warms into amber highlights at every sleeve crease.',
    summary:
      'Rich espresso-brown field parka finished in dry wax. Designed to pair directly with raw indigo denim or ecru loopwheel jersey across cool coastal seasons.',
    detailNote:
      'Unlacquered brass storm snaps under a folded storm guard keep wind off the chest.',
    careNote: 'Brush dry dust clean. Store on a wide wooden hanger in a cool closet.',
    image: 'assets/garment-shell-espresso.png',
    width: 773,
    height: 842,
    detailCrop: 'assets/swatch-waxed.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    canvas: { x: -15, y: -495, rot: 4, w: 315 },
    measurements: [
      { size: 'S', chest: '58 cm', length: '70 cm', shoulder: '47 cm' },
      { size: 'M', chest: '61 cm', length: '72 cm', shoulder: '49 cm' },
      { size: 'L', chest: '64 cm', length: '74 cm', shoulder: '51 cm' },
      { size: 'XL', chest: '67 cm', length: '76 cm', shoulder: '53 cm' }
    ]
  }
];

export const STAGE_ANGLES = [
  {
    index: 0,
    code: '01 / WEAVE',
    title: 'Dry-waxed 12 oz ripstop',
    body: 'Woven tight enough to block coastal wind, then finished with dry paraffin rather than wet oil so the surface stays matte and breathable indoors.',
    spec: 'Kurashiki shuttle mill, 100% cotton base',
    transform: { rotateY: -18, rotateX: 6, rotateZ: -4, scale: 0.96, y: 10 }
  },
  {
    index: 1,
    code: '02 / HARDWARE',
    title: 'Blackened brass storm snaps',
    body: 'Every pocket flap and front baffle closes with stamped solid brass snaps coated in matte oxide. As the top coat wears away at the thumb point, warm brass glints through.',
    spec: 'Solid brass 15 mm ring-spring fasteners',
    transform: { rotateY: 4, rotateX: -5, rotateZ: 2, scale: 1.08, y: -6 }
  },
  {
    index: 2,
    code: '03 / SILHOUETTE',
    title: 'Gusseted shoulder mobility',
    body: 'Patterned with a boxy chest and one-piece underarm gusset so the jacket layers comfortably over 340 gsm loopwheel knitwear without pulling across the back.',
    spec: 'Double-needle felled seams, bar-tacked stress points',
    transform: { rotateY: 20, rotateX: 8, rotateZ: 5, scale: 1.0, y: 4 }
  }
];

export const MATERIALS = [
  {
    id: 'selvedge',
    name: 'Red-Line Selvedge Twill',
    short: '14.5 oz indigo',
    image: 'assets/swatch-selvedge.jpg',
    origin: 'Kojima, Okayama',
    weight: '14.5 oz / sq yd',
    detail:
      'Rope-dyed pure indigo warp yarns leave a white cotton core inside every thread. Friction exposes the core gradually, producing vertical slub fades unique to how you walk and carry items.',
    care: 'Spot clean first 6 months, then cold hand wash inside out and hang dry.'
  },
  {
    id: 'waxed',
    name: 'Dry-Waxed Field Canvas',
    short: '12 oz ripstop',
    image: 'assets/swatch-waxed.jpg',
    origin: 'Kurashiki, Okayama',
    weight: '12.0 oz / sq yd',
    detail:
      'High-density cotton infused with dry microcrystalline wax. Creases leave pale architectural chalk lines that soften whenever warmed by sun or body heat.',
    care: 'Brush dry dirt with a horsehair brush. Re-wax lightly after two winters.'
  },
  {
    id: 'cotton',
    name: 'Loopwheel Ecru Jersey',
    short: '340 gsm knit',
    image: 'assets/swatch-cotton.jpg',
    origin: 'Wakayama, Japan',
    weight: '340 gsm',
    detail:
      'Knit without downward yarn pull on slow circular frames. Keeps its dense boxy drape and collar tension while softening into a suede-like hand feel.',
    care: 'Cold machine wash on gentle cycle. Lay flat to dry to preserve collar shape.'
  },
  {
    id: 'rivets',
    name: 'Uncoated Copper Rivets',
    short: 'Burr-set alloy',
    image: 'assets/swatch-rivets.jpg',
    origin: 'Osaka Hardware Foundry',
    weight: 'Solid C1100 copper',
    detail:
      'Punched straight through pocket corners and hammered onto solid burrs. Raw copper darkens from bright penny amber to deep brown patina over months of pocket wear.',
    care: 'No polish needed. Oxidation protects the underlying alloy naturally.'
  },
  {
    id: 'seam',
    name: 'Felled Storm Placket',
    short: 'Core-spun poly-cotton',
    image: 'assets/swatch-seam.jpg',
    origin: 'In-House Sample Room',
    weight: 'Tex 70 heavy thread',
    detail:
      'Enclosed flat-felled seams seal raw fabric edges inside two folds of canvas. Core-spun thread combines polyester tensile strength with a cotton wrap that fades alongside the garment.',
    care: 'Free structural seam re-stitching covered for archival lots.'
  }
];

export const TIMELINE_STEPS = [
  {
    id: 'day-001',
    label: 'Day 001',
    shortTick: 'Day 001',
    headline: 'Crisp, rigid, and unshaped.',
    body: 'Fresh off the archive rack. The 14.5 oz selvedge denim stands upright on its own and the waxed canvas holds sharp factory fold lines across the pockets.',
    image: 'assets/wear-day1.jpg',
    alt: 'Close-up of fresh unwashed raw indigo denim waist and copper pocket rivet',
    tilt: -2.5
  },
  {
    id: 'month-06',
    label: 'Month 06',
    shortTick: 'Month 06',
    headline: 'Elbows and pockets learn your habits.',
    body: 'Dry wax settles into fine chalk creases around the storm flaps and sleeves. The fabric relaxes across the shoulders while keeping its structured silhouette.',
    image: 'assets/wear-m6.jpg',
    alt: 'Close-up of burnt terracotta waxed field shell chest pockets showing subtle crease lines',
    tilt: 1.8
  },
  {
    id: 'year-02',
    label: 'Year 02',
    shortTick: 'Year 02',
    headline: 'Cuffs rope and indigo opens up.',
    body: 'Chain-stitched hems twist into diagonal roping ridges along the red-line selvedge turn-up. Pocket edges and knee folds shift from deep midnight to electric cobalt.',
    image: 'assets/wear-y2.jpg',
    alt: 'Close-up of turned-up Japanese red-line selvedge denim cuff showing roping texture',
    tilt: -1.4
  },
  {
    id: 'year-05',
    label: 'Year 05',
    shortTick: 'Year 05',
    headline: 'Irreplaceable personal archive.',
    body: 'Heavy loopwheel cotton drapes like broken-in flannel, brass snaps glint through matte oxide, and every repair stitch records where the garment has been.',
    image: 'assets/wear-y5.jpg',
    alt: 'Close-up of softened heavyweight ecru loopwheel cotton folds with tactile natural drape',
    tilt: 2.2
  }
];

export const INSPECTION_LOG = [
  {
    code: 'CHECK 01',
    title: 'Stitch Density',
    note: 'Minimum 9 stitches per inch on stress seams, verified at cuffs, pocket mouths, and shoulder yoke.',
    image: 'assets/swatch-seam.jpg',
    alt: 'Macro view of double-needle storm placket stitching'
  },
  {
    code: 'CHECK 02',
    title: 'Selvedge ID Integrity',
    note: 'Clean shuttle-woven self-edge inspected along full outseam length with zero overlock shortcuts.',
    image: 'assets/swatch-selvedge.jpg',
    alt: 'Macro view of red-line selvedge denim cuff edge'
  },
  {
    code: 'CHECK 03',
    title: 'Hardware Pull Test',
    note: 'Every rivet burr and ring-spring snap tested manually before a lot number is stamped inside the hem.',
    image: 'assets/swatch-rivets.jpg',
    alt: 'Macro view of uncoated copper rivet and contrast pocket stitching'
  },
  {
    code: 'CHECK 04',
    title: 'Collar Recovery',
    note: '340 gsm ribbed collars steamed and measured after test wash to confirm clean lay-flat recovery.',
    image: 'assets/swatch-cotton.jpg',
    alt: 'Macro view of heavy bound collar and woven label on ecru tee'
  }
];
