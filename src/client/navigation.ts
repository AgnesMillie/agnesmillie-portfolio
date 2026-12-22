const inHeader = (target: EventTarget | null): boolean =>
  target instanceof Element && target.closest(".site-header") !== null;

export function setupMenu(): void {
  const button = document.querySelector<HTMLButtonElement>(".menu-toggle");
  const nav = document.querySelector<HTMLElement>(".site-nav");
  if (!button || !nav) return;

  const isOpen = (): boolean => button.getAttribute("aria-expanded") === "true";
  const setOpen = (open: boolean): void => {
    button.setAttribute("aria-expanded", String(open));
    nav.toggleAttribute("data-open", open);
  };

  button.addEventListener("click", () => setOpen(!isOpen()));
  nav.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !isOpen()) return;
    setOpen(false);
    button.focus();
  });
  document.addEventListener("pointerdown", (event) => {
    if (isOpen() && !inHeader(event.target)) setOpen(false);
  });
  nav.addEventListener("focusout", (event) => {
    if (isOpen() && event.relatedTarget && !inHeader(event.relatedTarget)) setOpen(false);
  });
}

/** Marca no menu a seção que cruza a faixa central da tela. */
export function setupActiveSection(): void {
  const sections = document.querySelectorAll<HTMLElement>("[data-section]");
  if (sections.length === 0 || !("IntersectionObserver" in globalThis)) return;
  const links = document.querySelectorAll<HTMLAnchorElement>(".nav-list [data-nav]");

  const observer = new IntersectionObserver((entries) => {
    const section = entries.find((entry) => entry.isIntersecting)?.target;
    if (!(section instanceof HTMLElement)) return;
    const id = section.dataset["section"] || section.id;
    for (const link of links) {
      if (link.dataset["nav"] === id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }, { rootMargin: "-40% 0px -59% 0px" });
  for (const section of sections) observer.observe(section);
}
