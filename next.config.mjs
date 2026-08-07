// @ts-check

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Vercel deploys Node.js by default for Next.js — no changes needed.
  // Uncomment the line below only if you ever switch to edge runtime:
  // output: "standalone",

  // Compress: Vercel handles gzip/brotli at the CDN level, but this
  // keeps local `next start` consistent with production behavior.
  compress: true,

  // Strict-mode catches double-invocation bugs in dev.
  reactStrictMode: true,

  // Image optimization — Vercel Image Optimization is automatic.
  // No additional domains needed for the teaser (all images are local).
  images: {
    formats: ["image/avif", "image/webp"],
  },

  // Security headers applied at the edge on every response.
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-XSS-Protection", value: "1; mode=block" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        // Long-term cache for font files (content-hashed by Next.js)
        source: "/fonts/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
