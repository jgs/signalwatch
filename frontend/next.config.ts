import type { NextConfig } from "next";

// Addresses of the sections that were removed from the site.
const removed = ["signalwatch", "console", "case-studies", "evaluations", "evidence", "labs", "learn", "market-stress", "methodology", "safety", "start", "systems", "timeline"];

const nextConfig: NextConfig = {
  output: "standalone",
  async redirects() {
    return [
      { source: "/work/signalwatch", destination: "/vision", permanent: false },
      ...removed.map(path => ({ source: `/${path}/:rest*`, destination: "/", permanent: false })),
    ];
  },
};

export default nextConfig;
