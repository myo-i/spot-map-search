'use client';

import { useEffect, useRef } from 'react';
import type { Spot, SpotWithDistance } from '@/types/spot';

interface SpotListProps {
  isSearchMode: boolean;
  browseSpots: Spot[];
  browseLoading: boolean;
  browseError: boolean;
  onBrowseRetry: () => void;
  searchSpots: SpotWithDistance[];
  searchLoading: boolean;
  searchError: boolean;
  onSearchRetry: () => void;
  selectedSpotId: number | null;
  onSpotClick: (spot: Spot) => void;
}

function formatDistance(distanceMeters: number): string {
  return `${(distanceMeters / 1000).toFixed(1)}km`;
}

/** 地図と連動するスポット一覧 */
export function SpotList({
  isSearchMode,
  browseSpots,
  browseLoading,
  browseError,
  onBrowseRetry,
  searchSpots,
  searchLoading,
  searchError,
  onSearchRetry,
  selectedSpotId,
  onSpotClick,
}: SpotListProps) {
  const loading = isSearchMode ? searchLoading : browseLoading;
  const error = isSearchMode ? searchError : browseError;
  const spots: (Spot | SpotWithDistance)[] = isSearchMode ? searchSpots : browseSpots;

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-gray-200 px-4 py-3">
        <h1 className="text-base font-bold text-gray-900">
          {isSearchMode ? '検索結果' : '表示中のスポット'}
        </h1>
        {!loading && !error && <p className="text-xs text-gray-500">{spots.length}件</p>}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {loading && (
          <div className="flex items-center justify-center gap-2 p-8 text-sm text-gray-500">
            <span className="size-4 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600" />
            読み込み中…
          </div>
        )}

        {!loading && error && (
          <div className="flex flex-col items-center gap-3 p-8 text-center">
            <p className="text-sm text-red-600">
              {isSearchMode ? '検索に失敗しました。' : 'スポット一覧の取得に失敗しました。'}
            </p>
            <button
              type="button"
              onClick={isSearchMode ? onSearchRetry : onBrowseRetry}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              再試行
            </button>
          </div>
        )}

        {!loading && !error && spots.length === 0 && (
          <p className="p-8 text-center text-sm text-gray-500">
            {isSearchMode
              ? 'この範囲にスポットが見つかりませんでした。半径を広げてお試しください'
              : '表示範囲内にスポットがありません。地図を動かしてみてください'}
          </p>
        )}

        {!loading && !error && (
          <ul className="divide-y divide-gray-100">
            {spots.map((spot) => (
              <SpotListItem
                key={spot.id}
                spot={spot}
                isSelected={spot.id === selectedSpotId}
                onClick={onSpotClick}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

interface SpotListItemProps {
  spot: Spot | SpotWithDistance;
  isSelected: boolean;
  onClick: (spot: Spot) => void;
}

function SpotListItem({ spot, isSelected, onClick }: SpotListItemProps) {
  const itemRef = useRef<HTMLLIElement>(null);

  // マーカークリックで選択された行が画面外にあるケースに備えて自動スクロールする
  useEffect(() => {
    if (isSelected) {
      itemRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [isSelected]);

  return (
    <li ref={itemRef}>
      <button
        type="button"
        onClick={() => onClick(spot)}
        aria-current={isSelected}
        className={`w-full px-4 py-3 text-left ${
          isSelected ? 'bg-blue-100' : 'hover:bg-blue-50'
        }`}
      >
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-medium text-gray-900">{spot.name}</span>
          {'distance' in spot && (
            <span className="shrink-0 text-xs font-semibold text-blue-600">
              {formatDistance(spot.distance)}
            </span>
          )}
        </div>
        <p className="mt-0.5 text-xs text-gray-500">
          <span className="mr-2 inline-block rounded bg-gray-100 px-1.5 py-0.5 text-gray-600">
            {spot.category}
          </span>
          {spot.address}
        </p>
      </button>
    </li>
  );
}
