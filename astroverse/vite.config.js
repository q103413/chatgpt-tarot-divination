import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";
import { readFileSync } from "node:fs";
const notices = [
  "react",
  "react-dom",
  "scheduler",
  "lucide-react",
  "lunar-javascript",
  "iztro",
  "qimen-dunjia",
  "lunar-lite",
  "lunar-typescript",
  "dayjs",
  "i18next",
  "three",
  "brush",
  "serif",
]
  .map(
    (name) =>
      name +
      "\n" +
      readFileSync(
        new URL(
          ["brush", "serif"].includes(name)
            ? "./src/" + name + "-OFL.txt"
            : "./node_modules/" + name + "/LICENSE",
          import.meta.url,
        ),
        "utf8",
      ),
  )
  .join("\n\n");
export default defineConfig({
  base: "./",
  root: "src",
  plugins: [
    react(),
    viteSingleFile(),
    {
      name: "attribution",
      apply: "build",
      transformIndexHtml(html) {
        return html.replace("</html>", "<!--\n" + notices + "\n-->\n</html>");
      },
    },
  ],
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    reportCompressedSize: false,
    chunkSizeWarningLimit: 2400,
  },
});
