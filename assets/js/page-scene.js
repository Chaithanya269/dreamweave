/* ===========================================================
   PAGE-SCENE.JS — a distinct 3D model per inner page, mounted
   into [data-page-scene]. Lighter weight than the home shard:
   one mesh, ambient rotation, mouse parallax, no scroll-act logic.
   =========================================================== */

(function () {
  const mount = document.querySelector("[data-page-scene]");
  if (!mount || typeof THREE === "undefined") return;

  const kind = mount.dataset.pageScene;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  mount.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 50);
  camera.position.set(0, 0, 7.5);

  const key = new THREE.PointLight(0xff9d5c, 16, 26);
  key.position.set(4, 3, 5);
  scene.add(key);
  const rim = new THREE.PointLight(0x5b6fc7, 9, 26);
  rim.position.set(-5, -2, 4);
  scene.add(rim);
  scene.add(new THREE.AmbientLight(0x1a1f33, 1.1));

  let mesh, mesh2;

  if (kind === "crystal") {
    // TECHNOLOGY — a faceted, layered crystal lattice: precision, structure
    const geo = new THREE.OctahedronGeometry(1.9, 0);
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0x6f7fd9, metalness: 0.5, roughness: 0.15,
      transmission: 0.55, thickness: 1.6, clearcoat: 0.8,
      emissive: 0x0a0e2a, emissiveIntensity: 0.3,
    });
    mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);

    const wireGeo = new THREE.OctahedronGeometry(2.3, 1);
    const wireMat = new THREE.MeshBasicMaterial({ color: 0x9aa6e8, wireframe: true, transparent: true, opacity: 0.18 });
    mesh2 = new THREE.Mesh(wireGeo, wireMat);
    scene.add(mesh2);
  } else if (kind === "knot") {
    // PRICING — a torus knot: continuous, tiered, interlocking (plan tiers)
    const geo = new THREE.TorusKnotGeometry(1.3, 0.42, 160, 20);
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0xb86a2a, metalness: 0.4, roughness: 0.25,
      transmission: 0.3, thickness: 1.2, clearcoat: 0.6,
      emissive: 0x190f02, emissiveIntensity: 0.3,
    });
    mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);
  } else if (kind === "cloud") {
    // ABOUT — a soft drifting particle cloud: reflective, human, less mechanical
    const count = 900;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 0.4 + Math.pow(Math.random(), 0.5) * 2.4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({ color: 0xffb27a, size: 0.045, transparent: true, opacity: 0.75 });
    mesh = new THREE.Points(geo, mat);
    scene.add(mesh);
  }

  function resize() {
    const w = mount.clientWidth;
    const h = mount.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);

  let mouseX = 0, mouseY = 0;
  window.addEventListener("mousemove", (e) => {
    mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseY = (e.clientY / window.innerHeight) * 2 - 1;
  });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    if (!prefersReducedMotion) {
      const t = clock.getElapsedTime();
      if (mesh) {
        mesh.rotation.y += 0.0035;
        mesh.rotation.x = Math.sin(t * 0.3) * 0.15 + mouseY * 0.2;
        if (kind !== "cloud") mesh.rotation.y += mouseX * 0.001;
      }
      if (mesh2) {
        mesh2.rotation.y = mesh.rotation.y * 0.85;
        mesh2.rotation.x = mesh.rotation.x * 0.85;
      }
      if (kind === "cloud" && mesh) {
        mesh.rotation.y = t * 0.04;
      }
    }
    renderer.render(scene, camera);
  }
  animate();
})();
