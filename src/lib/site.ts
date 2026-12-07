// Set NEXT_PUBLIC_SITE_URL once a custom domain is attached. Until then, use
// Vercel's production URL (exposed to the browser via the NEXT_PUBLIC_ variant).
const vercelProd =
  process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? (vercelProd ? `https://${vercelProd}` : "http://localhost:3000");
export const SITE_NAME = "Damdaar24news";
