export interface Spot {
  id: number;
  name: string;
  category: string;
  lat: number;
  lng: number;
  address: string;
}

export interface SpotWithDistance extends Spot {
  /** 検索中心からの距離 (メートル) */
  distance: number;
}

export interface LatLng {
  lat: number;
  lng: number;
}

export interface BoundsLiteral {
  north: number;
  south: number;
  east: number;
  west: number;
}
