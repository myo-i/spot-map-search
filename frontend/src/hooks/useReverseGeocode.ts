'use client';

import { useEffect, useRef, useState } from 'react';
import { reverseGeocode } from '@/lib/api';
import type { LatLng } from '@/types/spot';

const DEBOUNCE_MS = 400;

interface UseReverseGeocodeResult {
  /** 取得済みの住所。取得失敗中も前回値を保持する */
  address: string | null;
  loading: boolean;
  error: boolean;
}

/** 地図中心の住所を、移動停止からデバウンス後に取得する */
export function useReverseGeocode(center: LatLng | null): UseReverseGeocodeResult {
  const [address, setAddress] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const requestIdRef = useRef(0);

  useEffect(() => {
    if (center === null) {
      return;
    }
    const requestId = ++requestIdRef.current;
    const timer = setTimeout(() => {
      setLoading(true);
      reverseGeocode(center)
        .then((result) => {
          if (requestId === requestIdRef.current) {
            // nullは住所が存在しない地点(海上等)。前回値を保持したままにする
            if (result !== null) {
              setAddress(result);
            }
            setError(false);
          }
        })
        .catch(() => {
          if (requestId === requestIdRef.current) {
            setError(true);
          }
        })
        .finally(() => {
          if (requestId === requestIdRef.current) {
            setLoading(false);
          }
        });
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [center]);

  return { address, loading, error };
}
