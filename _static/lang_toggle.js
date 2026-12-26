/* Language switcher (RU <-> EN) injected into sphinx-book-theme's article header.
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
    if (!container || container.querySelector(".lang-switch-group")) return;

    const currentLang = getCurrentLang();
    const group = document.createElement("div");
    group.className = "lang-switch-group";
    group.setAttribute("role", "group");
    group.setAttribute(
      "aria-label",
      currentLang === "en" ? "Language switcher" : "Переключатель языка"
    );

    const langs = [
      { code: "ru", label: "RU", title: "Русский" },
      { code: "en", label: "EN", title: "English" },
    ];

    langs.forEach(function (item) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "lang-switch-btn" + (currentLang === item.code ? " is-active" : "");
      btn.textContent = item.label;
      btn.title = item.title;
      btn.setAttribute("aria-pressed", currentLang === item.code ? "true" : "false");

      btn.addEventListener("click", function () {
        safeSet(STORAGE_KEY, item.code);
        if (item.code !== currentLang) {
          window.location.href = getTargetUrl(item.code);
        }
      });

      group.appendChild(btn);
    });

    const themeBtn = container.querySelector(".theme-switch-button");
    if (themeBtn && themeBtn.parentNode === container) {
      container.insertBefore(group, themeBtn);
    } else {
      container.appendChild(group);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountSwitcher);
  } else {
    mountSwitcher();
  }
})();
