import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Allow video uploads up to the app's existing 70MB frontend limit.
    // Without this, Next.js cuts multipart bodies after 10MB before the API route can read them.
    proxyClientMaxBodySize: "70mb",
  },
};

export default nextConfig;
