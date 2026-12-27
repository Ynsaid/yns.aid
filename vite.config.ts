import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "node:path";
import { componentTagger } from "lovable-tagger";

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(
    mode,
    process.cwd(),
    "VITE_"
  );

  if (command === "build") {
    for (const key of [
      "VITE_SUPABASE_URL",
      "VITE_SUPABASE_ANON_KEY",
    ]) {
      if (!env[key]?.trim()) {
        throw new Error(`Missing ${key}`);
      }
    }
  }

  return {
    server: {
      host: "::",
      port: 8080,
    },

    plugins: [
      react(),
      mode === "development" &&
        componentTagger(),
    ],

    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },

    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            react: [
              "react",
              "react-dom",
              "react-router-dom",
            ],

            supabase: [
              "@supabase/supabase-js",
            ],

            motion: [
              "framer-motion",
            ],

            slider: [
              "swiper/react",
              "swiper/modules",
            ],
          },
        },
      },
    },
  };
});
