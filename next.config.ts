import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Hides the Next.js "N" button that shows in the corner during npm run dev.
  devIndicators: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
