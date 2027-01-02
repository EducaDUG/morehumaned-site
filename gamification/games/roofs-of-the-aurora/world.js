/* Roofs of the Aurora: a gouache fjord at the end of the day. Drawing only; sim.js has the rules. */
import { grain, glow } from "../../engine/pl-detail.js?v=3";

export function world(S, { still = false } = {}) {
  const { THREE, scene } = S, V = THREE.Vector3;
  let root = new THREE.Group(); scene.add(root);
  let anim = [];
  const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const rockT = grain(THREE, "rock", { repeat: [2, 2] }), paintT = grain(THREE, "stone", { repeat: [1, 1], seed: 9 }), woodT = grain(THREE, "wood", { repeat: [1, 2] });
  const cache = new Map();
  const mat = (c, o = {}) => { const k = c + JSON.stringify(o); if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: 0.82, bumpMap: paintT, bumpScale: 0.03, ...o })); return cache.get(k); };
  const rock = (c) => mat(c, { bumpScale: 0.06, flatShading: true, roughness: 0.6, metalness: 0.08 });
  const wood = (c) => mat(c, { map: woodT, bumpMap: woodT, bumpScale: 0.06 });
  const copper = mat(0xd8783a, { metalness: 0.65, roughness: 0.32, emissive: 0x3a1806 });
  const lit = (c) => new THREE.MeshBasicMaterial({ color: c });
  const mesh = (p, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = !m.transparent; p.add(o); return o; };
  const group = (p = root, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const halo = (p, c, size, o, x = 0, y = 0, z = 0) => { const h = glow(THREE, c, size, o); h.position.set(x, y, z); p.add(h); return h; };
  const ico = (r, d = 0) => new THREE.IcosahedronGeometry(r, d);
  const ball = (r, s = 16) => new THREE.SphereGeometry(r, s, Math.max(6, s - 4));
  const cyl = (a, b, h, s = 8) => new THREE.CylinderGeometry(a, b, h, s);
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const rod = (p, a, b, r, m) => { const av = new V(...a), d = new V(...b).sub(av), o = mesh(p, cyl(r, r, d.length(), 6), m); o.position.copy(av).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new V(0, 1, 0), d.normalize()); return o; };
  /* wind and weather, set by the game: 0 calm, 1 full storm */
  const air = { gust: 0.15 };

  /* ---------- sky, aurora, mountains, sea: these stay for every level ---------- */
  scene.fog = new THREE.Fog(0x2a4a6e, 34, 150); scene.background = new THREE.Color(0x14244a);
  const skyU = { t: { value: 0 }, storm: { value: 0 } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(200, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: "varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader: `varying vec3 p;uniform float t,storm;
    float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}
    float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){vec3 d=normalize(p);float y=max(d.y,0.);
      vec3 c=mix(vec3(0.93,0.55,0.38),vec3(0.20,0.32,0.55),smoothstep(0.0,0.16,y));c=mix(c,vec3(0.04,0.07,0.20),smoothstep(0.16,0.75,y));
      float a=atan(d.x,-d.z);
      for(int i=0;i<3;i++){float k=float(i);float w=n(vec2(a*2.2+k*7.0+t*0.05,t*0.07+k))*0.22;float b=y-(0.13+k*0.09+w);
        float band=smoothstep(-0.015,0.01,b)*exp(-max(b,0.)*11.0);float ray=0.55+0.45*n(vec2(a*38.0+k*13.0+t*0.35,k));
        vec3 col=mix(vec3(0.15,1.0,0.6),vec3(0.65,0.3,1.0),clamp(b*8.0+k*0.18,0.,1.));c+=col*band*ray*0.75*(1.0-storm*0.55);}
      vec2 s=vec2(a*90.0,y*140.0);c+=vec3(step(0.987,h(floor(s))))*smoothstep(0.2,0.5,y)*(0.6+0.4*sin(t*2.0+h(floor(s))*30.0))*0.7;
      float cl=n(vec2(a*3.0+t*0.12,y*9.0))*n(vec2(a*9.0-t*0.2,y*17.0));c=mix(c,vec3(0.10,0.12,0.20),smoothstep(0.08,0.45,cl)*storm*(1.0-y));
      gl_FragColor=vec4(c,1.0);}` }));
  scene.add(dome);
  S.hemi.color.set(0x9fc4ff); S.hemi.groundColor.set(0x3a2a40); S.hemi.intensity = 0.72; S.sun.color.set(0xffb377); S.sun.intensity = 1.05;

  /* snowy mountains around the fjord, painted with snow above the rock */
  (() => {
    const geo = (r, h, seed) => { const g = new THREE.ConeGeometry(r, h, 11, 7), p = g.attributes.position, col = [], c = new THREE.Color();
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = rnd(Math.round(x * 7) + Math.round(z * 13) + Math.round(y * 3) + seed); const s = y < h * 0.48 ? 1 + (k - 0.5) * 0.45 : 1; p.setXYZ(i, x * s, y + (k - 0.5) * h * 0.09, z * s); const snow = y + (rnd(i + seed) - 0.5) * h * 0.3 > h * 0.02; c.set(snow ? 0xdfe8ff : 0x2e3550); col.push(c.r, c.g, c.b); }
      g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; };
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true });
    for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.283, far = 95 + rnd(i) * 35; if (Math.abs(Math.sin(a)) < 0.25 && Math.cos(a) < 0) continue; const h = 16 + rnd(i + 5) * 26, o = new THREE.Mesh(geo(14 + rnd(i + 2) * 14, h, i), m); o.position.set(Math.sin(a) * far, h / 2 - 3, Math.cos(a) * far - 20); scene.add(o); }
  })();

  const seaU = { t: { value: 0 }, storm: { value: 0 }, fogC: { value: new THREE.Color(0x2a4a6e) } };
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(300, 300, 150, 150), new THREE.ShaderMaterial({ uniforms: seaU, fog: false,
    vertexShader: `uniform float t,storm;varying vec3 w;varying vec3 nn;varying float crest;
      float H(vec2 q){float a=0.22+storm*0.5;return sin(q.x*0.31+t*1.3)*a*0.6+sin(q.y*0.47+t*1.7)*a*0.5+sin((q.x+q.y)*0.9+t*2.6)*a*0.22+sin((q.x*1.7-q.y*1.1)+t*3.1)*a*0.1;}
      void main(){vec4 p=modelMatrix*vec4(position,1.0);float h=H(p.xz);crest=h;float e=0.4;nn=normalize(vec3(H(p.xz-vec2(e,0.))-H(p.xz+vec2(e,0.)),2.*e,H(p.xz-vec2(0.,e))-H(p.xz+vec2(0.,e))));p.y+=h;w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `uniform float t,storm;uniform vec3 fogC;varying vec3 w;varying vec3 nn;varying float crest;
      float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}
      float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec3 N=normalize(nn+vec3(n(w.xz*1.7+t*0.6)-0.5,0.,n(w.xz*1.9-t*0.5)-0.5)*0.5);vec3 V=normalize(cameraPosition-w);
        float fr=pow(1.-max(dot(N,V),0.),3.);vec3 R=reflect(-V,N);vec3 sky=mix(vec3(0.85,0.52,0.40),vec3(0.07,0.13,0.30),smoothstep(0.0,0.35,R.y));sky+=vec3(0.1,0.65,0.45)*exp(-abs(R.y-0.22)*9.0)*0.55;
        vec3 c=mix(vec3(0.015,0.11,0.17),sky,0.15+fr*0.85);c+=vec3(1.0,0.62,0.3)*pow(max(dot(R,normalize(vec3(-0.6,0.18,-0.75))),0.),40.)*0.7;
        float a=0.22+storm*0.5;float foam=smoothstep(a*0.75,a*1.15,crest+n(w.xz*2.6+t)*0.22-0.1);c=mix(c,vec3(0.78,0.87,0.95),foam*(0.35+storm*0.5));
        float f=smoothstep(34.,150.,length(cameraPosition-w));gl_FragColor=vec4(mix(c,fogC,f),1.0);}` }));
  sea.rotation.x = -Math.PI / 2; sea.position.y = -0.9; sea.frustumCulled = false; scene.add(sea);

  /* snow and sea spray flying on the wind */
  const N = 420, sp = new Float32Array(N * 3); for (let i = 0; i < N; i++) sp.set([(rnd(i) - 0.5) * 30, rnd(i + 1) * 12, (rnd(i + 2) - 0.5) * 30], i * 3);
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  const dotT = (() => { const c = document.createElement("canvas"); c.width = c.height = 32; const x = c.getContext("2d"), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "#fff"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
  const snow = new THREE.Points(sg, new THREE.PointsMaterial({ map: dotT, color: 0xeaf6ff, size: 0.11, transparent: true, opacity: 0.8, depthWrite: false })); snow.frustumCulled = false; snow.visible = !still; scene.add(snow);
  const splashes = [];
  function splash(x, z, n = 22) { if (still) return; for (let i = 0; i < n; i++) { const h = glow(THREE, 0xdff2ff, 0.5 + rnd(i) * 0.7, 0.85); h.position.set(x + (rnd(i + 3) - 0.5), -0.4, z + (rnd(i + 5) - 0.5)); scene.add(h); splashes.push({ h, vx: -Math.sign(x || 1) * (1 + rnd(i + 7) * 3), vy: 3 + rnd(i + 9) * 4, vz: (rnd(i + 11) - 0.5) * 2, t: 1.2 }); } }

  /* ---------- the rock shelf, its rope posts and warm lamps ---------- */
  function causeway(z0 = 8, z1 = -40, gap = null) {
    for (let z = z0, i = 0; z > z1; z -= 0.86, i++) {
      if (gap && z < gap[0] && z > gap[1]) continue;
      for (let k = -2; k <= 2; k++) { const s = mesh(root, ico(0.62, 0), rock([0x6a7290, 0x5a627e, 0x767c98][(i + k + 6) % 3]), k * 0.82 + (rnd(i * 5 + k) - 0.5) * 0.25, -0.42 + rnd(i + k * 7) * 0.07, z + (rnd(i * 3 + k) - 0.5) * 0.3); s.scale.set(0.85 + rnd(i + k) * 0.25, 0.6, 0.8 + rnd(i * 2 + k) * 0.25); s.rotation.y = rnd(i + k) * 6; }
      for (const side of [-1, 1]) { const b = mesh(root, ico(0.8 + rnd(i + side) * 0.5, 0), rock(0x3c4460), side * (2.45 + rnd(i * 9 + side) * 0.5), -0.9, z); b.rotation.set(rnd(i) * 3, rnd(i + side) * 3, 0); if (i % 3 === 0) mesh(root, ball(0.35, 8), mat(0xf0f6ff), side * 2.4, -0.28 - rnd(i) * 0.2, z + 0.2).scale.set(1.3, 0.35, 1); }
      if (i % 5 === 0) for (const side of [-1, 1]) { mesh(root, cyl(0.08, 0.12, 1.25, 6), wood(0x6a4630), side * 2.15, 0.35, z); if (z - 4.3 > z1 && !(gap && z - 2 < gap[0] && z - 2 > gap[1])) { rod(root, [side * 2.15, 0.9, z], [side * 2.15, 0.65, z - 2.15], 0.025, mat(0xc8a878)); rod(root, [side * 2.15, 0.65, z - 2.15], [side * 2.15, 0.9, z - 4.3], 0.025, mat(0xc8a878)); } if (i % 10 === 0) lamp(side * 2.15, 1.15, z); }
    }
  }
  function lamp(x, y, z, p = root) { mesh(p, box(0.17, 0.24, 0.17), lit(0xffc86a), x, y, z); mesh(p, new THREE.ConeGeometry(0.18, 0.14, 4), copper, x, y + 0.19, z); const h = halo(p, 0xff9a3a, 1.5, 0.75, x, y, z); anim.push((t) => (h.material.opacity = 0.65 + Math.sin(t * 7 + x * 3 + z) * 0.08)); }

  /* ---------- the otter engineer ---------- */
  function otter(p = root, cape = 0x1f6f78, s = 1) {
    const g = group(p), b = group(g); g.scale.setScalar(s);
    const soft = { bumpScale: 0, roughness: 0.92 }, fur = mat(0xa85a30, soft), dark = mat(0x7a3c20, soft), cream = mat(0xf0d0a8, soft);
    const torso = group(b, 0, 0.72, 0);
    mesh(torso, ball(0.36), fur).scale.set(1, 1.35, 0.92); mesh(torso, ball(0.25), cream, 0, -0.03, -0.17).scale.set(0.95, 1.4, 0.75);
    const head = group(torso, 0, 0.72, -0.06); mesh(head, ball(0.29), fur).scale.set(1.08, 0.95, 1); mesh(head, ball(0.17), cream, 0, -0.07, -0.21).scale.set(1.15, 0.78, 0.85); mesh(head, ball(0.055, 8), lit(0x1a0d08), 0, -0.03, -0.37);
    for (const k of [-1, 1]) { mesh(head, ball(0.09, 8), dark, k * 0.23, 0.2, 0.02); mesh(head, ball(0.046, 8), lit(0x140a06), k * 0.13, 0.06, -0.25); mesh(head, ball(0.015, 6), lit(0xffffff), k * 0.12, 0.08, -0.292); for (const dy of [-0.05, -0.1]) rod(head, [k * 0.08, dy, -0.34], [k * 0.32, dy - 0.02, -0.28], 0.004, lit(0xf8ead8)); }
    /* a hooded travelling cape with a wave stitched on it */
    const capeG = group(torso, 0, 0.36, 0.06), capeM = mat(cape, { side: THREE.DoubleSide }), cg = new THREE.CylinderGeometry(0.27, 0.47, 0.5, 12, 5, true, -1.25, 2.5), cp = cg.attributes.position, base = cp.array.slice();
    const cm = mesh(capeG, cg, capeM, 0, -0.22, -0.05); const wave = []; for (let i = -5; i <= 5; i++) wave.push(mesh(capeG, ball(0.028, 6), lit(0xdcefe8), Math.sin(i * 0.17) * 0.47, -0.37 + Math.sin(i * 1.3) * 0.04, Math.cos(i * 0.17) * 0.47 - 0.05));
    mesh(torso, new THREE.TorusGeometry(0.23, 0.075, 6, 14), capeM, 0, 0.41, -0.02).rotation.x = Math.PI / 2;
    mesh(torso, new THREE.TorusGeometry(0.34, 0.05, 6, 18), wood(0x5a3420), 0, -0.22, 0).rotation.x = Math.PI / 2;
    const tools = [-0.9, -0.35, 0.35, 0.9].map((a, i) => { const t = group(torso, Math.sin(a) * 0.43, -0.22, Math.cos(a) * 0.41); t.scale.setScalar(1.25); mesh(t, box(0.11, 0.14, 0.07), wood(0x70482c)); mesh(t, cyl(0.022, 0.022, 0.22, 6), copper, 0, -0.13, 0.02); mesh(t, i % 2 ? new THREE.TorusGeometry(0.055, 0.018, 5, 10) : box(0.1, 0.07, 0.07), copper, 0, -0.25, 0.02); return t; });
    const arms = [-1, 1].map((k) => { const a = group(torso, k * 0.3, 0.2, -0.02); mesh(a, cyl(0.09, 0.07, 0.4, 8), fur, k * 0.04, -0.18, 0); mesh(a, ball(0.08, 8), dark, k * 0.06, -0.4, -0.01); return a; });
    const legs = [-1, 1].map((k) => { const l = group(b, k * 0.18, 0.42, 0); mesh(l, cyl(0.12, 0.09, 0.34, 8), fur, 0, -0.17, 0); mesh(l, ball(0.12, 10), dark, 0, -0.36, -0.07).scale.set(1, 0.55, 1.6); return l; });
    const tail = []; let parent = group(b, 0, 0.5, 0.25); for (let i = 0; i < 6; i++) { const seg = group(parent, 0, i ? -0.035 : 0, i ? 0.17 : 0); mesh(seg, ball(0.14 - i * 0.017, 10), i > 3 ? dark : fur, 0, 0, 0.08).scale.set(1, 0.85, 1.6); tail.push(seg); parent = seg; }
    let step = 0, crouch = 0, low = false, lastT = 0;
    const o = { g, head,
      low(v) { low = v; },
      pose(t, speed = 0, drum = false) {
        const dt = Math.min(0.05, Math.max(0, t - lastT)); lastT = t; step += dt * Math.min(11, speed * 2.6); crouch += ((low ? 1 : 0) - crouch) * Math.min(1, dt * 10);
        const w = Math.min(1, speed / 2), sw = Math.sin(step) * 0.8 * w;
        legs[0].rotation.x = sw; legs[1].rotation.x = -sw; b.position.y = Math.abs(Math.sin(step)) * 0.07 * w - crouch * 0.22 + Math.sin(t * 2.2) * 0.012;
        torso.rotation.x = -0.12 * w - crouch * 0.75; head.rotation.x = crouch * 0.5; head.rotation.y = w ? 0 : Math.sin(t * 0.7) * 0.25;
        arms[0].rotation.x = drum ? -1.4 + Math.sin(t * 9) * 0.6 : -sw * 0.7 - crouch * 0.9; arms[1].rotation.x = drum ? -1.4 - Math.sin(t * 9) * 0.6 : sw * 0.7 - crouch * 0.9;
        tail.forEach((s, i) => { s.rotation.y = Math.sin(step * 0.5 + t * 1.8 - i * 0.6) * (0.08 + 0.18 * w) ; s.rotation.x = Math.sin(t * 2 - i * 0.5) * 0.04; });
        for (let i = 0; i < cp.count; i++) { const y = base[i * 3 + 1], k = (0.25 - y) / 0.5; cp.setZ(i, base[i * 3 + 2] + k * (air.gust * 0.22 + w * 0.08) * (1 + Math.sin(t * 8 + base[i * 3] * 9))); } cp.needsUpdate = true;
        tools.forEach((tl, i) => (tl.rotation.z = Math.sin(step * 2 + i) * 0.15 * w + Math.sin(t * 2 + i) * 0.03));
      } };
    return o;
  }

  /* ---------- houses under shell roofs ---------- */
  const shellM = [0xf2d9c4, 0xe9c3b0, 0xf6e6d2, 0xd9b0a6].map((c) => mat(c, { side: THREE.DoubleSide, bumpScale: 0.06, roughness: 0.55 }));
  function shellGeo() { const g = new THREE.CircleGeometry(0.34, 10, Math.PI, Math.PI), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), r = Math.hypot(x, y); const a = Math.atan2(y, x); p.setZ(i, Math.sin((r / 0.34) * 1.57) * 0.09 + (i ? Math.sin(a * 11) * 0.022 : 0)); } g.computeVertexNormals(); return g; }
  const SHELL = shellGeo();
  /* the shell itself: a curved, ridged skin with pleated fan ends, so it reads as a roof from any side */
  function skin(g, w, h, d, at) {
    const NU = 36, NZ = 10, geo = new THREE.PlaneGeometry(1, 1, NU, NZ), p = geo.attributes.position, us = [], col = [], c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, q = p.getY(i) + 0.5, [x, y] = at(u), ridge = 1 + Math.abs(Math.sin(u * Math.PI * 9)) * 0.05 + (Math.round(q * NZ) % 2) * 0.025; p.setXYZ(i, x * ridge, y * ridge + 0.02, -d / 2 + q * d); us.push(u);
      c.set([0xf4ddc6, 0xe6bca8, 0xfaecd8][Math.floor(q * 4.99) % 3]).multiplyScalar(0.82 + 0.18 * Math.abs(Math.sin(u * Math.PI * 9))); col.push(c.r, c.g, c.b); }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.5, bumpMap: paintT, bumpScale: 0.05, emissive: 0x2a1c14 });
    const all = [{ geo, us, base: p.array.slice() }]; mesh(g, geo, m).frustumCulled = false;
    for (const z of [-d / 2, d / 2]) { const n = 18, pos = [], cl = [], uu = []; for (let i = 0; i < n; i++) { const a = at(i / n), b = at((i + 1) / n), zz = z + (i % 2 ? 0.07 : -0.02) * Math.sign(z); pos.push(0, h * 0.28, z, a[0], a[1], zz, b[0], b[1], zz); uu.push(0.5, i / n, (i + 1) / n); c.set(i % 2 ? 0xf4ddc6 : 0xd9a794); for (let k = 0; k < 3; k++) cl.push(c.r, c.g, c.b); }
      const f = new THREE.BufferGeometry(); f.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); f.setAttribute("color", new THREE.Float32BufferAttribute(cl, 3)); f.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); f.computeVertexNormals(); mesh(g, f, m).frustumCulled = false; all.push({ geo: f, us: uu, base: Float32Array.from(pos) }); }
    return (sag) => { for (const s of all) { const a = s.geo.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, s.base[i * 3 + 1] - sag(s.us[i])); a.needsUpdate = true; } };
  }
  /* a shell roof on its own: w wide, h tall, d deep. shape(bendCm) sags it in the middle */
  function roof(p, w, h, d, up = []) {
    const g = group(p), parts = [], has = (k) => up.includes(k), thick = has("ribs") ? 0.075 : 0.032;
    const at = (u) => [-Math.cos(u * Math.PI) * (w / 2), Math.sin(u * Math.PI) * h];
    const put = (o, u) => { parts.push({ o, u, y: o.position.y }); return o; };
    const drape = skin(g, w * 0.98, h * 0.98, d, (u) => [-Math.cos(u * Math.PI) * (w / 2) * 0.98, Math.sin(u * Math.PI) * h * 0.98]);
    for (let row = 0; row < 7; row++) for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, [x, y] = at(u), z = -d / 2 + (row / 6) * d, m = mesh(g, SHELL, shellM[(row + i) % 4], x, y + 0.08, z); const nx = -Math.cos(u * Math.PI) * h, ny = Math.sin(u * Math.PI) * (w / 2); m.quaternion.setFromUnitVectors(new V(0, 0, 1), new V(nx, ny, 0).normalize()); m.rotateX(-0.35); m.scale.set(w / 2.7, 0.9, 1); put(m, u); }
    for (const z of [-d / 2 - 0.12, d / 2 + 0.12]) for (let i = 0; i < 12; i++) { const a = at(i / 12), b = at((i + 1) / 12); put(rod(g, [a[0] * 0.96, a[1] * 0.96, z], [b[0] * 0.96, b[1] * 0.96, z], thick, wood(has("ribs") ? 0x9a6236 : 0x7a5234)), (i + 0.5) / 12); }
    if (has("joints")) for (const z of [-d / 2 - 0.06, d / 2 + 0.06]) for (const u of [0.18, 0.5, 0.82]) { const a = at(u); put(mesh(g, ball(0.11, 10), copper, a[0], a[1], z), u); put(mesh(g, new THREE.TorusGeometry(0.14, 0.025, 5, 12), mat(0xffd27a, { metalness: 0.7, roughness: 0.3, emissive: 0x332200 }), a[0], a[1], z), u); }
    return { g, shape(bend, sway, t) { drape((u) => Math.sin(u * Math.PI) * Math.min(h * 0.75, bend * 0.07) - (sway ? Math.sin(t * 5 + u * 5) * sway * 0.012 : 0)); for (const q of parts) q.o.position.y = q.y - Math.sin(q.u * Math.PI) * Math.min(h * 0.75, bend * 0.07) + (sway ? Math.sin(t * 5 + q.u * 5) * sway * 0.012 : 0); } };
  }
  function house(x, z, { w = 2.6, wide = false } = {}, p = root) {
    const g = group(p, x, 0, z), W = wide ? w * 1.5 : w, walls = group(g);
    mesh(g, cyl(W * 0.72, W * 0.85, 0.5, 9), rock(0x515a78), 0, -0.25, 0);
    mesh(walls, box(W * 0.82, 1.15, 1.7), wood(0x7a4a34), 0, 0.57, 0);
    for (const k of [-1, 1]) { mesh(walls, box(0.38, 0.42, 0.06), lit(0xffc46a), k * W * 0.26, 0.66, 0.87); mesh(walls, box(0.045, 0.44, 0.08), wood(0x3a2418), k * W * 0.26, 0.66, 0.88); halo(g, 0xffa84a, 1.6, 0.45, k * W * 0.26, 0.66, 1.05); }
    mesh(walls, box(0.46, 0.75, 0.08), wood(0x3a2418), 0, 0.37, 0.87);
    const top = group(g, 0, 1.15, 0), ties = group(g); let R = null, cfg = [], live = { slide: 0, bend: 0, sway: 0 }, gone = 0;
    function dress(up = []) {
      cfg = up; top.clear(); ties.clear(); gone = 0; top.position.set(0, 1.15, 0); top.rotation.set(0, 0, 0); live = { slide: 0, bend: 0, sway: 0 };
      const H = up.includes("low") ? 0.72 : 1.35; R = roof(top, W * 1.08, H, 1.9, up);
      const strong = up.includes("anchors");
      for (const k of [-1, 1]) for (const zz of strong ? [-0.9, 0, 0.9] : [-0.9, 0.9]) { rod(ties, [k * W * 0.4, 1.2 + H * 0.45, zz * 0.9], [k * (W * 0.72), 0.02, zz * 1.25], strong ? 0.04 : 0.017, mat(strong ? 0xe0b060 : 0xb89a70)); mesh(ties, cyl(strong ? 0.1 : 0.06, strong ? 0.13 : 0.07, 0.18, 6), copper, k * (W * 0.72), 0.05, zz * 1.25); }
    }
    dress([]);
    anim.push((t) => {
      R.shape(live.bend, live.sway * air.gust, t);
      if (!gone) { top.position.x = live.slide * 0.13; ties.visible = true; } top.rotation.z = Math.sin(t * 2.7) * live.sway * 0.016;
    });
    return { g, top, dress, W, get up() { return cfg; }, show(v) { live = v; },
      /* the roof breaks loose and sleds away; returns when dress() is called */
      sled(k) { gone = 1; ties.visible = false; top.position.set(live.slide * 0.13 + k * k * 6, 1.15 - Math.min(1, k * 1.6), k * 2.5); top.rotation.z = -k * 0.35; } };
  }
  function village(z = -24) { for (const [x, zz, s, i] of [[-8, z + 6, 0.9, 0], [8, z + 2, 1, 1], [-10, z - 7, 0.8, 2], [10, z - 9, 0.85, 3], [-6, z - 15, 0.7, 4], [6, z - 17, 0.75, 5]]) { const h = house(x, zz); h.g.scale.setScalar(s); h.g.rotation.y = x < 0 ? 0.5 : -0.5; h.dress(i % 2 ? ["ribs"] : ["low"]); h.g.position.y = -0.2; } }

  /* ---------- living teachers on the rocks: never to be touched ---------- */
  function limpet(x, y, z, s = 1) {
    const g = group(root, x, y, z); g.scale.setScalar(s);
    mesh(g, cyl(1.1, 1.3, 0.5, 9), rock(0x474e6a), 0, -0.25, 0);
    const shell = new THREE.ConeGeometry(0.62, 0.55, 22, 3), p = shell.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + Math.sin(a * 13) * 0.06; p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k * 1.18); } shell.computeVertexNormals();
    const sm = mesh(g, shell, mat(0xc9a07a, { bumpScale: 0.1 }), 0, 0.3, 0); mesh(g, new THREE.TorusGeometry(0.6, 0.07, 6, 30), mat(0xe8c89a), 0, 0.07, 0).rotation.x = Math.PI / 2;
    for (let i = 0; i < 11; i++) { const a = (i / 11) * 6.283; rod(g, [0, 0.57, 0], [Math.cos(a) * 0.6, 0.06, Math.sin(a) * 0.7], 0.015, mat(0x7a4a34)); }
    halo(g, 0x9affe8, 2.6, 0.28, 0, 0.4, 0); anim.push((t) => (sm.position.y = 0.3 + Math.max(0, Math.sin(t * 1.3)) * 0.03)); return g;
  }
  function mussel(x, y, z, s = 1) {
    const g = group(root, x, y, z); g.scale.setScalar(s);
    mesh(g, cyl(1.1, 1.3, 0.5, 9), rock(0x474e6a), 0, -0.25, 0);
    for (const [mx, mz, a, k] of [[-0.25, 0, 0.4, 1], [0.35, -0.2, -0.5, 0.75], [0.1, 0.35, 1.7, 0.6]]) { const m = group(g, mx, 0.3, mz); m.rotation.set(0.35, a, 0.25); m.scale.setScalar(k); for (const side of [-1, 1]) mesh(m, ball(0.3, 16), mat(0x24305a, { roughness: 0.3, metalness: 0.35 }), side * 0.05, 0, 0).scale.set(0.42, 0.72, 1.55);
      for (let i = 0; i < 9; i++) { const q = (i / 8 - 0.5) * 2.2; rod(m, [0, -0.12, 0.1], [Math.sin(q) * 0.65, -0.34, 0.15 + Math.cos(q) * 0.5], 0.008, lit(0xe8c878)); } }
    halo(g, 0xffe09a, 2.4, 0.25, 0, 0.4, 0); return g;
  }
  /* a copper tool piece to gather on the way */
  function piece(x, z) { const g = group(root, x, 0.55, z); mesh(g, new THREE.TorusGeometry(0.22, 0.07, 6, 7), copper); mesh(g, ico(0.1), lit(0xffe6a0)); halo(g, 0xffb050, 1.5, 0.6); anim.push((t) => { g.rotation.y = t * 2 + z; g.position.y = 0.55 + Math.sin(t * 3 + z) * 0.1; }); return g; }

  /* ---------- the broken span: a sheet that can be folded along its length ---------- */
  function span(z) {
    const g = group(root, 0, -0.02, z); let folds = 0, load = 0, shown = 0;
    const paper = mat(0x3a6ad8, { side: THREE.DoubleSide, flatShading: true }), geo = new THREE.PlaneGeometry(1.8, 4.4, 12, 22), base = geo.attributes.position.array.slice(); geo.rotateX(-Math.PI / 2); const flat = geo.attributes.position.array.slice();
    const sheet = mesh(g, geo, paper); sheet.frustumCulled = false;
    anim.push(() => {
      shown += (load - shown) * 0.08; const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = flat[i * 3], zz = flat[i * 3 + 2], mid = Math.cos((zz / 4.4) * Math.PI), q = Math.abs(((x / 1.8 + 0.5) * Math.max(1, folds * 2)) % 2 - 1); p.setY(i, (folds ? q * (0.18 + folds * 0.04) - 0.05 : 0) - mid * Math.min(1.3, shown * 0.13)); }
      p.needsUpdate = true; geo.computeVertexNormals();
    });
    return { g, fold(n) { folds = n; }, load(v) { load = v; }, get dip() { return Math.min(1.3, shown * 0.13); } };
  }

  /* ---------- the wind tunnel: brass fan, two glass bays, two roofs ---------- */
  function tunnel(z) {
    const g = group(root, 0, 0, z);
    mesh(g, box(6.2, 0.4, 3.4), wood(0x5a3a2a), 0, -0.2, 0);
    const bay = (x, up) => { mesh(g, box(2.7, 0.08, 2.6), wood(0x8a5a3a), x, 0.05, 0); const R = roof(group(g, x, 0.1, 0), 2.1, 1.25, 1.4, up);
      for (const sx of [-1.4, 1.4]) for (const sz of [-1.35, 1.35]) mesh(g, cyl(0.05, 0.05, 2.5, 6), copper, x + sx, 1.25, sz);
      for (const sz of [-1.35, 1.35]) rod(g, [x - 1.4, 2.5, sz], [x + 1.4, 2.5, sz], 0.05, copper);
      mesh(g, box(2.8, 2.5, 2.7), new THREE.MeshStandardMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.07, roughness: 0.1, depthWrite: false }), x, 1.25, 0); return R; };
    const plain = bay(-1.55, []), ribbed = bay(1.55, ["ribs"]);
    const fan = group(g, 0, 3.4, -1.6); mesh(fan, new THREE.TorusGeometry(0.95, 0.09, 8, 26), copper); const blades = group(fan); for (let i = 0; i < 5; i++) { const a = group(blades); a.rotation.z = i * 1.2566; mesh(a, box(0.24, 0.78, 0.04), wood(0xa87040), 0, 0.45, 0).rotation.y = 0.5; } mesh(blades, ball(0.16), copper);
    const streaks = [...Array(36)].map((_, i) => mesh(g, box(0.02, 0.02, 0.5), new THREE.MeshBasicMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.6 }), 0, 0, 0));
    let wind = 0, bends = [0, 0], a = 0, last = 0;
    anim.push((t) => { const dt = Math.min(0.05, t - last); last = t; a += dt * wind * 1.3; blades.rotation.z = a; plain.shape(bends[0] + Math.sin(t * 13) * wind * 0.02, 0, t); ribbed.shape(bends[1] + Math.sin(t * 13) * wind * 0.007, 0, t);
      streaks.forEach((s, i) => { const k = (t * (0.15 + wind * 0.08) + rnd(i)) % 1; s.visible = wind > 0.5; s.position.set((i % 2 ? 1.55 : -1.55) + (rnd(i + 1) - 0.5) * 2.3, 0.35 + rnd(i + 2) * 1.9 + Math.sin(k * 3.14) * 0.25, -1.5 + k * 3); s.material.opacity = 0.65 * Math.sin(k * 3.14); }); });
    return { g, set(w, b) { wind = w; bends = b; } };
  }

  /* ---------- little wonders ---------- */
  function penguin(x, z) { const g = group(root, x, 0, z), ice = mat(0xe8f6ff, { roughness: 0.25, emissive: 0x223a55 }); mesh(g, ico(0.4, 1), ice, 0, 0.45, 0).scale.set(0.85, 1.25, 0.8); mesh(g, ico(0.25, 1), ice, 0, 1.05, 0); mesh(g, new THREE.ConeGeometry(0.08, 0.24, 6), mat(0xffa040), 0, 1.02, 0.3).rotation.x = Math.PI / 2; for (const k of [-1, 1]) { mesh(g, ico(0.2), ice, k * 0.38, 0.5, 0).scale.set(0.35, 1.3, 0.8); mesh(g, ball(0.035, 6), lit(0x1a2a4a), k * 0.09, 1.1, 0.23); } return g; }
  function gecko(x, z) {
    const g = group(root, x, 0, z), slab = mesh(g, box(2.4, 2.4, 0.3), rock(0x6a7290), 0, 1.5, -0.3), skin = mat(0x7ac86a), toes = group(g, 0, 1.6, 0);
    mesh(toes, ball(0.36), skin).scale.set(1, 1.1, 0.35); rod(toes, [0, -0.3, 0], [0, -0.9, 0.05], 0.13, skin);
    for (let i = 0; i < 5; i++) { const a = (i / 4) * 3.4 - 1.7, ex = Math.sin(a) * 0.85, ey = Math.cos(a) * 0.8; rod(toes, [0, 0, 0], [ex, ey, 0], 0.08, skin); mesh(toes, ball(0.16, 10), skin, ex, ey, 0).scale.set(1, 1.2, 0.45); for (let k = -2; k <= 2; k++) mesh(toes, box(0.24, 0.016, 0.02), lit(0xe8fff0), ex, ey + k * 0.062, 0.085); }
    const dust = [...Array(60)].map((_, i) => mesh(g, ico(0.045 + rnd(i) * 0.05), mat(0xb8976a), (rnd(i + 1) - 0.5) * 2, 0.6 + rnd(i + 2) * 2, -0.08));
    let slip = 0; anim.push((t) => { toes.position.y = 1.6 - slip; });
    return { g, slip(v) { slip = v; }, clean(k) { dust.forEach((d, i) => (d.visible = i >= k * dust.length)); }, threads() { for (let i = -3; i <= 3; i++) rod(g, [0, 1.3, 0.1], [i * 0.35, 0.35 + Math.abs(i) * 0.08, -0.1], 0.02, lit(0xe8c878)); } };
  }
  function drum(x, z) { const g = group(root, x, 0, z); mesh(g, cyl(0.34, 0.28, 0.55, 12), wood(0xa05a30), 0, 0.28, 0); mesh(g, cyl(0.35, 0.35, 0.05, 14), mat(0xf4e4c0), 0, 0.57, 0); mesh(g, new THREE.TorusGeometry(0.34, 0.035, 5, 16), copper, 0, 0.5, 0).rotation.x = Math.PI / 2; return g; }
  /* a loose shell tile riding the gale, to catch with a tap */
  function flyer() { const m = mesh(root, SHELL, shellM[0], 0, 3, 0); m.scale.setScalar(1.5); const h = halo(m, 0xffe09a, 0.9, 0.7); return m; }

  function clear() { scene.remove(root); root = new THREE.Group(); scene.add(root); anim = []; splashes.splice(0).forEach((s) => scene.remove(s.h)); air.gust = 0.15; }
  let last = 0, storm = 0;
  function update(t, P, cam) {
    const dt = Math.min(0.05, Math.max(0, t - last)); last = t; storm += (air.gust - storm) * Math.min(1, dt * 1.5);
    skyU.t.value = seaU.t.value = t; skyU.storm.value = seaU.storm.value = storm; dome.position.copy(cam.position);
    for (const f of anim) f(t, dt);
    snow.position.set(P.x, 0, P.z - 4);
    for (let i = 0; i < N; i++) { sp[i * 3] += dt * (0.6 + storm * 11) * (0.6 + rnd(i)); sp[i * 3 + 1] -= dt * (0.5 + storm * 1.5); if (sp[i * 3] > 15) sp[i * 3] -= 30; if (sp[i * 3 + 1] < 0) sp[i * 3 + 1] += 12; } sg.attributes.position.needsUpdate = true;
    for (let i = splashes.length - 1; i >= 0; i--) { const s = splashes[i]; s.t -= dt; s.vy -= 11 * dt; s.h.position.x += s.vx * dt; s.h.position.y += s.vy * dt; s.h.position.z += s.vz * dt; s.h.material.opacity = Math.max(0, s.t * 0.7); if (s.t <= 0) { scene.remove(s.h); splashes.splice(i, 1); } }
    S.sun.position.set(P.x - 9, 7, P.z + 5); S.sun.target.position.set(P.x, 0, P.z - 3); S.sun.target.updateMatrixWorld();
  }
  return { air, causeway, lamp, otter, roof, house, village, limpet, mussel, piece, span, tunnel, penguin, gecko, drum, flyer, splash, clear, update, group: () => group(root) };
}
