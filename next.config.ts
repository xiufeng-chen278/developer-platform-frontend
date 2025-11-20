import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // 禁用图片优化以减少Docker镜像大小
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
