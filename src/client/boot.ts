/* Roda antes da primeira pintura: aplica tema e idioma salvos sem piscar a tela. */
(() => {
  const root = document.documentElement;
  root.classList.add("js");

  const read = (key: string): string | null => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };

  const theme = read("am-theme");
  if (theme === "light" || theme === "dark") root.dataset["theme"] = theme;

  // Só a entrada direta na raiz respeita o idioma salvo; a navegação interna já é explícita.
  const lang = read("am-lang");
  const atRoot = root.dataset["page"] === "home" && root.dataset["lang"] === "pt-br";
  const internal = document.referrer.startsWith(`${location.origin}/`);
  if (atRoot && !internal && (lang === "en" || lang === "es")) {
    location.replace(`${lang}/${location.search}${location.hash}`);
  }
})();
