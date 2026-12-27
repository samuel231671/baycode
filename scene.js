// The logo's cursor bar is five blocks. Each section gives them a new job:
// screens, a web page, a chart, code, a laptop, a tower... and at the end the logo again.
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const N = 5, TAU = Math.PI * 2, { damp } = THREE.MathUtils;
const CX = 567.5, CY = 560.5; // centre of the logo artwork (icon-square.png units)

/* ---------- Finishes ---------- */
const GREEN = { c: new THREE.Color("#1fc068"), e: 0.45 };
const INK = { c: new THREE.Color("#18231c"), e: 0 };
const WHITE = { c: new THREE.Color("#eef3f0"), e: 0 };

/* ---------- Poses: blocks [x, y, z, w, h, d, rx, ry, rz], b [x, y, z, scale, rx, ry], view = size to fit ---------- */
const row = (fn) => Array.from({ length: N }, (_, i) => fn(i));
const block = (x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) => ({ v: [x, y, z, w, h, d, rx, ry, rz], m: GREEN, r: 5 });
const paint = (list, m, r = 5) => list.map((b, i) => ({ ...b, m: Array.isArray(m) ? m[i] : m, r }));
const bar = () => row((i) => ({ ...block(581 + 25 + i * 50 - CX, CY - 756.5, 0, 50.4, 73, 96), r: 0 }));
const B = [0, 0, 0, 1, 0, 0], NO_B = [-140, 40, 0, 0.001, 0, -1.6];
// Laptop: base, keyboard bed, lid, trackpad and hinge. The lid turns on the hinge (see lidAt).
const HINGE = [0, -170, -150], LID = 208, OPEN = -0.24, SHUT = 1.5;
const lidAt = (a) => [0, HINGE[1] + Math.cos(a) * LID, HINGE[2] + Math.sin(a) * LID, 620, 416, 12, a, 0, 0];
const laptop = [
  { ...block(0, -190, 62, 620, 20, 424), m: WHITE, r: 9 }, { ...block(0, -179, 6, 548, 5, 206), m: INK, r: 2 },
  { v: lidAt(SHUT), m: WHITE, r: 6 }, { ...block(0, -179, 194, 200, 5, 122), m: WHITE, r: 2 }, { ...block(0, -178, -148, 520, 18, 18), m: INK, r: 8 }];
