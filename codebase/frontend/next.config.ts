import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // consent_versions.document_path values point to /legal/*; the pages live at /privacy and /terms.
  async redirects() {
    return [
      { source: "/legal/terms", destination: "/terms", permanent: false },
      { source: "/legal/privacy", destination: "/privacy", permanent: false },
      { source: "/legal/private-entries", destination: "/privacy", permanent: false },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
