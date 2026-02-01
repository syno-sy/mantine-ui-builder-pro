import { defineConfig, Plugin } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";

function exportTsxPlugin(): Plugin {
  return {
    name: "export-tsx-plugin",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.method !== "POST" || req.url !== "/__export_tsx") return next();

        try {
          let body = "";
          req.on("data", (chunk) => (body += chunk));
          req.on("end", () => {
            const payload = JSON.parse(body || "{}") as { filePath?: string; content?: string };
            const filePath = payload.filePath ?? "src/generated/GeneratedUI.tsx";
            const content = payload.content ?? "";

            const abs = path.resolve(server.config.root, filePath);
            fs.mkdirSync(path.dirname(abs), { recursive: true });
            fs.writeFileSync(abs, content, "utf-8");

            res.statusCode = 200;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ ok: true, written: filePath }));
          });
        } catch (e: any) {
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ ok: false, error: String(e?.message ?? e) }));
        }
      });
    }
  };
}

export default defineConfig({
  plugins: [react(), exportTsxPlugin()]
});
