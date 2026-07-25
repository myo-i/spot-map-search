'use client';

import { useCallback, useEffect, useState } from 'react';
import { fetchAllSpots } from '@/lib/api';
import type { Spot } from '@/types/spot';

interface UseAllSpotsResult {
  spots: Spot[];
  loading: boolean;
  error: boolean;
  reload: () => void;
}

/** ブラウズモード用の全件取得 */
export function useAllSpots(): UseAllSpotsResult {
  const [spots, setSpots] = useState<Spot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(false);
    fetchAllSpots()
      .then((result) => {
        if (!cancelled) {
          setSpots(result);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError(true);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  return { spots, loading, error, reload };
}
