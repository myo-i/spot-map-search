'use client';

import { MarkerClusterer, type Marker } from '@googlemaps/markerclusterer';
import { AdvancedMarker, useMap } from '@vis.gl/react-google-maps';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Spot } from '@/types/spot';

interface SpotMarkersProps {
  spots: Spot[];
  onSpotClick: (spot: Spot) => void;
}

/** スポットのマーカー群をクラスタリング付きで描画する */
export function SpotMarkers({ spots, onSpotClick }: SpotMarkersProps) {
  const map = useMap();
  const clustererRef = useRef<MarkerClusterer | null>(null);
  const [markers, setMarkers] = useState<Record<number, Marker>>({});

  useEffect(() => {
    if (!map) {
      return;
    }
    const clusterer = new MarkerClusterer({ map });
    clustererRef.current = clusterer;
    return () => {
      clusterer.clearMarkers();
      clustererRef.current = null;
    };
  }, [map]);

  // AdvancedMarkerが地図に直付けされた後(=マーカーstateが確定した後)に
  // クラスタラーへ登録し直すことで、描画の管理権をクラスタラーに引き取らせる
  useEffect(() => {
    const clusterer = clustererRef.current;
    if (!clusterer) {
      return;
    }
    clusterer.clearMarkers(true);
    clusterer.addMarkers(Object.values(markers));
  }, [markers]);

  const handleMarkerRef = useCallback((id: number, marker: Marker | null) => {
    setMarkers((prev) => {
      if (marker) {
        if (prev[id] === marker) {
          return prev;
        }
        return { ...prev, [id]: marker };
      }
      if (!(id in prev)) {
        return prev;
      }
      const rest = { ...prev };
      delete rest[id];
      return rest;
    });
  }, []);

  return (
    <>
      {spots.map((spot) => (
        <SpotMarker key={spot.id} spot={spot} onMarkerRef={handleMarkerRef} onClick={onSpotClick} />
      ))}
    </>
  );
}

interface SpotMarkerProps {
  spot: Spot;
  onMarkerRef: (id: number, marker: Marker | null) => void;
  onClick: (spot: Spot) => void;
}

function SpotMarker({ spot, onMarkerRef, onClick }: SpotMarkerProps) {
  // refコールバックをメモ化しないと、レンダーごとにref(null)→ref(marker)が呼び直され
  // setState→再レンダーの無限ループになる
  const markerRef = useCallback(
    (marker: google.maps.marker.AdvancedMarkerElement | null) => {
      onMarkerRef(spot.id, marker);
    },
    [spot.id, onMarkerRef],
  );

  const handleClick = useCallback(() => {
    onClick(spot);
  }, [onClick, spot]);

  return (
    <AdvancedMarker
      position={{ lat: spot.lat, lng: spot.lng }}
      title={spot.name}
      ref={markerRef}
      onClick={handleClick}
    />
  );
}