const tower = (n) => {
  const spin = [0.1, -0.22, 0.16, -0.12, 0.3], w = [300, 270, 240, 215, 130], h = [84, 84, 84, 84, 120];
  let y = -230 + (4 - n) * 36; // grows from the middle
  return w.map((wi, i) => {
    const at = y + h[i] / 2, placed = i <= n; y += h[i] + 1;
    return { ...block(0, placed ? at : at + 1500, 0, wi, h[i], wi * 0.72, 0, placed ? spin[i] : spin[i] + 2.4, placed ? 0 : 0.5), m: i === n ? GREEN : INK };
  });
};
const POSES = {
  intro: { view: [560, 480], rot: [0.5, -1.4], b: [0, 0, 0, 0.001, 0, -2], blocks: row((i) => block((i - 2) * 420, i % 2 ? 900 : -900, 200, 60, 73, 96, 2, 3, i)) },
  hero0: { view: [560, 480], rot: [0.14, -0.5], b: B, blocks: bar() },
  about0: { view: [640, 620], rot: [0.12, 0.55], b: [70, 0, 0, 1.15, 0, 0], blocks: [
    block(-255, 215, 60, 120, 56, 56, 0.3, 0.4, 0.5), block(235, 205, -90, 90, 60, 60, 0.6, -0.4, -0.3), block(255, -70, 130, 70, 70, 70, 0.4, 0.8, 0.2),
    block(-250, -130, -70, 80, 80, 60, 0.2, 0.7, -0.4), block(70, -265, 90, 190, 50, 60, 0.1, 0.3, 0.12)] },
  about1: { view: [700, 560], rot: [0.32, -0.35], ring: true, b: [140, 0, 0, 0.95, 0, 0], blocks: row(() => block(0, 0, 0, 150, 46, 40)) },
  services0: { view: [840, 560], rot: [0.16, -0.62], b: NO_B, blocks: paint(row((i) => block((i - 2) * 105, (i - 2) * -14, (2 - i) * 120, 190, 390, 18)), [INK, INK, WHITE, INK, INK], 9) }, // user flow
  services1: { view: [640, 520], rot: [0.2, -0.5], b: NO_B, blocks: paint([ // web page
    block(0, 205, 20, 560, 54, 34), block(0, 62, 0, 560, 210, 34), block(-191, -140, 30, 178, 170, 34), block(0, -140, 30, 178, 170, 34), block(191, -140, 30, 178, 170, 34)], [INK, WHITE, INK, INK, INK], 7) },
  services2: { view: [620, 520], rot: [0.24, -0.62], b: NO_B, blocks: paint([150, 240, 200, 330, 440].map((h, i) => block((i - 2) * 118, h / 2 - 220, 0, 84, h, 84)), [INK, INK, INK, INK, WHITE], 6) }, // chart
  services3: { view: [560, 480], rot: [0.12, -0.42], b: B, blocks: paint(bar(), INK, 0) }, // brand
  services4: { view: [640, 480], rot: [0.12, -0.55], b: NO_B, blocks: paint([ // lines of code
    block(-95, 180, 0, 370, 54, 54), block(-10, 90, 0, 400, 54, 54), block(75, 0, 0, 430, 54, 54), block(-60, -90, 0, 300, 54, 54), block(-220, -180, 0, 120, 54, 54)], [INK, INK, WHITE, INK, INK], 8) },
  work0: { view: [745, 540], rot: [0.24, 0.42], laptop: true, b: NO_B, blocks: laptop },
  work1: { view: [745, 540], rot: [0.24, -0.3], laptop: true, b: NO_B, blocks: laptop },
  work2: { view: [745, 540], rot: [0.24, 0.3], laptop: true, b: NO_B, blocks: laptop },
  ...Object.fromEntries(row((n) => [`process${n}`, { view: [480, 540], rot: [0.3, -0.6 + n * 0.16], b: NO_B, blocks: tower(n) }])),
  contact0: { view: [560, 500], rot: [0.08, -0.3], b: B, blocks: bar() },
};

/* ---------- A box with round edges that can change size without distorting them ---------- */
class Block {
  constructor(material) {
    const K = 9, g = new THREE.BoxGeometry(1, 1, 1, K, K, K), p = g.attributes.position;
    this.sign = new Float32Array(p.count * 3); this.n = new Float32Array(p.count * 3);
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      const s = [p.getX(i), p.getY(i), p.getZ(i)].map((c) => ({ s: Math.sign(c), t: (Math.abs(c) - 0.5 / K) / (0.5 - 0.5 / K) }));
      v.set(...s.map((c) => c.s * Math.max(0, c.t))).normalize();
      s.forEach((c, k) => { this.sign[i * 3 + k] = c.s; });
      v.toArray(this.n, i * 3);
    }
    g.attributes.normal.array.set(this.n);
    this.geometry = g; this.last = "";
    this.mesh = new THREE.Mesh(g, material);
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
  }
  resize(w, h, d, r) {
    const key = `${w.toFixed(1)},${h.toFixed(1)},${d.toFixed(1)},${r.toFixed(1)}`;
    if (key === this.last) return;
    this.last = key;
    const a = this.geometry.attributes.position.array, half = [w / 2 - r, h / 2 - r, d / 2 - r];
    for (let i = 0; i < a.length; i++) a[i] = this.sign[i] * half[i % 3] + this.n[i] * r;
    this.geometry.attributes.position.needsUpdate = true;
  }
}

