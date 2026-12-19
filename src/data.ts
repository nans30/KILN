import type {
  Garment,
  InspectionCheck,
  MaterialDossier,
  StageAngle,
  TimelineStep
} from './types';

export const GARMENTS: Garment[] = [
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
    color: 'Chalk Ecru',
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
    width: 861,
    height: 718,
    detailCrop: 'assets/swatch-cotton.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    canvas: { x: -490, y: -95, rot: -8, w: 320 },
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
    storyLine: 'Woven at low tension in Kojima. Uncoated rivets and chain-stitched cuffs.',
    summary:
      'Straight-leg archival work trouser woven at low tension on vintage shuttle looms. Uncoated rivets, chain-stitched hem, and crisp red-line selvedge ID built to hold high-contrast indigo wear lines.',
    detailNote:
      'Heavy 10 oz unbleached pocket bags replace thin shirting lining so keys and pocket knives never wear through the seam.',
    careNote: 'Spot clean for the first 6 months, then cold soak inside out and hang dry.',
    image: 'assets/garment-denim.png',
    width: 714,
    height: 731,
    detailCrop: 'assets/swatch-selvedge.jpg',
    sizes: ['28', '30', '32', '34'],
    canvas: { x: 495, y: -90, rot: 7, w: 300 },
    measurements: [
      { size: '28', chest: '74 cm waist', length: '79 cm inseam', shoulder: '21 cm hem' },
      { size: '30', chest: '79 cm waist', length: '80 cm inseam', shoulder: '21.5 cm hem' },
      { size: '32', chest: '84 cm waist', length: '81 cm inseam', shoulder: '22 cm hem' },
      { size: '34', chest: '89 cm waist', length: '82 cm inseam', shoulder: '22.5 cm hem' }
    ]
  },
  {
    id: 'lot-027-flight',
    lot: 'LOT-027',
    name: 'Midnight Shearling Flight Jacket',
    titleLines: ['MIDNIGHT', 'FLIGHT JACKET'],
    batchLabel: 'A/W ARCHIVE',
    category: 'Outerwear',
    featured: false,
    featuredTheme: 'paper',
    sealText: 'FULL-GRAIN NAVY HIDE',
    price: 540,
    era: 'Archive Batch 04',
    color: 'Midnight Navy',
    fabric: '1.3 mm aniline navy horsehide',
    origin: 'Himeji Tannery, Japan',
    condition: 'Hand-burnished archive sample',
    storyLine: 'Deep navy full-grain hide paired with plush slate-navy shearling collar and brushed steel zip.',
    summary:
      'Structured blouson flight jacket cut from vegetable-tanned midnight-navy horsehide. Heavy two-way brushed steel zip, double-entry bellows pockets, and dense wool-ribbed cuffs.',
    detailNote:
      'Full-grain navy finish develops subtle slate-blue highlights along elbows and pocket flaps with daily wear.',
    careNote: 'Wipe with dry cloth and condition annually with neutral wax balm.',
    image: 'assets/garment-flight.png',
    width: 825,
    height: 816,
    detailCrop: 'assets/swatch-seam.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    canvas: { x: -230, y: 385, rot: -5, w: 330 },
    measurements: [
      { size: 'S', chest: '56 cm', length: '63 cm', shoulder: '46 cm' },
      { size: 'M', chest: '59 cm', length: '65 cm', shoulder: '48 cm' },
      { size: 'L', chest: '62 cm', length: '67 cm', shoulder: '50 cm' },
      { size: 'XL', chest: '65 cm', length: '69 cm', shoulder: '52 cm' }
    ]
  },
  {
    id: 'lot-014-shell',
    lot: 'LOT-014',
    name: 'Cobalt Waxed Field Shell',
    titleLines: ['COBALT WAXED', 'FIELD SHELL'],
    batchLabel: 'BATCH 04',
    category: 'Outerwear',
    featured: true,
    featuredTheme: 'cobalt',
    sealText: '12 OZ DRY-WAXED COBALT',
    price: 340,
    era: 'Archive Batch 04',
    color: 'Archive Cobalt',
    fabric: '12 oz dry-waxed cotton ripstop',
    origin: 'Kurashiki, Okayama',
    condition: 'Deadstock archive sample',
    storyLine: 'Cut from 12 oz electric cobalt dry-waxed ripstop. Matte finish, blackened storm snaps.',
    summary:
      'Four-pocket hooded field shell cut with articulated elbow darts and matte blackened snaps. Dry wax finish repels coastal rain without sticky oil transfer and creases along the sleeves within the first month.',
    detailNote:
      'Storm placket lined with 8 oz indigo herringbone tape. Double-needle felled shoulder seams hold structure over heavyweight knitwear.',
    careNote: 'Sponge with cold water only. Re-proof lightly with dry wax bar after two winters.',
    image: 'assets/garment-shell.png',
    width: 720,
    height: 909,
    detailCrop: 'assets/swatch-waxed.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    canvas: { x: 315, y: 390, rot: 6, w: 320 },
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
    name: 'Glacier Carpenter Selvedge',
    titleLines: ['GLACIER', 'CARPENTER DENIM'],
    batchLabel: 'ARCHIVE LOT',
    category: 'Denim',
    featured: false,
    featuredTheme: 'paper',
    sealText: '14 OZ ICE-WASH UTILITY',
    price: 285,
    era: 'Archive Batch 03',
    color: 'Glacier Ice Wash',
    fabric: '14 oz shuttle selvedge cotton',
    origin: 'Kojima, Okayama',
    condition: 'Sun-rinsed archival sample',
    storyLine: 'Wide-leg carpenter cut with woven hammer loop, triple-needle outseam, and pale glacier fade.',
    summary:
      'Sun-washed wide carpenter edition cut from Japanese shuttle selvedge. Equipped with reinforced patch back pockets, canvas hammer loop, and clean cuff roping from day one.',
    detailNote:
      'Brushed nickel tack buttons and tonal ice-blue topstitching keep the pale wash balanced.',
    careNote: 'Cold machine wash inside out with mild soap. Line dry in shade.',
    image: 'assets/garment-ice-denim.png',
    width: 486,
    height: 764,
    detailCrop: 'assets/wear-y2.jpg',
    sizes: ['28', '30', '32', '34'],
    canvas: { x: 40, y: 810, rot: -10, w: 270 },
    measurements: [
      { size: '28', chest: '75 cm waist', length: '78 cm inseam', shoulder: '23 cm hem' },
      { size: '30', chest: '80 cm waist', length: '79 cm inseam', shoulder: '23.5 cm hem' },
      { size: '32', chest: '85 cm waist', length: '80 cm inseam', shoulder: '24 cm hem' },
      { size: '34', chest: '90 cm waist', length: '81 cm inseam', shoulder: '24.5 cm hem' }
    ]
  },
  {
    id: 'lot-035-chore',
    lot: 'LOT-035',
    name: 'French Indigo Moleskin Chore',
    titleLines: ['FRENCH INDIGO', 'MOLESKIN CHORE'],
    batchLabel: 'BATCH 03',
    category: 'Outerwear',
    featured: false,
    featuredTheme: 'paper',
    sealText: '420 GSM BRUSHED MOLESKIN',
    price: 310,
    era: 'Archive Batch 03',
    color: 'Royal Workwear Indigo',
    fabric: '420 gsm dense cotton moleskin',
    origin: 'Lyon Mill, France',
    condition: 'Unworn archive stock',
    storyLine: 'Boxy three-pocket atelier work coat woven in tightly sheared royal-indigo moleskin.',
    summary:
      'Classic European workwear chore jacket cut in dense 420 gsm brushed cotton moleskin. Features three deep mitered patch pockets, felled armhole seams, and matte navy corozo nut buttons.',
    detailNote:
      'Sheared cotton pile starts crisp like canvas and softens into a velvety sheen at the cuffs and lapels.',
    careNote: 'Cold gentle wash separately. Steam while damp to relax lapel crease.',
    image: 'assets/garment-chore.png',
    width: 850,
    height: 749,
    detailCrop: 'assets/swatch-selvedge.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    canvas: { x: -720, y: 340, rot: 9, w: 325 },
    measurements: [
      { size: 'S', chest: '55 cm', length: '69 cm', shoulder: '46 cm' },
      { size: 'M', chest: '58 cm', length: '71 cm', shoulder: '48 cm' },
      { size: 'L', chest: '61 cm', length: '73 cm', shoulder: '50 cm' },
      { size: 'XL', chest: '64 cm', length: '75 cm', shoulder: '52 cm' }
    ]
  },
  {
    id: 'lot-038-hoodie',
    lot: 'LOT-038',
    name: 'Mineral Slate 500gsm Hoodie',
    titleLines: ['MINERAL SLATE', '500GSM HOODIE'],
    batchLabel: 'BATCH 04',
    category: 'Jersey',
    featured: false,
    featuredTheme: 'paper',
    sealText: '500 GSM PIGMENT FLEECE',
    price: 185,
    era: 'Archive Batch 04',
    color: 'Mineral Slate Blue',
    fabric: '500 gsm loopback cotton fleece',
    origin: 'Wakayama, Japan',
    condition: 'Pigment dyed and stone rinsed',
    storyLine: 'Drop-shoulder boxy fleece with double-lined self-standing hood and faded slate seams.',
    summary:
      'Heavyweight 500 gsm loopback fleece hoodie dyed in mineral slate-blue pigment. Features a structured double-layer hood without drawstrings, wide ribbed hem, and kangaroo pocket.',
    detailNote:
      'Pigment wash settles into twin-needle coverstitching for immediate edge definition.',
    careNote: 'Wash cold inside out with like blues. Dry flat to keep boxy rib tension.',
    image: 'assets/garment-hoodie.png',
    width: 823,
    height: 884,
    detailCrop: 'assets/swatch-cotton.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    canvas: { x: 760, y: 330, rot: -6, w: 325 },
    measurements: [
      { size: 'S', chest: '60 cm', length: '65 cm', shoulder: '54 cm' },
      { size: 'M', chest: '63 cm', length: '67 cm', shoulder: '56 cm' },
      { size: 'L', chest: '66 cm', length: '69 cm', shoulder: '58 cm' },
      { size: 'XL', chest: '69 cm', length: '71 cm', shoulder: '60 cm' }
    ]
  },
  {
    id: 'lot-041-overshirt',
    lot: 'LOT-041',
    name: 'Glacier Sky Ripstop Overshirt',
    titleLines: ['GLACIER SKY', 'ZIP OVERSHIRT'],
    batchLabel: 'ARCHIVE LOT',
    category: 'Outerwear',
    featured: false,
    featuredTheme: 'paper',
    sealText: '8 OZ TECHNICAL RIPSTOP',
    price: 230,
    era: 'Archive Batch 03',
    color: 'Glacier Sky',
    fabric: '8 oz combed cotton ripstop',
    origin: 'Hamamatsu, Japan',
    condition: 'Small-batch archive sample',
    storyLine: 'Crisp pale sky-blue grid ripstop with twin bellowed chest pockets and concealed metal zip.',
    summary:
      'Architectural straight-hem overshirt built for transitional layering. Crisp micro-grid cotton ripstop resists tearing while staying cool over heavy tees or underneath a field shell.',
    detailNote:
      'Concealed brushed nickel front zip and mitred cuff plackets keep the front plane uncluttered.',
    careNote: 'Cold machine wash gentle cycle. Hang on wide hanger to dry crisp.',
    image: 'assets/garment-overshirt.png',
    width: 868,
    height: 744,
    detailCrop: 'assets/swatch-waxed.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    canvas: { x: -15, y: -495, rot: 4, w: 320 },
    measurements: [
      { size: 'S', chest: '56 cm', length: '68 cm', shoulder: '46 cm' },
      { size: 'M', chest: '59 cm', length: '70 cm', shoulder: '48 cm' },
      { size: 'L', chest: '62 cm', length: '72 cm', shoulder: '50 cm' },
      { size: 'XL', chest: '65 cm', length: '74 cm', shoulder: '52 cm' }
    ]
  }
];

