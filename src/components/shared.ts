import type { Project } from "../content/types.ts";
import { categoryDot } from "../graphics/shapes.ts";
import { type Html, html } from "../lib/html.ts";
import type { Page } from "../lib/page.ts";

export const sectionHead = (id: string, { title, lead }: { title: string; lead: string }): Html =>
  html`<header class="section-head"><h2 id="${id}">${title}</h2><p class="lead">${lead}</p></header>`;

export const categoryLine = ({ t }: Page, project: Project): Html => html`<ul class="category-line">
${project.categories.map((c) => html`<li>${categoryDot(c)}${t.categories[c]}</li>`)}
<li>${project.year}</li></ul>`;

export const tagList = ({ t }: Page, project: Project): Html =>
  html`<ul class="tags" aria-label="${t.collection.stack}">${project.stack.map((s) => html`<li>${s}</li>`)}</ul>`;

export const moduleList = ({ t }: Page, project: Project): Html =>
  html`<ul class="modules" aria-label="${t.featured.modules}">${t.projects[project.id].modules.map((m) => html`<li>${m}</li>`)}</ul>`;

export const metricLine = ({ lang }: Page, project: Project): Html | null =>
  project.metric && html`<p class="metric">${project.metric.text[lang]}</p>`;
