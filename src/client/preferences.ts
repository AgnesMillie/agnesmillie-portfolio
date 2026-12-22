type Theme = "light" | "dark";

const THEME_COLOR: Record<Theme, string> = { light: "#fafbf2", dark: "#101d17" };

function save(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Armazenamento bloqueado: a escolha vale só para esta página.
  }
}

export function setupTheme(): void {
  const button = document.querySelector<HTMLButtonElement>(".theme-toggle");
  if (!button) return;
  const root = document.documentElement;
  const system = matchMedia("(prefers-color-scheme: dark)");
  const current = (): Theme => {
    const chosen = root.dataset["theme"];
    return chosen === "light" || chosen === "dark" ? chosen : system.matches ? "dark" : "light";
  };

  const render = (): void => {
    const theme = current();
    button.dataset["active"] = theme;
    button.setAttribute("aria-label", (theme === "dark" ? button.dataset["labelLight"] : button.dataset["labelDark"]) ?? "");
    if (!root.dataset["theme"]) return;
    for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) meta.content = THEME_COLOR[theme];
  };

  button.addEventListener("click", () => {
    const next: Theme = current() === "dark" ? "light" : "dark";
    root.dataset["theme"] = next;
    save("am-theme", next);
    render();
  });
  system.addEventListener("change", render);
  render();
}

export function setupLanguageLinks(): void {
  for (const link of document.querySelectorAll<HTMLAnchorElement>("a[data-lang]")) {
    link.addEventListener("click", () => {
      save("am-lang", link.dataset["lang"] ?? "");
      link.search = location.search;
      link.hash = location.hash;
    });
  }
}
