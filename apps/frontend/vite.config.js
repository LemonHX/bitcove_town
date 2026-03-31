import { defineConfig } from "vite-plus";
import preact from "@preact/preset-vite";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  plugins: [preact(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "preact-vendor",
              test: /node_modules[\\/](preact|@preact)/,
              priority: 20,
            },
            {
              name: "motion-vendor",
              test: /node_modules[\\/](motion|gsap)/,
              priority: 15,
            },
            {
              name: "pixi-vendor",
              test: /node_modules[\\/](pixi.js|@pixi)/,
              minSize: 100000, // 100KB
              maxSize: 250000, // 250KB
              priority: 15,
            },
            {
              name: "agora-vendor",
              test: /node_modules[\\/]agora*/,
              minSize: 100000, // 100KB
              maxSize: 250000, // 250KB
              priority: 15,
            },
            {
              name: "ui-vendor",
              test: /node_modules[\\/](lucide|react-syntax-highlighter|cobe|daisyui)/,
              priority: 12,
            },
            {
              name: "vendor",
              test: /node_modules/,
              priority: 10,
            },
            {
              name: "common",
              minShareCount: 2,
              minSize: 10000,
              priority: 5,
            },
          ],
        },
      },
    },
  },
});
