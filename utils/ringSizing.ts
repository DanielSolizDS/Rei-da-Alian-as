export interface RingSizeEntry {
  aroBR: number;
  circumferenceMm: number;
  diameterMm: number;
}

export const BRAZILIAN_RING_SIZES: RingSizeEntry[] = [
  { aroBR: 10, circumferenceMm: 50.0, diameterMm: 15.9 },
  { aroBR: 11, circumferenceMm: 51.0, diameterMm: 16.2 },
  { aroBR: 12, circumferenceMm: 52.0, diameterMm: 16.5 },
  { aroBR: 13, circumferenceMm: 53.0, diameterMm: 16.9 },
  { aroBR: 14, circumferenceMm: 54.0, diameterMm: 17.2 },
  { aroBR: 15, circumferenceMm: 55.0, diameterMm: 17.5 },
  { aroBR: 16, circumferenceMm: 56.0, diameterMm: 17.8 },
  { aroBR: 17, circumferenceMm: 57.0, diameterMm: 18.1 },
  { aroBR: 18, circumferenceMm: 58.0, diameterMm: 18.5 },
  { aroBR: 19, circumferenceMm: 59.0, diameterMm: 18.8 },
  { aroBR: 20, circumferenceMm: 60.0, diameterMm: 19.1 },
  { aroBR: 21, circumferenceMm: 61.0, diameterMm: 19.4 },
  { aroBR: 22, circumferenceMm: 62.0, diameterMm: 19.7 },
  { aroBR: 23, circumferenceMm: 63.0, diameterMm: 20.1 },
  { aroBR: 24, circumferenceMm: 64.0, diameterMm: 20.4 },
  { aroBR: 25, circumferenceMm: 65.0, diameterMm: 20.7 },
  { aroBR: 26, circumferenceMm: 66.0, diameterMm: 21.0 },
  { aroBR: 27, circumferenceMm: 67.0, diameterMm: 21.3 },
  { aroBR: 28, circumferenceMm: 68.0, diameterMm: 21.6 },
  { aroBR: 29, circumferenceMm: 69.0, diameterMm: 22.0 },
  { aroBR: 30, circumferenceMm: 70.0, diameterMm: 22.3 },
  { aroBR: 31, circumferenceMm: 71.0, diameterMm: 22.6 },
  { aroBR: 32, circumferenceMm: 72.0, diameterMm: 22.9 },
  { aroBR: 33, circumferenceMm: 73.0, diameterMm: 23.2 },
  { aroBR: 34, circumferenceMm: 74.0, diameterMm: 23.5 },
  { aroBR: 35, circumferenceMm: 75.0, diameterMm: 23.9 },
];

export function findRingSizeByCircumference(mm: number): RingSizeEntry | null {
  if (Number.isNaN(mm) || mm < 48 || mm > 77) return null;
  let closest = BRAZILIAN_RING_SIZES[0];
  let minDiff = Math.abs(mm - closest.circumferenceMm);
  for (const entry of BRAZILIAN_RING_SIZES) {
    const diff = Math.abs(mm - entry.circumferenceMm);
    if (diff < minDiff) {
      closest = entry;
      minDiff = diff;
    }
  }
  return closest;
}

export function findRingSizeByDiameter(mm: number): RingSizeEntry | null {
  if (Number.isNaN(mm) || mm < 15 || mm > 25) return null;
  let closest = BRAZILIAN_RING_SIZES[0];
  let minDiff = Math.abs(mm - closest.diameterMm);
  for (const entry of BRAZILIAN_RING_SIZES) {
    const diff = Math.abs(mm - entry.diameterMm);
    if (diff < minDiff) {
      closest = entry;
      minDiff = diff;
    }
  }
  return closest;
}
