/* Selection Pressure: 3D habitat view (three.js). Draws the world from sim.js and never changes it.
   Ground and beetle shells use the same unlit-ramp colours and the same material, so camouflage on screen matches the sim. */
import { W, H, GW, GH } from "./sim.js?v=1";
import { loadThree } from "../../engine/game/assets.js?v=29";
import { landscape } from "../../engine/pl-world.js?v=3";

const S = 0.1; // world units -> scene units (board is 100 x 70)
const DARK = [46, 34, 30], LIGHT = [216, 190, 150];
export const rgbOf = (t) => DARK.map((d, i) => d + (LIGHT[i] - d) * Math.max(0, Math.min(1, t)));
const BIG = 1.7; // beetle draw scale, so they read on a phone

export async function createView3D(canvas) {
  const test = document.createElement("canvas"); if (!(test.getContext("webgl2") || test.getContext("webgl"))) throw new Error("no webgl");
  const THREE = await loadThree();
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  const scene = new THREE.Scene(), sky = new THREE.Color(0x9cc9e3), dry = new THREE.Color(0xe0a868);
  scene.background = sky.clone(); scene.fog = new THREE.Fog(sky.getHex(), 170, 420);
  const camera = new THREE.PerspectiveCamera(50, 10 / 7, 1, 700);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a66, 0.56));
  const sun = new THREE.DirectionalLight(0xfff2d8, 0.62); sun.position.set(-60, 55, 25); scene.add(sun);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0015;
  Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 65, bottom: -65, near: 10, far: 220 }); sun.shadow.camera.updateProjectionMatrix();

  const V = (x, y, z) => new THREE.Vector3(x, y, z), wx = (x) => (x - W / 2) * S, wz = (y) => (y - H / 2) * S;
  const col = (c) => new THREE.Color(c[0] / 255, c[1] / 255, c[2] / 255);
  const lam = (c, extra = {}) => new THREE.MeshLambertMaterial({ color: c, ...extra });

  /* ---- island ---- */
  const soil = document.createElement("canvas"); soil.width = 400; soil.height = 280; const sg = soil.getContext("2d");
  const small = document.createElement("canvas"); small.width = GW; small.height = GH; const smg = small.getContext("2d"), img = smg.createImageData(GW, GH);
  const speck = document.createElement("canvas"); speck.width = 400; speck.height = 280; const spg = speck.getContext("2d");
  for (let i = 0; i < 4200; i++) { spg.fillStyle = Math.random() < 0.5 ? "rgba(0,0,0,.13)" : "rgba(255,255,255,.11)"; spg.fillRect(Math.random() * 400, Math.random() * 280, 1 + Math.random() * 2, 1 + Math.random() * 2); }
  const soilTex = new THREE.CanvasTexture(soil);
  function bakeSoil(tone) {
    for (let i = 0; i < GW * GH; i++) { const c = rgbOf(tone[i]); img.data[i * 4] = c[0]; img.data[i * 4 + 1] = c[1]; img.data[i * 4 + 2] = c[2]; img.data[i * 4 + 3] = 255; }
    smg.putImageData(img, 0, 0); sg.imageSmoothingEnabled = true; sg.imageSmoothingQuality = "high"; sg.drawImage(small, 0, 0, 400, 280); sg.drawImage(speck, 0, 0); soilTex.needsUpdate = true;
  }
  const top = new THREE.Mesh(new THREE.PlaneGeometry(W * S, H * S), lam(0xffffff, { map: soilTex })); top.rotation.x = -Math.PI / 2; top.receiveShadow = true; scene.add(top);
  const earth = new THREE.Mesh(new THREE.BoxGeometry(W * S + 2, 7, H * S + 2), lam(0x6b4a32)); earth.position.y = -3.6; scene.add(earth);
  const meadow = new THREE.Mesh(new THREE.CircleGeometry(400, 48), lam(0x6f9d5a)); meadow.rotation.x = -Math.PI / 2; meadow.position.y = -7.2; scene.add(meadow);
  const rockG = new THREE.DodecahedronGeometry(1, 0), rockM = lam(0x8d8a84), leafG = new THREE.ConeGeometry(1, 3, 6), trunkG = new THREE.CylinderGeometry(0.35, 0.5, 2.4, 6), trunkM = lam(0x7a5434), pineM = lam(0x3f7d46);
  const rnd = (i) => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
  for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2, x = Math.cos(a) * (58 + rnd(i) * 30), z = Math.sin(a) * (44 + rnd(i + 9) * 30);
    if (i % 3 === 0) { const r = new THREE.Mesh(rockG, rockM); r.scale.setScalar(1 + rnd(i + 3) * 3); r.position.set(x, -6, z); r.rotation.set(rnd(i) * 3, rnd(i + 1) * 3, 0); scene.add(r); }
    else { const tree = new THREE.Group(), trunk = new THREE.Mesh(trunkG, trunkM); trunk.position.y = 1.2; tree.add(trunk); for (let k = 0; k < 2; k++) { const leaf = new THREE.Mesh(leafG, pineM); leaf.scale.set(2.6 - k * 0.6, 1.5, 2.6 - k * 0.6); leaf.position.y = 3.8 + k * 2; tree.add(leaf); } tree.position.set(x, -7.2, z); tree.scale.setScalar(0.8 + rnd(i + 5) * 0.9); scene.add(tree); } }

  scene.traverse((o) => { if (o.isMesh && o !== top && o !== meadow && o !== earth) o.castShadow = true; }); meadow.receiveShadow = true;

  /* a fence, boulders and grass around the rim: things with height that slide past each other as the view turns */
  const postG = new THREE.BoxGeometry(0.9, 4.2, 0.9), railG = new THREE.BoxGeometry(1, 0.45, 0.35), woodM = lam(0x9a6b42);
  const solid = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  const hw = W * S / 2 + 1.6, hd = H * S / 2 + 1.6;
  for (let i = 0; i <= 12; i++) solid(postG, woodM, -hw + i * hw / 6, 1.6, -hd);
  for (let i = 1; i <= 8; i++) [-hw, hw].forEach((x) => solid(postG, woodM, x, 1.6, -hd + i * hd / 4.5));
  [1.4, 3].forEach((y) => { solid(railG, woodM, 0, y, -hd).scale.x = hw * 2; [-hw, hw].forEach((x) => { const m = solid(railG, woodM, x, y, -hd / 18); m.rotation.y = Math.PI / 2; m.scale.x = hd * 1.9; }); });
  [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]].forEach(([x, z], i) => { const m = solid(rockG, rockM, x, 1, z); m.scale.set(3, 2.6, 3); m.rotation.y = i; });

  /* the valley all around: hills, cottages, balloons and birds */
  const fog0 = scene.fog, land = landscape(THREE, scene, "meadow", { y: -7.4, inner: 72, seed: 11 }); scene.fog = fog0;
  for (let i = 0; i < 520; i++) { const x = (rnd(i * 3) - 0.5) * (W * S + 14), z = (rnd(i * 3 + 1) - 0.5) * (H * S + 14); if (Math.abs(x) < W * S / 2 + 0.6 && Math.abs(z) < H * S / 2 + 0.6) continue; const tuft = new THREE.Mesh(leafG, pineM); tuft.scale.set(0.22, 0.35 + rnd(i) * 0.5, 0.22); tuft.position.set(x, 0, z); scene.add(tuft); }

  /* ---- instanced things ---- */
  const inst = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = true; scene.add(m); return m; };
  const MAXB = 270;
  const shellG = new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), headG = new THREE.SphereGeometry(1, 10, 8), boxG = new THREE.BoxGeometry(1, 1, 1);
  const discG = new THREE.CircleGeometry(1, 16); discG.rotateX(-Math.PI / 2);
  const shells = inst(shellG, lam(0xffffff), MAXB), heads = inst(headG, lam(0xffffff), MAXB), seams = inst(boxG, lam(0xffffff), MAXB);
  const legs = inst(boxG, lam(0xffffff), MAXB * 6), feelers = inst(boxG, lam(0xffffff), MAXB * 2);
  const shade = inst(discG, new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }), MAXB); shade.castShadow = false;
  const white = new THREE.Color(1, 1, 1);
  [[shells, MAXB], [heads, MAXB], [seams, MAXB], [legs, MAXB * 6], [feelers, MAXB * 2]].forEach(([m, n]) => { for (let i = 0; i < n; i++) m.setColorAt(i, white); });
  // counts are zeroed only now: setColorAt sizes its buffer from the current count
  [shells, heads, seams, legs, feelers, shade].forEach((m) => (m.count = 0));
  const stemM = inst(headG, lam(0x3f9a45), 240), budM = inst(headG, lam(0x8fe06a), 720);
  stemM.count = budM.count = 0;

  const base = new THREE.Object3D(), part = new THREE.Object3D(), mtx = new THREE.Matrix4();
  base.add(part);
  function put(mesh, i, p, s, ry = 0, rz = 0) { part.position.set(...p); part.scale.set(...s); part.rotation.set(0, ry, rz); part.updateMatrix(); mtx.multiplyMatrices(base.matrix, part.matrix); mesh.setMatrixAt(i, mtx); }

  function beetles(list, t) {
    let n = 0;
    for (const b of list) {
      if (n >= MAXB) break;
      const c = col(rgbOf(b.colour)), dk = c.clone().multiplyScalar(0.55);
      base.position.set(wx(b.x), 0, wz(b.y)); base.rotation.set(0, -b.a, 0); base.scale.setScalar(BIG * (b.age < 4 ? 0.65 + b.age * 0.09 : 1) * (b.hit > 0 ? 1.25 : 1)); base.updateMatrix();
      put(shade, n, [0, 0.05, 0], [1.05, 1, 0.8]);
      put(shells, n, [0, 0.42, 0], [0.82, 0.78, 0.6]); shells.setColorAt(n, c);
      put(heads, n, [0.85, 0.55, 0], [0.3, 0.26, 0.32]); heads.setColorAt(n, dk);
      put(seams, n, [-0.08, 1.19, 0], [1.1, 0.05, 0.05]); seams.setColorAt(n, dk);
      const ph = t * 12 * b.speed + b.id;
      for (let k = 0; k < 6; k++) { const i = (k % 3) - 1, sd = k < 3 ? 1 : -1, sw = Math.sin(ph + i * 1.6 + (sd > 0 ? 0 : 3)) * 0.4; put(legs, n * 6 + k, [i * 0.42, 0.26, sd * 0.68], [0.12, 0.42, 0.5], sw * sd - i * 0.35 * sd); legs.setColorAt(n * 6 + k, dk); }
      for (let k = 0; k < 2; k++) { const sd = k ? 1 : -1; put(feelers, n * 2 + k, [1.22, 0.72, sd * 0.28], [0.5, 0.06, 0.06], -sd * 0.55); feelers.setColorAt(n * 2 + k, dk); }
      n++;
    }
    [[shells, n], [heads, n], [seams, n], [shade, n], [legs, n * 6], [feelers, n * 2]].forEach(([m, c]) => { m.count = c; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
  }
  function plants(list, t) {
    let n = 0;
    for (const p of list) {
      if (n >= 240) break;
      base.position.set(wx(p.x), 0, wz(p.y)); base.rotation.set(0, p.x, Math.sin(t * 2 + p.x) * (calm ? 0 : 0.06)); base.scale.setScalar(1); base.updateMatrix();
      put(stemM, n, [0, 0.45, 0], [0.55, 0.7, 0.55]);
      put(budM, n * 3, [0.45, 0.7, 0.1], [0.34, 0.34, 0.34]); put(budM, n * 3 + 1, [-0.4, 0.55, 0.3], [0.3, 0.3, 0.3]); put(budM, n * 3 + 2, [-0.05, 1.3, -0.2], [0.42, 0.42, 0.42]);
      n++;
    }
    stemM.count = n; budM.count = n * 3; stemM.instanceMatrix.needsUpdate = budM.instanceMatrix.needsUpdate = true;
  }

  /* ---- hawks: always in the sky, circling, then diving at their target ---- */
  const hawkM = lam(0x6a4326), wingM = lam(0x503018, { side: THREE.DoubleSide }), paleM = lam(0xe8d8bc), beakM = lam(0xe3b230);
  const wingG = (side) => { const g = new THREE.BufferGeometry(), p = [0.9, 0, 0, -0.9, 0, 0, 0.2, 0, side * 4.2, -0.9, 0, 0, -1.3, 0, side * 3.6, 0.2, 0, side * 4.2]; g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; };
  const wingR = wingG(1), wingL = wingG(-1), tailG = new THREE.ConeGeometry(0.8, 1.8, 3), beakG = new THREE.ConeGeometry(0.22, 0.6, 6);
  const hawkShadowM = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3, depthWrite: false });
  const markM = new THREE.MeshBasicMaterial({ color: 0xff4d33, transparent: true, depthTest: false }), markG = new THREE.TorusGeometry(2.2, 0.18, 6, 32);
  const birds = [];
  function makeBird() {
    const g = new THREE.Group(), body = new THREE.Mesh(headG, hawkM); body.scale.set(1.5, 0.65, 0.7); g.add(body);
    const head = new THREE.Mesh(headG, paleM); head.scale.setScalar(0.52); head.position.set(1.5, 0.35, 0); g.add(head);
    const beak = new THREE.Mesh(beakG, beakM); beak.rotation.z = -Math.PI / 2; beak.position.set(2.15, 0.3, 0); g.add(beak);
    const tail = new THREE.Mesh(tailG, wingM); tail.rotation.z = -Math.PI / 2; tail.scale.z = 0.25; tail.position.x = -1.9; g.add(tail);
    const r = new THREE.Mesh(wingR, wingM), l = new THREE.Mesh(wingL, wingM); g.add(r, l); g.scale.setScalar(1.6); scene.add(g);
    const sh = new THREE.Mesh(discG, hawkShadowM); sh.scale.set(4.5, 1, 4.5); scene.add(sh); g.traverse((o) => (o.castShadow = true));
    const mark = new THREE.Mesh(markG, markM); mark.rotation.x = Math.PI / 2; mark.renderOrder = 9; scene.add(mark);
    return { g, r, l, sh, mark, pos: V(0, 30, -50) };
  }
  function hawks(list, t, dt) {
    while (birds.length < list.length) birds.push(makeBird());
    while (birds.length > list.length) { const b = birds.pop(); scene.remove(b.g, b.sh, b.mark); }
    list.forEach((h, i) => {
      const bird = birds[i], a = t * (calm ? 0.2 : 0.55) + i * (Math.PI * 2 / Math.max(1, list.length));
      const circle = V(Math.cos(a) * (24 + i * 4), 17 + i * 1.3, Math.sin(a) * (17 + i * 2)), want = circle;
      bird.mark.visible = false;
      if (h.state === "swoop" && h.target) {
        const k = Math.min(1, h.t / 0.85), aim = V(wx(h.target.x), 1.6, wz(h.target.y));
        want.lerp(aim, k * k);
        bird.mark.visible = true; bird.mark.position.set(aim.x, 0.6, aim.z); bird.mark.scale.setScalar(1.8 - k);
      }
      const prev = bird.pos.clone();
      bird.pos.lerp(want, h.state === "swoop" ? Math.min(1, dt * 14) : Math.min(1, dt * 2.5));
      const d = bird.pos.clone().sub(prev);
      bird.g.position.copy(bird.pos);
      if (d.lengthSq() > 1e-5) { bird.g.rotation.set(0, Math.atan2(-d.z, d.x), 0); bird.g.rotateZ(Math.atan2(d.y, Math.hypot(d.x, d.z)) * 0.8); }
      const flap = h.state === "swoop" ? 0.5 : Math.sin(t * 6 + i * 2) * 0.32;
      bird.r.rotation.x = -flap; bird.l.rotation.x = flap;
      bird.sh.position.set(bird.pos.x, 0.12, bird.pos.z); bird.sh.visible = false && Math.abs(bird.pos.x) < W * S / 2 && Math.abs(bird.pos.z) < H * S / 2;
    });
  }

  /* ---- brush cursor, selection ring, particles ---- */
  const flat = (mesh) => { mesh.rotation.x = -Math.PI / 2; mesh.visible = false; mesh.renderOrder = 8; scene.add(mesh); return mesh; };
  const overlay = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthTest: false, side: THREE.DoubleSide });
  const brushRing = flat(new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 48), overlay(0xffd23f, 0.95)));
  const brushFill = flat(new THREE.Mesh(new THREE.CircleGeometry(0.92, 48), overlay(0x000000, 0.35)));
  const pickRing = flat(new THREE.Mesh(new THREE.RingGeometry(1.7, 2.1, 32), overlay(0xffd23f, 1)));
  const bits = [], bitG = new THREE.TetrahedronGeometry(0.45), ringG = new THREE.RingGeometry(0.8, 1, 24);
  function add(mesh, o) { scene.add(mesh); bits.push({ mesh, ...o }); if (bits.length > 160) scene.remove(bits.shift().mesh); }
  function burst(x, y, n, color, up) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(bitG, new THREE.MeshBasicMaterial({ color, transparent: true })); m.position.set(wx(x), 1, wz(y)); const a = Math.random() * 6.283, v = 3 + Math.random() * 8; add(m, { v: V(Math.cos(a) * v, up + Math.random() * 6, Math.sin(a) * v), life: 1.1, max: 1.1 }); } }
  function ring(x, y, color) { const m = new THREE.Mesh(ringG, overlay(color, 1)); m.rotation.x = -Math.PI / 2; m.position.set(wx(x), 0.4, wz(y)); add(m, { grow: true, life: 0.9, max: 0.9 }); }
  function particles(dt) {
    for (let i = bits.length - 1; i >= 0; i--) { const p = bits[i]; p.life -= dt; if (p.life <= 0) { scene.remove(p.mesh); p.mesh.material.dispose(); bits.splice(i, 1); continue; }
      p.mesh.material.opacity = Math.min(1, p.life / p.max * 1.4);
      if (p.grow) p.mesh.scale.setScalar(1 + (1 - p.life / p.max) * 4);
      else { p.v.y -= 16 * dt; p.mesh.position.addScaledVector(p.v, dt); if (p.mesh.position.y < 0.2) { p.mesh.position.y = 0.2; p.v.set(0, 0, 0); } p.mesh.rotation.x += dt * 6; } }
  }

  /* ---- camera ---- */
  let yaw = 0.32, pitch = 0.6, zoom = 1, shake = 0, aspect = 10 / 7, cw = 0, ch = 0;
  const target = V(0, 0, 3);
  const corner = V(0, 0, 0), corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  let fitted = "", fitDist = 150;
  const place = (d) => { camera.position.set(Math.sin(yaw) * Math.cos(pitch) * d, Math.sin(pitch) * d, Math.cos(yaw) * Math.cos(pitch) * d); camera.lookAt(target); };
  function fit() { /* nearest distance at which the whole island is still on screen */
    let lo = 40, hi = 600;
    for (let k = 0; k < 22; k++) { const d = (lo + hi) / 2; place(d); camera.updateMatrixWorld();
      const inside = corners.every(([x, z]) => { corner.set(x * W * S / 2, 0, z * H * S / 2).project(camera); return Math.abs(corner.x) < 0.97 && corner.y < 0.8 && corner.y > -0.95; });
      if (inside) hi = d; else lo = d; }
    return hi;
  }
  /* seeing through their eyes */
  let mode = "island", followed = null, last = null; const eye = V(0, 40, 80), look = V(0, 0, 0);
  function eyes(world, t, dt) {
    let p, l;
    if (mode === "hawk") { const b = birds[0], a = t * 0.16, at = b && b.pos.y < 40 ? b.pos : V(Math.cos(a) * 26, 18, Math.sin(a) * 20); p = V(at.x * 1.05, at.y + 5, at.z * 1.05 + 7); l = b && world.hawks[0] && world.hawks[0].state === "swoop" && world.hawks[0].target ? V(wx(world.hawks[0].target.x), 0, wz(world.hawks[0].target.y)) : V(at.x * 0.25, 0, at.z * 0.25); }
    else { if (!followed || !world.beetles.includes(followed)) followed = world.beetles[0]; const b = followed; if (!b) return false; const x = wx(b.x), z = wz(b.y), cx = Math.cos(b.a), cz = Math.sin(b.a); p = V(x - cx * 9, 5.2, z - cz * 9); l = V(x + cx * 6, 0.8, z + cz * 6); }
    const k = last === mode ? Math.min(1, dt * 3) : 1; last = mode; eye.lerp(p, k); look.lerp(l, k); camera.position.copy(eye); camera.lookAt(look); return true;
  }
  function aim() {
    if (mode !== "island" && last === mode) { camera.position.copy(eye); camera.lookAt(look); return; }
    const key = `${yaw.toFixed(3)} ${pitch.toFixed(3)} ${aspect.toFixed(3)}`; if (key !== fitted) { fitted = key; fitDist = fit(); }
    place(fitDist / zoom);
    if (shake > 0.05 && !calm) { camera.position.x += (Math.random() - 0.5) * shake; camera.position.y += (Math.random() - 0.5) * shake; }
    camera.lookAt(target);
  }
  const ray = new THREE.Raycaster(), ground = new THREE.Plane(V(0, 1, 0), -0.5), hit = V(0, 0, 0), ndc = new THREE.Vector2();
  let dryness = 0;

  return {
    kind: "3d",
    view(m, b) { mode = mode === m ? "island" : m; followed = b || null; last = null; return mode; },
    soil: bakeSoil,
    resize() { const r = canvas.getBoundingClientRect(); if (!r.width || !r.height) return; cw = r.width; ch = r.height; aspect = cw / ch; renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.setSize(cw, ch, false); camera.aspect = aspect; camera.updateProjectionMatrix(); },
    rotate(d) { yaw = Math.max(-1.3, Math.min(1.3, yaw + d)); },
    tilt(d) { pitch = Math.max(0.3, Math.min(1.45, pitch + d)); },
    zoom(f) { zoom = Math.max(0.8, Math.min(2.2, zoom * f)); },
    /* screen point -> sim coordinates, or null when off the island */
    pick(cx, cy) { const r = canvas.getBoundingClientRect(); ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); aim(); camera.updateMatrixWorld(); ray.setFromCamera(ndc, camera); if (!ray.ray.intersectPlane(ground, hit)) return null; const x = hit.x / S + W / 2, y = hit.z / S + H / 2; return x < 0 || x > W || y < 0 || y > H ? null : [x, y]; },
    project(x, y) { const p = V(wx(x), 0.8, wz(y)).project(camera); return [(p.x + 1) / 2 * cw, (1 - p.y) / 2 * ch]; },
    event(ev) {
      if (ev.k === "kill") { burst(ev.x, ev.y, 9, 0xf4f1e6, 7); burst(ev.x, ev.y, 7, col(rgbOf(ev.colour)), 4); shake = 0.9; }
      else if (ev.k === "birth") ring(ev.x, ev.y, 0xffffff);
      else if (ev.k === "eat") burst(ev.x, ev.y, 3, 0x86dc6a, 3);
      else if (ev.k === "miss") burst(ev.x, ev.y, 6, 0xffffff, 5);
    },
    frame(world, t, dt, { selected, brush, drought }) {
      land.tick(t);
      dryness += ((drought ? 1 : 0) - dryness) * Math.min(1, dt * 2);
      scene.background.copy(sky).lerp(dry, dryness); scene.fog.color.copy(scene.background); sun.intensity = 0.62 + dryness * 0.16;
      beetles(world.beetles, t); plants(world.plants, t); hawks(world.hawks, t, dt); particles(dt);
      brushRing.visible = brushFill.visible = !!brush;
      if (brush) { brushRing.position.set(wx(brush.x), 0.5, wz(brush.y)); brushFill.position.copy(brushRing.position); brushRing.scale.setScalar(brush.r * S); brushFill.scale.copy(brushRing.scale); brushFill.material.color.copy(col(rgbOf(brush.tone))); }
      pickRing.visible = !!selected; if (selected) pickRing.position.set(wx(selected.x), 0.4, wz(selected.y));
      if (mode === "island" || !eyes(world, t, dt)) { last = null; aim(); } shake *= 0.86; renderer.render(scene, camera);
    }
  };
}
