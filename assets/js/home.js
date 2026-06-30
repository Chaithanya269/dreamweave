/* ===========================================================
   HOME.JS — drives the 3D scene's act changes from scroll position
   =========================================================== */

(function () {
  const actSections = document.querySelectorAll("[data-act]");
  if (!actSections.length) return;

  function updateActFromScroll() {
    const viewportCenter = window.scrollY + window.innerHeight * 0.5;
    let activeIndex = 0;
    actSections.forEach((section, i) => {
      const top = section.offsetTop;
      if (viewportCenter >= top) activeIndex = i;
    });
    if (window.DreamWeaveScene) {
      window.DreamWeaveScene.setAct(activeIndex);
    }
    actSections.forEach((s, i) => s.classList.toggle("is-current", i === activeIndex));
  }

  window.addEventListener("scroll", updateActFromScroll, { passive: true });
  window.addEventListener("load", updateActFromScroll);
  updateActFromScroll();
})();
