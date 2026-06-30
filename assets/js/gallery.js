/* ===========================================================
   GALLERY.JS — independent mini 3D scene per gallery tile,
   plus simple client-side filter
   =========================================================== */

(function () {
  const tiles = document.querySelectorAll("[data-tile]");
  if (!tiles.length || typeof THREE === "undefined") return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  tiles.forEach((tile) => {
    const canvas = tile.querySelector("canvas");
    const hex = parseInt(tile.dataset.hex, 16);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 20);
    camera.position.set(0, 0, 4.4);

    const geo = new THREE.IcosahedronGeometry(1.15, 2);
    const mat = new THREE.MeshPhysicalMaterial({
      color: hex,
      metalness: 0.3,
      roughness: 0.3,
      transmission: 0.3,
      thickness: 1,
      clearcoat: 0.5,
      emissive: new THREE.Color(hex).multiplyScalar(0.12),
    });
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);

    const key = new THREE.PointLight(hex, 14, 12);
    key.position.set(3, 2, 4);
    scene.add(key);
    const ambient = new THREE.AmbientLight(0x1a1f33, 1.4);
    scene.add(ambient);

    function resize() {
      const w = tile.clientWidth;
      const h = tile.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener("resize", resize);

    let hovering = false;
    tile.addEventListener("mouseenter", () => (hovering = true));
    tile.addEventListener("mouseleave", () => (hovering = false));

    function animate() {
      requestAnimationFrame(animate);
      if (!prefersReducedMotion) {
        mesh.rotation.y += hovering ? 0.012 : 0.003;
        mesh.rotation.x += hovering ? 0.006 : 0.0015;
      }
      renderer.render(scene, camera);
    }
    animate();
  });

  // filter buttons
  const buttons = document.querySelectorAll(".gallery-filter button");
  const items = document.querySelectorAll(".gallery-item");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      const filter = btn.dataset.filter;
      items.forEach((item) => {
        const show = filter === "all" || item.dataset.tag === filter;
        item.style.display = show ? "" : "none";
      });
    });
  });
})();
