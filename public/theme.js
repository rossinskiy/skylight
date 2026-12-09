// Loaded in <head> so the saved theme applies before first paint.
const root = document.documentElement;
root.classList.add("js");
const saved = localStorage.getItem("theme");
if (saved) root.dataset.theme = saved;

addEventListener("DOMContentLoaded", () => {
  document.querySelector("[data-theme-toggle]")?.addEventListener("click", () => {
    const light = root.dataset.theme
      ? root.dataset.theme === "light"
      : matchMedia("(prefers-color-scheme: light)").matches;
    root.dataset.theme = light ? "dark" : "light";
    localStorage.setItem("theme", root.dataset.theme);
  });
  for (const el of document.querySelectorAll("[data-year]")) el.textContent = new Date().getFullYear();
});

addEventListener("DOMContentLoaded", () => {
  const note = document.querySelector("[data-note]");
  if (!note || localStorage.getItem("note")) return;
  note.hidden = false;
  note.querySelector("button").addEventListener("click", () => {
    note.hidden = true;
    localStorage.setItem("note", "1");
  });
});
