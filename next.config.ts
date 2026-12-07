import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Media hosts: Vercel Blob uploads, YouTube thumbnails, and picsum for the sample seed stories.
const BLOB = "https://*.public.blob.vercel-storage.com";
const IMAGE_HOSTS = [BLOB, "https://i.ytimg.com", "https://picsum.photos", "https://fastly.picsum.photos"];
const MEDIA_HOSTS = [BLOB];
// Google Translate widget (loaded only after a reader picks a non-Hindi language).
const GOOGLE_TRANSLATE = [
  "https://translate.google.com",
  "https://translate.googleapis.com",
  "https://translate-pa.googleapis.com",
  "https://www.gstatic.com",
];

const csp = [
  "default-src 'self'",
  // Next.js injects inline bootstrap scripts. A nonce-based policy is stricter
  // but forces every page to render per-request, which defeats the cache.
  `script-src 'self' 'unsafe-inline' ${GOOGLE_TRANSLATE.join(" ")}${isDev ? " 'unsafe-eval'" : ""}`,
  `style-src 'self' 'unsafe-inline' ${GOOGLE_TRANSLATE.join(" ")}`,
  `img-src 'self' data: blob: ${IMAGE_HOSTS.join(" ")} ${GOOGLE_TRANSLATE.join(" ")} https://www.google.com https://fonts.gstatic.com`,
  `media-src 'self' ${MEDIA_HOSTS.join(" ")}`,
  // Browser uploads go straight to Vercel Blob.
  `connect-src 'self' https://vercel.com https://*.blob.vercel-storage.com ${GOOGLE_TRANSLATE.join(" ")}${isDev ? " ws: wss:" : ""}`,
  "frame-src 'self' https://www.youtube-nocookie.com https://translate.google.com",
  "font-src 'self' https://fonts.gstatic.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: IMAGE_HOSTS.map((h) => ({ protocol: "https" as const, hostname: h.replace("https://", ""), pathname: "/**" })),
    minimumCacheTTL: 60 * 60 * 24 * 7,
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/logo.png",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      },
    ];
  },
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
