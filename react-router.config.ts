import type { Config } from "@react-router/dev/config";

import { vercelPreset } from "@vercel/react-router/vite";

export default {
  appDirectory: "src/app",
  ssr: true,
  // Keep the original HTTP URL distinct from the page targeted by a data request.
  future: { v8_passThroughRequests: true },
  presets: process.env.VERCEL ? [vercelPreset()] : [],
} satisfies Config;
