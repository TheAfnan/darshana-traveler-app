import { discovery } from "./server/discovery.mjs";
import { reservations } from "./server/reservations.mjs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: "darshana-api",
      configureServer(s) {
        s.middlewares.use(discovery);
        s.middlewares.use(reservations);
      },
      configurePreviewServer(s) {
        s.middlewares.use(discovery);
        s.middlewares.use(reservations);
      },
    },
  ],
  server: {
    port: 5173,
    open: false,
  },
  build: {
    outDir: "dist",
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: {
          "vendor-react": ["react", "react-dom", "react-router-dom"],
          "vendor-framer": ["framer-motion"],
          "vendor-leaflet": ["leaflet", "react-leaflet"],
          "vendor-ai": ["@google/generative-ai"],
          "vendor-icons": ["lucide-react"],
          "vendor-i18n": ["i18next", "react-i18next"],
        },
      },
    },
  },
});
