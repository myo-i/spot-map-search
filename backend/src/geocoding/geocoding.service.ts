import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { HttpException, HttpStatus, Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Cache } from 'cache-manager';
import { isGoogleGeocodingResponse } from './google-geocoding.types';

export interface ReverseGeocodeResponse {
  address: string | null;
  cached: boolean;
}

const GOOGLE_GEOCODE_ENDPOINT = 'https://maps.googleapis.com/maps/api/geocode/json';
// 外部APIの遅延に自サーバーのリクエストを道連れにさせないための上限
const GOOGLE_TIMEOUT_MS = 5000;
// 「この地点に住所はない」(ZERO_RESULTS) を表すキャッシュ値。住所と同じ不変の事実なので
// キャッシュ対象とし、海上格子への再問い合わせ課金を防ぐ。一時障害(502)はキャッシュしない
const NO_ADDRESS_SENTINEL = '__NO_ADDRESS__';

@Injectable()
export class GeocodingService {
  private readonly logger = new Logger(GeocodingService.name);
  private readonly apiKey: string;

  constructor(
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
    config: ConfigService,
  ) {
    this.apiKey = config.getOrThrow<string>('GOOGLE_GEOCODING_API_KEY');
  }

  async reverseGeocode(lat: number, lng: number): Promise<ReverseGeocodeResponse> {
    // 小数第3位(約100m格子)に丸めて呼び出しをまとめ、Google APIの課金を抑える
    const roundedLat = lat.toFixed(3);
    const roundedLng = lng.toFixed(3);
    const cacheKey = `geocode:${roundedLat},${roundedLng}`;

    const cachedAddress = await this.cache.get<string>(cacheKey);
    if (cachedAddress !== undefined && cachedAddress !== null) {
      this.logger.debug(`cache hit: ${cacheKey}`);
      return {
        address: cachedAddress === NO_ADDRESS_SENTINEL ? null : cachedAddress,
        cached: true,
      };
    }
    this.logger.debug(`cache miss: ${cacheKey}`);

    // 失敗(502)は例外でここに到達しないため、キャッシュに固定化されるのは正常な回答のみ
    const address = await this.fetchAddress(roundedLat, roundedLng);
    await this.cache.set(cacheKey, address ?? NO_ADDRESS_SENTINEL);
    return { address, cached: false };
  }

  private async fetchAddress(lat: string, lng: string): Promise<string | null> {
    const url = new URL(GOOGLE_GEOCODE_ENDPOINT);
    url.searchParams.set('latlng', `${lat},${lng}`);
    url.searchParams.set('language', 'ja');
    url.searchParams.set('key', this.apiKey);

    let body: unknown;
    try {
      this.logger.debug('calling Google Geocoding API');
      const response = await fetch(url, { signal: AbortSignal.timeout(GOOGLE_TIMEOUT_MS) });
      if (!response.ok) {
        throw new Error(`Google Geocoding API returned HTTP ${response.status}`);
      }
      body = await response.json();
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      this.logger.error(`Google Geocoding API failed: ${reason}`);
      throw this.badGateway();
    }

    if (!isGoogleGeocodingResponse(body)) {
      this.logger.error('Google Geocoding API returned an unexpected payload');
      throw this.badGateway();
    }
    if (body.status === 'ZERO_RESULTS') {
      // 海上など住所が存在しない地点。エラーではないので200で返す
      return null;
    }
    if (body.status !== 'OK' || body.results.length === 0) {
      this.logger.error(`Google Geocoding API status: ${body.status}`);
      throw this.badGateway();
    }

    // 先頭がPlus Code (例: "G222+22 日本、長野県長野市") のことがあるため、通常の住所を優先する。
    // 海上などではPlus Codeのみが返ることがあり、生のPlus Codeは住所として意味を成さないため
    // 「住所なし」と同義に扱う
    const preferred = body.results.find((result) => !result.types.includes('plus_code'));
    if (preferred === undefined) {
      return null;
    }
    return this.toDisplayAddress(preferred.formatted_address);
  }

  // "日本、〒100-0005 東京都千代田区丸の内1丁目" → "東京都千代田区丸の内1丁目"
  private toDisplayAddress(formattedAddress: string): string {
    return formattedAddress
      .replace(/^日本[、,]?\s*/u, '')
      .replace(/〒?\d{3}-?\d{4}\s*/u, '')
      .trim();
  }

  private badGateway(): HttpException {
    return new HttpException(
      {
        statusCode: HttpStatus.BAD_GATEWAY,
        message: '住所の取得に失敗しました',
        error: 'Bad Gateway',
        address: null,
      },
      HttpStatus.BAD_GATEWAY,
    );
  }
}
