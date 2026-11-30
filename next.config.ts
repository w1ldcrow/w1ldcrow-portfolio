import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      // vgpu resolves the .wgsl import graph at build time (hero shaders).
      "*.wgsl": {
        loaders: [
          { loader: "@vgpu/wgsl/loader-webpack", options: { minify: true } },
        ],
        as: "*.js",
      },
    },
  },
};

export default nextConfig;