function letterB() {
  const X = (x) => x - CX, Y = (y) => CY - y, b = new THREE.Shape(), h = new THREE.Path();
  const c = (p, ...n) => p.bezierCurveTo(X(n[0]), Y(n[1]), X(n[2]), Y(n[3]), X(n[4]), Y(n[5]));
  b.moveTo(X(304), Y(707)); b.lineTo(X(379), Y(707)); b.lineTo(X(380), Y(653));
  c(b, 387, 690, 412, 712, 456, 712); c(b, 512, 712, 550, 670, 550, 600); b.lineTo(X(550), Y(527));
  c(b, 550, 458, 512, 416, 455, 416); c(b, 412, 416, 387, 440, 380, 476);
  b.lineTo(X(381), Y(405)); b.lineTo(X(381), Y(328)); b.lineTo(X(304), Y(328)); b.closePath();
  h.moveTo(X(382), Y(530)); c(h, 382, 500, 398, 484, 427, 484); c(h, 456, 484, 472, 500, 472, 530); h.lineTo(X(472), Y(599));
  c(h, 472, 628, 456, 645, 427, 645); c(h, 398, 645, 382, 628, 382, 599); h.closePath();
  b.holes.push(h);
  const g = new THREE.ExtrudeGeometry(b, { depth: 96, curveSegments: 72, bevelEnabled: true, bevelThickness: 4, bevelSize: 4, bevelOffset: -4, bevelSegments: 4 });
  return g.translate(0, 0, -48);
}

/* ---------- Springs: always chase the current target, so any motion can be interrupted ---------- */
class Spring {
  constructor(values, k = 90, c = 15) { this.x = [...values]; this.v = values.map(() => 0); this.to = [...values]; this.k = k; this.c = c; }
  step(dt) { for (let i = 0; i < this.x.length; i++) { this.v[i] += ((this.to[i] - this.x[i]) * this.k - this.v[i] * this.c) * dt; this.x[i] += this.v[i] * dt; } }
}
const nearest = (to, from) => to + TAU * Math.round((from - to) / TAU + 1e-6); // turn the short way

