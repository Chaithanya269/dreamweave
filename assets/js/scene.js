/* ===========================================================
   SCENE.JS — the persistent "memory shard" 3D object
   Real WebGL via Three.js. One object, reshaped/recolored
   per scroll act, rather than scattered decorative shapes.
   =========================================================== */

(function () {
  const canvasHost = document.getElementById("scene-canvas");
  if (!canvasHost || typeof THREE === "undefined") return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- renderer / scene / camera ----
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);
  canvasHost.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 9);

  // ---- lighting: warm key + cool rim, matches palette ----
  const keyLight = new THREE.PointLight(0xff9d5c, 18, 30);
  keyLight.position.set(4, 3, 6);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0x5b6fc7, 10, 30);
  rimLight.position.set(-5, -2, 4);
  scene.add(rimLight);

  const ambient = new THREE.AmbientLight(0x1a1f33, 1.2);
  scene.add(ambient);

  // ---- the shard: an icosahedron, distorted, that morphs per-act ----
  const geometry = new THREE.IcosahedronGeometry(1.7, 4);
  const basePositions = geometry.attributes.position.array.slice();

  const material = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0xff8a4c),
    metalness: 0.35,
    roughness: 0.25,
    transmission: 0.35,
    thickness: 1.4,
    clearcoat: 0.6,
    clearcoatRoughness: 0.2,
    iridescence: 0.4,
    iridescenceIOR: 1.3,
    emissive: new THREE.Color(0x180a02),
    emissiveIntensity: 0.25,
  });

  const shard = new THREE.Mesh(geometry, material);
  scene.add(shard);

  // wireframe twin for an "explorable data" feel at low opacity
  const wireGeo = new THREE.IcosahedronGeometry(2.05, 1);
  const wireMat = new THREE.MeshBasicMaterial({ color: 0xffc27a, wireframe: true, transparent: true, opacity: 0.07 });
  const wireShard = new THREE.Mesh(wireGeo, wireMat);
  scene.add(wireShard);

  // ambient particle field — memory motes
  const particleCount = 220;
  const particlePositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    const r = 5 + Math.random() * 9;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    particlePositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    particlePositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    particlePositions[i * 3 + 2] = r * Math.cos(phi) - 4;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
  const particleMat = new THREE.PointsMaterial({ color: 0xffd9a8, size: 0.035, transparent: true, opacity: 0.55 });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // ---- per-act target states: position, rotation speed, scale, color, distortion ----
  // Colors kept deliberately dark/saturated (no pale tones) so the shard
  // never approaches text luminance and competes with copy when it drifts
  // behind a text column. posX is also pulled toward the page edges (3.4
  // instead of 2.6) so the shard sits further from the text column itself.
  const acts = [
    { color: 0xb84e22, emissive: 0x180a02, distort: 0.18, scale: 1, posX: 3.4, posY: 0.2, rotSpeed: 0.0014 },
    { color: 0xa8334a, emissive: 0x150305, distort: 0.42, scale: 1.15, posX: -3.4, posY: -0.1, rotSpeed: 0.0028 },
    { color: 0x32407e, emissive: 0x060819, distort: 0.08, scale: 0.85, posX: 3.4, posY: 0.3, rotSpeed: 0.0009 },
    { color: 0xb86a2a, emissive: 0x190f02, distort: 0.55, scale: 1.3, posX: 0, posY: 2.4, rotSpeed: 0.0036 },
  ];

  let currentAct = { ...acts[0] };
  let targetAct = { ...acts[0] };

  function setAct(index) {
    const clamped = Math.max(0, Math.min(acts.length - 1, index));
    targetAct = acts[clamped];
  }

  // expose so page script can drive it from scroll position
  window.DreamWeaveScene = { setAct };

  // ---- noise-based distortion applied each frame ----
  function distortGeometry(amount, time) {
    const pos = geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const ix = i * 3;
      const bx = basePositions[ix];
      const by = basePositions[ix + 1];
      const bz = basePositions[ix + 2];
      const len = Math.sqrt(bx * bx + by * by + bz * bz);
      const nx = bx / len, ny = by / len, nz = bz / len;
      const n = Math.sin(bx * 2.1 + time) * Math.cos(by * 2.3 + time * 0.8) * Math.sin(bz * 1.7 + time * 1.1);
      const offset = 1 + n * amount;
      pos.setXYZ(i, nx * len * offset, ny * len * offset, nz * len * offset);
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
  }

  // mouse parallax
  let mouseX = 0, mouseY = 0, targetRotX = 0, targetRotY = 0;
  window.addEventListener("mousemove", (e) => {
    mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseY = (e.clientY / window.innerHeight) * 2 - 1;
  });

  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpColor = (() => {
    const c1 = new THREE.Color();
    const c2 = new THREE.Color();
    return (target, hexA, hexB, t) => {
      c1.set(hexA);
      c2.set(hexB);
      target.copy(c1).lerp(c2, t);
    };
  })();

  let colorProgress = 0;
  const colorBlend = new THREE.Color();
  const emissiveBlend = new THREE.Color();

  let clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // ease current toward target act
    const ease = prefersReducedMotion ? 1 : 0.045;
    currentAct.distort = lerp(currentAct.distort, targetAct.distort, ease);
    currentAct.scale = lerp(currentAct.scale, targetAct.scale, ease);
    currentAct.posX = lerp(currentAct.posX, targetAct.posX, ease);
    currentAct.posY = lerp(currentAct.posY, targetAct.posY, ease);
    currentAct.rotSpeed = lerp(currentAct.rotSpeed, targetAct.rotSpeed, ease);
    colorProgress = lerp(colorProgress, 1, ease);

    lerpColor(colorBlend, material.color.getHex(), targetAct.color, ease);
    material.color.copy(colorBlend);
    lerpColor(emissiveBlend, material.emissive.getHex(), targetAct.emissive, ease);
    material.emissive.copy(emissiveBlend);

    if (!prefersReducedMotion) {
      distortGeometry(currentAct.distort, t * 0.6);
    }

    shard.scale.setScalar(currentAct.scale);
    wireShard.scale.setScalar(currentAct.scale * 1.02);

    targetRotX = mouseY * 0.25;
    targetRotY = mouseX * 0.35;
    shard.rotation.x += (targetRotX - shard.rotation.x) * 0.03 + currentAct.rotSpeed;
    shard.rotation.y += (targetRotY - shard.rotation.y) * 0.03 + currentAct.rotSpeed * 1.3;
    wireShard.rotation.x = shard.rotation.x * 0.8;
    wireShard.rotation.y = shard.rotation.y * 0.8 + t * 0.05;

    shard.position.x = lerp(shard.position.x, currentAct.posX, 0.05);
    shard.position.y = lerp(shard.position.y, currentAct.posY, 0.05);
    wireShard.position.copy(shard.position);

    particles.rotation.y = t * 0.015;

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();
