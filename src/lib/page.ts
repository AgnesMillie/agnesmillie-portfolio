import { content, DEFAULT_LANG } from "../content/index.ts";
import { profile } from "../content/profile.ts";
import type { Content, FeaturedProject, Lang } from "../content/types.ts";

export const langDir = (lang: Lang): string => (lang === DEFAULT_LANG ? "" : `${lang}/`);
export const casePath = (project: FeaturedProject): string => `projects/${project.slug}/`;
export const absoluteUrl = (lang: Lang, path = ""): string => profile.siteUrl + langDir(lang) + path;

/** Contexto de uma página: textos do idioma e links relativos à sua profundidade. */
export interface Page {
  readonly lang: Lang;
  readonly path: string;
  readonly t: Content;
  readonly asset: (file: string) => string;
  readonly home: (hash?: string) => string;
  readonly toCase: (project: FeaturedProject) => string;
  readonly toLang: (lang: Lang) => string;
}

export function createPage(lang: Lang, path = "", fixedBase?: string): Page {
  const depth = `${langDir(lang)}${path}`.split("/").length - 1;
  const base = fixedBase ?? "../".repeat(depth);
  const isHome = path === "" && fixedBase === undefined;
  return {
    lang,
    path,
    t: content[lang],
    asset: (file) => `${base}assets/${file}`,
    home: (hash = "") => (isHome ? hash : `${base}${langDir(lang)}${hash}`) || "./",
    toCase: (project) => `${base}${langDir(lang)}${casePath(project)}`,
    toLang: (target) => `${base}${langDir(target)}${path}` || "./",
  };
}
