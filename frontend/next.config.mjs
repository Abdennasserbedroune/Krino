/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  serverExternalPackages: ['pdf-parse', 'mammoth'],
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [],
  },
  // Legacy auth URLs → canonical pages (/auth/login, /auth/register).
  // Query strings (e.g. ?next=) are forwarded automatically.
  async redirects() {
    return [
      { source: '/signin',       destination: '/auth/login',    permanent: true },
      { source: '/login',        destination: '/auth/login',    permanent: true },
      { source: '/auth/signin',  destination: '/auth/login',    permanent: true },
      { source: '/auth/sign-in', destination: '/auth/login',    permanent: true },
      { source: '/signup',       destination: '/auth/register', permanent: true },
      { source: '/register',     destination: '/auth/register', permanent: true },
      { source: '/auth/sign-up', destination: '/auth/register', permanent: true },
      { source: '/sign-in', destination: '/auth/login', permanent: false },
      { source: '/auth', destination: '/auth/login', permanent: false },
      { source: '/sign-up', destination: '/auth/register', permanent: false },
      { source: '/auth/signup', destination: '/auth/register', permanent: false },
      { source: '/forgot-password', destination: '/auth/forgot-password', permanent: false },
      { source: '/reset-password', destination: '/auth/reset-password', permanent: false },
      { source: '/onboarding/role', destination: '/dashboard',  permanent: false },
    ];
  },
  async headers() {
    const backendUrl =
      process.env.NEXT_PUBLIC_API_BASE_URL || 'https://krino-backend.onrender.com';
    let backendOrigin = backendUrl;
    try { backendOrigin = new URL(backendUrl).origin; } catch {}

    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options',  value: 'nosniff' },
          { key: 'X-Frame-Options',          value: 'DENY' },
          { key: 'X-XSS-Protection',         value: '1; mode=block' },
          { key: 'Referrer-Policy',           value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: https:",
              `connect-src 'self' blob: wss: https://*.supabase.co ${backendOrigin}`,
              "media-src 'self' blob:",
              "frame-ancestors 'none'",
              "base-uri 'self'",
              "form-action 'self'",
            ].join('; '),
          },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(self), geolocation=(), payment=()' },
          { key: 'Cache-Control', value: 'private, no-cache' },
        ],
      },
      {
        source: '/_next/static/(.*)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
    ];
  },
};

export default nextConfig;
