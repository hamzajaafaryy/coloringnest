import type { NextConfig } from "next";
import { categoryRedirectRules } from "./src/lib/category-catalog";
import { resolveSiteOrigin, siteRedirectRules } from "./src/lib/site-urls";

// Restrict on-demand legacy image optimization to this project's public storage.
// In secretless CI previews the allowlist is empty and raw images still work.
const publicStorageOrigin = (() => {
  try {
    const configured = process.env.SUPABASE_URL;
    if (!configured) return null;
    const url = new URL(configured);
    return url.protocol === "https:" ? url : null;
  } catch { return null; }
})();

const nextConfig: NextConfig = {
  images: {
    formats: ["image/webp"],
    qualities: [75, 85],
    remotePatterns: publicStorageOrigin ? [{
      protocol: "https",
      hostname: publicStorageOrigin.hostname,
      port: publicStorageOrigin.port,
      pathname: "/storage/v1/object/public/coloring-pages/**",
      search: "",
    }] : [],
  },
  // Keep Next.js default HTML-limited bot detection. Overriding this with /.*/
  // disables streaming metadata for every visitor and can delay the first response.
  // Sharp loads libvips dynamically; include its shared libraries in the upload function.
  outputFileTracingIncludes: {
    "/api/admin/upload": ["./node_modules/@img/sharp-*/**/*"],
    // Pin rendering needs the same Linux-native libvips binaries in Vercel Functions.
    "/api/admin/pinterest/render": ["./node_modules/@img/sharp-*/**/*"],
    "/api/admin/pinterest/actions": ["./node_modules/@img/sharp-*/**/*"],
    "/api/cron/pinterest": ["./node_modules/@img/sharp-*/**/*"],
  },
  async rewrites() {
    return {
      beforeFiles: [{ source: "/feed/:category.xml", destination: "/feed/:category" }],
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    return [
      ...siteRedirectRules(resolveSiteOrigin(process.env.NEXT_PUBLIC_SITE_URL), process.env.SITE_REDIRECT_FROM_HOSTS),
      ...categoryRedirectRules(),
    ];
  },
};

export default nextConfig;
