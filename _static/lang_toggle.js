/* Two-state language switcher (RU <-> EN) styled to match sphinx-book-theme's
   native header icon buttons (download, fullscreen, light/dark theme).
   Works across GitHub Pages subpaths, localhost, custom domains, and file:// URLs. */
(function () {
  "use strict";

  const STORAGE_KEY = "ml_vis_lang";

  function safeGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function safeSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_) {}
  }

  function getCurrentLang() {
    const lang = (document.documentElement.getAttribute("lang") || "ru").toLowerCase();
    return lang.startsWith("en") ? "en" : "ru";
  }

  function getTargetUrl(targetLang) {
    const currentLang = getCurrentLang();
    if (targetLang === currentLang) return window.location.href;

    const currentUrl = new URL(window.location.href);
    const contentRoot = document.documentElement.dataset.content_root || "./";
    const rootUrl = new URL(contentRoot, currentUrl);

    let relPath = "";
    if (currentUrl.pathname.startsWith(rootUrl.pathname)) {
      relPath = currentUrl.pathname.slice(rootUrl.pathname.length);
    }
    if (!relPath || relPath.endsWith("/")) {
      relPath += "index.html";
    }

    const targetRoot =
      targetLang === "en" ? new URL("en/", rootUrl) : new URL("../", rootUrl);
    const dest = new URL(relPath, targetRoot);
    dest.search = currentUrl.search;
    dest.hash = currentUrl.hash;
    return dest.href;
  }

  // On the default Russian landing page, respect a saved English preference.
  (function maybeRedirectLanding() {
    const currentLang = getCurrentLang();
    if (currentLang !== "ru") return;
    if (safeGet(STORAGE_KEY) !== "en") return;

    const currentUrl = new URL(window.location.href);
    const contentRoot = document.documentElement.dataset.content_root || "./";
    const rootUrl = new URL(contentRoot, currentUrl);
    const relPath = currentUrl.pathname.startsWith(rootUrl.pathname)
      ? currentUrl.pathname.slice(rootUrl.pathname.length)
      : "";
    if (relPath === "" || relPath === "index.html") {
      window.location.replace(getTargetUrl("en"));
    }
  })();

  function mountSwitcher() {
    const container = document.querySelector(".article-header-buttons");
    if (!container || container.querySelector(".lang-switch-button")) return;

    const currentLang = getCurrentLang();
    const nextLang = currentLang === "en" ? "ru" : "en";
    const tooltipText =
      currentLang === "en" ? "Переключить на русский (RU)" : "Switch to English (EN)";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-sm navbar-btn lang-switch-button";
    btn.title = tooltipText;
    btn.setAttribute("aria-label", tooltipText);
    btn.setAttribute("data-bs-placement", "bottom");
    btn.setAttribute("data-bs-toggle", "tooltip");
    btn.setAttribute("data-bs-trigger", "hover");
    btn.innerHTML =
      '<span class="btn__icon-container"><i class="fa-solid fa-globe" aria-hidden="true"></i></span>' +
      '<span class="lang-switch-code">' +
      currentLang.toUpperCase() +
      "</span>";

    btn.addEventListener("click", function () {
      safeSet(STORAGE_KEY, nextLang);
      window.location.href = getTargetUrl(nextLang);
    });

    const themeBtn = container.querySelector(".theme-switch-button");
    if (themeBtn && themeBtn.parentNode === container) {
      container.insertBefore(btn, themeBtn);
    } else {
      container.appendChild(btn);
    }

    if (
      document.readyState === "complete" &&
      window.bootstrap &&
      typeof window.bootstrap.Tooltip === "function"
    ) {
      try {
        window.bootstrap.Tooltip.getOrCreateInstance(btn, {
          delay: { show: 500, hide: 100 },
          trigger: "hover",
        });
      } catch (_) {}
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountSwitcher);
  } else {
    mountSwitcher();
  }
})();
