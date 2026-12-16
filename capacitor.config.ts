import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.shwemart.app",
  appName: "SHWE MART",
  webDir: "public",
  server: {
    url: "https://e-commerce-system-le78.vercel.app",
    cleartext: true,
  },
};

export default config;
