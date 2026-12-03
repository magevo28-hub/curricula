import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Client-only ML libs stay out of the Node server bundle.
  serverExternalPackages: [
    "@electric-sql/pglite",
    "@imgly/background-removal",
    "onnxruntime-web",
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  webpack: (config) => {
    config.resolve.extensionAlias = {
      ...(config.resolve.extensionAlias ?? {}),
      ".js": [".ts", ".tsx", ".js"],
    };
    return config;
  },
};

export default nextConfig;
