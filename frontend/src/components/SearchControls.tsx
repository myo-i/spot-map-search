const MIN_RADIUS_KM = 1;
const MAX_RADIUS_KM = 50;

interface SearchControlsProps {
  radiusKm: number;
  onRadiusChange: (radiusKm: number) => void;
  onSearch: () => void;
  onClear: () => void;
  isSearchMode: boolean;
  searching: boolean;
}

/** 半径スライダーと「この地点で検索」「クリア」ボタン */
export function SearchControls({
  radiusKm,
  onRadiusChange,
  onSearch,
  onClear,
  isSearchMode,
  searching,
}: SearchControlsProps) {
  return (
    <div className="absolute bottom-5 left-1/2 flex w-[92%] max-w-md -translate-x-1/2 flex-col gap-2 rounded-xl bg-white/95 p-3 shadow-lg">
      <label className="flex items-center gap-3 text-sm text-gray-700">
        <span className="shrink-0">
          半径 <span className="inline-block w-10 text-right font-semibold">{radiusKm}km</span>
        </span>
        <input
          type="range"
          min={MIN_RADIUS_KM}
          max={MAX_RADIUS_KM}
          step={1}
          value={radiusKm}
          onChange={(event) => onRadiusChange(Number(event.target.value))}
          className="w-full accent-blue-600"
        />
      </label>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onSearch}
          disabled={searching}
          className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {searching ? '検索中…' : 'この地点で検索'}
        </button>
        {isSearchMode && (
          <button
            type="button"
            onClick={onClear}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            クリア
          </button>
        )}
      </div>
    </div>
  );
}
