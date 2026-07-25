interface AddressBarProps {
  address: string | null;
  loading: boolean;
  error: boolean;
}

/** 地図中心の住所を常時表示するバー。取得中も前回の住所を出し続ける */
export function AddressBar({ address, loading, error }: AddressBarProps) {
  return (
    <div className="absolute top-3 left-1/2 flex max-w-[90%] -translate-x-1/2 items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-sm shadow-md">
      <span aria-hidden className="text-red-600">
        📍
      </span>
      <span className="truncate text-gray-800">{address ?? '住所を取得しています…'}</span>
      {loading && (
        <span
          aria-label="住所を取得中"
          className="size-3.5 shrink-0 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600"
        />
      )}
      {error && !loading && (
        <span className="shrink-0 text-xs text-red-500">住所を取得できませんでした</span>
      )}
    </div>
  );
}
