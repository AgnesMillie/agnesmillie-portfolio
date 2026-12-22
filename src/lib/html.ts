/** Marcação pronta para a página. Só html`` e raw() a produzem. */
export class Html {
  readonly value: string;

  constructor(value: string) {
    this.value = value;
  }
}

export type Child = Html | string | number | false | null | undefined | readonly Child[];

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };

export const escapeHtml = (text: string): string => text.replace(/[&<>"]/g, (char) => ENTITIES[char] ?? char);

function render(child: Child): string {
  if (child instanceof Html) return child.value;
  if (Array.isArray(child)) return child.map(render).join("");
  if (child === null || child === undefined || child === false) return "";
  return escapeHtml(String(child));
}

/** Template que escapa todo valor interpolado que não seja Html. */
export const html = (strings: TemplateStringsArray, ...children: Child[]): Html =>
  new Html(strings.reduce((out, part, i) => out + render(children[i - 1]) + part));

/** Para conteúdo gerado pelo próprio projeto, como caminhos SVG. Nunca para texto. */
export const raw = (value: string): Html => new Html(value);
