import { content, DEFAULT_LANG, LANGUAGES } from "../content/index.ts";
import { profile } from "../content/profile.ts";
import type { Content } from "../content/types.ts";
import { icon, monogram, sprite } from "../graphics/shapes.ts";
import { type Html, html, raw } from "../lib/html.ts";
import { absoluteUrl, type Page } from "../lib/page.ts";

const CSP = [
  "default-src 'none'", "script-src 'self'", "style-src 'self'", "font-src 'self'", "img-src 'self'",
  "connect-src 'none'", "base-uri 'none'", "form-action 'none'",
].join("; ");

export interface Meta {
  readonly kind: "home" | "case" | "not-found";
  readonly title: string;
  readonly description: string;
  readonly jsonLd?: Record<string, unknown>;
}

function head(page: Page, { kind, title, description, jsonLd }: Meta): Html {
  const { asset, lang, path, t } = page;
  const url = absoluteUrl(lang, path);
  const locale = LANGUAGES.find(({ id }) => id === lang)?.locale;
  const indexing = kind === "not-found"
    ? html`<meta name="robots" content="noindex">`
    : html`<link rel="canonical" href="${url}">
${LANGUAGES.map(({ id }) => html`<link rel="alternate" hreflang="${content[id].htmlLang}" href="${absoluteUrl(id, path)}">
`)}<link rel="alternate" hreflang="x-default" href="${absoluteUrl(DEFAULT_LANG, path)}">`;
  return html`<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="${raw(CSP)}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="author" content="${profile.name}">
${indexing}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${profile.name}">
<meta property="og:locale" content="${locale}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${profile.siteUrl}assets/images/social.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${t.meta.imageAlt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#fafbf2" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#101d17" media="(prefers-color-scheme: dark)">
<link rel="icon" href="${asset("icons/favicon.svg")}" type="image/svg+xml">
<link rel="icon" href="${asset("icons/favicon-32.png")}" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="${asset("icons/apple-touch-icon.png")}">
<link rel="preload" href="${asset("fonts/manrope-latin.woff2")}" as="font" type="font/woff2" crossorigin>
<script src="${asset("js/boot.js")}"></script>
<link rel="stylesheet" href="${asset("site.css")}">
<script type="module" src="${asset("js/main.js")}"></script>
${jsonLd && html`<script type="application/ld+json">${raw(JSON.stringify(jsonLd).replaceAll("<", "\\u003c"))}</script>`}`;
}

const NAV: readonly (readonly [key: keyof Content["nav"], section: string])[] = [
  ["home", "hero"], ["projects", "projects"], ["about", "about"], ["experience", "experience"],
  ["skills", "skills"], ["education", "certifications"], ["contact", "contact"],
];

const navItems = (page: Page, items = NAV): Html[] =>
  items.map(([key, section]) => html`<li><a href="${page.home(`#${section}`)}" data-nav="${section}">${page.t.nav[key]}</a></li>
`);

const brand = (page: Page): Html => html`<a class="brand" href="${page.home()}">${monogram()}<span>${profile.name}</span></a>`;

const header = (page: Page): Html => {
  const { nav } = page.t;
  return html`<a class="skip-link" href="#main">${nav.skip}</a>
<header class="site-header" id="top"><div class="wrap header-row">
${brand(page)}
<button class="icon-button menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav">${icon("menu")}${icon("close")}<span class="sr-only">${nav.menu}</span></button>
<nav class="site-nav" id="site-nav" aria-label="${nav.label}"><ul class="nav-list">
${navItems(page)}</ul></nav>
<div class="preferences">
<ul class="lang-list" aria-label="${nav.language}">
${LANGUAGES.map(({ id, label, name }) => {
    const code = content[id].htmlLang;
    return html`<li><a href="${page.toLang(id)}" lang="${code}" hreflang="${code}" data-lang="${id}"${id === page.lang && raw(' aria-current="true"')}><span aria-hidden="true">${label}</span><span class="sr-only">${name}</span></a></li>
`;
  })}</ul>
<button class="icon-button theme-toggle" type="button" data-label-dark="${nav.themeDark}" data-label-light="${nav.themeLight}" aria-label="${nav.themeDark}">${icon("moon")}${icon("sun")}</button>
</div>
</div></header>`;
};

const footer = (page: Page): Html => html`<footer class="site-footer"><div class="wrap">
<div class="footer-row">
${brand(page)}
<nav aria-label="${page.t.footer.label}"><ul class="footer-links">
${navItems(page, NAV.slice(1))}<li><a href="${profile.contact.github}" target="_blank" rel="noopener noreferrer">GitHub</a></li>
</ul></nav>
</div>
<div class="footer-row footer-note">
<p>&copy; ${profile.copyrightYear} ${profile.name}. ${page.t.footer.rights}</p>
<a href="#top">${page.t.footer.top}</a>
</div>
</div></footer>`;

export const renderDocument = (page: Page, meta: Meta, body: Html): string => html`<!DOCTYPE html>
<html lang="${page.t.htmlLang}" data-page="${meta.kind}" data-lang="${page.lang}">
<head>
${head(page, meta)}
</head>
<body>
${sprite()}
${header(page)}
<main id="main" tabindex="-1">
${body}
</main>
${footer(page)}
</body>
</html>
`.value;
