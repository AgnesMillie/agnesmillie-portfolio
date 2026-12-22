import { countByCategory, featuredProjects, fill } from "../content/index.ts";
import { profile } from "../content/profile.ts";
import { projects } from "../content/projects.ts";
import type { Category, FeaturedProject, Project, SkillTerm } from "../content/types.ts";
import { categoryDot, coverArt, growthMark, heroArt, icon, type IconName, portraitArt, tileArt, waves } from "../graphics/shapes.ts";
import { type Html, html, raw } from "../lib/html.ts";
import { absoluteUrl, createPage, type Page } from "../lib/page.ts";
import type { Lang } from "../content/types.ts";
import { renderDocument } from "./layout.ts";
import { categoryLine, metricLine, moduleList, sectionHead, tagList } from "./shared.ts";

const EXTERNAL = raw('target="_blank" rel="noopener noreferrer"');

function hero({ asset, t }: Page): Html {
  const facts: readonly (readonly [number, string])[] = [
    [profile.careerStart, t.hero.facts.since],
    [projects.length, t.hero.facts.projects],
    [profile.skills.length, t.hero.facts.areas],
  ];
  return html`<section class="hero" id="hero" aria-labelledby="hero-title" data-section>
${heroArt(asset("images/grain.png"))}
<div class="wrap hero-copy">
<p class="hero-signature">${t.hero.signature}</p>
<h1 id="hero-title">${profile.name}</h1>
<p class="hero-role">${t.hero.role}</p>
<p class="hero-text"><strong>${t.hero.position}</strong> ${t.hero.description}</p>
<div class="actions">
<a class="button button-primary" href="#projects">${t.hero.ctaProjects}</a>
<a class="button" href="#contact">${t.hero.ctaContact}</a>
<a class="text-link" href="${profile.contact.github}" ${EXTERNAL}>${icon("github")}${t.hero.github}</a>
</div>
<dl class="facts">${facts.map(([value, label]) => html`<div><dt>${label}</dt><dd>${value}</dd></div>`)}</dl>
</div>
</section>`;
}

function featuredTile(page: Page, project: FeaturedProject, index: number): Html {
  const { t } = page;
  const study = t.cases[project.id];
  const { title } = t.projects[project.id];
  return html`<article class="tile tile-${index + 1} vt-${project.id}">
${tileArt(41 + index * 13)}
${categoryLine(page, project)}
<h3><a href="${page.toCase(project)}">${title}</a></h3>
<p>${study.problem}</p>
${moduleList(page, project)}
${index === 0 && study.role && html`<p class="tile-role"><strong>${t.featured.role}</strong> ${study.role}</p>`}
${metricLine(page, project)}
<div class="tile-foot">${tagList(page, project)}<span class="tile-cta" aria-hidden="true">${t.featured.cta}</span></div>
</article>`;
}

const featured = (page: Page): Html => html`<section class="section" id="projects" aria-labelledby="projects-title" data-section><div class="wrap">
${sectionHead("projects-title", page.t.featured)}
<div class="tiles">${featuredProjects.map((p, i) => featuredTile(page, p, i))}</div>
</div></section>`;

function projectCard(page: Page, project: Project, index: number): Html {
  const { title, summary } = page.t.projects[project.id];
  return html`<li class="project-card" id="${project.id}" data-categories="${project.categories.join(" ")}" data-year="${project.year}" data-order="${index}"><article>
${coverArt(project.categories[0], index)}
<div class="card-body">
${categoryLine(page, project)}
<h3 tabindex="-1">${title}</h3>
<p>${summary}</p>
${metricLine(page, project)}
${tagList(page, project)}
${project.featured && html`<a class="text-link" href="${page.toCase(project)}">${page.t.featured.cta}<span class="sr-only">: ${title}</span></a>`}
</div></article></li>
`;
}