export const STAGE_ANGLES: StageAngle[] = [
  {
    index: 0,
    code: '01 / WEAVE',
    title: 'Dry-waxed 12 oz cobalt ripstop',
    body: 'Woven tight enough to block coastal wind, then finished with dry paraffin rather than wet oil so the deep cobalt surface stays matte and breathable indoors.',
    spec: 'Kurashiki shuttle mill, 100% cotton base',
    transform: { rotateY: -18, rotateX: 6, rotateZ: -4, scale: 0.96, y: 10 }
  },
  {
    index: 1,
    code: '02 / HARDWARE',
    title: 'Blackened storm snaps',
    body: 'Every pocket flap and front baffle closes with stamped solid metal snaps finished in matte charcoal oxide so the hardware recedes cleanly into the cobalt canvas.',
    spec: 'Solid 15 mm ring-spring fasteners',
    transform: { rotateY: 4, rotateX: -5, rotateZ: 2, scale: 1.08, y: -6 }
  },
  {
    index: 2,
    code: '03 / SILHOUETTE',
    title: 'Gusseted shoulder mobility',
    body: 'Patterned with a boxy chest and one-piece underarm gusset so the jacket layers cleanly over 500 gsm slate fleece or 340 gsm loopwheel tees without pulling.',
    spec: 'Double-needle felled seams, bar-tacked stress points',
    transform: { rotateY: 20, rotateX: 8, rotateZ: 5, scale: 1.0, y: 4 }
  }
];

