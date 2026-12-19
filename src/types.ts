export type GarmentCategory = 'Outerwear' | 'Denim' | 'Jersey';
export type FilterCategory = 'All' | GarmentCategory;

export interface GarmentMeasurement {
  size: string;
  chest: string;
  length: string;
  shoulder: string;
}

export interface CanvasPlacement {
  x: number;
  y: number;
  rot: number;
  w: number;
}

export interface Garment {
  id: string;
  lot: string;
  name: string;
  titleLines: [string, string];
  batchLabel: string;
  category: GarmentCategory;
  featured: boolean;
  featuredTheme: 'cobalt' | 'paper';
  sealText: string;
  price: number;
  era: string;
  color: string;
  fabric: string;
  origin: string;
  condition: string;
  storyLine: string;
  summary: string;
  detailNote: string;
  careNote: string;
  image: string;
  width: number;
  height: number;
  detailCrop: string;
  sizes: string[];
  canvas: CanvasPlacement;
  measurements: GarmentMeasurement[];
}

export interface StageAngle {
  index: number;
  code: string;
  title: string;
  body: string;
  spec: string;
  transform: {
    rotateY: number;
    rotateX: number;
    rotateZ: number;
    scale: number;
    y: number;
  };
}

export interface MaterialDossier {
  id: string;
  name: string;
  short: string;
  image: string;
  origin: string;
  weight: string;
  detail: string;
  care: string;
}

export interface TimelineStep {
  id: string;
  label: string;
  shortTick: string;
  headline: string;
  body: string;
  image: string;
  alt: string;
  tilt: number;
}

export interface InspectionCheck {
  code: string;
  title: string;
  note: string;
  image: string;
  alt: string;
}

export interface CartEntry {
  garmentId: string;
  size: string;
  qty: number;
}

export interface ReservationConfirmation {
  email: string;
  city: string;
  ref: string;
}
