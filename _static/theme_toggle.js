/* Two-state theme switcher (light <-> dark), skipping pydata-sphinx-theme's "auto" mode. */
(function () {
  "use strict";

  function safeSetStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_) {}
  }

  function applyTheme(theme) {
    const next = theme === "dark" ? "dark" : "light";
    document.documentElement.dataset.mode = next;
    document.documentElement.dataset.theme = next;
    safeSetStorage("mode", next);
    safeSetStorage("theme", next);

    document.querySelectorAll(".dropdown-menu").forEach(function (el) {
      el.classList.toggle("dropdown-menu-dark", next === "dark");
    });
  }

  // Normalize any previously stored "auto" or invalid mode immediately on load
  const initialMode = document.documentElement.dataset.mode;
  if (initialMode !== "light" && initialMode !== "dark") {
    const fallbackTheme =
      document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    applyTheme(fallbackTheme);
  }

  // Intercept theme button clicks in capture phase before pydata-sphinx-theme's 3-state handler
  document.addEventListener(
    "click",
    function (event) {
      const target =
        event.target instanceof Element
          ? event.target
          : event.target && event.target.parentElement;
      const btn = target && target.closest(".theme-switch-button");
      if (!btn) return;

      event.preventDefault();
      event.stopImmediatePropagation();

      const current =
        document.documentElement.dataset.theme === "dark" ? "dark" : "light";
      applyTheme(current === "dark" ? "light" : "dark");
    },
    true
  );
})();