export const MATERIALS: MaterialDossier[] = [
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
    name: 'Cobalt Dry-Waxed Ripstop',
    short: '12 oz cobalt',
    image: 'assets/swatch-waxed.jpg',
    origin: 'Kurashiki, Okayama',
    weight: '12.0 oz / sq yd',
    detail:
      'High-density cobalt cotton infused with dry microcrystalline wax. Creases leave pale ice-blue chalk lines that soften whenever warmed by sun or body heat.',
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
    name: 'Reinforced Pocket Rivets',
    short: 'Burr-set hardware',
    image: 'assets/swatch-rivets.jpg',
    origin: 'Osaka Hardware Foundry',
    weight: 'Solid stamped alloy',
    detail:
      'Punched straight through pocket corners and hammered onto solid burrs. Stabilizes heavy raw denim stress points through years of daily carry.',
    care: 'No polish needed. Natural patina protects the underlying metal.'
  },
  {
    id: 'seam',
    name: 'Midnight Aniline Horsehide',
    short: '1.3 mm navy hide',
    image: 'assets/swatch-seam.jpg',
    origin: 'Himeji Tannery, Japan',
    weight: '1.3 mm full grain',
    detail:
      'Drum-dyed in deep midnight navy and finished with brushed steel two-way zippers. Natural grain tightens and molds across the shoulders over seasons of wear.',
    care: 'Wipe with dry cloth and condition annually with clear neutral balm.'
  }
];

