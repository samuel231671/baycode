// Hero: the "b_" logo as a real 3D object (Three.js).
// - The flat SVG logo in the hero is the first frame: it gains depth, then leans toward the cursor.
// - Desktop: scrolling carries it from the hero into the ring of the About section (one full turn).
// - Phones and touch: it stays in the hero, in its own band above the text.
// - No WebGL, no CDN or reduced motion: nothing here runs and the flat logo stays.

const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
const root = document.documentElement;
const hero = document.querySelector(".hero");
const slot = document.querySelector(".hero__mark");
const badge = document.querySelector(".badge__mark");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 4);

// Traced from assets/brand/icon-square.png. Logo units: 527 wide x 465 high, y down.
const LOGO_W = 527, CX = 567.5, CY = 560.5, DEPTH = 96;
const REST = { x: 0.16, y: -0.5 };      // resting three-quarter pose
const TILT = { x: 0.2, y: 0.38 };       // how far it leans toward the cursor

async function init() {
  if (!hero || !slot || !badge || reduceMotion) return;
  let THREE;
  try { THREE = await import(THREE_URL); } catch { return; }

  const canvas = document.createElement("canvas");
  canvas.className = "mark3d";
  canvas.setAttribute("aria-hidden", "true"); // decorative: the wordmark already names the brand
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch { return; }
  renderer.toneMapping = THREE.NoToneMapping; // keeps the brand green exact

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 10, 10000);

  /* ---------- Studio: soft boxes for the reflections, one key light for the shape ---------- */
  const studio = new THREE.Scene();
  const box = (color, power, size, pos) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(...size),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power) }));
    m.position.set(...pos); studio.add(m);
  };
  studio.background = new THREE.Color("#0b120e");
  box("#ffffff", 4, [6, 0.2, 4], [0, 6, 2]);
  box("#ffffff", 2.6, [0.2, 5, 3], [-6, 1, 3]);
  box("#3df08a", 4.5, [0.2, 5, 2.4], [6, -0.5, 0]);
  box("#3df08a", 2.5, [6, 0.2, 3], [0, -6, 1]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(studio, 0.035).texture;
  pmrem.dispose();
  const key = new THREE.DirectionalLight("#ffffff", 2.3);
  key.position.set(-3, 5, 6);
  scene.add(key);

  /* ---------- The logo ---------- */
  const X = (x) => x - CX, Y = (y) => CY - y;
  const b = new THREE.Shape();
  b.moveTo(X(304), Y(707)); b.lineTo(X(379), Y(707)); b.lineTo(X(380), Y(653));
  b.bezierCurveTo(X(387), Y(690), X(412), Y(712), X(456), Y(712));
  b.bezierCurveTo(X(512), Y(712), X(550), Y(670), X(550), Y(600));
  b.lineTo(X(550), Y(527));
  b.bezierCurveTo(X(550), Y(458), X(512), Y(416), X(455), Y(416));
  b.bezierCurveTo(X(412), Y(416), X(387), Y(440), X(380), Y(476));
  b.lineTo(X(381), Y(405)); b.lineTo(X(381), Y(328)); b.lineTo(X(304), Y(328)); b.closePath();
  const hole = new THREE.Path();
  hole.moveTo(X(382), Y(530));
  hole.bezierCurveTo(X(382), Y(500), X(398), Y(484), X(427), Y(484));
  hole.bezierCurveTo(X(456), Y(484), X(472), Y(500), X(472), Y(530));
  hole.lineTo(X(472), Y(599));
  hole.bezierCurveTo(X(472), Y(628), X(456), Y(645), X(427), Y(645));
  hole.bezierCurveTo(X(398), Y(645), X(382), Y(628), X(382), Y(599));
  hole.closePath();
  b.holes.push(hole);
  const bar = new THREE.Shape();
  bar.moveTo(0, -36.5); bar.lineTo(250, -36.5); bar.lineTo(250, 36.5); bar.lineTo(0, 36.5); bar.closePath();

  const solid = (shape) => {
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: DEPTH, curveSegments: 28, bevelEnabled: true,
      bevelThickness: 4, bevelSize: 4, bevelOffset: -4, bevelSegments: 4, // offset keeps the logo's exact outline
    });
    g.translate(0, 0, -DEPTH / 2);
    return g;
  };
  const bMesh = new THREE.Mesh(solid(b), new THREE.MeshPhysicalMaterial({
    color: "#f2f2f2", metalness: 0.05, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.25,
  }));
  const barMat = new THREE.MeshStandardMaterial({
    color: "#1fc068", roughness: 0.5, envMapIntensity: 0.3, emissive: "#3df08a", emissiveIntensity: 0.4,
  });
  const barMesh = new THREE.Mesh(solid(bar), barMat);
  barMesh.position.set(X(581), Y(756.5), 0); // pivot on its left edge, next to the "b"
  const logo = new THREE.Group();
  logo.add(bMesh, barMesh);
  scene.add(logo);

  /* ---------- Layout: 1 world unit = 1 CSS pixel at z = 0 ---------- */
  const wide = matchMedia("(min-width: 48.01rem) and (hover: hover) and (pointer: fine)");
  let travels = false, width = 0, height = 0;
  function layout() {
    travels = wide.matches && !!window.lenis; // needs JS-driven scroll to stay glued to the page
    root.classList.toggle("mark-travels", travels);
    const parent = travels ? document.body : hero;
    if (canvas.parentNode !== parent) parent.append(canvas);
    width = travels ? innerWidth : hero.clientWidth;
    height = travels ? innerHeight : slot.offsetTop + slot.offsetHeight + 40;
    canvas.style.height = `${height}px`;
    renderer.setPixelRatio(Math.min(devicePixelRatio, travels ? 2 : 1.5));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = height / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.near = camera.position.z / 10;
    camera.far = camera.position.z * 3;
    camera.updateProjectionMatrix();
  }
  layout();
  addEventListener("resize", layout);
  wide.addEventListener("change", layout);

  /* ---------- Input ---------- */
  const pointer = { x: 0, y: 0 };
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    pointer.x = (e.clientX / innerWidth) * 2 - 1;
    pointer.y = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });
  root.addEventListener("pointerleave", () => { pointer.x = 0; pointer.y = 0; });
  let tap = 0; // each command typed in the hero presses the cursor bar
  document.addEventListener("baycode:enter", () => { tap = 1; });

  /* ---------- Loop ---------- */
  const { damp } = THREE.MathUtils;
  // intro starts below 0 so the logo is still flat when the loader has slid away
  let raf = 0, last = 0, clock = 0, intro = -0.45, leanX = 0, leanY = 0, shown = false;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now; clock += dt;
    if (root.classList.contains("is-loaded")) intro = Math.min(1, intro + dt / 1.5);

    const view = canvas.getBoundingClientRect();
    const from = slot.getBoundingClientRect();
    let cx = from.left + from.width / 2, cy = from.top + from.height / 2, w = from.width, p = 0;
    if (travels) {
      const to = badge.getBoundingClientRect();
      const end = scrollY + to.top + to.height / 2 - innerHeight / 2; // ring centred on screen
      p = easeInOut(clamp(scrollY / Math.max(1, end)));
      cx = mix(cx, to.left + to.width / 2, p);
      cy = mix(cy, to.top + to.height / 2, p);
      w = mix(w, to.width * 0.6, p);
      if (to.bottom < -80) { canvas.style.visibility = "hidden"; return; }
      canvas.style.visibility = "";
    }

    const solidify = easeOut(clamp(intro / 0.8));
    leanX = damp(leanX, pointer.y * TILT.x, 5, dt);
    leanY = damp(leanY, pointer.x * TILT.y, 5, dt);
    const sway = travels ? 0 : Math.sin(clock * 0.9) * 0.16 * solidify;       // touch has no cursor
    const float = Math.sin(clock * 1.3) * w * 0.012 * solidify * (1 - p);
    logo.position.set(cx - view.left - width / 2, height / 2 - (cy - view.top) + float, 0);
    logo.scale.setScalar(w / LOGO_W);
    logo.rotation.x = mix(REST.x, 0.06, p) * solidify + leanX * solidify * mix(1, 0.7, p);
    logo.rotation.y = mix(REST.y, -0.22, p) * solidify + leanY * solidify * mix(1, 0.7, p) + sway + p * Math.PI * 2;
    bMesh.scale.z = Math.max(0.01, solidify);

    // the bar follows a beat later, then blinks like the cursor in the wordmark
    tap = damp(tap, 0, 9, dt);
    const late = easeOut(clamp((intro - 0.2) / 0.8));
    barMesh.scale.set(1 + tap * 0.1, 1 - tap * 0.35, Math.max(0.01, late));
    const on = intro < 1 || (clock % 1.1) < 0.72;
    barMat.emissiveIntensity = damp(barMat.emissiveIntensity, (on ? 0.5 : 0.04) + tap * 0.5, 16, dt);

    renderer.render(scene, camera);
    if (!shown) { shown = true; root.classList.add("has-mark3d"); } // swap the flat logo out
  }
  const setRunning = (on) => {
    if (on && !raf) { last = 0; raf = requestAnimationFrame(frame); }
    if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
  };

  // Draw only while the hero or the About ring is near the screen
  const visible = new Set();
  const update = () => setRunning(visible.size > 0 && !document.hidden);
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
    if (!visible.size && travels) canvas.style.visibility = "hidden";
    update();
  }, { rootMargin: "100px 0px" });
  io.observe(hero); io.observe(badge);
  document.addEventListener("visibilitychange", update);
  canvas.addEventListener("webglcontextlost", () => { // back to the flat logo
    setRunning(false); io.disconnect(); canvas.remove(); root.classList.remove("has-mark3d", "mark-travels");
  });
}
init();
