'use client';

import { useCallback, useRef, useState } from 'react';
import { searchSpots } from '@/lib/api';
import type { LatLng, SpotWithDistance } from '@/types/spot';

export interface SearchState {
  center: LatLng;
  radiusMeters: number;
  spots: SpotWithDistance[];
}

interface UseRadiusSearchResult {
  search: SearchState | null;
  loading: boolean;
  error: boolean;
  executeSearch: (center: LatLng, radiusMeters: number) => void;
  clearSearch: () => void;
}

/** 半径検索モードの状態と実行を管理する */
export function useRadiusSearch(): UseRadiusSearchResult {
  const [search, setSearch] = useState<SearchState | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  // 古いリクエストの結果が後着して新しい結果を上書きするのを防ぐ
  const requestIdRef = useRef(0);

  const executeSearch = useCallback((center: LatLng, radiusMeters: number) => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(false);
    // 0件時に前回の結果を保持しない仕様のため、検索開始時点で円だけ先に更新する
    setSearch({ center, radiusMeters, spots: [] });
    searchSpots(center, radiusMeters)
      .then((spots) => {
        if (requestId === requestIdRef.current) {
          setSearch({ center, radiusMeters, spots });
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
  }, []);

  const clearSearch = useCallback(() => {
    requestIdRef.current += 1;
    setSearch(null);
    setLoading(false);
    setError(false);
  }, []);

  return { search, loading, error, executeSearch, clearSearch };
}
