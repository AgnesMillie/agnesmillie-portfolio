import { en } from "./en.ts";
import { es } from "./es.ts";
import { projects } from "./projects.ts";
import { ptBr } from "./pt-br.ts";
import type { Category, Content, FeaturedProject, Lang } from "./types.ts";

export const DEFAULT_LANG: Lang = "pt-br";

export const content: Record<Lang, Content> = { "pt-br": ptBr, en, es };

export const LANGUAGES: readonly { readonly id: Lang; readonly label: string; readonly name: string; readonly locale: string }[] = [
  { id: "pt-br", label: "PT", name: "Português", locale: "pt_BR" },
  { id: "en", label: "EN", name: "English", locale: "en_US" },
  { id: "es", label: "ES", name: "Español", locale: "es_ES" },
];

export const featuredProjects = projects.filter((p): p is FeaturedProject => p.featured);

export const countByCategory = (category: Category): number =>
  projects.filter((p) => p.categories.includes(category)).length;

export const fill = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