function collection(page: Page): Html {
  const c = page.t.collection;
  const filter = (id: Category | "all", label: string, count: number): Html =>
    html`<button type="button" class="filter" data-category="${id}" aria-pressed="${id === "all" ? "true" : "false"}">${id !== "all" && categoryDot(id)}${label} <span class="filter-count">${count}</span></button>
`;
  return html`<section class="section" id="collection" aria-labelledby="collection-title" data-section="projects"><div class="wrap">
${sectionHead("collection-title", c)}
<form class="toolbar" role="search" hidden data-count-one="${c.countOne}" data-count-many="${c.countMany}" data-count-shown="${c.countShown}">
<div class="field"><label for="q">${c.searchLabel}</label><div class="search-box">${icon("search")}<input id="q" type="search" autocomplete="off" spellcheck="false" placeholder="${c.searchHint}"></div></div>
<div class="field"><label for="sort">${c.sortLabel}</label><select id="sort"><option value="relevance">${c.sortRelevance}</option><option value="recent">${c.sortRecent}</option><option value="name">${c.sortName}</option></select></div>
<fieldset class="filters"><legend>${c.filterLabel}</legend>
${filter("all", c.all, projects.length)}${profile.categories.map((id) => filter(id, page.t.categories[id], countByCategory(id)))}</fieldset>
</form>
<div class="result-bar" hidden><p class="result-count"></p><button type="button" class="text-link clear-filters" hidden>${c.clear}</button></div>
<p class="sr-only" role="status" id="result-status"></p>
<ul class="project-grid" id="project-grid">
${projects.map((p, i) => projectCard(page, p, i))}</ul>
<div class="empty" hidden><h3>${c.emptyTitle}</h3><p>${c.emptyText}</p><button type="button" class="button clear-filters">${c.clear}</button></div>
<button type="button" class="button show-more" hidden>${c.more}</button>
</div></section>`;
}

const about = ({ t }: Page): Html => html`<section class="section section-mist" id="about" aria-labelledby="about-title" data-section>
<span class="anchor" id="philosophy"></span>
<div class="wrap">
<div class="about-grid">
${portraitArt()}
<div class="about-copy">
<h2 id="about-title">${t.about.title}</h2>
<p class="statement">${t.about.lead}</p>
<div class="prose">${t.about.paragraphs.map((p) => html`<p>${p}</p>`)}</div>
</div>
</div>
<h3 class="principles-title">${t.about.principlesTitle}</h3>
<dl class="principles">${t.about.principles.map(({ name, text }) => html`<div><dt>${name}</dt><dd>${text}</dd></div>`)}</dl>
</div></section>`;

function experience({ t }: Page): Html {
  const total = profile.experience.length;
  return html`<section class="section" id="experience" aria-labelledby="experience-title" data-section>
<span class="anchor" id="journey"></span>
<div class="wrap">
${sectionHead("experience-title", t.experience)}
<ol class="timeline">${profile.experience.map(({ id, from, to }, i) => {
    const item = t.experience.items[id];
    return html`<li>
${growthMark(total - i)}
<p class="period"><time datetime="${from}">${from}</time> &ndash; ${to ? html`<time datetime="${to}">${to}</time>` : t.experience.present}</p>
<div class="timeline-role"><h3>${item.role}</h3><p class="context">${item.context}${!to && html`<span class="current">${t.experience.current}</span>`}</p><p>${item.summary}</p></div>
<ul class="points">${item.points.map((p) => html`<li>${p}</li>`)}</ul>
</li>`;
  })}</ol>
</div></section>`;
}

