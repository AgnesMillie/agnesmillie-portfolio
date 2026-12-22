export type Lang = "pt-br" | "en" | "es";

export type Category = "docs" | "web" | "enterprise" | "data" | "security" | "ai";

export type SkillArea = "architecture" | "frontend" | "backend" | "data" | "cloud" | "security" | "ai" | "leadership";

export type SkillTerm = "scalability" | "microservices" | "modeling" | "encryption" | "audit" | "automation" | "analysis";

export type FeaturedId = "p1" | "p16" | "p19" | "p26";

export type ProjectId =
  | FeaturedId | "p2" | "p3" | "p4" | "p5" | "p6" | "p7" | "p8" | "p9" | "p10" | "p11" | "p12" | "p13"
  | "p14" | "p15" | "p17" | "p18" | "p20" | "p21" | "p22" | "p23" | "p24" | "p25";

export type ExperienceId = "exp1" | "exp2" | "exp3";

export type ResultId = Extract<Category, "docs" | "enterprise" | "data" | "ai">;

interface Metric {
  readonly text: Record<Lang, string>;
  /** Origem e período da medição. */
  readonly source: string;
}

interface ProjectBase {
  readonly slug: string;
  readonly year: number;
  /** A primeira categoria define a cor da capa. */
  readonly categories: readonly [Category, ...Category[]];
  readonly stack: readonly string[];
  readonly metric: Metric | null;
}

export type FeaturedProject = ProjectBase & { readonly id: FeaturedId; readonly featured: true };
export type Project = FeaturedProject | (ProjectBase & { readonly id: Exclude<ProjectId, FeaturedId>; readonly featured: false });

export interface Profile {
  readonly name: string;
  readonly siteUrl: string;
  readonly basePath: string;
  readonly careerStart: number;
  readonly copyrightYear: number;
  /** null oculta o canal em todas as páginas. resume é um caminho dentro de public/. */
  readonly contact: {
    readonly github: string;
    readonly email: string | null;
    readonly linkedin: string | null;
    readonly resume: string | null;
  };
  readonly categories: readonly Category[];
  readonly experience: readonly { readonly id: ExperienceId; readonly from: number; readonly to: number | null }[];
  /** Termos são nomes próprios ou chaves traduzidas ({ term }). */
  readonly skills: readonly { readonly id: SkillArea; readonly items: readonly (string | { readonly term: SkillTerm })[] }[];
  readonly certifications: readonly {
    readonly name: string;
    readonly issuer: string;
    readonly year: number;
    readonly credentialUrl: string | null;
  }[];
  readonly results: readonly ResultId[];
}

interface NamedText {
  readonly name: string;
  readonly text: string;
}

/** Contrato de tradução: faltando qualquer texto em um idioma, o projeto não compila. */
export interface Content {
  readonly htmlLang: string;
  readonly meta: Record<"title" | "description" | "caseTitle" | "imageAlt", string>;
  readonly nav: Record<
    "skip" | "label" | "home" | "projects" | "about" | "experience" | "skills" | "education" | "contact"
    | "menu" | "language" | "themeDark" | "themeLight", string>;
  readonly hero: Record<"signature" | "role" | "position" | "description" | "ctaProjects" | "ctaContact" | "github", string> & {
    readonly facts: Record<"since" | "projects" | "areas", string>;
  };
  readonly featured: Record<"title" | "lead" | "problem" | "role" | "cta" | "modules", string>;
  readonly collection: Record<
    "title" | "lead" | "searchLabel" | "searchHint" | "filterLabel" | "sortLabel" | "sortRelevance" | "sortRecent"
    | "sortName" | "all" | "countOne" | "countMany" | "countShown" | "more" | "clear" | "emptyTitle" | "emptyText" | "stack", string>;
  readonly categories: Record<Category, string>;
  readonly about: Record<"title" | "lead" | "principlesTitle", string> & {
    readonly paragraphs: readonly string[];
    readonly principles: readonly NamedText[];
  };
  readonly experience: Record<"title" | "lead" | "present" | "current", string> & {
    readonly items: Record<ExperienceId, Record<"role" | "context" | "summary", string> & { readonly points: readonly string[] }>;
  };
  readonly skills: Record<"title" | "lead" | "linkLabel" | "linkLabelOne", string> & {
    readonly areas: Record<SkillArea, NamedText>;
    readonly terms: Record<SkillTerm, string>;
  };
  readonly education: Record<"title" | "lead" | "credential", string>;
  readonly results: Record<"title" | "lead" | "cta", string> & {
    readonly items: Record<ResultId, { readonly unit: string; readonly text: string }>;
  };
  readonly contact: Record<"title" | "text" | "availability" | "github" | "email" | "linkedin" | "resume", string>;
  readonly case: Record<
    "breadcrumb" | "back" | "year" | "category" | "stack" | "problem" | "solution" | "role" | "modules" | "modulesNote"
    | "tech" | "scope" | "scopeText" | "related" | "result", string>;
  readonly footer: Record<"label" | "top" | "rights", string>;
  readonly notFound: Record<"title" | "text" | "cta", string>;
  readonly projects: Record<ProjectId, { readonly title: string; readonly summary: string; readonly modules: readonly string[] }>;
  readonly cases: Record<FeaturedId, {
    readonly problem: string;
    readonly solution: string;
    /** null quando a atuação individual ainda não foi confirmada. */
    readonly role: string | null;
    readonly modules: readonly string[];
    readonly tech: readonly string[];
  }>;
}
