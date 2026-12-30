/* The inside of a magnified cell: the glass glider, the organelles and the gallery models.
   It only draws. game.js decides what happens. Forward is -z. */
const TAU = Math.PI * 2, rand = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(977), ran = (a, b) => a + rand() * (b - a), pick = (a) => a[Math.floor(rand() * a.length)];
/* each place has its own light: [deep background, membrane glow, second glow] */
export const ZONES = {
  cytoplasm: [0x07162e, 0x6fe8e0, 0xb58bff], nucleus: [0x140b30, 0xb07bff, 0xff8fd8], mito: [0x210d12, 0xff9a3c, 0xffd27a],
  plant: [0x06201a, 0x7dff9a, 0xffe37a], dusk: [0x0c0a26, 0x6b7bff, 0xff9a6a], blood: [0x230710, 0xff6f7d, 0xffb3a0],
  nerve: [0x08102c, 0x6fb6ff, 0xfff0a0], soil: [0x1a120a, 0xd9a86a, 0x6fd0ff]
};

export function world(S) {
  const { THREE, scene, camera, renderer } = S;
  renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
  const lin = (h) => new THREE.Color(h).convertSRGBToLinear();
  const mats = new Map();
  const M = (c, o = {}) => { const k = c + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: lin(c), roughness: 0.45, metalness: 0.1, ...o, ...(o.emissive !== undefined ? { emissive: lin(o.emissive) } : {}) })); return mats.get(k); };
  const Gm = { ball: new THREE.SphereGeometry(1, 24, 18), low: new THREE.IcosahedronGeometry(1, 1), box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(1, 1, 1, 18), cone: new THREE.ConeGeometry(1, 1, 16), torus: new THREE.TorusGeometry(1, 0.08, 12, 48), disc: new THREE.CylinderGeometry(1, 1, 1, 32) };
  const add = (p, g, m, sx = 1, sy = sx, sz = sx, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(typeof g === "string" ? Gm[g] : g, m); o.scale.set(sx, sy, sz); o.position.set(x, y, z); p.add(o); return o; };
  const group = (p = scene, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const glowTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const glow = (p, color, size, x = 0, y = 0, z = 0, opacity = 0.8) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.set(size, size, 1); s.position.set(x, y, z); p.add(s); return s; };
  const uTime = { value: 0 };

  /* see-through living skin: bright at the edges, gently rippling */
  const jelly = (color, edge, alpha = 0.18, wob = 0.05) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: uTime, a: { value: lin(color) }, b: { value: lin(edge) }, k: { value: alpha }, w: { value: wob } },
    vertexShader: "uniform float t,w; varying vec3 n,v,p; void main(){ p=position; vec3 q=position+normal*(sin(position.x*5.+t*1.6)+sin(position.y*6.+t*1.3)+sin(position.z*4.+t))*w*.33; vec4 mv=modelViewMatrix*vec4(q,1.); n=normalize(normalMatrix*normal); v=-mv.xyz; gl_Position=projectionMatrix*mv; }",
    fragmentShader: "uniform float t,k; uniform vec3 a,b; varying vec3 n,v,p; void main(){ float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.2); float s=.5+.5*sin(p.x*9.+p.y*7.+p.z*8.+t*1.5); vec3 c=mix(a,b,f)+b*pow(s,8.)*.25; gl_FragColor=vec4(pow(c,vec3(.45454)),k+f*.75); }" });

  /* ---------- the far membrane: a great rippling tube that travels with you ---------- */
  const tubeU = { t: uTime, deep: { value: new THREE.Color(ZONES.cytoplasm[0]) }, c1: { value: new THREE.Color(ZONES.cytoplasm[1]) }, c2: { value: new THREE.Color(ZONES.cytoplasm[2]) }, sun: { value: 0 } };
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(30, 30, 260, 64, 1, true), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: tubeU,
    vertexShader: "varying vec3 w; varying vec3 l; void main(){ l=position; vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }",
    fragmentShader: "uniform float t,sun; uniform vec3 deep,c1,c2; varying vec3 w,l; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float cell(vec2 p){vec2 i=floor(p),f=fract(p); float d=1.,e=1.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),j=i+g; j.x=mod(j.x,32.); vec2 o=vec2(h(j),h(j+17.)); o=.5+.4*sin(t*.5+6.28*o); float q=length(g+o-f); if(q<d){e=d;d=q;} else if(q<e)e=q;} return e-d;} void main(){ float a=atan(l.x,l.z); float far=smoothstep(10.,125.,abs(l.y)); vec2 p=vec2(a*5.0929582,w.z*.13+sin(a*3.+t*.3)*.5); float m=1.-smoothstep(0.,.16,cell(p)); float wave=.5+.5*sin(w.z*.09+a*2.+t*.6); vec3 c=deep+mix(c1,c2,wave)*(m*.55+wave*.1)*(1.-far); c+=vec3(1.,.9,.55)*sun*smoothstep(.2,1.,cos(a-3.14159))*.35*(1.-far); gl_FragColor=vec4(mix(c,deep*.55,far),1.); }" }));
  tube.rotation.x = Math.PI / 2; tube.frustumCulled = false; tube.renderOrder = -2; scene.add(tube);

  scene.fog = new THREE.Fog(ZONES.cytoplasm[0], 30, 120); camera.far = 400; camera.updateProjectionMatrix();
  S.hemi.color.set(0xdff2ff); S.hemi.groundColor.set(0x2a2058); S.hemi.intensity = 0.75; S.sun.color.set(0xfff0d8); S.sun.intensity = 1.1; renderer.shadowMap.enabled = false;
  const rim = new THREE.PointLight(0x6fd8ff, 1.4, 22); scene.add(rim);

  function zone(name) {
    const [deep, a, b] = ZONES[name]; tubeU.deep.value.set(deep); tubeU.c1.value.set(a); tubeU.c2.value.set(b); tubeU.sun.value = name === "plant" ? 1 : 0;
    scene.fog.color.set(deep); if (scene.background && scene.background.isColor) scene.background.set(deep); else scene.background = new THREE.Color(deep); moteMat.color.set(a); rim.color.set(a);
  }

  /* drifting specks that make speed visible */
  const N = 420, mp = new Float32Array(N * 3), moteMat = new THREE.PointsMaterial({ size: 0.28, map: glowTex, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending });
  for (let i = 0; i < N; i++) mp.set([ran(-14, 14), ran(-10, 11), ran(-80, 10)], i * 3);
  const motes = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(mp, 3)), moteMat); motes.frustumCulled = false; scene.add(motes);

  /* ---------- the glider: cobalt glass wings, gold trim, a little pilot under a dome ---------- */
  function glider() {
    const root = group(), body = group(root);
    const glass = new THREE.MeshPhysicalMaterial({ color: lin(0x1f5cff), emissive: lin(0x0b2a9a), emissiveIntensity: 0.7, roughness: 0.08, metalness: 0.35, clearcoat: 1, transparent: true, opacity: 0.72, side: THREE.DoubleSide });
    const gold = M(0xffc84a, { metalness: 0.9, roughness: 0.22, emissive: 0x6a4200 }), cobalt = M(0x1b3fb8, { metalness: 0.6, roughness: 0.2, emissive: 0x0a1c60 });
    const tubeOf = (pts, r, m, p) => add(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((v) => new THREE.Vector3(...v))), 28, r, 8), m);
    const wings = [-1, 1].map((s) => { const w = group(body, s * 0.28, 0, 0), sh = new THREE.Shape(); sh.moveTo(0, 0.95); sh.quadraticCurveTo(0.9, 0.55, 1.9, -0.45); sh.quadraticCurveTo(1.0, -0.35, 0.62, -0.62); sh.quadraticCurveTo(0.35, -0.45, 0, -0.75); sh.closePath();
      const g = new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }); g.rotateX(-Math.PI / 2); g.scale(s, 1, 1);
      add(w, g, glass); tubeOf([[0, 0.05, -0.95], [s * 0.95, 0.07, -0.5], [s * 1.9, 0.05, 0.45]], 0.055, gold, w); tubeOf([[s * 1.9, 0.05, 0.45], [s * 1.05, 0.05, 0.36], [s * 0.62, 0.05, 0.62], [s * 0.3, 0.05, 0.48], [0, 0.05, 0.75]], 0.035, gold, w);
      for (const k of [0.35, 0.65]) tubeOf([[0, 0.07, -0.6 + k], [s * 1.2 * k + s * 0.3, 0.08, 0.1], [s * 1.5 * k + s * 0.2, 0.07, 0.3]], 0.018, gold, w);
      glow(w, 0x6fd8ff, 0.8, s * 1.85, 0.05, 0.45, 0.9); return w; });
    add(body, "ball", cobalt, 0.46, 0.27, 1.02); add(body, "torus", gold, 0.46, 0.62, 0.5, 0, 0.1, -0.12).rotation.x = -Math.PI / 2;
    add(body, "ball", M(0xfff2c8, { emissive: 0xffc860 }), 0.13, 0.16, 0.13, 0, 0.28, -0.12); add(body, "ball", jelly(0x9fe8ff, 0xffffff, 0.14, 0), 0.34, 0.36, 0.5, 0, 0.24, -0.14);
    const fin = add(body, "cone", gold, 0.06, 0.6, 0.22, 0, 0.36, 0.62); fin.rotation.x = 0.8;
    const trails = [-1, 1].map((s) => { add(body, "cyl", gold, 0.15, 0.45, 0.15, s * 0.26, -0.02, 0.86).rotation.x = Math.PI / 2; glow(body, 0x57c8ff, 0.95, s * 0.26, -0.02, 1.14, 1);
      return [...Array(14)].map((_, i) => glow(root, 0x3aa8ff, 0.7 - i * 0.04, s * 0.26, 0, 1.3 + i * 0.3, 0.75 - i * 0.05)); });
    let prev = [0, 0];
    const pose = (t, { fold = 0, bank = 0, pitch = 0, fast = 0 } = {}) => {
      wings.forEach((w, i) => { const s = i ? 1 : -1; w.scale.x = 1 - fold * 0.68; w.rotation.z = s * (Math.sin(t * 3.2) * 0.1 * (1 - fold) - fold * 0.25); w.rotation.y = -s * fold * 0.45; });
      body.rotation.set(pitch, 0, bank);
      prev = [prev[0] * 0.8 - bank * 0.2, prev[1] * 0.8 - pitch * 0.2];
      trails.forEach((list) => list.forEach((q, i) => { q.position.z = 1.3 + i * (0.3 + fast * 0.22); q.position.x = (list === trails[0] ? -0.26 : 0.26) + prev[0] * i * 0.12; q.position.y = prev[1] * i * 0.12 + Math.sin(t * 9 - i) * 0.02; }));
    };
    return { g: root, body, pose };
  }

  /* ---------- everything a level puts in the cell (cleared when the level ends) ---------- */
  const decor = group(); let anims = [];
  const anim = (fn) => anims.push(fn);
  const clear = () => { while (decor.children.length) decor.remove(decor.children[0]); anims = []; };
  const at = (x, y, z, p = decor) => group(p, x, y, z);

  /* things to fly through or gather */
  function ring(x, y, z, color = 0x7dffea, r = 1.7) { const g = at(x, y, z), m = new THREE.MeshBasicMaterial({ color }); add(g, "torus", m, r); const h = add(g, "torus", new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.35, depthWrite: false }), r * 1.16);
    for (let i = 0; i < 6; i++) glow(g, color, 0.9, Math.cos((i / 6) * TAU) * r, Math.sin((i / 6) * TAU) * r, 0, 0.8); anim((dt, t) => { h.rotation.z = t; h.scale.setScalar(r * (1.16 + Math.sin(t * 4) * 0.05)); }); g.userData.light = (c) => { m.color.set(c); h.material.color.set(c); }; return g; }
  function spark(x, y, z, color = 0xffe37a) { const g = at(x, y, z); add(g, "low", M(color, { emissive: color, emissiveIntensity: 0.9 }), 0.32); glow(g, color, 1.8, 0, 0, 0, 0.7); anim((dt, t) => { g.rotation.y = t * 2.4; }); return g; }
  function sugar(x, y, z) { const g = at(x, y, z), m = M(0xfff0b8, { emissive: 0xffb830, emissiveIntensity: 0.7 }); for (let i = 0; i < 6; i++) add(g, "ball", m, 0.19, 0.19, 0.19, Math.cos((i / 6) * TAU) * 0.34, Math.sin((i / 6) * TAU) * 0.34, 0); glow(g, 0xffc247, 1.9, 0, 0, 0, 0.6); anim((dt, t) => { g.rotation.z = t * 1.4; }); return g; }
  function drop(x, y, z) { const g = at(x, y, z); add(g, "ball", jelly(0x3fa8ff, 0xdff6ff, 0.55, 0.04), 0.38, 0.45, 0.38); glow(g, 0x6fd0ff, 1.4, 0, 0, 0, 0.5); return g; }

  /* ribosomes: tiny clumps that string beads into proteins */
  function ribosomes(z0, z1, n = 40, spread = 9) {
    const m = M(0xd59bff, { emissive: 0x5a2a8a, emissiveIntensity: 0.8 }), bead = M(0x8fe8ff, { emissive: 0x1d6a8a });
    for (let i = 0; i < n; i++) { const side = rand() < 0.5 ? -1 : 1, g = at(side * ran(5.5, spread + 3), ran(-6, 7), ran(z1, z0)); add(g, "low", m, 0.5, 0.42, 0.5); add(g, "low", m, 0.36, 0.3, 0.36, 0, 0.45, 0);
      if (i % 3 === 0) { const chain = [...Array(7)].map((_, k) => add(g, "ball", bead, 0.12, 0.12, 0.12, 0.45 + k * 0.22, 0, 0)); anim((dt, t) => chain.forEach((c, k) => { c.position.y = Math.sin(t * 2 + k * 0.9 + i) * 0.22; })); } }
  }
  /* soft bubbles of cytoplasm */
  function bubbles(z0, z1, n = 26, color = 0x9fe8ff) { const m = jelly(color, 0xffffff, 0.04, 0.03); for (let i = 0; i < n; i++) { const side = rand() < 0.5 ? -1 : 1, r = ran(0.4, 2), o = add(decor, "ball", m, r, r, r, side * ran(6, 13), ran(-7, 8), ran(z1, z0)), y = o.position.y; anim((dt, t) => { o.position.y = y + Math.sin(t * 0.6 + i) * 0.5; }); } }

  /* the membrane at the edge of the cell, with one open protein channel */
  function membrane(z, x = 0, y = 0) {
    const g = at(0, 0, z), head = M(0x79e8d8, { emissive: 0x15705f, emissiveIntensity: 0.8 }), n = 620, inst = new THREE.InstancedMesh(Gm.ball, head, n), d = new THREE.Object3D(); let k = 0;
    for (let i = -13; i <= 13 && k < n; i++) for (let j = -11; j <= 12 && k < n; j++) { const px = i * 0.92 + (j % 2) * 0.46, py = j * 0.86; if (Math.hypot(px - x, py - y) < 2.5 || Math.hypot(px, py) > 10.5) continue; d.position.set(px, py, 0); d.scale.setScalar(0.4); d.updateMatrix(); inst.setMatrixAt(k++, d.matrix); }
    inst.count = k; g.add(inst);
    const pm = M(0xffb45a, { emissive: 0x8a4a00 }); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; add(g, "cyl", pm, 0.42, 1.6, 0.42, x + Math.cos(a) * 2.35, y + Math.sin(a) * 2.35, 0).rotation.x = Math.PI / 2; }
    add(g, "torus", new THREE.MeshBasicMaterial({ color: 0xffd27a }), 2.0, 2.0, 2.0, x, y, 0.8); glow(g, 0xffc766, 7, x, y, -0.5, 0.35);
    /* things that may not pass bump into it and drift away */
    const no = M(0xff5a6a, { emissive: 0x70101c, flatShading: true }); for (let i = 0; i < 7; i++) { const o = add(g, "low", no, 0.45, 0.45, 0.45), px = ran(-6, 6), py = ran(-5, 6); anim((dt, t) => { const u = (t * 0.35 + i * 0.17) % 1; o.position.set(px, py, 0.6 + Math.abs(Math.sin(u * Math.PI)) * 2.4); o.rotation.set(t + i, t, 0); }); }
    return g;
  }
  function nucleus(x, y, z, r = 6) {
    const g = at(x, y, z); add(g, "ball", M(0x6a35c8, { emissive: 0x2a0f66, emissiveIntensity: 0.9 }), r * 0.72);
    add(g, "ball", jelly(0x8a55ff, 0xff9fe8, 0.3, 0.02), r);
    const pore = M(0xffc8f0, { emissive: 0x9a3a7a }); for (let i = 0; i < 60; i++) { const v = new THREE.Vector3().setFromSphericalCoords(r * 1.02, Math.acos(ran(-1, 1)), ran(0, TAU)), p = add(g, "torus", pore, 0.34, 0.34, 0.8, v.x, v.y, v.z); p.lookAt(v.clone().multiplyScalar(2).add(g.position)); }
    const dna = M(0x7dffd8, { emissive: 0x128a6a }), helix = group(g); for (let i = 0; i < 60; i++) for (const s of [0, Math.PI]) add(helix, "ball", dna, 0.2, 0.2, 0.2, Math.cos(i * 0.32 + s) * r * 0.3, (i - 30) * r * 0.028, Math.sin(i * 0.32 + s) * r * 0.3 + r * 0.66);
    glow(g, 0xb07bff, r * 4, 0, 0, -1, 0.3); anim((dt, t) => { helix.rotation.y = Math.sin(t * 0.5) * 0.4; }); return g;
  }
  /* a mitochondrion cut open, with its folded inner membrane glowing */
  function mito(x, y, z, k = 1) {
    const g = at(x, y, z); g.scale.setScalar(k);
    const shell = new THREE.SphereGeometry(1, 40, 26, 0, TAU, Math.PI * 0.3, Math.PI * 0.7);
    const cut = group(g); cut.rotation.x = Math.PI / 4.5; /* the open side looks up at you */
    add(cut, shell, M(0xe0662a, { emissive: 0x6a2006, side: THREE.DoubleSide }), 5.2, 3, 3);
    add(cut, shell, M(0x7a2a12, { emissive: 0x3a0c04, side: THREE.DoubleSide }), 4.9, 2.75, 2.75);
    const fold = M(0xffe08a, { emissive: 0xd97a0a, emissiveIntensity: 0.8 });
    const curve = []; for (let i = 0; i <= 22; i++) curve.push(new THREE.Vector3(-3.8 + i * 0.345, 1.55, (i % 2 ? 1 : -1) * (1.9 - Math.abs(i - 11) * 0.11)));
    add(cut, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curve), 200, 0.26, 8), fold);
    add(cut, "torus", M(0xffc070, { emissive: 0xa05010 }), 4.2, 2.42, 2, 0, 1.76, 0).rotation.x = Math.PI / 2;
    const lamp = glow(g, 0xffb040, 12, 0, 0, 1, 0.25); g.userData.power = () => { lamp.material.opacity = 0.9; }; anim((dt, t) => { lamp.scale.setScalar(12 + Math.sin(t * 3) * 0.8); }); return g;
  }
  function chloroplast(x, y, z, k = 1) {
    const g = at(x, y, z); g.scale.setScalar(k);
    add(g, "ball", jelly(0x2fae4a, 0xc8ff9a, 0.2, 0.02), 5.4, 3.4, 3.4);
    const disc = M(0x35b848, { emissive: 0x0f5a1a, emissiveIntensity: 0.8 }), edge = M(0xc8ff7a, { emissive: 0x4a8a10 });
    for (const [px, n] of [[-2.8, 6], [-0.4, 8], [2.2, 5]]) for (let i = 0; i < n; i++) { add(g, "disc", disc, 1.05, 0.22, 1.05, px, -1.4 + i * 0.38, 0); add(g, "torus", edge, 1.05, 1.05, 0.5, px, -1.4 + i * 0.38, 0).rotation.x = Math.PI / 2; }
    const lamp = glow(g, 0xd8ff7a, 13, 0, 0, 0, 0.05); g.userData.lit = (v) => { lamp.material.opacity = 0.05 + v * 0.55; disc.emissiveIntensity = 0.8 + v; }; return g;
  }
  function vacuole(x, y, z, r = 8) { const g = at(x, y, z); add(g, "ball", jelly(0x1f7fd8, 0xbfeaff, 0.28, 0.03), r); for (let i = 0; i < 18; i++) add(g, "ball", jelly(0xbfeaff, 0xffffff, 0.2, 0), ran(0.15, 0.5), undefined, undefined, ran(-r, r) * 0.55, ran(-r, r) * 0.55, ran(-r, r) * 0.55); return g; }
  /* the stiff wall of a plant cell: bricks of green with one gap */
  function wall(z, x = 0, y = 0) {
    const g = at(0, 0, z), m = M(0x4fae46, { emissive: 0x123f10, roughness: 0.8, flatShading: true }), hex = new THREE.CylinderGeometry(1, 1, 1, 6); hex.rotateX(Math.PI / 2);
    for (let i = -8; i <= 8; i++) for (let j = -7; j <= 8; j++) { const px = i * 1.73 + (j % 2) * 0.87, py = j * 1.5; if (Math.hypot(px - x, py - y) < 3.1 || Math.hypot(px, py) > 11.5) continue; add(g, hex, m, 0.96, 0.96, ran(0.8, 1.5), px, py, 0).rotation.z = Math.PI / 6; }
    add(g, "torus", new THREE.MeshBasicMaterial({ color: 0xc8ff7a }), 2.6, 2.6, 2, x, y, 0.8); glow(g, 0xc8ff7a, 8, x, y, -1, 0.3); return g;
  }
  /* a soft beam of sunlight to glide in */
  function beam(x, z, len = 20, strength = 0.15) { const g = at(x, 0, z), m = new THREE.MeshBasicMaterial({ color: 0xfff0a0, transparent: true, opacity: strength, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }); for (const r of [1.8, 2.6]) add(g, new THREE.CylinderGeometry(r, r, len, 20, 1, true), m).rotation.x = Math.PI / 2; for (let i = 0; i < 16; i++) glow(g, 0xfff0a0, ran(0.4, 0.9), ran(-2, 2), ran(-2, 3), ran(-len, len) / 2, 0.8); return g; }

  /* gallery models */
  function redCell(x, y, z, k = 1) { const g = at(x, y, z), pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push(new THREE.Vector2(u * 1.3, 0.14 + 0.3 * Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.85) * u + (u > 0.9 ? -(u - 0.9) * 1.2 : 0))); }
    for (let i = 16; i >= 0; i--) pts.push(new THREE.Vector2(pts[i].x, -pts[i].y)); const o = add(g, new THREE.LatheGeometry(pts, 32), M(0xd8283c, { emissive: 0x57060f, side: THREE.DoubleSide }), k); o.rotation.x = 1.2; anim((dt, t) => { g.rotation.z = t * 0.5 + z; g.rotation.y = Math.sin(t * 0.4 + z); }); return g; }
  function vessel(z0, z1, r = 2.6) { const g = at(0, 0, 0), len = z0 - z1; add(g, new THREE.CylinderGeometry(r, r, len, 30, 1, true), jelly(0x8a1428, 0xff8f9a, 0.16, 0), 1, 1, 1, 0, 0, (z0 + z1) / 2).rotation.x = Math.PI / 2; for (let z = z0; z > z1; z -= 5) add(g, "torus", M(0xff7080, { emissive: 0x80101c }), r, r, 1, 0, 0, z); return g; }
  function neuron(z0, gaps) {
    const g = at(0, 0, 0), skin = M(0x9a7bff, { emissive: 0x2a1a80 }), sheath = M(0xfff0cf, { emissive: 0x6a5220, roughness: 0.6 });
    const body = at(-5, -3, z0 + 2); add(body, "low", skin, 3); add(body, "ball", M(0xff9fd8, { emissive: 0x8a2a6a }), 1.1, 1.1, 1.1, 0.6, 0.8, 2.4); for (let i = 0; i < 9; i++) { const v = new THREE.Vector3(ran(-1, 0.4), ran(-1, 1), ran(-0.3, 1)).normalize(); add(body, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v.clone().multiplyScalar(2.5), v.clone().multiplyScalar(5).add(new THREE.Vector3(ran(-1, 1), ran(-1, 1), 0)), v.clone().multiplyScalar(7)]), 12, 0.25, 6), skin); }
    const zs = [...Array(gaps + 1)].map((_, i) => z0 - i * 7);
    add(g, "cyl", skin, 0.35, gaps * 7 + 8, 0.35, 0, -3, z0 - gaps * 3.5).rotation.x = Math.PI / 2;
    for (let i = 0; i < gaps; i++) { const s = add(g, "cyl", sheath, 1, 5.4, 1, 0, -3, zs[i] - 3.5); s.rotation.x = Math.PI / 2; add(g, "ball", sheath, 1, 1, 0.7, 0, -3, zs[i] - 0.8); add(g, "ball", sheath, 1, 1, 0.7, 0, -3, zs[i] - 6.2); }
    const nodes = zs.map((z) => { const h = glow(g, 0x6fb6ff, 2.4, 0, -3, z, 0.35); return h; });
    const pulse = glow(g, 0xfff6b0, 5, 0, -3, zs[0], 1); add(g, "ball", M(0xfff6b0, { emissive: 0xffe060 }), 0.3);
    const dot = g.children[g.children.length - 1]; dot.position.set(0, -3, zs[0]); let target = zs[0];
    g.userData.hop = (i) => { target = zs[Math.min(i, gaps)]; nodes[Math.min(i, gaps)].material.opacity = 1; };
    anim((dt) => { pulse.position.z += (target - pulse.position.z) * Math.min(1, dt * 9); dot.position.z = pulse.position.z; pulse.position.y = -3 + Math.abs(Math.sin((pulse.position.z - z0) / 7 * Math.PI)) * 1.6; dot.position.y = pulse.position.y; });
    return g;
  }
  function rootHair(x, y, z) {
    const g = at(x, y, z), skin = M(0xf2dcae, { emissive: 0x6a4a18 }), grit = M(0x7a5232, { roughness: 1, flatShading: true });
    add(g, "ball", skin, 2.2, 3.4, 2.2, -2.6, -0.4, 0); for (let i = 0; i < 46; i++) add(g, "low", grit, ran(0.3, 1.1), ran(0.3, 1), ran(0.3, 1.1), ran(-2, 14), pick([ran(-6.5, -2.4), ran(2.6, 6)]), ran(-6, 1.5));
    const hair = add(g, "cyl", skin, 0.34, 1, 0.34, -0.5, 0, 0); hair.rotation.z = Math.PI / 2; const tip = add(g, "ball", skin, 0.36); glow(tip, 0xfff0c8, 3, 0, 0, 0, 0.6);
    g.userData.grow = (len) => { hair.scale.y = len; hair.position.x = -0.7 + len / 2; tip.position.x = -0.7 + len; }; g.userData.grow(1); return g;
  }
  /* the glowing leaf canopy at the end */
  function canopy(z) {
    const g = at(0, 0, z), sh = new THREE.Shape(); sh.moveTo(0, -1.4); sh.bezierCurveTo(1.3, -0.7, 1.1, 0.7, 0, 1.6); sh.bezierCurveTo(-1.1, 0.7, -1.3, -0.7, 0, -1.4);
    const lg = new THREE.ShapeGeometry(sh, 10), leaves = [];
    for (let i = 0; i < 150; i++) { const a = ran(0.02, Math.PI - 0.02), r = ran(4.5, 12), c = pick([0x58d84a, 0x8ae85a, 0x2fae5a, 0xc8f06a]), l = add(g, lg, M(c, { emissive: c, emissiveIntensity: 0.45, side: THREE.DoubleSide }), ran(0.6, 1.5), undefined, undefined, Math.cos(a) * r, Math.sin(a) * r - 1.5, ran(-7, 3)); l.rotation.set(ran(-0.5, 0.5), ran(-0.6, 0.6), a - Math.PI / 2 + ran(-0.5, 0.5)); l.scale.setScalar(0.01); l.userData.s = ran(0.6, 1.5); leaves.push(l); }
    const trail = [0x10c8b0, 0xf2a000, 0x9a3cf0].map((c, k) => { const pts = []; for (let i = 0; i <= 30; i++) pts.push(new THREE.Vector3((k - 1) * 3.4 * (1 - i / 30) + Math.sin(i * 0.4 + k * 2) * (1 - i / 30) * 2, -3 + i * 0.3, 16 - i * 0.55)); const m = add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.14, 8), new THREE.MeshBasicMaterial({ color: c })); m.geometry.setDrawRange(0, 0); return m; });
    const sun = glow(g, 0xfff2a0, 26, 0, 4, -10, 0); let grow = -1;
    g.userData.bloom = () => { grow = 0; };
    anim((dt, t) => { if (grow < 0) return; grow += dt; trail.forEach((m, k) => m.geometry.setDrawRange(0, Math.floor(Math.min(1, Math.max(0, grow - k * 0.4) / 1.4) * m.geometry.index.count / 48) * 48)); leaves.forEach((l, i) => l.scale.setScalar(l.userData.s * Math.min(1, Math.max(0.01, (grow - 1.4 - i * 0.008) * 1.5)))); sun.material.opacity = Math.min(0.75, Math.max(0, grow - 1.8) * 0.4); });
    return g;
  }
  /* the little burp of light after a tight turn */
  const burps = [];
  function hiccup(x, y, z) { const o = add(scene, "ball", jelly(0x9fe8ff, 0xffffff, 0.3, 0.06), 0.2, 0.2, 0.2, x, y + 0.4, z + 0.8); burps.push({ o, age: 0 }); }

  function update(dt, t, P) {
    uTime.value = t; tube.position.set(0, 0, camera.position.z - 90); rim.position.set(P.x, P.y + 2, P.z + 1);
    S.sun.position.set(6, 14, camera.position.z + 6); S.sun.target.position.set(0, 0, camera.position.z - 12);
    for (let i = 0; i < N; i++) { const k = i * 3; mp[k + 1] += Math.sin(t + i) * dt * 0.2; if (mp[k + 2] > camera.position.z + 2) mp[k + 2] -= 92; else if (mp[k + 2] < camera.position.z - 92) mp[k + 2] += 92; }
    motes.geometry.attributes.position.needsUpdate = true;
    for (const f of anims) f(dt, t);
    for (let i = burps.length - 1; i >= 0; i--) { const b = burps[i]; b.age += dt; b.o.scale.setScalar(0.2 + b.age * 0.5); b.o.position.y += dt * 1.6; if (b.age > 1.6) { scene.remove(b.o); burps.splice(i, 1); } }
  }

  return { M, add, group, glow, zone, decor, anim, clear, glider, ring, spark, sugar, drop, ribosomes, bubbles, membrane, nucleus, mito, chloroplast, vacuole, wall, beam, redCell, vessel, neuron, rootHair, canopy, hiccup, update };
}
