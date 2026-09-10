/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
  },
  // Baseline hardening. The app is a public education site, so the aim is to
  // stop it being framed, sniffed, or leaking referrers to third parties —
  // not to lock down an admin console.
  async headers() {
    return [{
      // The icon has to be allowed to change. Without this it is served with
      // the default immutable-ish caching and a client that already drew
      // something else keeps drawing it; must-revalidate makes the browser
      // ask, and a 304 costs nothing when it has not changed.
      source: '/favicon.ico',
      headers: [
        { key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' },
      ],
    }, {
      source: '/:path*',
      headers: [
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
        { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
      ],
    }]
  },
  // Keeps the framework version out of responses.
  poweredByHeader: false,
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
}
module.exports = nextConfig
