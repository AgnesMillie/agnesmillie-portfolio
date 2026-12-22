/** Busca, filtro, ordenação e expansão da coleção. Sem este módulo, todos os projetos aparecem. */
const PAGE_SIZE = matchMedia("(width < 44rem)").matches ? 6 : 9;
const STORAGE_KEY = "am-collection";

type Sort = "relevance" | "recent" | "name";

interface Card {
  readonly element: HTMLElement;
  readonly heading: HTMLElement;
  readonly text: string;
  readonly categories: readonly string[];
  readonly year: number;
  readonly order: number;
}

interface State {
  query: string;
  category: string;
  sort: Sort;
  limit: number;
}

const normalize = (text: string): string =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();

const isSort = (value: string | null): value is Sort => value === "relevance" || value === "recent" || value === "name";

function find<T extends Element>(root: ParentNode, selector: string): T {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`Elemento ausente: ${selector}`);
  return element;
}

/** Nos estudos de caso, devolve o visitante à coleção com os filtros que estavam ativos. */
export function restoreCollectionLink(): void {
  const link = document.querySelector<HTMLAnchorElement>(".back-link");
  if (!link) return;
  try {
    link.search = sessionStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    // Sem armazenamento, o link segue para a coleção sem filtros.
  }
}

export function setupCollection(): void {
  const section = document.querySelector<HTMLElement>("#collection");
  if (!section) return;

  const form = find<HTMLFormElement>(section, ".toolbar");
  const input = find<HTMLInputElement>(section, "#q");
  const sort = find<HTMLSelectElement>(section, "#sort");
  const grid = find<HTMLElement>(section, "#project-grid");
  const heading = find<HTMLElement>(section, "h2");
  const bar = find<HTMLElement>(section, ".result-bar");
  const countText = find<HTMLElement>(section, ".result-count");
  const status = find<HTMLElement>(section, "#result-status");
  const more = find<HTMLButtonElement>(section, ".show-more");
  const empty = find<HTMLElement>(section, ".empty");
  const clearInBar = find<HTMLButtonElement>(bar, ".clear-filters");
  const filters = [...section.querySelectorAll<HTMLButtonElement>(".filter")];
  const locale = document.documentElement.lang;

  const cards = [...grid.querySelectorAll<HTMLElement>(".project-card")].map((element): Card => ({
    element,
    heading: find<HTMLElement>(element, "h3"),
    text: normalize(element.textContent ?? ""),
    categories: (element.dataset["categories"] ?? "").split(" "),
    year: Number(element.dataset["year"]),
    order: Number(element.dataset["order"]),
  }));

  const sorters: Record<Sort, (a: Card, b: Card) => number> = {
    relevance: (a, b) => a.order - b.order,
    recent: (a, b) => b.year - a.year || a.order - b.order,
    name: (a, b) => (a.heading.textContent ?? "").localeCompare(b.heading.textContent ?? "", locale),
  };

  const params = new URLSearchParams(location.search);
  const categoryParam = params.get("cat");
  const sortParam = params.get("sort");
  const state: State = {
    query: (params.get("q") ?? "").slice(0, 80),
    category: categoryParam && filters.some((f) => f.dataset["category"] === categoryParam) ? categoryParam : "all",
    sort: isSort(sortParam) ? sortParam : "relevance",
    limit: PAGE_SIZE,
  };
  let announceTimer: ReturnType<typeof setTimeout> | undefined;

  const writeUrl = (): void => {
    const next = new URLSearchParams();
    if (state.query) next.set("q", state.query);
    if (state.category !== "all") next.set("cat", state.category);
    if (state.sort !== "relevance") next.set("sort", state.sort);
    const search = next.size > 0 ? `?${next}` : "";
    history.replaceState(history.state, "", `${location.pathname}${search}${location.hash}`);
    try {
      sessionStorage.setItem(STORAGE_KEY, search);
    } catch {
      // A URL já guarda a seleção; o armazenamento só melhora o link de retorno.
    }
  };

  const describe = (total: number, shown: number): string => {
    const { countOne = "", countMany = "", countShown = "" } = form.dataset;
    if (shown < total) return countShown.replace("{shown}", String(shown)).replace("{n}", String(total));
    return total === 1 ? countOne : countMany.replace("{n}", String(total));
  };

  const render = (): readonly Card[] => {
    const words = normalize(state.query).split(" ").filter(Boolean);
    const found = cards
      .filter((card) => (state.category === "all" || card.categories.includes(state.category)) && words.every((w) => card.text.includes(w)))
      .sort(sorters[state.sort]);
    const visible = new Set(found.slice(0, state.limit));
    for (const card of cards) card.element.hidden = !visible.has(card);
    // Reordenar o DOM mantém iguais a ordem visual, a de leitura e a do teclado.
    grid.append(...found.map((card) => card.element));

    const message = describe(found.length, visible.size);
    countText.textContent = message;
    clearTimeout(announceTimer);
    announceTimer = setTimeout(() => { status.textContent = message; }, 600);

    grid.hidden = found.length === 0;
    empty.hidden = found.length > 0;
    more.hidden = visible.size === found.length;
    clearInBar.hidden = found.length === 0 || (!state.query && state.category === "all");
    for (const f of filters) f.setAttribute("aria-pressed", String(f.dataset["category"] === state.category));
    if (input.value !== state.query) input.value = state.query;
    sort.value = state.sort;
    return found;
  };

  const update = (changes: Partial<State>): void => {
    Object.assign(state, { limit: PAGE_SIZE }, changes);
    render();
    writeUrl();
  };

  input.addEventListener("input", () => update({ query: input.value }));
  sort.addEventListener("change", () => update({ sort: isSort(sort.value) ? sort.value : "relevance" }));
  form.addEventListener("submit", (event) => event.preventDefault());
  for (const f of filters) f.addEventListener("click", () => update({ category: f.dataset["category"] ?? "all" }));
  for (const button of section.querySelectorAll<HTMLButtonElement>(".clear-filters")) {
    button.addEventListener("click", () => {
      update({ query: "", category: "all" });
      input.focus();
    });
  }
  more.addEventListener("click", () => {
    const firstNew = state.limit;
    state.limit += PAGE_SIZE;
    render()[firstNew]?.heading.focus();
  });

  // Links de outras seções aplicam o filtro sem recarregar a página.
  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element) || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const link = event.target.closest<HTMLElement>("a[data-query], a[data-filter]");
    if (!link) return;
    event.preventDefault();
    update({ query: link.dataset["query"] ?? "", category: link.dataset["filter"] ?? "all" });
    section.scrollIntoView();
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  });

  /** Um link direto para um projeto precisa encontrá-lo visível. */
  const revealHash = (): void => {
    const target = cards.find((card) => `#${card.element.id}` === location.hash);
    if (!target) return;
    if (target.element.hidden) {
      Object.assign(state, { query: "", category: "all", limit: cards.length });
      render();
    }
    target.element.scrollIntoView();
  };

  form.hidden = false;
  bar.hidden = false;
  render();
  writeUrl();
  if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  revealHash();
  addEventListener("hashchange", revealHash);
}
