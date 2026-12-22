import { createRandom } from "../lib/random.ts";
import { type Point, smoothClosed } from "./shapes.ts";

const WIDTH = 1200;
const HEIGHT = 800;
const CELL = 20;

const n = (value: number): string => String(Math.round(value));

/** Relevo imaginário: soma de colinas suaves sobre um plano inclinado. */
function createTerrain(seed: number): (x: number, y: number) => number {
  const random = createRandom(seed);
  const hills = Array.from({ length: 7 }, () => ({
    x: random() * WIDTH,
    y: random() * HEIGHT,
    spread: 150 + random() * 230,
    height: (random() - 0.32) * 1.5,
    angle: random() * Math.PI,
  }));
  return (x, y) => hills.reduce((sum, hill) => {
    const [dx, dy] = [x - hill.x, y - hill.y];
    const u = dx * Math.cos(hill.angle) + dy * Math.sin(hill.angle);
    const v = dy * Math.cos(hill.angle) - dx * Math.sin(hill.angle);
    return sum + hill.height * Math.exp(-((u / hill.spread) ** 2 + (v / (hill.spread * 0.62)) ** 2));
  }, x * 0.0009 + y * 0.0004);
}

type Segment = readonly [Point, Point];

/** Marching squares: segmentos em que o relevo cruza a altitude dada. */
function traceLevel(terrain: (x: number, y: number) => number, level: number): Segment[] {
  const segments: Segment[] = [];
  for (let y = -CELL; y < HEIGHT + CELL; y += CELL) {
    for (let x = -CELL; x < WIDTH + CELL; x += CELL) {
      const corners: readonly Point[] = [[x, y], [x + CELL, y], [x + CELL, y + CELL], [x, y + CELL]];
      const heights = corners.map(([cx, cy]) => terrain(cx, cy) - level);
      const crossings: Point[] = [];
      for (let i = 0; i < 4; i += 1) {
        const j = (i + 1) % 4;
        const [a, b] = [heights[i]!, heights[j]!];
        if (a > 0 === b > 0) continue;
        const t = a / (a - b);
        const [p, q] = [corners[i]!, corners[j]!];
        crossings.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
      }
      for (let i = 0; i + 1 < crossings.length; i += 2) segments.push([crossings[i]!, crossings[i + 1]!]);
    }
  }
  return segments;
}

/** Une segmentos vizinhos em linhas contínuas. */
function joinSegments(segments: readonly Segment[]): Point[][] {
  const key = (p: Point): string => `${p[0].toFixed(2)},${p[1].toFixed(2)}`;
  const byPoint = new Map<string, Segment[]>();
  for (const segment of segments) {
    for (const p of segment) byPoint.set(key(p), [...(byPoint.get(key(p)) ?? []), segment]);
  }
  const used = new Set<Segment>();
  const extend = (line: Point[]): void => {
    for (;;) {
      const end = key(line.at(-1)!);
      const next = byPoint.get(end)?.find((s) => !used.has(s));
      if (!next) return;
      used.add(next);
      line.push(key(next[0]) === end ? next[1] : next[0]);
    }
  };
  const lines: Point[][] = [];
  for (const segment of segments) {
    if (used.has(segment)) continue;
    used.add(segment);
    const line = [...segment];
    extend(line);
    line.reverse();
    extend(line);
    if (line.length > 8) lines.push(line);
  }
  return lines;
}

function linePath(line: readonly Point[]): string {
  const [start, end] = [line[0], line.at(-1)];
  if (start && end && Math.hypot(start[0] - end[0], start[1] - end[1]) < 1) {
    return smoothClosed(line.slice(0, -1).filter((_, i) => i % 3 === 0));
  }
  const points = line.filter((_, i) => i % 2 === 0 || i === line.length - 1);
  const [first, ...rest] = points;
  if (!first) return "";
  const curves = rest.slice(0, -1).map((p, i) => {
    const next = rest[i + 1]!;
    return `Q${n(p[0])} ${n(p[1])} ${n((p[0] + next[0]) / 2)} ${n((p[1] + next[1]) / 2)}`;
  });
  const last = rest.at(-1) ?? first;
  return `M${n(first[0])} ${n(first[1])}${curves.join("")}L${n(last[0])} ${n(last[1])}`;
}

/**
 * Curvas de nível em branco sobre transparente. O CSS usa o arquivo como
 * máscara, então a cor vem do tema.
 */
export function contoursSvg(seed = 12): string {
  const terrain = createTerrain(seed);
  const styles = [[3.4, 0.9], [1.2, 0.55], [1.8, 0.7], [1, 0.45]] as const;
  const paths = Array.from({ length: 26 }, (_, i) => {
    const [width, opacity] = styles[i % styles.length]!;
    const d = joinSegments(traceLevel(terrain, -0.75 + i * 0.105)).map(linePath).join("");
    return d && `<path stroke-width="${width}" stroke-opacity="${opacity}" d="${d}"/>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" preserveAspectRatio="xMidYMid slice" fill="none" stroke="#fff" stroke-linecap="round">${paths.join("")}</svg>\n`;
}
