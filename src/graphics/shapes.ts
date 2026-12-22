import type { Category } from "../content/types.ts";
import { type Html, html, raw } from "../lib/html.ts";
import { createRandom } from "../lib/random.ts";

export type Point = readonly [x: number, y: number];

const n = (value: number): string => String(Math.round(value * 10) / 10);

/** Curva fechada e suave (Catmull-Rom convertida em Bézier) que passa por todos os pontos. */
export function smoothClosed(points: readonly Point[], tension = 1): string {
  const at = (i: number): Point => points[(i + points.length) % points.length]!;
  const k = tension / 6;
  const segments = points.map((_, i) => {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    return `C${n(p1[0] + (p2[0] - p0[0]) * k)} ${n(p1[1] + (p2[1] - p0[1]) * k)} ${n(p2[0] - (p3[0] - p1[0]) * k)} ${n(p2[1] - (p3[1] - p1[1]) * k)} ${n(p2[0])} ${n(p2[1])}`;
  });
  return `M${n(at(0)[0])} ${n(at(0)[1])}${segments.join("")}Z`;
}

interface Blob {
  readonly x: number;
  readonly y: number;
  readonly rx: number;
  readonly ry: number;
  readonly seed: number;
  /** 0 é uma elipse; 0.3 já é bem irregular. */
  readonly wobble?: number;
}

/** Forma orgânica: elipse deformada por harmônicos de baixa frequência. */
export function blobPath({ x, y, rx, ry, seed, wobble = 0.16 }: Blob): string {
  const random = createRandom(seed);
  const [a, b, c] = [random() * 6.28, random() * 6.28, random() * 6.28];
  const points = Array.from({ length: 9 }, (_, i): Point => {
    const t = (i / 9) * Math.PI * 2;
    const radius = 1 + wobble * (Math.sin(t + a) * 0.5 + Math.sin(2 * t + b) + Math.sin(3 * t + c) * 0.35);
    return [x + Math.cos(t) * rx * radius, y + Math.sin(t) * ry * radius];
  });
  return smoothClosed(points);
}

/** Curvas concêntricas de uma mesma forma, como o relevo de um mapa. */
const ringsPath = (blob: Blob, steps: readonly number[]): string =>
  steps.map((s) => blobPath({ ...blob, rx: blob.rx * s, ry: blob.ry * s })).join("");

/** Composição principal: camadas translúcidas de musgo, sálvia, areia e pedra, com grão de papel. */
export const heroArt = (grainUrl: string): Html => {
  const sage: Blob = { x: 300, y: 262, rx: 236, ry: 208, seed: 23, wobble: 0.24 };
  const beige: Blob = { x: 566, y: 226, rx: 168, ry: 176, seed: 37, wobble: 0.13 };
  const stone: Blob = { x: 262, y: 590, rx: 150, ry: 142, seed: 52, wobble: 0.14 };
  const grain = (blob: Blob): Html => html`<path fill="url(#grain)" d="${blobPath(blob)}"/>`;
  const moss: Blob = { x: 520, y: 470, rx: 250, ry: 268, seed: 11, wobble: 0.2 };
  const sand: Blob = { x: 372, y: 392, rx: 192, ry: 156, seed: 4, wobble: 0.17 };
  return html`<svg class="hero-art" viewBox="0 0 820 800" aria-hidden="true" focusable="false">
<defs><pattern id="grain" width="96" height="96" patternUnits="userSpaceOnUse"><image href="${grainUrl}" width="96" height="96"/></pattern></defs>
<g class="layer layer-1"><path class="f-sage" d="${blobPath(sage)}"/>${grain(sage)}</g>
<g class="layer layer-2"><path class="f-moss" d="${blobPath(moss)}"/>${grain(moss)}<path class="lines" d="${ringsPath(moss, [0.88, 0.76, 0.64, 0.52, 0.4, 0.28, 0.16])}"/></g>
<g class="layer layer-3"><path class="f-beige" d="${blobPath(beige)}" fill-opacity=".82"/>${grain(beige)}</g>
<g class="layer layer-4"><path class="f-sand" d="${blobPath(sand)}" fill-opacity=".93"/>${grain(sand)}</g>
<g class="layer layer-5"><path class="f-stone" d="${blobPath(stone)}"/>${grain(stone)}<path class="lines on-light" d="${ringsPath(stone, [0.82, 0.62, 0.42, 0.22])}"/></g>
</svg>`;
};

/** Ondas em camadas que levam ao fechamento da página. */
export const waves = (): Html => html`<svg class="waves" viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true" focusable="false">
<path class="f-mist" d="M0 196C190 60 420 20 640 74C860 128 960 190 1130 172C1270 158 1370 92 1440 34V260H0Z"/>
<path class="f-sage" fill-opacity=".7" d="M0 120C120 116 220 164 380 176C560 190 690 92 900 86C1100 80 1250 190 1440 176V260H0Z"/>
<path class="f-contact" d="M0 214C240 236 420 224 620 180C840 132 1010 128 1180 158C1290 178 1380 182 1440 168V261H0Z"/>
</svg>`;

/** Canto orgânico dos blocos em destaque. */
export const tileArt = (seed: number): Html => {
  const blob: Blob = { x: 262, y: 236, rx: 196, ry: 176, seed, wobble: 0.2 };
  return html`<svg class="tile-art" viewBox="0 0 400 400" aria-hidden="true" focusable="false"><path class="tile-shape" d="${blobPath(blob)}"/><path class="tile-shape" d="${blobPath({ x: 330, y: 150, rx: 130, ry: 120, seed: seed + 7 })}"/><path class="lines" d="${ringsPath(blob, [0.86, 0.7, 0.54, 0.38, 0.22])}"/></svg>`;
};

