/** @type {import('next').NextConfig} */
const nextConfig = {
  // Output as standalone for optimal AWS Amplify deployment
  output: 'standalone',

  // Disable x-powered-by header for security
  poweredByHeader: false,

  // Image optimization settings
  images: {
    // Allow images from common map and avatar providers
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.amazonaws.com',
      },
      {
        protocol: 'https',
        hostname: 'maps.googleapis.com',
      },
    ],
    // Supported formats
    formats: ['image/avif', 'image/webp'],
  },

  // Strict mode for catching bugs early
  reactStrictMode: true,

  // Compiler options — remove console.log in production
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },

  // Environment variables that are safe to expose to the browser
  env: {
    NEXT_PUBLIC_APP_NAME: 'TransportSystem',
    NEXT_PUBLIC_APP_VERSION: '0.1.0',
  },

  // Headers for security
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
        ],
      },
    ];
  },
};

export default nextConfig;
