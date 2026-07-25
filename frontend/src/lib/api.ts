import type { LatLng, Spot, SpotWithDistance } from '@/types/spot';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api';
// バックエンド無応答時にスピナーが回り続けるのを防ぐ(タイムアウトなしのHTTPクライアントを作らない)
const FETCH_TIMEOUT_MS = 10_000;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly statusCode: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function fetchJson(path: string, params: Record<string, string>): Promise<unknown> {
  const url = new URL(`${API_BASE_URL}${path}`);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  const response = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
  if (!response.ok) {
    throw new ApiError(`APIリクエストに失敗しました (${response.status})`, response.status);
  }
  return response.json() as Promise<unknown>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isSpot(value: unknown): value is Spot {
  return (
    isRecord(value) &&
    typeof value.id === 'number' &&
    typeof value.name === 'string' &&
    typeof value.category === 'string' &&
    typeof value.lat === 'number' &&
    typeof value.lng === 'number' &&
    typeof value.address === 'string'
  );
}

function isSpotWithDistance(value: unknown): value is SpotWithDistance {
  return isRecord(value) && typeof value.distance === 'number' && isSpot(value);
}

export async function fetchAllSpots(): Promise<Spot[]> {
  const body = await fetchJson('/spots', {});
  if (!isRecord(body) || !Array.isArray(body.spots) || !body.spots.every(isSpot)) {
    throw new ApiError('スポット一覧のレスポンス形式が不正です', 500);
  }
  return body.spots;
}

export async function searchSpots(
  center: LatLng,
  radiusMeters: number,
): Promise<SpotWithDistance[]> {
  const body = await fetchJson('/spots/search', {
    lat: String(center.lat),
    lng: String(center.lng),
    radius: String(radiusMeters),
  });
  if (!isRecord(body) || !Array.isArray(body.spots) || !body.spots.every(isSpotWithDistance)) {
    throw new ApiError('検索レスポンスの形式が不正です', 500);
  }
  return body.spots;
}

export async function reverseGeocode(center: LatLng): Promise<string | null> {
  const body = await fetchJson('/geocode/reverse', {
    lat: String(center.lat),
    lng: String(center.lng),
  });
  if (!isRecord(body) || (body.address !== null && typeof body.address !== 'string')) {
    throw new ApiError('住所レスポンスの形式が不正です', 500);
  }
  return body.address;
}
