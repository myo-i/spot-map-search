import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  eslint: {
    // ESLint 9 (flat config) はnext buildのプラグイン検出と相性が悪いため、
    // lintは `npm run lint` で独立実行する
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
