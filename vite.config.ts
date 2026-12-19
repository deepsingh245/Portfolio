import path from "path";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

const preloadHeroPortraits = (): Plugin => ({
  name: "preload-hero-portraits",
  transformIndexHtml(html, ctx) {
    if (!ctx.bundle) return html;
    const assets = Object.keys(ctx.bundle);
    const darkHero = assets.find((name) => /^assets\/deep-(?!white-)[^/]+\.webp$/.test(name));
    const lightHero = assets.find((name) => /^assets\/deep-white-[^/]+\.webp$/.test(name));
    const tags: string[] = [];
    if (darkHero) {
      tags.push(
        `<link rel="preload" as="image" href="/${darkHero}" media="(prefers-color-scheme: dark)" fetchpriority="high" />`
      );
    }
    if (lightHero) {
      tags.push(
        `<link rel="preload" as="image" href="/${lightHero}" media="(prefers-color-scheme: light)" fetchpriority="high" />`
      );
    }
    if (!tags.length) return html;
    return html.replace("</head>", `  ${tags.join("\n  ")}\n</head>`);
  },
});

// https://vitejs.dev/config/
export default defineConfig({
  build: {
    assetsInlineLimit: 0,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/react/") || id.includes("node_modules/react-dom/")) {
            return "react-vendor";
          }
          if (id.includes("node_modules/motion/")) {
            return "motion-vendor";
          }
          if (id.includes("node_modules/lucide-react/")) {
            return "icons-vendor";
          }
          if (id.includes("node_modules/embla-carousel")) {
            return "carousel-vendor";
          }
        },
      },
    },
  },
  plugins: [react(), tailwindcss(), preloadHeroPortraits()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
