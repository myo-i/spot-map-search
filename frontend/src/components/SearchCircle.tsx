'use client';

import { useMap } from '@vis.gl/react-google-maps';
import { useEffect, useRef } from 'react';
import type { LatLng } from '@/types/spot';

interface SearchCircleProps {
  center: LatLng;
  radiusMeters: number;
}

/** 検索実行時の中心点に固定された半径円。地図を動かしても追従しない */
export function SearchCircle({ center, radiusMeters }: SearchCircleProps) {
  const map = useMap();
  const circleRef = useRef<google.maps.Circle | null>(null);

  useEffect(() => {
    if (!map) {
      return;
    }
    circleRef.current ??= new google.maps.Circle({
      strokeColor: '#2563eb',
      strokeOpacity: 0.8,
      strokeWeight: 2,
      fillColor: '#3b82f6',
      fillOpacity: 0.12,
      clickable: false,
    });
    const circle = circleRef.current;
    circle.setOptions({ map, center, radius: radiusMeters });
    return () => {
      circle.setMap(null);
    };
  }, [map, center, radiusMeters]);

  return null;
}
