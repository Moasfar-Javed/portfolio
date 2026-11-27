import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const inNodeModules = (id: string) => id.includes("node_modules");

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            // React is shared by the current site and the /v1 archive. It gets the highest
            // priority so the home page never loads the v1-only chunks below just to get React.
            {
              name: "react",
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 2,
            },
            {
              name: "three",
              test: (id) =>
                inNodeModules(id) && (id.includes("three") || id.includes("@react-three")),
              priority: 1,
            },
            {
              name: "firebase",
              test: (id) => inNodeModules(id) && id.includes("firebase"),
              priority: 1,
            },
            {
              name: "motion",
              test: (id) => inNodeModules(id) && id.includes("framer-motion"),
              priority: 1,
            },
          ],
        },
      },
    },
  },
});
