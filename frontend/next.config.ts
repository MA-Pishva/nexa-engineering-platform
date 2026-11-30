import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const isDev = process.env.NODE_ENV !== 'production';
const RAW_API_URL = process.env.NEXT_PUBLIC_API_URL || '';
const API_ORIGIN = RAW_API_URL.replace(/\/api\/?$/, '');

function patternFromOrigin(origin: string) {
  try {
    const u = new URL(origin);
    return {
      protocol: (u.protocol.replace(':', '') as 'http' | 'https'),
      hostname: u.hostname,
      ...(u.port ? { port: u.port } : {}),
      pathname: '/media/**',
    } as const;
  } catch {
    return null;
  }
}

const remotePatterns: NonNullable<NextConfig['images']>['remotePatterns'] = [
  { protocol: 'http', hostname: 'localhost', port: '8000', pathname: '/media/**' },
  { protocol: 'http', hostname: '127.0.0.1', port: '8000', pathname: '/media/**' },
  { protocol: 'http', hostname: 'host.docker.internal', port: '8000', pathname: '/media/**' },
];

const prodPattern = !isDev && API_ORIGIN ? patternFromOrigin(API_ORIGIN) : null;
if (prodPattern) remotePatterns.push(prodPattern);

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  output: 'standalone',

  images: {
    unoptimized: isDev,
    remotePatterns,
  },

  async rewrites() {
    return API_ORIGIN
      ? [{ source: '/api/:path*', destination: `${API_ORIGIN}/api/:path*` }]
      : [];
  },

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
      {
        source: '/_next/static/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/images/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
