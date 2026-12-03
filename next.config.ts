import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Mandatory for GoDaddy 512MB RAM — never run sharp image optimization in prod.
  images: {
    unoptimized: true,
  },
  poweredByHeader: false,
  async redirects() {
    return [
      {
        source: "/products/weather-sensors",
        destination: "/products/weather-monitoring-station",
        permanent: true,
      },
      {
        source: "/products/central-monitoring-system",
        destination: "/products/cms",
        permanent: true,
      },
      {
        source: "/products/energy-management-system",
        destination: "/products/ems",
        permanent: true,
      },
      {
        source: "/products/sky-insight",
        destination: "/products/sky-forecast",
        permanent: true,
      },
      // Categories with their own page are no longer a filtered grid.
      // Next carries ?category= through to the destination; those pages ignore it.
      {
        source: "/products",
        has: [{ type: "query", key: "category", value: "weather-monitoring-station" }],
        destination: "/products/weather-monitoring-station",
        permanent: false,
      },
      {
        source: "/products",
        has: [{ type: "query", key: "category", value: "dataloggers" }],
        destination: "/products/dataloggers",
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
