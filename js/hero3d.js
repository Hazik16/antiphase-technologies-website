/**
 * ANTIPHASE TECHNOLOGIES — HERO 3D SCENE
 * Three.js wireframe icosahedron that reacts to mouse movement.
 * Degrades gracefully if WebGL is unavailable.
 */
(function () {
  'use strict';

  const canvas = document.getElementById('hero-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  // WebGL support check
  try {
    const testCtx = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!testCtx) return;
  } catch (e) {
    return;
  }

  // ─── Scene Setup ──────────────────────────────────────
  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.z = 3.2;

  // ─── Geometry ─────────────────────────────────────────
  // Primary large wireframe sphere
  const geoMain = new THREE.IcosahedronGeometry(1.1, 4);
  const wireMain = new THREE.WireframeGeometry(geoMain);
  const matMain = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.12,
  });
  const meshMain = new THREE.LineSegments(wireMain, matMain);
  scene.add(meshMain);

  // Secondary smaller inner sphere for depth
  const geoInner = new THREE.IcosahedronGeometry(0.6, 2);
  const wireInner = new THREE.WireframeGeometry(geoInner);
  const matInner = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.07,
  });
  const meshInner = new THREE.LineSegments(wireInner, matInner);
  scene.add(meshInner);

  // ─── Mouse Parallax ───────────────────────────────────
  let mouseX = 0;
  let mouseY = 0;
  let targetRotX = 0;
  let targetRotY = 0;

  window.addEventListener('mousemove', function (e) {
    // Normalize to -1 → 1
    mouseX = (e.clientX / window.innerWidth)  * 2 - 1;
    mouseY = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  // ─── Resize ───────────────────────────────────────────
  function onResize() {
    const hero = canvas.parentElement;
    if (!hero) return;
    const w = hero.clientWidth;
    const h = hero.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  const resizeObserver = new ResizeObserver(onResize);
  resizeObserver.observe(canvas.parentElement);
  onResize();

  // ─── Animation Loop ───────────────────────────────────
  let time = 0;

  function animate() {
    requestAnimationFrame(animate);
    time += 0.004;

    // Slow base rotation
    meshMain.rotation.y += 0.0018;
    meshMain.rotation.x += 0.0006;
    meshInner.rotation.y -= 0.002;
    meshInner.rotation.x -= 0.001;

    // Lerp toward mouse for parallax
    targetRotY += (mouseX * 0.35 - targetRotY) * 0.04;
    targetRotX += (-mouseY * 0.22 - targetRotX) * 0.04;

    meshMain.rotation.y += targetRotY * 0.02;
    meshMain.rotation.x += targetRotX * 0.02;
    meshInner.rotation.y += targetRotY * 0.015;
    meshInner.rotation.x += targetRotX * 0.015;

    // Subtle breathe on opacity
    matMain.opacity = 0.10 + Math.sin(time * 1.4) * 0.025;

    renderer.render(scene, camera);
  }

  animate();
})();
