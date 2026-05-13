import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Stops dev-only "POST … └─ ƒ createAuditAction({ lines: ['[Object]'] … })" noise (not a runtime failure).
  // Set to `true` when you want to trace Server Action invocations again.
  logging: {
    serverFunctions: false,
  },
};

export default nextConfig;
