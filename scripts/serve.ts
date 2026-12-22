/** Servidor local que reproduz o GitHub Pages: mesmo caminho-base, gzip e 404. Uso: npm run dev */
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import { gzipSync } from "node:zlib";
import { profile } from "../src/content/profile.ts";

const DIST = join(import.meta.dirname, "..", "dist");
const PORT = Number(process.env["PORT"] ?? 4173);
const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml", ".xml": "application/xml", ".png": "image/png", ".woff2": "font/woff2",
};

async function load(pathname: string): Promise<{ status: number; body: Buffer; type: string }> {
  try {
    if (!pathname.startsWith(profile.basePath)) throw new Error("fora do caminho-base");
    const relative = decodeURIComponent(pathname.slice(profile.basePath.length));
    const file = normalize(join(DIST, relative.endsWith("/") || relative === "" ? `${relative}index.html` : relative));
    if (!file.startsWith(DIST + sep)) throw new Error("fora de dist");
    return { status: 200, body: await readFile(file), type: TYPES[extname(file)] ?? "application/octet-stream" };
  } catch {
    return { status: 404, body: await readFile(join(DIST, "404.html")), type: "text/html; charset=utf-8" };
  }
}

createServer(async (request, response) => {
  const { status, body, type } = await load(new URL(request.url ?? "/", "http://localhost").pathname);
  const compress = /text|svg|xml/.test(type);
  response.writeHead(status, { "content-type": type, ...(compress && { "content-encoding": "gzip" }) });
  response.end(compress ? gzipSync(body) : body);
}).listen(PORT, "127.0.0.1", () => console.log(`http://localhost:${PORT}${profile.basePath}`));
