import type { NextConfig } from "next";
import bundleAnalyzer from "@next/bundle-analyzer";
import { REMOVED_INSIGHTS } from "./src/data/removedInsights";

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

/**
 * Report-only: browsers log what this policy would block in the console, and block nothing.
 * Check pages, analytics and the CMS for reports before renaming the header to enforce it.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'self'",
  "form-action 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://*.clarity.ms`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https://res.cloudinary.com",
  "connect-src 'self' https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://stats.g.doubleclick.net https://www.googletagmanager.com https://*.clarity.ms https://c.bing.com https://ipapi.co",
  "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com",
  "worker-src 'self' blob:",
].join("; ");

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    unoptimized: false,
    qualities: [75, 90],
  },
  poweredByHeader: false,
  async redirects() {
    return [
      // One canonical host: send www to the apex domain in a single hop.
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.neoklyn.com" }],
        destination: "https://neoklyn.com/:path*",
        permanent: true,
      },
      // Keep old social previews pointing to an image even after an article is merged.
      ...REMOVED_INSIGHTS.flatMap(([slug, destination]) => {
        const image = /^\/(insights|services)\//.test(destination)
          ? destination + "/opengraph-image/main"
          : "/opengraph-image";
        return ["", "/main"].map(suffix => ({
          source: `/insights/${slug}/opengraph-image${suffix}`,
          destination: image,
          permanent: true,
        }));
      }),
      {
        source: "/insights/:slug/opengraph-image",
        destination: "/insights/:slug/opengraph-image/main",
        permanent: true,
      },
      ...REMOVED_INSIGHTS.map(([slug, destination]) => ({
        source: `/insights/${slug}`,
        destination,
        permanent: true,
      })),
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Content-Security-Policy-Report-Only", value: contentSecurityPolicy },
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
        ],
      },
      {
        source: "/assets/(.*)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/opengraph-image",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
    ];
  },
};

export default withBundleAnalyzer(nextConfig);
