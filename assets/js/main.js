/* ===========================================================
   MAIN.JS — shared chrome behavior across every page
   =========================================================== */

(function () {
  const nav = document.querySelector(".nav");
  const thread = document.querySelector(".scroll-thread");
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");

  function onScroll() {
    const y = window.scrollY;
    if (nav) nav.classList.toggle("scrolled", y > 40);
    if (thread) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      thread.style.width = `${max > 0 ? (y / max) * 100 : 0}%`;
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toggle && links) {
    toggle.addEventListener("click", () => {
      links.classList.toggle("is-open");
      toggle.classList.toggle("is-active");
    });
  }

  // reveal-on-scroll for any [data-reveal] element
  const revealEls = document.querySelectorAll("[data-reveal]");
  if (revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  }

  // animated counters [data-count]
  const counters = document.querySelectorAll("[data-count]");
  if (counters.length) {
    const countIO = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseFloat(el.dataset.count);
          const suffix = el.dataset.suffix || "";
          const isDecimal = target % 1 !== 0;
          let current = 0;
          const step = target / 60;
          const tick = () => {
            current += step;
            if (current >= target) {
              el.textContent = (isDecimal ? target.toFixed(1) : target) + suffix;
              return;
            }
            el.textContent = (isDecimal ? current.toFixed(1) : Math.floor(current)) + suffix;
            requestAnimationFrame(tick);
          };
          tick();
          observer.unobserve(el);
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((c) => countIO.observe(c));
  }
})();
