/* Standing on your farm: the sun crosses the sky with the true height and day length for your latitude and date.
   sin(height) = sin(lat) sin(dec) + cos(lat) cos(dec) cos(hour angle). farm(THREE) -> { scene, camera, update(dt, {lat, dec, crop, grow}), hour } */
export function farm(THREE) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(70, 1, 0.1, 900), lin = (c) => new THREE.Color(c).convertSRGBToLinear();
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: lin(c), roughness: 0.9, ...o });
  const put = (g, m, x = 0, y = 0, z = 0, p = scene) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };
  let r = 31; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const hemi = new THREE.HemisphereLight(0xbcd8ff, 0x50402a, 0.5), sunL = new THREE.DirectionalLight(0xfff0d0, 1); scene.add(hemi, sunL);
  scene.fog = new THREE.Fog(0x88bbee, 60, 320); scene.background = new THREE.Color(0x88bbee);
  const groundM = mat("#5a9a3a"), leafM = mat("#2f7f3c"), hillM = mat("#3f7a5a");
  put(new THREE.PlaneGeometry(900, 900), groundM).rotation.x = -Math.PI / 2;
  for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283, d = 150 + rnd() * 80, h = put(new THREE.SphereGeometry(1, 20, 12), hillM, Math.cos(a) * d, -4, Math.sin(a) * d); h.scale.set(30 + rnd() * 30, 12 + rnd() * 18, 30 + rnd() * 20); }
  for (let i = 0; i < 150; i++) { const x = (rnd() - 0.5) * 140, z = -rnd() * 90 - 22 + (i % 5 === 0 ? 70 : 0); if (Math.abs(x) < 9 && z > -34) continue; const s = 0.7 + rnd() * 1.1; put(new THREE.CylinderGeometry(0.2 * s, 0.3 * s, 1.8 * s, 6), mat("#6a4a2a"), x, 0.9 * s, z); put(rnd() < 0.5 ? new THREE.ConeGeometry(1.4 * s, 3.4 * s, 8) : new THREE.IcosahedronGeometry(1.5 * s, 1), leafM, x, 3 * s, z); }
  /* red barn, silo, farmhouse with lit windows, windmill, fences, tilled field */
  const barn = new THREE.Group(); barn.position.set(-13, 0, -24); barn.rotation.y = 0.4; scene.add(barn); put(new THREE.BoxGeometry(8, 5, 6), mat("#b83a2e"), 0, 2.5, 0, barn); const roof = put(new THREE.CylinderGeometry(3.7, 3.7, 8.4, 3), mat("#5a3a34"), 0, 5.9, 0, barn); roof.rotation.z = Math.PI / 2; roof.rotation.y = Math.PI; put(new THREE.BoxGeometry(2.4, 3, 0.2), mat("#f4ead8"), 0, 1.5, 3.05, barn); put(new THREE.BoxGeometry(2.1, 2.7, 0.22), mat("#7a2a20"), 0, 1.4, 3.07, barn);
  put(new THREE.CylinderGeometry(1.8, 1.8, 9, 18), mat("#c8ccd4", { metalness: 0.5 }), -19, 4.5, -25); put(new THREE.SphereGeometry(1.8, 18, 10, 0, 6.283, 0, 1.57), mat("#8a92a0"), -19, 9, -25);
  const house = new THREE.Group(); house.position.set(13, 0, -23); house.rotation.y = -0.45; scene.add(house); put(new THREE.BoxGeometry(6, 3.6, 5), mat("#f4e2c0"), 0, 1.8, 0, house); const hr = put(new THREE.ConeGeometry(5, 2.8, 4), mat("#3a6a8a"), 0, 5, 0, house); hr.rotation.y = Math.PI / 4; const winM = mat("#ffd87a", { emissive: lin("#ffb040"), emissiveIntensity: 0 }); [-1.8, 1.8].forEach((x) => put(new THREE.BoxGeometry(1.1, 1.1, 0.1), winM, x, 2, 2.53, house)); put(new THREE.BoxGeometry(1, 2, 0.1), mat("#7a4a2a"), 0, 1, 2.53, house);
  const hub = new THREE.Group(); hub.position.set(8, 9, -34); scene.add(hub); put(new THREE.CylinderGeometry(0.2, 0.6, 9, 8), mat("#d8d0c0"), 8, 4.5, -34.3); for (let i = 0; i < 6; i++) { const a = new THREE.Group(); a.rotation.z = (i * Math.PI) / 3; hub.add(a); put(new THREE.BoxGeometry(0.5, 2.6, 0.08), mat("#e8eef4"), 0, 1.5, 0, a); }
  for (let x = -16; x <= 16; x += 2) { put(new THREE.BoxGeometry(0.2, 1.2, 0.2), mat("#a87a4a"), x, 0.6, -18); if (x < 16) for (const y of [0.5, 0.95]) put(new THREE.BoxGeometry(2, 0.12, 0.1), mat("#a87a4a"), x + 1, y, -18); }
  for (let z = -4; z > -17; z -= 1.3) put(new THREE.BoxGeometry(12, 0.12, 0.7), mat("#6a4a2e"), 0, 0.05, z);
  for (let i = 0; i < 260; i++) { const x = (rnd() - 0.5) * 34, z = 3 - rnd() * 22; if (Math.abs(x) < 6.5 && z < -3) continue; put(new THREE.IcosahedronGeometry(0.09 + rnd() * 0.06, 0), mat(["#ff6ab0", "#ffd23f", "#ffffff", "#b96bff"][i % 4]), x, 0.12, z); }
  /* the crop you planted: it grows with every good day */
  let crops = new THREE.Group(), made = ""; scene.add(crops);
  const LOOK = { wheat: ["#e8c24a", 0.12, 1.1], kale: ["#3a8a5a", 0.3, 0.6], berry: ["#8a3ad8", 0.28, 0.7], grain: ["#3ad8c8", 0.14, 1.2], palm: ["#3f9a46", 0.25, 2.2], moonflower: ["#e8f0ff", 0.3, 0.8] };
  function plant(kind) { scene.remove(crops); crops = new THREE.Group(); scene.add(crops); made = kind; const [c, w, h] = LOOK[kind] || LOOK.wheat, m = mat(c, { emissive: lin(c), emissiveIntensity: kind === "moonflower" ? 0.5 : 0.12 }), stem = mat("#4a8a3a");
    for (let z = -4.6; z > -17; z -= 1.3) for (let x = -5; x <= 5; x += 1) { const g = new THREE.Group(); g.position.set(x + rnd() * 0.3, 0, z + rnd() * 0.3); crops.add(g); put(new THREE.CylinderGeometry(0.03, 0.05, h, 5), stem, 0, h / 2, 0, g);
      if (kind === "palm") for (let k = 0; k < 5; k++) { const l = put(new THREE.BoxGeometry(0.9, 0.04, 0.22), m, Math.cos(k * 1.26) * 0.4, h, Math.sin(k * 1.26) * 0.4, g); l.rotation.y = -k * 1.26; l.rotation.z = -0.3; } else { const top = put(new THREE.SphereGeometry(w, 8, 6), m, 0, h, 0, g); if (kind === "wheat" || kind === "grain") top.scale.y = 2.4; } } }
  /* sun, moon, stars */
  const disc = (inner, outer) => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, inner); g.addColorStop(0.22, inner); g.addColorStop(0.3, outer); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); return new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); };
  const sun = disc("#fffbe8", "rgba(255,190,60,.55)"); sun.scale.set(70, 70, 1); scene.add(sun);
  const path = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineDashedMaterial({ color: 0xffe9a0, dashSize: 5, gapSize: 4, fog: false, transparent: true, opacity: 0.8 })); scene.add(path);
  const sp = new Float32Array(700 * 3); for (let i = 0; i < 700; i++) { const a = rnd() * 6.283, e = 0.05 + rnd() * 1.5; sp.set([Math.cos(a) * Math.cos(e) * 420, Math.sin(e) * 420, Math.sin(a) * Math.cos(e) * 420], i * 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3)); const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, transparent: true, fog: false })); scene.add(stars);
  const rad = Math.PI / 180, api = { scene, camera, hour: 6, key: "" };
  const at = (lat, dec, h) => { const H = (h - 12) * 15 * rad, s = Math.sin(lat * rad) * Math.sin(dec * rad) + Math.cos(lat * rad) * Math.cos(dec * rad) * Math.cos(H), el = Math.asin(Math.max(-1, Math.min(1, s))); const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(lat * rad) - Math.tan(dec * rad) * Math.cos(lat * rad)); return { el, az }; };
  api.update = (dt, { lat, dec, crop, grow }) => {
    if (made !== crop) plant(crop); api.hour = (api.hour + dt * 2.4) % 24;
    /* the camera looks towards the noon sun: south in the north, north in the south */
    const flip = lat >= dec ? 1 : -1, pos = (h, R = 320) => { const { el, az } = at(lat, dec, h); return new THREE.Vector3(Math.sin(az) * Math.cos(el) * R * flip, Math.sin(el) * R, -Math.cos(az) * Math.cos(el) * R * flip); };
    const key = lat + ":" + dec.toFixed(1); if (key !== api.key) { api.key = key; path.geometry.setFromPoints([...Array(97)].map((_, i) => pos(i / 4)).filter((p) => p.y > 0)); path.computeLineDistances(); }
    const p = pos(api.hour), up = p.y / 320; sun.position.copy(p); sun.visible = up > -0.05; sunL.position.copy(p); sunL.intensity = Math.max(0, Math.min(1.2, up * 2.2));
    const day = Math.max(0, Math.min(1, (up + 0.08) / 0.3)), dusk = Math.max(0, 1 - Math.abs(up) / 0.22);
    const sky = new THREE.Color(0x0a1030).lerp(new THREE.Color(0x5aa8ee), day).lerp(new THREE.Color(0xff9a5a), dusk * 0.6); scene.background.copy(sky); scene.fog.color.copy(sky); hemi.intensity = 0.18 + day * 0.5; stars.material.opacity = 1 - day; winM.emissiveIntensity = day < 0.5 ? 1 : 0;
    const noon = 90 - Math.abs(lat - dec), cold = noon < 32; groundM.color.copy(lin(cold ? "#dfe8ee" : noon > 62 ? "#6aa83a" : "#5a9a3a")); leafM.color.copy(lin(cold ? "#a8c0c0" : "#2f7f3c")); hillM.color.copy(lin(cold ? "#c8d8e4" : "#3f7a5a"));
    crops.children.forEach((g) => g.scale.setScalar(0.18 + 0.82 * grow)); hub.rotation.z += dt * 0.8;
    camera.position.set(0, 3.2, 8); const tilt = (camera.aspect < 1 ? 27 : 17) * rad; camera.lookAt(0, 3.2 + Math.tan(tilt) * 30, -22);
  };
  return api;
}
