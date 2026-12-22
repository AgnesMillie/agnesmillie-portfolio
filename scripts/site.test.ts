/** Verifica o site gerado em dist/. Rode npm run build antes (ou npm run check). */
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { describe, it } from "node:test";
import { content, featuredProjects, LANGUAGES } from "../src/content/index.ts";
import { profile } from "../src/content/profile.ts";
import { projects } from "../src/content/projects.ts";
import { escapeHtml } from "../src/lib/html.ts";
import { langDir } from "../src/lib/page.ts";

const ROOT = join(import.meta.dirname, "..");
const DIST = join(ROOT, "dist");
const read = (path: string): string => readFileSync(join(DIST, path), "utf8");
const pages = readdirSync(DIST, { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".html"));
const matches = (text: string, pattern: RegExp): string[] => [...text.matchAll(pattern)].map((m) => m[1] ?? m[0]);

describe("conteúdo", () => {
  it("gera uma página inicial e quatro estudos de caso por idioma, além da 404", () => {
    assert.equal(pages.length, LANGUAGES.length * (1 + featuredProjects.length) + 1);
  });

  it("mantém os 26 projetos no HTML de cada idioma, sem depender de JavaScript", () => {
    assert.equal(projects.length, 26);
    for (const { id: lang } of LANGUAGES) {
      const page = read(`${langDir(lang)}index.html`);
      for (const { id } of projects) {
        assert.ok(page.includes(escapeHtml(content[lang].projects[id].title)), `${lang}: título de ${id}`);
        assert.ok(page.includes(escapeHtml(content[lang].projects[id].summary)), `${lang}: resumo de ${id}`);
      }
    }
  });

  it("tem listas e marcadores equivalentes nos três idiomas", () => {
    const placeholders = (text: string): string[] => matches(text, /\{(\w+)\}/g).sort();
    const reference = content["pt-br"];
    for (const { id: lang } of LANGUAGES) {
      const t = content[lang];
      for (const { id } of projects) assert.equal(t.projects[id].modules.length, reference.projects[id].modules.length, `${lang}: ${id}`);
      for (const { id, stack } of featuredProjects) {
        assert.equal(t.cases[id].modules.length, t.projects[id].modules.length, `${lang}: módulos de ${id}`);
        assert.equal(t.cases[id].tech.length, stack.length, `${lang}: tecnologias de ${id}`);
        assert.equal(t.cases[id].role === null, reference.cases[id].role === null, `${lang}: atuação em ${id}`);
      }
      for (const key of ["countMany", "countShown"] as const) assert.deepEqual(placeholders(t.collection[key]), placeholders(reference.collection[key]));
      for (const key of ["linkLabel", "linkLabelOne"] as const) assert.deepEqual(placeholders(t.skills[key]), placeholders(reference.skills[key]));
    }
  });

  it("apresenta o perfil sem marca de gênero", () => {
    const gendered = /arquitet[ao]\b|arquitect[ao]\b|desenvolvedora?\b|desarrolladora?\b|(profissional|profesional) aut[ôó]nom[ao]|\b(estou|estoy|sou|soy) \p{L}+[ao]\b|\b(she|he|her|his)\b/iu;
    for (const page of pages) assert.doesNotMatch(read(page).replace(/<script src.*?<\/script>|<svg.*?<\/svg>/gs, " "), gendered, page);
  });

  it("não deixa marcadores, valores vazios nem emojis no texto publicado", () => {
    for (const page of pages) {
      const text = read(page).replace(/<script.*?<\/script>|<svg.*?<\/svg>|<[^>]+>/gs, " ");
      assert.doesNotMatch(text, /undefined|\[object|NaN/, page);
      assert.doesNotMatch(text, /(?!©)\p{Extended_Pictographic}/u, page);
    }
  });
});

describe("páginas", () => {
  for (const page of pages) {
    const source = read(page);
    it(`${relative(".", page)}: estrutura, links e política de segurança`, () => {
      assert.equal(matches(source, /<h1[ >]/g).length, 1, "um único h1");
      const ids = matches(source, / id="([^"]+)"/g);
      assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), [], "ids repetidos");
      assert.doesNotMatch(source, / style="| on\w+="|<style/, "CSP: nada embutido");
      const levels = matches(source, /<h([1-6])[ >]/g).map(Number);
      levels.reduce((previous, level) => {
        assert.ok(level <= previous + 1, `salto de título de h${previous} para h${level}`);
        return level;
      });
      for (const [tag] of source.matchAll(/<a [^>]*target="_blank"[^>]*>/g)) assert.match(tag, /rel="noopener noreferrer"/);

      for (const url of matches(source, /(?:href|src)="([^"]+)"/g)) {
        if (/^(https?:|mailto:)/.test(url)) continue;
        const [path = "", hash] = url.replace(/\?[^#]*/, "").split("#");
        const local = path.startsWith(profile.basePath)
          ? join(DIST, path.slice(profile.basePath.length))
          : resolve(DIST, dirname(page), path);
        const file = path === "" ? join(DIST, page) : path.endsWith("/") ? join(local, "index.html") : local;
        assert.ok(existsSync(file), `link quebrado: ${url}`);
        if (hash) assert.match(readFileSync(file, "utf8"), new RegExp(` id="${hash}"`), `âncora inexistente: ${url}`);
      }
    });
  }
});

describe("contraste (WCAG 2.2 AA)", () => {
  const css = readFileSync(join(DIST, "assets/site.css"), "utf8");
  const token = (name: string): [light: string, dark: string] => {
    const value = css.match(new RegExp(`${name}: ([^;]+);`))?.[1] ?? "";
    const colors = matches(value, /#[0-9a-f]{6}/g);
    assert.ok(colors[0], `token ausente: ${name}`);
    return [colors[0], colors[1] ?? colors[0]];
  };
  const luminance = (hex: string): number => {
    const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
      const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a: string, b: string): number => {
    const [high = 0, low = 0] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (high + 0.05) / (low + 0.05);
  };
  const pairs: readonly (readonly [text: string, background: string, minimum: number])[] = [
    ...["--color-bg", "--color-surface", "--color-mist"].flatMap((bg) => [
      ["--color-text", bg, 4.5], ["--color-text-muted", bg, 4.5], ["--color-link", bg, 4.5],
      ["--color-border-strong", bg, 3], ["--color-focus", bg, 3],
    ] as const),
    ["--color-on-action", "--color-action", 4.5],
    ["--color-on-action", "--color-action-hover", 4.5],
    ["--color-on-deep", "--color-deep", 4.5],
    ["--color-on-deep-muted", "--color-deep", 4.5],
  ];
  for (const [text, background, minimum] of pairs) {
    it(`${text} sobre ${background}`, () => {
      for (const theme of [0, 1] as const) {
        const value = ratio(token(text)[theme], token(background)[theme]);
        assert.ok(value >= minimum, `${theme ? "noturno" : "diurno"}: ${value.toFixed(2)} < ${minimum}`);
      }
    });
  }
});
