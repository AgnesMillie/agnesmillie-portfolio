import { DEFAULT_LANG, fill } from "../content/index.ts";
import { profile } from "../content/profile.ts";
import { projects } from "../content/projects.ts";
import type { FeaturedProject, Lang } from "../content/types.ts";
import { heroArt } from "../graphics/shapes.ts";
import { html } from "../lib/html.ts";
import { absoluteUrl, casePath, createPage } from "../lib/page.ts";
import { renderDocument } from "./layout.ts";
import { categoryLine, metricLine } from "./shared.ts";

export function casePage(lang: Lang, project: FeaturedProject): string {
  const page = createPage(lang, casePath(project));
  const { t } = page;
  const text = t.projects[project.id];
  const study = t.cases[project.id];
  const related = projects
    .filter((p) => p !== project && p.categories.some((c) => project.categories.includes(c)))
    .slice(0, 3);

  const body = html`<article>
<header class="case-head vt-${project.id}"><div class="wrap">
<nav aria-label="${t.case.breadcrumb}"><a class="text-link back-link" href="${page.home("#collection")}">${t.case.back}</a></nav>
<h1>${text.title}</h1>
<p class="lead">${text.summary}</p>
<dl class="case-facts">
<div><dt>${t.case.category}</dt><dd>${project.categories.map((c) => t.categories[c]).join(", ")}</dd></div>
<div><dt>${t.case.year}</dt><dd>${project.year}</dd></div>
<div><dt>${t.case.stack}</dt><dd>${project.stack.join(", ")}</dd></div>
</dl>
</div></header>
<div class="wrap case-body">
<section class="case-block"><h2>${t.case.problem}</h2><p class="case-large">${study.problem}</p></section>
<section class="case-block"><h2>${t.case.solution}</h2><p class="case-large">${study.solution}</p></section>
${study.role && html`<section class="case-block"><h2>${t.case.role}</h2><p>${study.role}</p></section>`}
${project.metric && html`<section class="case-block"><h2>${t.case.result}</h2>${metricLine(page, project)}</section>`}
<section class="case-block"><h2>${t.case.modules}</h2><div>
<ol class="flow">${text.modules.map((m, i) => html`<li><h3>${m}</h3><p>${study.modules[i]}</p></li>`)}</ol>
<p class="fine-print">${t.case.modulesNote}</p>
</div></section>
<section class="case-block"><h2>${t.case.tech}</h2>
<dl class="case-tech">${project.stack.map((s, i) => html`<div><dt>${s}</dt><dd>${study.tech[i]}</dd></div>`)}</dl>
</section>
<section class="case-block"><h2>${t.case.scope}</h2><p>${t.case.scopeText}</p></section>
</div>
<aside class="section section-mist" aria-labelledby="related-title"><div class="wrap">
<h2 id="related-title">${t.case.related}</h2>
<ul class="related">${related.map((p) => html`<li>${categoryLine(page, p)}<h3><a href="${p.featured ? page.toCase(p) : page.home(`#${p.id}`)}">${t.projects[p.id].title}</a></h3></li>`)}</ul>
</div></aside>
</article>`;

  return renderDocument(page, {
    kind: "case",
    title: fill(t.meta.caseTitle, { title: text.title }),
    description: text.summary,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      name: text.title,
      description: text.summary,
      url: absoluteUrl(lang, page.path),
      inLanguage: t.htmlLang,
      author: { "@type": "Person", name: profile.name, url: absoluteUrl(lang) },
    },
  }, body);
}

/** O GitHub Pages serve a 404 em qualquer profundidade, por isso os caminhos são absolutos. */
export function notFoundPage(): string {
  const page = createPage(DEFAULT_LANG, "", profile.basePath);
  const { notFound } = page.t;
  return renderDocument(page, { kind: "not-found", title: `${notFound.title} | ${profile.name}`, description: notFound.text },
    html`<section class="hero not-found">${heroArt(page.asset("images/grain.png"))}<div class="wrap hero-copy"><h1>${notFound.title}</h1><p class="lead">${notFound.text}</p><div class="actions"><a class="button button-primary" href="${page.home()}">${notFound.cta}</a></div></div></section>`);
}
