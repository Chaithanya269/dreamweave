/* ===========================================================
   TRANSITIONS.JS — "the shard swallows the screen" page transition.
   Intercepts same-origin internal link clicks, plays an expanding
   3D-shard wipe, then navigates. On arrival, plays the reverse
   (the shard contracts away to reveal the new page).
   =========================================================== */

(function () {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Build the transition overlay once per page load.
  const overlay = document.createElement("div");
  overlay.className = "page-transition";
  overlay.innerHTML = `
    <svg class="pt-shard" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <polygon points="50,50 50,50 50,50 50,50" />
    </svg>
  `;
  document.body.appendChild(overlay);
  const polygon = overlay.querySelector("polygon");

  const FULL_POINTS = "50,-20 150,50 50,120 -50,50"; // diamond big enough to cover viewport
  const SEED_POINTS = "50,50 50,50 50,50 50,50";

  function playExit(href) {
    if (prefersReducedMotion) {
      window.location.href = href;
      return;
    }
    overlay.classList.add("is-active");
    requestAnimationFrame(() => {
      polygon.setAttribute("points", FULL_POINTS);
    });
    window.setTimeout(() => {
      window.location.href = href;
    }, 620);
  }

  function playEntry() {
    if (prefersReducedMotion) return;
    overlay.classList.add("is-active");
    polygon.setAttribute("points", FULL_POINTS);
    // force layout, then contract away on next frame
    overlay.getBoundingClientRect();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        polygon.setAttribute("points", SEED_POINTS);
        window.setTimeout(() => {
          overlay.classList.remove("is-active");
        }, 640);
      });
    });
  }

  // play entry animation as soon as the new page is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", playEntry);
  } else {
    playEntry();
  }

  // intercept internal navigation
  document.addEventListener("click", (e) => {
    const link = e.target.closest("a");
    if (!link) return;
    if (link.target === "_blank" || link.hasAttribute("download")) return;

    const href = link.getAttribute("href");
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;

    let url;
    try {
      url = new URL(href, window.location.href);
    } catch {
      return;
    }
    if (url.origin !== window.location.origin) return;
    if (url.pathname === window.location.pathname && url.hash) return; // in-page anchor

    e.preventDefault();
    playExit(url.href);
  });

  // handle back/forward cache restores cleanly
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) {
      overlay.classList.remove("is-active");
      polygon.setAttribute("points", SEED_POINTS);
    }
  });
})();
