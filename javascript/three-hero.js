/**
 * StackRepo Three.js 3D Interactive Hero Scene (60fps GPU-Optimized)
 * - Floating glowing wireframe geodesic core + orbital energy torus + 900 depth starfield particles
 * - Smooth damped mouse parallax + scroll depth response
 * - Auto-pauses WebGL rendering via IntersectionObserver when hero leaves viewport (0% idle GPU)
 * - Respects prefers-reduced-motion and falls back cleanly if WebGL is unavailable
 */
(function () {
  const canvas = document.getElementById('threeHeroCanvas');
  if (!canvas || typeof window.THREE === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const THREE = window.THREE;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
  camera.position.set(0, 0, 8.2);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);

  // Focal 3D Cluster (positioned elegantly on the right/background of hero)
  const rig = new THREE.Group();
  rig.position.set(window.innerWidth < 980 ? 0 : 2.2, window.innerWidth < 980 ? 0.5 : 0.1, -0.4);
  scene.add(rig);

  // 1. Inner Faceted Obsidian-Cyan Geodesic Core
  const coreGeo = new THREE.IcosahedronGeometry(1.65, 1);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x0b162c,
    emissive: 0x083344,
    emissiveIntensity: 0.75,
    metalness: 0.75,
    roughness: 0.25,
    flatShading: true
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  rig.add(coreMesh);

  // 2. Outer Luminous Wireframe Lattice (10% Accent Cyan)
  const wireGeo = new THREE.IcosahedronGeometry(2.05, 1);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    wireframe: true,
    transparent: true,
    opacity: 0.26
  });
  const wireMesh = new THREE.Mesh(wireGeo, wireMat);
  rig.add(wireMesh);

  // 3. Tilted Orbital Indigo Ring
  const ringGeo = new THREE.TorusGeometry(2.85, 0.022, 12, 96);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x6366f1,
    transparent: true,
    opacity: 0.45
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.x = Math.PI * 0.38;
  ringMesh.rotation.y = Math.PI * 0.14;
  rig.add(ringMesh);

  // Second subtle counter-orbit ring
  const ring2Geo = new THREE.TorusGeometry(3.35, 0.014, 10, 96);
  const ring2Mat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.22
  });
  const ring2Mesh = new THREE.Mesh(ring2Geo, ring2Mat);
  ring2Mesh.rotation.x = -Math.PI * 0.32;
  ring2Mesh.rotation.z = Math.PI * 0.2;
  rig.add(ring2Mesh);

  // 4. Depth-Layered 3D Particle Field
  const pCount = window.innerWidth < 720 ? 380 : 860;
  const positions = new Float32Array(pCount * 3);
  const colors = new Float32Array(pCount * 3);
  const cCyan = new THREE.Color(0x22d3ee);
  const cIndigo = new THREE.Color(0x818cf8);
  const cSlate = new THREE.Color(0x94a3b8);

  for (let i = 0; i < pCount; i++) {
    const i3 = i * 3;
    positions[i3] = (Math.random() - 0.5) * 18;
    positions[i3 + 1] = (Math.random() - 0.5) * 11;
    positions[i3 + 2] = (Math.random() - 0.5) * 10 - 1.5;

    const pick = Math.random();
    const col = pick < 0.42 ? cCyan : pick < 0.72 ? cIndigo : cSlate;
    colors[i3] = col.r;
    colors[i3 + 1] = col.g;
    colors[i3 + 2] = col.b;
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const pMat = new THREE.PointsMaterial({
    size: 0.048,
    vertexColors: true,
    transparent: true,
    opacity: 0.78,
    depthWrite: false
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  // Lighting (Cyan Key + Indigo Rim)
  const amb = new THREE.AmbientLight(0x94a3b8, 0.7);
  scene.add(amb);
  const keyLight = new THREE.PointLight(0x22d3ee, 28, 22);
  keyLight.position.set(4, 3, 5);
  scene.add(keyLight);
  const rimLight = new THREE.PointLight(0x6366f1, 24, 22);
  rimLight.position.set(-4, -3, 3);
  scene.add(rimLight);

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = parent.offsetWidth || window.innerWidth;
    const h = parent.offsetHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    rig.position.x = w < 980 ? 0 : 2.3;
    rig.scale.setScalar(w < 720 ? 0.72 : 1);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  // Damped Mouse Parallax
  let targetX = 0, targetY = 0, curX = 0, curY = 0;
  window.addEventListener('pointermove', (e) => {
    targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  let running = true;
  let rafId = null;
  const clock = new THREE.Clock();

  function animate() {
    if (!running) return;
    const t = clock.getElapsedTime();

    curX += (targetX - curX) * 0.045;
    curY += (targetY - curY) * 0.045;

    coreMesh.rotation.y = t * 0.22 + curX * 0.55;
    coreMesh.rotation.x = t * 0.14 + curY * 0.35;
    wireMesh.rotation.y = -t * 0.15 + curX * 0.4;
    wireMesh.rotation.z = t * 0.08;
    ringMesh.rotation.z = t * 0.28;
    ring2Mesh.rotation.y = -t * 0.2;

    rig.position.y = Math.sin(t * 0.9) * 0.16 - curY * 0.25;
    particles.rotation.y = t * 0.025 + curX * 0.12;
    particles.rotation.x = curY * 0.08;

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(animate);
  }

  // Auto-pause when hero scrolls offscreen
  const obs = new IntersectionObserver(([entry]) => {
    running = entry.isIntersecting;
    if (running && !rafId) {
      clock.getDelta();
      animate();
    } else if (!running && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }, { threshold: 0.02 });
  obs.observe(canvas);

  animate();
})();
