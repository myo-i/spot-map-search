export interface SpotResponse {
  id: number;
  name: string;
  category: string;
  lat: number;
  lng: number;
  address: string;
}

export interface SpotWithDistanceResponse extends SpotResponse {
  /** 検索中心からの距離 (メートル・整数) */
  distance: number;
}

export interface SpotsListResponse {
  spots: SpotResponse[];
}

export interface SpotsSearchResponse {
  spots: SpotWithDistanceResponse[];
  total: number;
}
