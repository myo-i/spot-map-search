/** 地図中央に固定表示する十字マーク。「次の検索候補地点」を示す */
export function CenterCrosshair() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
    >
      <svg width="36" height="36" viewBox="0 0 36 36">
        <line x1="18" y1="4" x2="18" y2="14" stroke="#dc2626" strokeWidth="2" />
        <line x1="18" y1="22" x2="18" y2="32" stroke="#dc2626" strokeWidth="2" />
        <line x1="4" y1="18" x2="14" y2="18" stroke="#dc2626" strokeWidth="2" />
        <line x1="22" y1="18" x2="32" y2="18" stroke="#dc2626" strokeWidth="2" />
        <circle cx="18" cy="18" r="2.5" fill="#dc2626" />
      </svg>
    </div>
  );
}
