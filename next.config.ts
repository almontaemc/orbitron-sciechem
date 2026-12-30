import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  async redirects() {
    // One address for every page: www.orbitronsciechem.com → orbitronsciechem.com, so Google doesn't index both.
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.orbitronsciechem.com" }],
        destination: "https://orbitronsciechem.com/:path*",
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "upload.wikimedia.org" },
      { protocol: "https", hostname: "images.pexels.com" },
    ],
  },
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
