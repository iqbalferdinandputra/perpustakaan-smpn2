import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {serverActions:{bodySizeLimit:"5mb"},cpus:2},
  serverExternalPackages:["@node-rs/argon2","exceljs","sharp"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
