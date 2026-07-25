'use client';

import { APIProvider } from '@vis.gl/react-google-maps';
import { MapExplorer } from './MapExplorer';

const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

export function MapApp() {
  if (!apiKey) {
    return (
      <div className="flex h-dvh items-center justify-center p-8">
        <p className="text-center text-red-600">
          地図を読み込めませんでした。
          <br />
          NEXT_PUBLIC_GOOGLE_MAPS_API_KEY が設定されていません。
        </p>
      </div>
    );
  }
  return (
    <APIProvider apiKey={apiKey} language="ja" region="JP">
      <MapExplorer />
    </APIProvider>
  );
}
