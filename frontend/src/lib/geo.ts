import type { BoundsLiteral, LatLng } from '@/types/spot';

const EARTH_RADIUS_M = 6371000;

/** 2点間の概算距離 (メートル)。再検索ボタンのしきい値判定用 */
export function haversineDistance(a: LatLng, b: LatLng): number {
  const toRad = (deg: number): number => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h = sinLat * sinLat + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}

/** 経度180度線をまたぐviewportにも対応した包含判定 */
export function boundsContain(bounds: BoundsLiteral, point: LatLng): boolean {
  if (point.lat < bounds.south || point.lat > bounds.north) {
    return false;
  }
  if (bounds.west <= bounds.east) {
    return point.lng >= bounds.west && point.lng <= bounds.east;
  }
  return point.lng >= bounds.west || point.lng <= bounds.east;
}