export const TIMELINE_STEPS: TimelineStep[] = [
  {
    id: 'day-001',
    label: 'Day 001',
    shortTick: 'Day 001',
    headline: 'Crisp, rigid, and unshaped.',
    body: 'Fresh off the archive rack. The 14.5 oz raw indigo selvedge stands upright on its own and the cobalt canvas holds sharp factory fold lines across the pockets.',
    image: 'assets/wear-day1.jpg',
    alt: 'Close-up of fresh unwashed raw indigo denim waist and pocket rivet',
    tilt: -2.5
  },
  {
    id: 'month-06',
    label: 'Month 06',
    shortTick: 'Month 06',
    headline: 'Elbows and pockets learn your habits.',
    body: 'Dry cobalt wax settles into fine glacier chalk creases around the storm flaps and sleeves. The fabric relaxes across the shoulders while keeping its structured silhouette.',
    image: 'assets/wear-m6.jpg',
    alt: 'Close-up of electric cobalt dry-waxed field shell chest pockets and matte snaps',
    tilt: 1.8
  },
  {
    id: 'year-02',
    label: 'Year 02',
    shortTick: 'Year 02',
    headline: 'Cuffs rope and indigo opens to glacier sky.',
    body: 'Chain-stitched hems twist into diagonal roping ridges along the turned-up selvedge cuff. High-friction seams fade from midnight indigo into washed glacier blue.',
    image: 'assets/wear-y2.jpg',
    alt: 'Close-up of pale glacier ice-wash carpenter denim pocket, hammer loop, and selvedge cuff',
    tilt: -1.4
  },
  {
    id: 'year-05',
    label: 'Year 05',
    shortTick: 'Year 05',
    headline: 'Irreplaceable personal archive.',
    body: 'Heavy loopwheel cotton drapes like broken-in flannel, navy horsehide molds to your stride, and every repair stitch records where the garment has been.',
    image: 'assets/wear-y5.jpg',
    alt: 'Close-up of softened heavyweight ecru loopwheel cotton folds with tactile natural drape',
    tilt: 2.2
  }
];

export const INSPECTION_LOG: InspectionCheck[] = [
  {
    code: 'CHECK 01',
    title: 'Hide & Zip Alignment',
    note: 'Two-way steel teeth and midnight horsehide panels checked flat for even pull tension before boxing.',
    image: 'assets/swatch-seam.jpg',
    alt: 'Macro view of midnight navy leather grain and brushed steel zipper'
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
    title: 'Cobalt Wax Proofing',
    note: 'Dry paraffin coating verified across storm pockets and shoulder yokes for matte evenness.',
    image: 'assets/swatch-waxed.jpg',
    alt: 'Macro view of electric cobalt waxed field shell pocket and matte black snaps'
  },
  {
    code: 'CHECK 04',
    title: 'Collar Recovery',
    note: '340 gsm ribbed collars steamed and measured after test wash to confirm clean lay-flat recovery.',
    image: 'assets/swatch-cotton.jpg',
    alt: 'Macro view of heavy bound collar and woven label on ecru tee'
  }
];