function skills({ t }: Page): Html {
  const term = (item: string | { readonly term: SkillTerm }): Html => {
    if (typeof item !== "string") return html`<li>${t.skills.terms[item.term]}</li>`;
    const count = projects.filter((p) => p.stack.some((s) => s === item || s.startsWith(`${item} `))).length;
    if (count === 0) return html`<li>${item}</li>`;
    const label = fill(count === 1 ? t.skills.linkLabelOne : t.skills.linkLabel, { name: item, n: count });
    return html`<li><a href="?q=${encodeURIComponent(item)}#collection" data-query="${item}" aria-label="${label}">${item} <span>${count}</span></a></li>`;
  };
  return html`<section class="section" id="skills" aria-labelledby="skills-title" data-section>
<span class="anchor" id="technologies"></span><span class="anchor" id="ecosystem"></span><span class="anchor" id="services"></span>
<div class="wrap">
${sectionHead("skills-title", t.skills)}
<div class="ecosystem">${profile.skills.map(({ id, items }) => html`<div class="area area-${id}"><h3>${t.skills.areas[id].name}</h3><p>${t.skills.areas[id].text}</p><ul class="terms">${items.map(term)}</ul></div>
`)}</div>
</div></section>`;
}

const education = ({ t }: Page): Html => html`<section class="section" id="certifications" aria-labelledby="certifications-title" data-section><div class="wrap">
${sectionHead("certifications-title", t.education)}
<ul class="credentials">${profile.certifications.map(({ name, issuer, year, credentialUrl }) => html`<li><h3 lang="en">${name}</h3><p>${issuer}</p><time datetime="${year}">${year}</time>${credentialUrl && html`<a class="text-link" href="${credentialUrl}" ${EXTERNAL}>${t.education.credential}<span class="sr-only">: ${name}</span></a>`}</li>
`)}</ul>
</div></section>`;

const results = ({ t }: Page): Html => html`<section class="section" id="achievements" aria-labelledby="achievements-title"><div class="wrap">
<div class="results">
${sectionHead("achievements-title", t.results)}
<ul class="harvest">${profile.results.map((id) => html`<li><p class="harvest-number">${countByCategory(id)}</p><h3>${t.results.items[id].unit}</h3><p>${t.results.items[id].text}</p><a class="text-link" href="?cat=${id}#collection" data-filter="${id}">${t.results.cta}<span class="sr-only">: ${t.categories[id]}</span></a></li>
`)}</ul>
</div>
</div></section>`;

interface Channel {
  readonly href: string;
  readonly icon: IconName;
  readonly label: string;
  readonly attributes?: Html;
}

function contact(page: Page): Html {
  const { t } = page;
  const { email, github, linkedin, resume } = profile.contact;
  const channels: Channel[] = [
    ...(email ? [{ href: `mailto:${email}`, icon: "mail", label: t.contact.email } as const] : []),
    ...(linkedin ? [{ href: linkedin, icon: "linkedin", label: t.contact.linkedin, attributes: EXTERNAL } as const] : []),
    { href: github, icon: "github", label: t.contact.github, attributes: EXTERNAL },
    ...(resume ? [{ href: page.asset(resume), icon: "file", label: t.contact.resume, attributes: raw("download") } as const] : []),
  ];
  return html`${waves()}
<section class="contact" id="contact" aria-labelledby="contact-title" data-section><div class="wrap">
<h2 id="contact-title">${t.contact.title}</h2>
<div class="contact-copy">
<p class="lead">${t.contact.text}</p>
<p>${t.contact.availability}</p>
<div class="actions">${channels.map((c, i) => html`<a class="button ${i === 0 ? "button-light" : "button-on-deep"}" href="${c.href}" ${c.attributes}>${icon(c.icon)}${c.label}</a>`)}</div>
</div>
</div></section>`;
}

export function homePage(lang: Lang): string {
  const page = createPage(lang);
  const { t } = page;
  const sections = [hero, featured, collection, about, experience, skills, education, results, contact];
  return renderDocument(page, {
    kind: "home",
    title: t.meta.title,
    description: t.meta.description,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Person",
      name: profile.name,
      url: absoluteUrl(lang),
      jobTitle: t.hero.role,
      description: t.about.lead,
      knowsAbout: profile.skills.map(({ id }) => t.skills.areas[id].name),
      sameAs: [profile.contact.github, profile.contact.linkedin].filter(Boolean),
    },
  }, html`${sections.map((section) => section(page))}`);
}
