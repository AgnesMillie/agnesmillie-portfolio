/** Gera o site em dist/. Uso: npm run build */
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { casePage, notFoundPage } from "../src/components/case.ts";
import { homePage } from "../src/components/home.ts";
import { content, featuredProjects, LANGUAGES } from "../src/content/index.ts";
import { contoursSvg } from "../src/graphics/contours.ts";
import { grainPng } from "../src/graphics/grain.ts";
import { faviconSvg } from "../src/graphics/shapes.ts";
import { absoluteUrl, casePath, langDir } from "../src/lib/page.ts";

const ROOT = join(import.meta.dirname, "..");
const DIST = join(ROOT, "dist");
const STYLES = ["tokens", "base", "home", "case"];

function sitemap(): string {
  const urls = ["", ...featuredProjects.map(casePath)].flatMap((path) => {
    const alternates = LANGUAGES
      .map(({ id }) => `<xhtml:link rel="alternate" hreflang="${content[id].htmlLang}" href="${absoluteUrl(id, path)}"/>`)
      .join("");
    return LANGUAGES.map(({ id }) => `<url><loc>${absoluteUrl(id, path)}</loc>${alternates}</url>`);
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`;
}

const files = new Map<string, string | Buffer>([
  ["404.html", notFoundPage()],
  ["sitemap.xml", sitemap()],
  ["assets/site.css", STYLES.map((name) => readFileSync(join(ROOT, `src/styles/${name}.css`), "utf8")).join("\n")],
  ["assets/icons/favicon.svg", faviconSvg()],
  ["assets/images/contours.svg", contoursSvg()],
  ["assets/images/grain.png", grainPng()],
]);
for (const { id: lang } of LANGUAGES) {
  files.set(`${langDir(lang)}index.html`, homePage(lang));
  for (const project of featuredProjects) files.set(`${langDir(lang)}${casePath(project)}index.html`, casePage(lang, project));
}

rmSync(DIST, { recursive: true, force: true });
cpSync(join(ROOT, "public"), join(DIST, "assets"), { recursive: true });
for (const [path, body] of files) {
  mkdirSync(dirname(join(DIST, path)), { recursive: true });
  writeFileSync(join(DIST, path), body);
}

// O código do navegador também é TypeScript: o compilador do projeto gera os módulos.
execFileSync(process.execPath, [join(ROOT, "node_modules/typescript/bin/tsc"), "-p", join(ROOT, "tsconfig.client.json")], { stdio: "inherit" });

console.log(`${files.size} arquivos gerados em dist/.`);