export function createScene(canvas, onLost) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = THREE.NoToneMapping; // exact brand green
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, 10, 20000);

  // Studio reflections + one key light with a soft shadow on the section colour
  const studio = new THREE.Scene();
  studio.background = new THREE.Color("#0b120e");
  [["#ffffff", 4, [6, 0.2, 4], [0, 6, 2]], ["#ffffff", 2.6, [0.2, 5, 3], [-6, 1, 3]], ["#3df08a", 4.5, [0.2, 5, 2.4], [6, -0.5, 0]], ["#3df08a", 2.5, [6, 0.2, 3], [0, -6, 1]]]
    .forEach(([c, p, s, at]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(...s), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(p) })); m.position.set(...at); studio.add(m); });
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(studio, 0.035).texture; pmrem.dispose();
  const key = new THREE.DirectionalLight("#ffffff", 2.8);
  key.castShadow = true; key.shadow.normalBias = 5; key.shadow.bias = -0.002; key.shadow.radius = 5;
  scene.add(key, key.target);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: 0.2 }));
  wall.receiveShadow = true; scene.add(wall);

  const logo = new THREE.Group(); scene.add(logo);
  const bMesh = new THREE.Mesh(letterB(), new THREE.MeshPhysicalMaterial({ color: "#f2f2f2", metalness: 0.05, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.25 }));
  bMesh.castShadow = bMesh.receiveShadow = true; logo.add(bMesh);

  /* Laptop screen: the two project videos and a prompt for the next one */
  const videos = ["jr-embalajes", "baycalls"].map((name) => {
    const el = Object.assign(document.createElement("video"), { muted: true, loop: true, playsInline: true, preload: "none", src: `assets/${name}.mp4` });
    const mat = new THREE.MeshBasicMaterial({ toneMapped: false });
    new THREE.TextureLoader().load(`assets/${name}-poster.jpg`, (t) => { t.colorSpace = THREE.SRGBColorSpace; if (!mat.map) { mat.map = t; mat.needsUpdate = true; } });
    el.addEventListener("playing", () => { const t = new THREE.VideoTexture(el); t.colorSpace = THREE.SRGBColorSpace; mat.map = t; mat.needsUpdate = true; }, { once: true });
    return { el, mat };
  });

  const blocks = row((i) => {
    const mat = new THREE.MeshStandardMaterial({ color: GREEN.c.clone(), roughness: 0.45, envMapIntensity: 0.35, emissive: "#3df08a", emissiveIntensity: GREEN.e });
    const b = new Block(mat); logo.add(b.mesh);
    const p = POSES.intro.blocks[i];
    return { b, mat, spring: new Spring(p.v, 95 - i * 5, 14.5), pose: p, r: 5, e: GREEN.e };
  });
  const plane = (w, h, material, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material); m.position.z = z; m.visible = false; return m; };
  const paper = (w, h) => { const c = Object.assign(document.createElement("canvas"), { width: w, height: h }), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { g: c.getContext("2d"), t }; };
  const prompt = paper(1024, 688);
  function drawPrompt(on) {
    const { g, t } = prompt, text = document.documentElement.lang === "es" ? "~/tu-idea" : "~/your-idea";
    g.fillStyle = "#3df08a"; g.fillRect(0, 0, 1024, 688);
    g.fillStyle = "#0a0f0c"; g.font = '700 104px "JetBrains Mono", monospace'; g.fillText(text, 84, 372);
    if (on) g.fillRect(84 + g.measureText(text).width + 14, 360, 74, 20);
    t.needsUpdate = true;
  }
  const lid = blocks[2].b.mesh;
  const bezel = plane(606, 402, new THREE.MeshBasicMaterial({ color: "#050806", toneMapped: false }), 6.4);
  const screens = [...videos.map((v) => v.mat), new THREE.MeshBasicMaterial({ map: prompt.t, toneMapped: false })].map((m) => plane(576, 387, m, 7));
  const badge = paper(527, 465); // the logo on the back of the lid
  badge.g.translate(-304, -328);
  badge.g.fillStyle = "#18231c";
  badge.g.fill(new Path2D("M304 707V328h77v77l-1 71c7-36 32-60 75-60 57 0 95 42 95 111v73c0 70-38 112-94 112-44 0-69-22-76-59l-1 54ZM382 530v69c0 29 16 46 45 46s45-17 45-46v-69c0-30-16-46-45-46s-45 16-45 46Z"), "evenodd");
  badge.g.fillStyle = "#1fc068"; badge.g.fillRect(581, 720, 250, 73);
  const back = plane(118, 104, new THREE.MeshBasicMaterial({ map: badge.t, transparent: true, toneMapped: false }), -6.6);
  back.rotation.x = Math.PI; // reads upright when the lid is shut
  lid.add(bezel, back, ...screens);

  const ROWS = [14, 14, 13, 12, 7], keyBlock = new Block(); keyBlock.resize(1, 1, 1, 0.12);
  const keys = new THREE.InstancedMesh(keyBlock.geometry, new THREE.MeshStandardMaterial({ roughness: 0.55, envMapIntensity: 0.5 }), 60);
  keys.frustumCulled = false; logo.add(keys);
  const dummy = new THREE.Object3D();
  let shownKeys = -1;
  function setKeys(up) { // the keys pop out of the keyboard bed
    if (Math.abs(up - shownKeys) < 0.002) return;
    shownKeys = up; keys.visible = up > 0.02;
    let n = 0;
    ROWS.forEach((count, r) => {
      const widths = r === 4 ? [1, 1, 1.3, 6, 1.3, 1, 1] : Array.from({ length: count }, (_, i) => (i === count - 1 ? 14 - (count - 1) : 1));
      const total = widths.reduce((a, b) => a + b), unit = 532 / total;
      let x = -266;
      widths.forEach((w, i) => {
        dummy.position.set(x + (w * unit) / 2, -177 + up * 3, -76 + r * 41); x += w * unit;
        dummy.scale.set(w * unit - 5, 6 * up + 0.01, 35);
        dummy.updateMatrix(); keys.setMatrixAt(n, dummy.matrix);
        keys.setColorAt(n++, r === 2 && i === count - 1 ? GREEN_KEY : KEY); // Enter is the brand green
      });
    });
    keys.count = n; keys.instanceMatrix.needsUpdate = true; if (keys.instanceColor) keys.instanceColor.needsUpdate = true;
  }
  const KEY = new THREE.Color("#2b3a31"), GREEN_KEY = new THREE.Color("#3df08a");
  const hinge = new Spring([SHUT], 60, 13);

  const bSpring = new Spring(POSES.intro.b, 80, 13.5), rot = new Spring(POSES.intro.rot, 55, 12), place = new Spring([0, 0, 1], 70, 14.5);

  let pose = POSES.intro, current = null, since = 0, clock = 0, W = 1, H = 1, placed = false, tapped = 0, folded = 0, shown = -1, wanted = 0, blinkOn = null;
  const lean = { x: 0, y: 0, tx: 0, ty: 0 };

  function aim() {
    if (!current) return;
    // where the section reserved room for the object, measured as if it were pinned
    const s = current.scene.slot.getBoundingClientRect(), st = current.scene.slot.closest(".stage").getBoundingClientRect();
    const fit = Math.min(s.width / pose.view[0], s.height / pose.view[1]) * 0.94;
    place.to = [s.left + s.width / 2 - W / 2, H / 2 - (s.top - st.top + s.height / 2), Math.max(0.05, fit)];
    if (!placed) { placed = true; place.x = [...place.to]; }
  }
  function layout() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    if (!W || !H) return;
    const small = W < 820;
    renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
    renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.position.z = H / 2 / Math.tan(THREE.MathUtils.degToRad(13));
    camera.updateProjectionMatrix();
    wall.position.z = -(small ? 95 : Math.max(W, H) * 0.13); wall.material.opacity = small ? 0.13 : 0.18; wall.scale.set(W * 2, H * 2, 1);
    key.position.set(-W * 0.22, H * 0.55, H * 0.95);
    const half = Math.max(W, H) * 0.62, cam = key.shadow.camera;
    Object.assign(cam, { left: -half, right: half, top: half, bottom: -half, near: 1, far: H * 4 }); cam.updateProjectionMatrix();
    const size = 1024; // low on purpose: softer edge
    if (key.shadow.mapSize.x !== size) { key.shadow.mapSize.set(size, size); key.shadow.map?.dispose(); key.shadow.map = null; }
    aim();
  }
  function go(state) {
    current = state; pose = POSES[state.key] || POSES.hero0; since = clock;
    if (pose.laptop) wanted = state.step;
    bSpring.to = pose.b; rot.to = pose.rot; aim();
    videos.forEach(({ el }) => { if (state.scene.name === "work") el.play().catch(() => {}); else el.pause(); });
  }

  addEventListener("pointermove", (e) => { if (e.pointerType !== "touch") { lean.tx = (e.clientY / innerHeight - 0.5) * 0.3; lean.ty = (e.clientX / innerWidth - 0.5) * 0.6; } }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { lean.tx = lean.ty = 0; });
  const touch = matchMedia("(hover: none)");

  function tick(dt) {
    clock += dt;
    blocks.forEach((k, i) => {
      if (clock - since > i * 0.05 && k.pose !== pose.blocks[i]) { // one after another, never all at once
        k.pose = pose.blocks[i]; const to = [...k.pose.v];
        for (const a of [6, 7, 8]) to[a] = nearest(to[a], k.spring.x[a]);
        k.spring.to = to;
      }
      if (pose.ring && k.pose === pose.blocks[i]) {
        const a = clock * 0.5 + (i / N) * TAU;
        k.spring.to[0] = Math.sin(a) * 320; k.spring.to[2] = Math.cos(a) * 320; k.spring.to[7] = nearest(a, k.spring.x[7]);
      }
      k.spring.step(dt);
    });
    bSpring.step(dt); rot.step(dt); place.step(dt);
    // changing project: shut the lid, swap the picture, open it again
    if (hinge.x[0] > 1.2) shown = wanted;
    hinge.to[0] = pose.laptop && shown === wanted && clock - since > 0.45 ? OPEN : SHUT;
    hinge.step(dt);
  }

  let raf = 0, last = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0; last = now;
    for (let left = dt; left > 1e-5; left -= 1 / 120) tick(Math.min(left, 1 / 120)); // same feel at 60 and 120 Hz

    lean.x = damp(lean.x, lean.tx, 5, dt); lean.y = damp(lean.y, touch.matches ? Math.sin(clock * 0.8) * 0.14 : lean.ty, 5, dt);
    tapped = damp(tapped, 0, 8, dt);
    folded = damp(folded, pose.laptop && clock - since > 0.35 ? 1 : pose.laptop ? folded : 0, 7, dt);
    logo.position.set(place.x[0], place.x[1] + Math.sin(clock * 1.2) * place.x[2] * 5, 0);
    logo.scale.setScalar(place.x[2]);
    logo.rotation.set(rot.x[0] + lean.x, rot.x[1] + lean.y, 0);
    const s = Math.max(0.001, bSpring.x[3]);
    bMesh.position.set(bSpring.x[0], bSpring.x[1], bSpring.x[2]); bMesh.scale.setScalar(s); bMesh.rotation.set(bSpring.x[4], bSpring.x[5], 0); bMesh.visible = s > 0.02;

    const isLogo = pose === POSES.hero0 || pose === POSES.contact0, blink = isLogo && clock - since > 1.6 && (clock % 1.1) > 0.72;
    setKeys(folded);
    bezel.visible = back.visible = folded > 0.5;
    screens.forEach((m, i) => { m.visible = folded > 0.5 && i === shown && !!m.material.map; });
    if (screens[2].visible) { const on = clock % 1.1 < 0.72; if (on !== blinkOn) { blinkOn = on; drawPrompt(on); } }
    const lidNow = lidAt(hinge.x[0]);
    blocks.forEach((k, i) => {
      const at = i === 2 && folded > 0.001 ? k.spring.x.map((v, n) => v + (lidNow[n] - v) * folded) : k.spring.x;
      const [x, y, z, w, h, d, rx, ry, rz] = at, m = k.b.mesh;
      m.position.set(x, y - tapped * 8, z); m.rotation.set(rx, ry, rz);
      k.r = damp(k.r, k.pose.r, 8, dt);
      const dims = [w, h * (1 - tapped * 0.25), d].map((q) => Math.max(q, 4));
      m.castShadow = y < 600;
      k.b.resize(...dims, Math.min(k.r, Math.min(...dims) / 2 - 0.5));
      k.mat.color.lerp(k.pose.m.c, 1 - Math.exp(-7 * dt));
      k.e = damp(k.e, k.pose.m.e * (blink ? 0.1 : 1) + (k.pose.m === GREEN ? tapped * 0.4 : 0), blink ? 16 : 9, dt);
      k.mat.emissiveIntensity = k.e;
    });
    renderer.render(scene, camera);
  }
  const run = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };
  layout(); run();
  addEventListener("resize", layout);
  document.fonts?.ready.then(layout);
  document.addEventListener("visibilitychange", run);
  canvas.addEventListener("webglcontextlost", () => { cancelAnimationFrame(raf); onLost(); });
  return { go, layout, tap: () => { tapped = 1; } };
}
