'use client';

import { useEffect, useState } from 'react';
import type { LatLng } from '@/types/spot';

// 日本全体が見えるフォールバックビュー
export const JAPAN_CENTER: LatLng = { lat: 36.5, lng: 138.0 };
export const JAPAN_ZOOM = 5;
export const CURRENT_LOCATION_ZOOM = 12;

const GEOLOCATION_TIMEOUT_MS = 5000;

interface InitialLocation {
  center: LatLng;
  zoom: number;
}

/**
 * 起動時に現在地取得を試みる。
 * 許可されたら現在地、拒否/失敗/タイムアウト時はnullのまま(日本全体ビューを維持)
 */
export function useInitialLocation(): InitialLocation | null {
  const [location, setLocation] = useState<InitialLocation | null>(null);

  useEffect(() => {
    if (!('geolocation' in navigator)) {
      return;
    }
    let cancelled = false;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (!cancelled) {
          setLocation({
            center: { lat: position.coords.latitude, lng: position.coords.longitude },
            zoom: CURRENT_LOCATION_ZOOM,
          });
        }
      },
      () => {
        // 拒否・失敗時はフォールバックビューのまま
      },
      { timeout: GEOLOCATION_TIMEOUT_MS },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  return location;
}
