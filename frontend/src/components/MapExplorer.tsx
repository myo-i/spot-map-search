'use client';

import {
  APILoadingStatus,
  Map,
  useApiLoadingStatus,
  useMap,
  type MapEvent,
} from '@vis.gl/react-google-maps';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAllSpots } from '@/hooks/useAllSpots';
import { useInitialLocation, JAPAN_CENTER, JAPAN_ZOOM } from '@/hooks/useInitialLocation';
import { useRadiusSearch } from '@/hooks/useRadiusSearch';
import { useReverseGeocode } from '@/hooks/useReverseGeocode';
import { boundsContain, haversineDistance } from '@/lib/geo';
import type { BoundsLiteral, LatLng, Spot } from '@/types/spot';
import { AddressBar } from './AddressBar';
import { CenterCrosshair } from './CenterCrosshair';
import { SearchCircle } from './SearchCircle';
import { SearchControls } from './SearchControls';
import { SpotList } from './SpotList';
import { SpotMarkers } from './SpotMarkers';

// AdvancedMarker(クラスタリングに必要)を使うためにmapIdが必須
const MAP_ID = 'DEMO_MAP_ID';
const DEFAULT_RADIUS_KM = 3;
// 検索中心からこの割合(半径比)以上離れたら「このエリアで再検索」を出す
const RESEARCH_THRESHOLD_RATIO = 0.25;

export function MapExplorer() {
  const map = useMap();
  const loadingStatus = useApiLoadingStatus();
  const initialLocation = useInitialLocation();

  const [mapCenter, setMapCenter] = useState<LatLng | null>(null);
  const [mapBounds, setMapBounds] = useState<BoundsLiteral | null>(null);
  const [radiusKm, setRadiusKm] = useState(DEFAULT_RADIUS_KM);
  const [selectedSpotId, setSelectedSpotId] = useState<number | null>(null);

  const allSpots = useAllSpots();
  const {
    search,
    loading: searchLoading,
    error: searchError,
    executeSearch,
    clearSearch,
  } = useRadiusSearch();
  const address = useReverseGeocode(mapCenter);

  // 現在地が取れたらそこへ移動する(拒否・失敗時は日本全体ビューのまま)
  useEffect(() => {
    if (map && initialLocation) {
      map.panTo(initialLocation.center);
      map.setZoom(initialLocation.zoom);
    }
  }, [map, initialLocation]);

  const handleIdle = useCallback((event: MapEvent) => {
    const center = event.map.getCenter();
    const bounds = event.map.getBounds();
    if (center) {
      setMapCenter({ lat: center.lat(), lng: center.lng() });
    }
    if (bounds) {
      setMapBounds(bounds.toJSON());
    }
  }, []);

  // idle待ちのstateではなく地図から直接読むことで、パン直後でも「今の中心」で検索する
  const handleSearch = useCallback(() => {
    const center = map?.getCenter();
    if (center) {
      setSelectedSpotId(null);
      executeSearch({ lat: center.lat(), lng: center.lng() }, radiusKm * 1000);
    }
  }, [map, radiusKm, executeSearch]);

  const handleClear = useCallback(() => {
    setSelectedSpotId(null);
    clearSearch();
  }, [clearSearch]);

  // マーカー・リストどちらから選択しても、中心をスポットに揃えて双方を同期する
  const handleSpotSelect = useCallback(
    (spot: Spot) => {
      setSelectedSpotId(spot.id);
      map?.panTo({ lat: spot.lat, lng: spot.lng });
    },
    [map],
  );

  const handleRetrySearch = useCallback(() => {
    if (search) {
      executeSearch(search.center, search.radiusMeters);
    }
  }, [search, executeSearch]);

  const isSearchMode = search !== null;

  // ブラウズモードのリストは地図の表示範囲内のスポットに絞る(API呼び出しなし)
  const visibleBrowseSpots = useMemo<Spot[]>(() => {
    if (mapBounds === null) {
      return allSpots.spots;
    }
    return allSpots.spots.filter((spot) => boundsContain(mapBounds, spot));
  }, [allSpots.spots, mapBounds]);

  const showResearchButton =
    isSearchMode &&
    !searchLoading &&
    mapCenter !== null &&
    haversineDistance(mapCenter, search.center) >= search.radiusMeters * RESEARCH_THRESHOLD_RATIO;

  const markerSpots = isSearchMode ? search.spots : allSpots.spots;

  if (
    loadingStatus === APILoadingStatus.FAILED ||
    loadingStatus === APILoadingStatus.AUTH_FAILURE
  ) {
    return (
      <div className="flex h-dvh items-center justify-center p-8">
        <p className="text-center text-red-600">
          地図を読み込めませんでした。
          <br />
          APIキーの設定を確認してください。
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-dvh flex-col md:flex-row">
      <div className="relative min-h-0 flex-1 md:h-full">
        <Map
          mapId={MAP_ID}
          defaultCenter={JAPAN_CENTER}
          defaultZoom={JAPAN_ZOOM}
          gestureHandling="greedy"
          disableDefaultUI={false}
          streetViewControl={false}
          mapTypeControl={false}
          fullscreenControl={false}
          onIdle={handleIdle}
          className="h-full w-full"
        >
          <SpotMarkers spots={markerSpots} onSpotClick={handleSpotSelect} />
          {search && <SearchCircle center={search.center} radiusMeters={search.radiusMeters} />}
        </Map>

        <CenterCrosshair />
        <AddressBar address={address.address} loading={address.loading} error={address.error} />
        {showResearchButton && (
          <button
            type="button"
            onClick={handleSearch}
            className="absolute top-16 left-1/2 -translate-x-1/2 rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-lg hover:bg-blue-700"
          >
            このエリアで再検索
          </button>
        )}
        <SearchControls
          radiusKm={radiusKm}
          onRadiusChange={setRadiusKm}
          onSearch={handleSearch}
          onClear={handleClear}
          isSearchMode={isSearchMode}
          searching={searchLoading}
        />
      </div>

      <aside className="h-2/5 shrink-0 border-t border-gray-200 bg-white md:h-full md:w-96 md:border-t-0 md:border-l">
        <SpotList
          isSearchMode={isSearchMode}
          browseSpots={visibleBrowseSpots}
          browseLoading={allSpots.loading}
          browseError={allSpots.error}
          onBrowseRetry={allSpots.reload}
          searchSpots={search?.spots ?? []}
          searchLoading={searchLoading}
          searchError={searchError}
          onSearchRetry={handleRetrySearch}
          selectedSpotId={selectedSpotId}
          onSpotClick={handleSpotSelect}
        />
      </aside>
    </div>
  );
}
