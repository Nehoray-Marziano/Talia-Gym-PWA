import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */

  // Allow cross-origin requests during development from mobile devices
  devIndicators: {
    position: "bottom-right",
  },

  // Turbopack configuration (Next.js 15.5+)
  turbopack: {},

  // Add allowed dev origins for network testing
  // Format: Just the IP, no protocol or port
  allowedDevOrigins: [
    "192.168.31.63", // Your computer's Wi-Fi IP (for mobile testing)
    "192.168.182.1", // VMware adapter
    "localhost", // Local access
  ],

  // CORS headers for development
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          {
            key: "Access-Control-Allow-Methods",
            value: "GET,POST,PUT,DELETE,OPTIONS",
          },
          {
            key: "Access-Control-Allow-Headers",
            value: "Content-Type, Authorization",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
