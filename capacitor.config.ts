import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.shwemart.app",
  appName: "SHWE MART",
  webDir: "public",
  server: {
    url: "http://192.168.1.131:3000",
    cleartext: true,
  },
};

export default config;
