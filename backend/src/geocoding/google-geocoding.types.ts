export interface GoogleGeocodingResult {
  formatted_address: string;
  types: string[];
}

export interface GoogleGeocodingResponse {
  status: string;
  results: GoogleGeocodingResult[];
  error_message?: string;
}

// 外部APIレスポンスは unknown で受け、型ガードで絞り込んでから内側に渡す
export function isGoogleGeocodingResponse(value: unknown): value is GoogleGeocodingResponse {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  if (typeof candidate.status !== 'string' || !Array.isArray(candidate.results)) {
    return false;
  }
  return candidate.results.every((result) => {
    if (typeof result !== 'object' || result === null) {
      return false;
    }
    const record = result as Record<string, unknown>;
    return (
      typeof record.formatted_address === 'string' &&
      Array.isArray(record.types) &&
      record.types.every((type) => typeof type === 'string')
    );
  });
}