/** Capa abstrata de cada projeto: cores pela categoria, formas pela posição no inventário. */
export function coverArt(category: Category, seed: number): Html {
  const random = createRandom(seed * 97 + 5);
  const between = (min: number, max: number) => min + random() * (max - min);
  const first: Blob = { x: between(60, 150), y: between(20, 90), rx: between(90, 130), ry: between(62, 92), seed: seed + 100, wobble: 0.2 };
  const second: Blob = { x: between(230, 330), y: between(60, 130), rx: between(90, 140), ry: between(66, 96), seed: seed + 200, wobble: 0.2 };
  const third: Blob = { x: between(160, 240), y: between(30, 120), rx: between(50, 80), ry: between(44, 66), seed: seed + 300, wobble: 0.16 };
  return html`<svg class="cover cover-${category}" viewBox="0 0 400 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><path class="c1" d="${blobPath(first)}"/><path class="c2" d="${blobPath(second)}"/><path class="c3" d="${blobPath(third)}"/><path class="lines" d="${ringsPath(second, [0.8, 0.6, 0.4, 0.2])}"/></svg>`;
}

const DOT_SEEDS: Record<Category, number> = { docs: 3, web: 14, enterprise: 25, data: 36, security: 47, ai: 58 };

/** Marca de categoria: uma pedra de contorno próprio para cada uma. */
export const categoryDot = (category: Category): Html =>
  html`<svg class="dot dot-${category}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${blobPath({ x: 12, y: 12, rx: 9, ry: 8.4, seed: DOT_SEEDS[category], wobble: 0.13 })}"/></svg>`;

/** Marcador da trajetória: cada etapa acrescenta uma camada. */
export function growthMark(layers: number): Html {
  const base: Blob = { x: 48, y: 48, rx: 42, ry: 42, seed: 8, wobble: 0.08 };
  const scales = [0.34, 0.67, 1].slice(0, layers).reverse();
  return html`<svg class="growth" viewBox="0 0 96 96" aria-hidden="true" focusable="false">${scales.map((s, i) => html`<path class="g${scales.length - i}" d="${blobPath({ ...base, rx: base.rx * s, ry: base.ry * s })}"/>`)}</svg>`;
}

export const portraitArt = (): Html => html`<svg class="portrait" viewBox="0 0 400 420" aria-hidden="true" focusable="false">
<path class="f-sage" d="${blobPath({ x: 178, y: 176, rx: 160, ry: 150, seed: 8, wobble: 0.2 })}"/>
<path class="f-sand" fill-opacity=".88" d="${blobPath({ x: 272, y: 292, rx: 112, ry: 104, seed: 31, wobble: 0.16 })}"/>
<path class="f-moss" d="${blobPath({ x: 196, y: 226, rx: 118, ry: 122, seed: 64, wobble: 0.12 })}"/>
<use href="#monogram" class="portrait-mark" x="142" y="172" width="108" height="108"/></svg>`;

/** AM em um só traço: o arco e a travessa leem A; o vale central, M. */
const MONOGRAM = "M5 28V15A11 11 0 0 1 27 15V28M5 15L16 25L27 15";

const stroke = (d: string): string =>
  `<path fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;

const ICONS = {
  sun: stroke("M12 7.5a4.5 4.5 0 1 0 0 9a4.5 4.5 0 0 0 0-9M12 2.5v1.6M12 19.9v1.6M2.5 12h1.6M19.9 12h1.6M5.3 5.3l1.1 1.1M17.6 17.6l1.1 1.1M5.3 18.7l1.1-1.1M17.6 6.4l1.1-1.1"),
  moon: stroke("M20 14.4A8.4 8.4 0 0 1 9.6 4a8.4 8.4 0 1 0 10.4 10.4Z"),
  menu: stroke("M4 8h16M4 16h16"),
  close: stroke("M6 6l12 12M18 6L6 18"),
  chevron: stroke("M7 10l5 5l5-5"),
  search: stroke("M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 0 0 0-13M15.4 15.4L20 20"),
  mail: stroke("M4 6h16v12H4zM4 7l8 6l8-6"),
  file: stroke("M7 3.5h7l4 4v13H7zM14 3.5v4h4M10 12h5M10 15.5h5"),
  github: `<path fill="currentColor" d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.1-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.1.39-1.99 1.03-2.69a3.6 3.6 0 0 1 .1-2.65s.84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85V21c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/>`,
  linkedin: `<path fill="currentColor" d="M4.98 3.5a2.5 2.5 0 1 1 0 5a2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3zM9.5 9.75h3.83v1.54h.05c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.13V21h-4v-5c0-1.2-.02-2.73-1.66-2.73-1.67 0-1.92 1.3-1.92 2.64V21H9.5z"/>`,
} as const;

export type IconName = keyof typeof ICONS;

export const sprite = (): Html => raw(
  `<svg class="sprite" width="0" height="0" aria-hidden="true" focusable="false">` +
  `<symbol id="monogram" viewBox="0 0 32 32"><path fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" d="${MONOGRAM}"/></symbol>` +
  Object.entries(ICONS).map(([id, body]) => `<symbol id="i-${id}" viewBox="0 0 24 24">${body}</symbol>`).join("") +
  `</svg>`);

export const icon = (name: IconName): Html => html`<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;
export const monogram = (): Html => html`<svg class="monogram" aria-hidden="true" focusable="false"><use href="#monogram"/></svg>`;

export const faviconSvg = (): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#203d30"/><path transform="translate(4.8 3.6) scale(.7)" fill="none" stroke="#e9edd9" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" d="${MONOGRAM}"/></svg>\n`;
