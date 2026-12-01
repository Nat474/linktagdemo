import type { NextConfig } from "next";
const projectRoot = process.cwd();

const nextConfig: NextConfig = {
  agentRules: false,
  turbopack: { root: projectRoot },
  outputFileTracingRoot: projectRoot,
  devIndicators: false,
};

export default nextConfig;
