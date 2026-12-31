import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Drone Formation Studio is served by route handlers behind a login (not from /public),
  // so its files must be bundled with those routes explicitly.
  outputFileTracingIncludes: {
    '/api/places': ['./src/lib/airspace/places.json'],
    '/formation-studio': ['./private/formation-studio/**/*'],
    '/formation-studio/sample': ['./private/formation-studio/**/*'],
  },
  images: {
    // 75 is the default; 90 keeps show thumbnails sharp while they still download at card size.
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "idr01.zata.ai",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "media.flybitdynamics.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.r2.dev",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.cloudflare.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.imagedelivery.net",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "storage.googleapis.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "firebasestorage.googleapis.com",
        pathname: "/**",
      },
    ],
  },
  async headers() {
    // The company profile PDF is large: let Cloudflare keep it at the edge for a day
    // instead of checking back with the origin on every download.
    return [
      {
        // Card photos never change under the same name: keep them for 30 days.
        source: '/cards/:file*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, s-maxage=2592000' }],
      },
      {
        // Reels and pictures of our shows: the same, so a reel starts at once. A changed file needs a new name.
        source: '/highlights/:file*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, s-maxage=2592000' }],
      },
      {
        // The website's fonts: a changed file gets a new name (v1 to v2).
        source: '/fonts/:file*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/flybit-dynamics-drone-show-company-profile.pdf',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800' },
        ],
      },
    ];
  },
  async redirects() {
    // Old keyword-variant pages were near copies of each other (a doorway-page risk).
    // Each now points permanently to the one strong page for that search topic,
    // so any links or rankings they had carry over.
    const merged: Record<string, string> = {
      // India hub
      '/drone-show': '/drone-light-show-in-india',
      '/drone-light-show': '/drone-light-show-in-india',
      '/drone-show-india': '/drone-light-show-in-india',
      '/drone-light-show-india': '/drone-light-show-in-india',
      // Company searches: the home page is the company page
      '/drone-show-company': '/',
      '/drone-light-show-company': '/',
      '/drone-show-company-in-india': '/',
      // Cost and price searches
      '/drone-show-cost': '/pricing',
      '/drone-show-price': '/pricing',
      '/price-of-drone-show': '/pricing',
      '/drone-light-show-price': '/pricing',
      '/drone-light-show-cost': '/pricing',
      // Same city / same occasion twice
      '/drone-light-show-jaipur': '/drone-show-jaipur',
      '/drone-show-for-corporate-events': '/drone-show-for-corporate',
    };
    return [
      // Short link for visiting cards, QR codes and WhatsApp: opens the camera preview.
      { source: '/sky', destination: '/name-in-the-sky#camera', permanent: false },
      ...Object.entries(merged).map(([source, destination]) => ({
        source,
        destination,
        permanent: true,
      })),
    ];
  },
};

export default nextConfig;
