// Small conveniences. Without this file the page still shows all texts and links.
(() => {
  const root = document.documentElement;
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];

  // ---------- Theme: as on the device, light or dark ----------
  // The first line in the page's <head> has already set it, here it only changes.
  const themeButton = $(".theme-toggle");
  const darkDevice = matchMedia("(prefers-color-scheme: dark)");

  function setTheme(setting) {
    root.dataset.themeSetting = setting;
    root.dataset.theme = setting === "system" ? (darkDevice.matches ? "dark" : "light") : setting;
    const label = `${themeButton.dataset.label}: ${themeButton.dataset[setting]}`;
    themeButton.setAttribute("aria-label", label);
    themeButton.title = label;
    try {
      if (setting === "system") localStorage.removeItem("theme");
      else localStorage.setItem("theme", setting);
    } catch { /* private window: the choice lasts until the page is closed */ }
  }

  themeButton.addEventListener("click", () => {
    // the first click always changes what you see, then the other theme, then back to the device setting
    const order = darkDevice.matches ? ["system", "light", "dark"] : ["system", "dark", "light"];
    setTheme(order[(order.indexOf(root.dataset.themeSetting) + 1) % 3]);
  });
  darkDevice.addEventListener("change", () => setTheme(root.dataset.themeSetting));
  setTheme(root.dataset.themeSetting);

  // ---------- Menu on narrow screens ----------
  const menu = $(".menu");
  const menuButton = $(".menu-toggle");

  function openMenu(open) {
    menu.classList.toggle("open", open);
    menuButton.setAttribute("aria-expanded", open);
  }
  menuButton.addEventListener("click", () => openMenu(!menu.classList.contains("open")));
  menu.addEventListener("click", (e) => e.target.closest("a") && openMenu(false));
  document.addEventListener("click", (e) => e.target.closest(".navbar") || openMenu(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("open")) {
      openMenu(false);
      menuButton.focus();
    }
  });

  // ---------- Current section in the menu, reading progress under the bar ----------
  const links = $$(".menu a");
  const targets = links.map((a) => $(a.hash));
  let picked = links.find((a) => a.hash === location.hash); // stays marked until the reader scrolls on

  function follow() {
    const y = scrollY;
    const end = root.scrollHeight - innerHeight;
    const line = innerHeight * 0.35;
    let current = links[0];
    targets.forEach((section, i) => { if (section.getBoundingClientRect().top <= line) current = links[i]; });
    if (y >= end - 2) current = links.at(-1);
    current = picked || current;
    links.forEach((a) => a === current ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
    $(".progress").style.transform = `scaleX(${end > 0 ? Math.min(y / end, 1) : 0})`;
  }

  let waiting = false;
  function onScroll() {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => { waiting = false; follow(); });
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  for (const type of ["wheel", "touchmove", "keydown", "pointerdown"]) {
    addEventListener(type, () => { picked = null; }, { passive: true });
  }
  links.forEach((a) => a.addEventListener("click", () => { picked = a; follow(); }));
  follow();

  // ---------- Another language opens at the section you are reading ----------
  $$(".languages a").forEach((a) => a.addEventListener("click", () => {
    const here = links.find((link) => link.hasAttribute("aria-current"));
    a.hash = here === links[0] ? "" : here.hash;
  }));
})();
