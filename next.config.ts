import type { NextConfig } from 'next';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : '*.supabase.co';

// React's dev tooling needs eval; production doesn't.
const scriptSrc = [
  "'self'",
  ...(process.env.NODE_ENV === 'development' ? ["'unsafe-eval'"] : []),
  "'unsafe-inline'",
  '*.vercel-insights.com',
  'va.vercel-scripts.com',
].join(' ');

const nextConfig: NextConfig = {
  // The free-resource PDFs are read from disk by the download route — ship them with it.
  outputFileTracingIncludes: {
    '/api/resources/download/[slug]': ['./content/free-resources/**/*'],
  },
  images: {
    // Serve image files as they are. Every image here is already a small,
    // compressed WebP, and Vercel's image optimizer has a monthly limit on the
    // free plan: once it is used up, any image not already cached fails with
    // 402 "payment required" (seen on the link-in-bio page, Dec 2026).
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: supabaseUrl,
        pathname: '/storage/v1/object/public/**',
      },
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              `script-src ${scriptSrc}`,
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: blob: https:",
              "connect-src 'self' https://*.supabase.co https://vitals.vercel-insights.com",
              "frame-src 'none'",
              "object-src 'none'",
              "base-uri 'self'",
            ].join('; '),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
