import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { defineConfig } from "vite-plus";
import react from "@vitejs/plugin-react";

const SITE_URL = "https://arcticquests.dev";

// GitHub Pages only serves real files, so each client-side route needs its own
// index.html or a direct visit returns a 404.
const STATIC_ROUTES = [
  { path: "faq", title: "FAQ · Jaai Developer & Modder" },
  { path: "studio", title: "ArcticQuests · Game Dev Studio" },
];

function staticRoutes() {
  return {
    name: "static-routes",
    apply: "build" as const,
    async writeBundle(options: { dir?: string }) {
      const outDir = options.dir ?? "dist";
      const html = await readFile(join(outDir, "index.html"), "utf8");

      for (const route of STATIC_ROUTES) {
        const url = `${SITE_URL}/${route.path}/`;
        const title = route.title.replace(/&/g, "&amp;");
        const routeHtml = html
          .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
          .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
          .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
          .replace(/(<meta property="og:title" content=")[^"]*/, `$1${title}`)
          .replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${title}`);

        await mkdir(join(outDir, route.path), { recursive: true });
        await writeFile(join(outDir, route.path, "index.html"), routeHtml);
      }
    },
  };
}

export default defineConfig({
  base: "/",
  staged: {
    "*": "vp check --fix",
  },
  plugins: [react(), staticRoutes()],
});
