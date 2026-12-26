/* Header UI fixes for sphinx-book-theme / pydata-sphinx-theme:
   1. Keep download dropdown aligned consistently on both hover and click,
      allow click-to-close while hovered, and close open dropdowns on outside clicks.
   2. Make Bootstrap tooltips hover-only (no sticky focus tooltips after click)
      and immediately dismiss tooltips when a button is clicked. */
(function () {
  "use strict";

  function dismissTooltip(el, shouldBlur) {
    if (!el) return;
    // Trigger Bootstrap's mouseleave listener to clear hover state and pending show delay
    el.dispatchEvent(new MouseEvent("mouseleave", { bubbles: false }));
    const Tooltip = window.bootstrap && window.bootstrap.Tooltip;
    if (Tooltip && typeof Tooltip.getInstance === "function") {
      const tip = Tooltip.getInstance(el);
      if (tip) tip.hide();
    }
    if (shouldBlur && typeof el.blur === "function") {
      el.blur();
    }
  }

  function closeOpenHeaderDropdowns(exceptDropdown) {
    const Dropdown = window.bootstrap && window.bootstrap.Dropdown;
    document
      .querySelectorAll('.bd-header-article [data-bs-toggle="dropdown"].show')
      .forEach(function (toggle) {
        const dropdown = toggle.closest(".dropdown");
        if (exceptDropdown && dropdown === exceptDropdown) return;
        if (Dropdown && typeof Dropdown.getInstance === "function") {
          const instance = Dropdown.getInstance(toggle);
          if (instance) {
            instance.hide();
            return;
          }
        }
        toggle.classList.remove("show");
        toggle.setAttribute("aria-expanded", "false");
        const menu = dropdown && dropdown.querySelector(".dropdown-menu");
        if (menu) menu.classList.remove("show");
      });
  }

  function configureTooltipsAndDropdowns() {
    // Ensure Bootstrap tooltips trigger on hover only (never stick on focus after click)
    const Tooltip = window.bootstrap && window.bootstrap.Tooltip;
    document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(function (el) {
      if (!el.hasAttribute("data-bs-trigger")) {
        el.setAttribute("data-bs-trigger", "hover");
      }
      if (Tooltip && typeof Tooltip.getInstance === "function") {
        const existing = Tooltip.getInstance(el);
        if (existing && existing._config && existing._config.trigger !== "hover") {
          const delay = existing._config.delay || { show: 500, hide: 100 };
          existing.dispose();
          new Tooltip(el, { delay: delay, trigger: "hover" });
        }
      }
    });

    // Keep header dropdowns statically positioned (no Popper inline transform jump)
    // and allow clicking the toggle button to close the menu even while hovered
    document.querySelectorAll(".bd-header-article .dropdown").forEach(function (dropdown) {
      const toggle = dropdown.querySelector('[data-bs-toggle="dropdown"]');
      if (toggle && !toggle.hasAttribute("data-bs-display")) {
        toggle.setAttribute("data-bs-display", "static");
      }

      dropdown.addEventListener("show.bs.dropdown", function () {
        dropdown.classList.remove("dropdown-hover-suppressed");
      });

      dropdown.addEventListener("hidden.bs.dropdown", function () {
        if (dropdown.matches(":hover")) {
          dropdown.classList.add("dropdown-hover-suppressed");
        }
      });

      dropdown.addEventListener("mouseleave", function () {
        dropdown.classList.remove("dropdown-hover-suppressed");
      });
    });
  }

  // Capture-phase click handler runs before button onclick handlers and theme_toggle.js
  document.addEventListener(
    "click",
    function (event) {
      const target =
        event.target instanceof Element
          ? event.target
          : event.target && event.target.parentElement;
      if (!target) return;

      const isPointerClick = event.detail > 0;

      // 1. Immediately hide tooltip on any clicked tooltip-enabled control
      const tooltipEl = target.closest('[data-bs-toggle="tooltip"]');
      if (tooltipEl) {
        dismissTooltip(tooltipEl, isPointerClick);
      }

      // 2. Close open header dropdowns when clicking outside them (including theme button)
      const clickedDropdown = target.closest(".bd-header-article .dropdown");
      closeOpenHeaderDropdowns(clickedDropdown);

      // 3. Close header dropdown after clicking one of its menu items (.md, .ipynb, .pdf)
      const dropdownItem = target.closest(".bd-header-article .dropdown-item");
      if (dropdownItem && clickedDropdown) {
        clickedDropdown.classList.add("dropdown-hover-suppressed");
        closeOpenHeaderDropdowns(null);
      }
    },
    true
  );

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", configureTooltipsAndDropdowns);
  } else {
    configureTooltipsAndDropdowns();
  }
})();
