import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  experimental: {
    ppr: true,
    clientSegmentCache: true,
    // Keep visited/prefetched App Router payloads in the client cache so
    // switching between dashboard pages is instant instead of refetching on
    // every click (dynamic default is 0 seconds in Next 15).
    staleTimes: {
      dynamic: 300,
      static: 300,
    },
  }
};

export default nextConfig;
