import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: [
        "img/logos/pwa-icon-192.png",
        "img/logos/pwa-icon-512.png",
      ],
      manifest: {
        name: env.VITE_APP_NAME || "SENTINEL 3.0",
        short_name: env.VITE_APP_SHORT_NAME || "SENTINEL",
        description: env.VITE_APP_DESCRIPTION || "Sistema de gestión empresarial SENTINEL 3.0",
        theme_color: env.VITE_BRAND_PRIMARY_COLOR || "#1d4ed8",
        background_color: "#0f172a",
        display: "standalone",
        orientation: "any",
        scope: "/",
        start_url: "/",
        icons: [
          {
            src: "/img/logos/pwa-icon-192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/img/logos/pwa-icon-512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "/img/logos/pwa-icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },
      // Habilitar SW en desarrollo (npm run dev)
      devOptions: {
        enabled: true,
        type: "module",
      },
      workbox: {
        // Aumentar límite para chunks grandes (react-pdf, etc.)
        maximumFileSizeToCacheInBytes: 10 * 1024 * 1024, // 10 MiB
        // Solo cachear assets estáticos (JS, CSS, imágenes del build)
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff,woff2}"],
        // Peticiones API: NetworkFirst (muestra datos cacheados si no hay red)
        runtimeCaching: [
          {
            urlPattern: /^\/api\/.*/i,
            handler: "NetworkFirst",
            options: {
              cacheName: "api-cache",
              expiration: {
                maxEntries: 200,
                maxAgeSeconds: 60 * 60 * 24, // 24 horas
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
              networkTimeoutSeconds: 10,
            },
          },
          {
            urlPattern: /\/img\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "images-cache",
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 * 30, // 30 días
              },
            },
          },
          {
            urlPattern: /\/models\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "face-models-cache",
              expiration: {
                maxEntries: 30,
                maxAgeSeconds: 60 * 60 * 24 * 90, // 90 días — los pesos no cambian salvo upgrade de model_version
              },
            },
          },
        ],
      },
    }),
  ],
  };
});
