import type * as GeoJSON from 'geojson';

/** A position from the phone's GPS (degrees, accuracy in metres). */
export type GpsFix = { lon: number; lat: number; accuracy: number };

/** Fixes worse than this are ignored: in a forest a phone often reports 30–100 m while it searches for satellites. */
export const MAX_ACCURACY_M = 20;
/** Minimum distance between recorded corners while walking, so standing still does not pile up points. */
export const MIN_STEP_M = 8;

/** Distance in metres between two lon/lat positions (haversine). */
export function distanceM(a: GeoJSON.Position, b: GeoJSON.Position): number {
  const rad = Math.PI / 180;
  const [lon1 = 0, lat1 = 0] = a;
  const [lon2 = 0, lat2 = 0] = b;
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * 6_371_000 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export type FixVerdict = 'add' | 'inaccurate' | 'tooClose';

/** Whether a fix taken while walking the boundary becomes a new corner. */
export function judgeFix(vertices: readonly GeoJSON.Position[], fix: GpsFix, opts: { maxAccuracy?: number; minStep?: number } = {}): FixVerdict {
  if (!Number.isFinite(fix.lon) || !Number.isFinite(fix.lat) || !(fix.accuracy <= (opts.maxAccuracy ?? MAX_ACCURACY_M))) return 'inaccurate';
  const last = vertices.at(-1);
  if (last && distanceM(last, [fix.lon, fix.lat]) < (opts.minStep ?? MIN_STEP_M)) return 'tooClose';
  return 'add';
}
