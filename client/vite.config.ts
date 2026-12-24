import { defineConfig } from "vite";
const target = process.env.API_TARGET || "http://localhost:3000";
export default defineConfig({
  server: {
    proxy: {
      "/api": target,
      "/socket.io": { target, ws: true },
    },
  },
});
