import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",

  // Turbopack config (Next.js 16 default bundler)
  turbopack: {},

  // COOP/COEP headers for SharedArrayBuffer (WASM) support
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin",
          },
          {
            key: "Cross-Origin-Embedder-Policy",
            value: "require-corp",
          },
        ],
      },
    ];
  },

  // Server external packages that shouldn't be bundled
  serverExternalPackages: ["pdfjs-dist"],
};

export default nextConfig;
