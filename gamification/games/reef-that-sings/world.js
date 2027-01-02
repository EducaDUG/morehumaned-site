/* The Reef That Sings: everything you see. Two places: the sea (storm to golden calm) and the reef below it.
   All shapes are made here, no downloads. Scenery stays put in the world; only sky, sea and rain travel with you. */

const WAVES = [[0.09, 0.55, 1, 0.25, 1.1], [0.17, 0.26, -0.6, 1, 1.7], [0.31, 0.12, 0.3, -1, 2.3]];
/* the same three swells the water shader draws, so boats and buoys ride them */
import { relief } from "../../engine/pl-relief.js?v=4";
export const swell = (x, z, t, rough) => WAVES.reduce((h, [k, a, dx, dz, w]) => { const l = Math.hypot(dx, dz); return h + Math.sin((x * dx + z * dz) / l * k * 6.283 * 0.35 + t * w) * a * rough; }, 0);

export const REEF = { x: 600, z: 0 };
export const NOTE = [
  { c: 0xff5d5d, s: "●", hz: 392, shape: "ball" }, { c: 0xffd23f, s: "▲", hz: 494, shape: "cone" },
  { c: 0x3fa9ff, s: "■", hz: 587, shape: "box" }, { c: 0xc77dff, s: "★", hz: 740, shape: "star" },
];

export function world(S) {
  const { THREE, scene, camera, renderer } = S;
  renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
  const lin = (c) => new THREE.Color(c).convertSRGBToLinear();
  const rand = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const ran = (a, b) => a + rand() * (b - a), TAU = Math.PI * 2;
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: lin(c), roughness: 0.65, ...o, ...(o.emissive !== undefined ? { emissive: lin(o.emissive) } : {}) });
  const geo = {
    ball: new THREE.SphereGeometry(1, 24, 16), low: new THREE.SphereGeometry(1, 10, 8), box: new THREE.BoxGeometry(1, 1, 1),
    cyl: new THREE.CylinderGeometry(1, 1, 1, 18), taper: new THREE.CylinderGeometry(0.55, 1, 1, 8), cone: new THREE.ConeGeometry(1, 1, 18),
    torus: new THREE.TorusGeometry(1, 0.09, 8, 36), rock: new THREE.IcosahedronGeometry(1, 1),
  };
  { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.45 : 1, a = (i / 10) * TAU + Math.PI / 2; sh[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } geo.star = new THREE.ExtrudeGeometry(sh, { depth: 0.35, bevelEnabled: false }); geo.star.center(); }
  { const p = geo.rock.attributes.position; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i), k = 1 + Math.sin(v.x * 5.1) * Math.cos(v.z * 4.3 + v.y * 3) * 0.28; p.setXYZ(i, v.x * k, v.y * k, v.z * k); } geo.rock.computeVertexNormals(); }
  const add = (p, g, m, sx = 1, sy = sx, sz = sx, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(typeof g === "string" ? geo[g] : g, m); o.scale.set(sx, sy, sz); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };
  const group = (p = scene, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const dot = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "#fff"); g.addColorStop(0.35, "rgba(255,255,255,.55)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const glow = (p, color, size, x = 0, y = 0, z = 0, opacity = 0.8) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: lin(color), transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.set(size, size, 1); s.position.set(x, y, z); p.add(s); return s; };

  /* ---------- sky ---------- */
  const sky = { top: { value: lin(0x101a3a) }, mid: { value: lin(0x3d5273) }, low: { value: lin(0x9a8fa0) }, sun: { value: lin(0xffc98a) }, t: { value: 0 }, cloud: { value: 1 } };
  const skyMat = new THREE.ShaderMaterial({ uniforms: sky, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: "varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `uniform vec3 top,mid,low,sun; uniform float t,cloud; varying vec3 d;
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); float a=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5), b=fract(sin(dot(i+vec2(1,0),vec2(12.9,78.2)))*43758.5), c=fract(sin(dot(i+vec2(0,1),vec2(12.9,78.2)))*43758.5), e=fract(sin(dot(i+vec2(1,1),vec2(12.9,78.2)))*43758.5); return mix(mix(a,b,f.x),mix(c,e,f.x),f.y); }
      float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*n(p); p*=2.1; a*=.5; } return s; }
      void main(){ float h=max(d.y,0.); vec3 c=mix(low,mid,smoothstep(0.,.16,h)); c=mix(c,top,smoothstep(.12,.7,h));
        float g=max(0.,dot(d,normalize(vec3(.35,.12,-1.)))); c+=sun*(pow(g,240.)*2.+pow(g,9.)*.45);
        float k=fbm(d.xz/(h+.18)*1.6+vec2(t*.02,0.)); c=mix(c,mix(mid*.55,low*1.25,smoothstep(.45,.8,k)),smoothstep(.42,.75,k)*cloud*smoothstep(0.,.08,h));
        gl_FragColor=vec4(c,1.); }` });
  const dome = add(scene, new THREE.SphereGeometry(420, 32, 20), skyMat); dome.castShadow = dome.receiveShadow = false; dome.frustumCulled = false;

  /* ---------- the sea ---------- */
  const sea = { t: { value: 0 }, rough: { value: 1 }, deep: { value: lin(0x06304a) }, shallow: { value: lin(0x1f8f96) }, skyc: { value: lin(0x8a97b5) }, sunc: { value: lin(0xffc98a) }, fogc: { value: lin(0x6c7896) } };
  const waveGLSL = WAVES.map(([k, a, dx, dz, w]) => { const l = Math.hypot(dx, dz); return `W(vec2(${(dx / l).toFixed(4)},${(dz / l).toFixed(4)}),${(k * 6.283 * 0.35).toFixed(4)},${a.toFixed(3)},${w.toFixed(2)});`; }).join("");
  const seaGeo = new THREE.PlaneGeometry(520, 520, 220, 220); seaGeo.rotateX(-Math.PI / 2);
  const seaMat = new THREE.ShaderMaterial({ uniforms: sea,
    vertexShader: `uniform float t,rough; varying vec3 wp; varying vec3 nn; varying float crest;
      void main(){ vec4 p=modelMatrix*vec4(position,1.); float h=0.; vec2 s=vec2(0.);
        #define W(D,K,A,S) { float ph=dot(p.xz,D)*K+t*S; h+=sin(ph)*A*rough; s+=D*cos(ph)*K*A*rough; }
        ${waveGLSL}
        p.y+=h; wp=p.xyz; nn=normalize(vec3(-s.x,1.,-s.y)); crest=h; gl_Position=projectionMatrix*viewMatrix*p; }`,
    fragmentShader: `uniform vec3 deep,shallow,skyc,sunc,fogc; uniform float t,rough; varying vec3 wp; varying vec3 nn; varying float crest;
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); float a=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5), b=fract(sin(dot(i+vec2(1,0),vec2(12.9,78.2)))*43758.5), c=fract(sin(dot(i+vec2(0,1),vec2(12.9,78.2)))*43758.5), e=fract(sin(dot(i+vec2(1,1),vec2(12.9,78.2)))*43758.5); return mix(mix(a,b,f.x),mix(c,e,f.x),f.y); }
      void main(){ vec2 q=wp.xz*.9; float e=.15; float a=n(q+t*.6)+.5*n(q*2.3-t*.9), bx=n(q+vec2(e,0)+t*.6)+.5*n(q*2.3+vec2(e,0)-t*.9), bz=n(q+vec2(0,e)+t*.6)+.5*n(q*2.3+vec2(0,e)-t*.9);
        vec3 N=normalize(nn+vec3(-(bx-a),0.,-(bz-a))*(.9+rough*.5)); vec3 V=normalize(cameraPosition-wp);
        float fr=.04+.96*pow(1.-max(dot(N,V),0.),5.); vec3 c=mix(deep,shallow,clamp(crest*.55+.35+N.x*.3,0.,1.));
        c=mix(c,skyc,fr); vec3 L=normalize(vec3(.35,.22,-1.)); c+=sunc*pow(max(dot(reflect(-L,N),V),0.),140.)*1.6;
        float foam=smoothstep(.34,.62,crest/max(rough,.25))*smoothstep(.55,.95,n(wp.xz*1.7+t))*rough; c=mix(c,vec3(.85,.9,.95),foam);
        float d=length(cameraPosition-wp); c=mix(c,fogc,smoothstep(50.,250.,d)); gl_FragColor=vec4(c,1.); }` });

  const surface = group(), reef = group(); reef.position.set(REEF.x, 0, REEF.z);
  const water = add(surface, seaGeo, seaMat); water.castShadow = water.receiveShadow = false; water.frustumCulled = false;

  /* rain and spray: thin streaks that travel with you */
  const DROPS = 700, rp = new Float32Array(DROPS * 6), rseed = [...Array(DROPS)].map(() => [ran(-18, 18), ran(0, 18), ran(-30, 6)]);
  const rain = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(rp, 3)), new THREE.LineBasicMaterial({ color: 0xbfd4ee, transparent: true, opacity: 0.32 })); rain.frustumCulled = false; surface.add(rain);

  /* lighthouses, rock stacks, a harbour: fixed landmarks along the whole route */
  const rockM = M(0x4a4f57, { flatShading: true, roughness: 0.95 }), grassM = M(0x4c7a44, { flatShading: true, roughness: 0.9 }), white = M(0xf4efe4), red = M(0xc9402f), wood = M(0x8a5a34, { roughness: 0.85 });
  relief(THREE, rockM, { scale: 0.18, bump: 0.5, shade: 0.55 }); relief(THREE, grassM, { scale: 0.12 });
  for (let i = 0; i < 46; i++) { const side = i % 2 ? 1 : -1, x = side * ran(24, 120), z = 60 - i * 24 + ran(-9, 9), r = ran(3, 11), g = group(surface, x, 0, z); add(g, "rock", rockM, r, r * ran(0.5, 1.3), r, 0, -r * 0.15, 0).rotation.y = ran(0, TAU); if (i % 3 === 0) add(g, "rock", grassM, r * 0.7, r * 0.25, r * 0.7, 0, r * 0.62, 0); }
  const gulls = [];
  { const basalt = relief(THREE, M(0x343c4a, { flatShading: true, roughness: 0.95 }), { scale: 0.22, bump: 0.5, shade: 0.5 }), hex = new THREE.CylinderGeometry(1, 1.08, 1, 6), fall = new THREE.MeshBasicMaterial({ color: 0xdff2ff, transparent: true, opacity: 0.55, depthWrite: false });
    for (const [x, z] of [[26, -270], [-30, -620], [24, -980]]) { const g = group(surface, x, 0, z); if (z > -300) g.scale.setScalar(1.6);
      for (let i = 0; i < 90; i++) { const dx = ran(-13, 13), dz = ran(-7, 7), h = Math.max(3, 22 - Math.abs(dx) * 1.25 - Math.abs(dz) * 0.7 + ran(-3, 3)); add(g, hex, basalt, ran(1.2, 2), h, ran(1.2, 2), dx, h / 2 - 1, dz).rotation.y = ran(0, TAU); if (i % 4 === 0) add(g, "rock", grassM, 1.7, 0.7, 1.7, dx, h - 0.8, dz); }
      for (let k = 0; k < 4; k++) add(g, "cyl", k % 2 ? red : white, 1.5 - k * 0.15, 2, 1.5 - k * 0.15, 0, 23 + k * 2, 0); add(g, "cone", red, 1.3, 1.2, 1.3, 0, 31.6, 0); glow(g, 0xffe7a0, 14, 0, 30, 0);
      for (const fx of [-6, 5]) { const w = add(g, "box", fall, 0.9, 13, 0.15, fx, 6, 7.6); w.castShadow = false; glow(g, 0xeaf8ff, 5, fx, 0.6, 8, 0.5); }
      const flock = group(g, 0, 24, 6); for (let i = 0; i < 7; i++) { const bird = group(flock); for (const s2 of [-1, 1]) { const w = group(bird), tip = group(w, s2 * 0.58, 0, 0); add(w, "box", white, 0.6, 0.07, 0.3, s2 * 0.3, 0, 0); add(tip, "box", white, 0.55, 0.05, 0.2, s2 * 0.27, 0, 0.04); } gulls.push({ bird, i }); } } }
  const beams = [];
  for (const [x, z] of [[-34, -150], [40, -520], [-42, -900]]) { const g = group(surface, x, 0, z); add(g, "rock", rockM, 9, 4, 9); for (let k = 0; k < 5; k++) add(g, "cyl", k % 2 ? red : white, 2.1 - k * 0.2, 2.4, 2.1 - k * 0.2, 0, 4 + k * 2.4, 0); add(g, "cyl", M(0xfff3b0, { emissive: 0xffd45a }), 1.2, 1.3, 1.2, 0, 16.4, 0); add(g, "cone", red, 1.7, 1.4, 1.7, 0, 17.7, 0); glow(g, 0xffe7a0, 9, 0, 16.4, 0);
    const beam = group(g, 0, 16.4, 0), cone = add(beam, new THREE.ConeGeometry(4, 46, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0.09, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), 1, 1, 1, 23, 0, 0); cone.rotation.z = Math.PI / 2; cone.castShadow = false; beams.push(beam); }
  { const h = group(surface, 0, 0, 26); for (let i = -6; i <= 6; i++) { if (Math.abs(i) < 2) continue; add(h, "box", wood, 3, 0.5, 4, i * 3, 0.7, 0); add(h, "cyl", wood, 0.25, 3, 0.25, i * 3, 0, 1.6);
      if (i % 2 === 0) { const c = [0xe98f6f, 0x7fb7c9, 0xf2d27a, 0xb9d38a][Math.abs(i) % 4]; add(h, "box", M(c), 2.6, 2.6, 2.6, i * 3, 2.3, 2.6); add(h, "cone", red, 2.2, 1.3, 2.2, i * 3, 4.2, 2.6).rotation.y = Math.PI / 4; add(h, "box", M(0xfff1a8, { emissive: 0xffc45a }), 0.6, 0.7, 0.1, i * 3, 2.4, 1.25); } } }

  /* ---------- the Kestrel (yours) and the little boats ---------- */
  const figure = (p, coat, y = 0, z = 0) => { const g = group(p, 0, y, z), c = M(coat, { roughness: 0.6 }), dk = M(0x1d232c), skin = M(0xc98d66);
    add(g, "taper", c, 0.3, 0.72, 0.24, 0, 0.36, 0); add(g, "box", dk, 0.34, 0.5, 0.2, 0, 0.44, 0.17); add(g, "torus", M(0x39e0d0, { emissive: 0x2fd1c0 }), 0.12, 0.12, 0.12, 0, 0.5, 0.29);
    add(g, "ball", skin, 0.19, 0.21, 0.19, 0, 0.94, 0); add(g, "ball", M(0x3a2015), 0.22, 0.17, 0.22, 0, 1.05, 0.04); const tail = add(g, "taper", M(0x3a2015), 0.09, 0.5, 0.09, 0, 0.93, 0.27); tail.rotation.x = 2.4; add(g, "torus", M(0x222222), 0.19, 0.19, 0.3, 0, 1.08, -0.02).rotation.x = 1.2;
    for (const s2 of [-1, 1]) { add(g, "cyl", c, 0.08, 0.34, 0.08, s2 * 0.32, 0.58, -0.04).rotation.z = s2 * 0.5; add(g, "cyl", dk, 0.065, 0.42, 0.065, s2 * 0.36, 0.4, -0.3).rotation.x = -1.2; add(g, "ball", dk, 0.09, 0.08, 0.11, s2 * 0.36, 0.34, -0.52); } return g; };
  const hullShape = new THREE.Shape(); hullShape.moveTo(-0.95, -1.7); hullShape.lineTo(0.95, -1.7); hullShape.quadraticCurveTo(1.05, 0.9, 0, 2.5); hullShape.quadraticCurveTo(-1.05, 0.9, -0.95, -1.7);
  const hullGeo = new THREE.ExtrudeGeometry(hullShape, { depth: 0.5, bevelEnabled: true, bevelSize: 0.14, bevelThickness: 0.16, bevelSegments: 3 }); hullGeo.rotateX(-Math.PI / 2);
  const rod = (p, pts, r, m) => { const o = add(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((v) => new THREE.Vector3(...v))), 20, r, 8), m, 1, 1, 1); return o; };
  function boat(colour, { foils = true } = {}) {
    const g = group(surface), body = group(g), paint = new THREE.MeshPhysicalMaterial({ color: lin(colour), roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.15, metalness: 0.2 }), metal = M(0xc9d3dc, { metalness: 0.9, roughness: 0.28 }), dk = M(0x171d26, { roughness: 0.55 }), orange = M(0xf26a1b, { roughness: 0.35, metalness: 0.2 });
    add(body, hullGeo, paint); add(body, hullGeo, foils ? dk : white, 0.8, 0.24, 0.82, 0, 0.56, 0);
    let sailor;
    if (foils) {
      /* side sponsons, engine pods and glowing strips */
      for (const s2 of [-1, 1]) { add(body, hullGeo, paint, 0.3, 0.8, 0.72, s2 * 1.42, -0.05, 0.35); add(body, "cyl", metal, 0.07, 0.75, 0.07, s2 * 1.08, 0.24, 0.2).rotation.z = Math.PI / 2; add(body, "cyl", metal, 0.07, 0.75, 0.07, s2 * 1.08, 0.24, -0.9).rotation.z = Math.PI / 2;
        add(body, "cyl", dk, 0.22, 0.7, 0.22, s2 * 0.62, 0.72, 1.45).rotation.x = Math.PI / 2; add(body, "torus", M(0x39e0d0, { emissive: 0x2fd1c0 }), 0.2, 0.2, 0.3, s2 * 0.62, 0.72, 1.82); glow(body, 0x39e0d0, 0.9, s2 * 0.62, 0.72, 1.9, 0.6);
        add(body, "box", M(0xffd9a0, { emissive: 0xff9a2e }), 0.04, 0.05, 1.9, s2 * 1.03, 0.34, 0.2); }
      /* open cockpit: ribs, windscreen, dashboard with dials, handlebars and gloved hands */
      for (const s2 of [-1, 1]) rod(body, [[s2 * 0.98, 0.6, 0.75], [s2 * 0.92, 1.45, 0.1], [s2 * 0.72, 1.75, -0.7], [s2 * 0.6, 0.85, -1.55]], 0.055, orange);
      const glass = add(body, "box", new THREE.MeshPhysicalMaterial({ color: lin(0x9fe0ff), transparent: true, opacity: 0.16, roughness: 0.05 }), 1.2, 0.55, 0.04, 0, 1.12, -1.3); glass.rotation.x = -0.5; glass.castShadow = false;
      const dash = add(body, "box", dk, 1.2, 0.34, 0.3, 0, 0.93, -0.75); dash.rotation.x = -0.45; add(body, "box", orange, 1.26, 0.07, 0.34, 0, 1.11, -0.8).rotation.x = -0.45;
      for (const [x, r] of [[-0.34, 0.1], [0, 0.15], [0.34, 0.1]]) { add(body, "torus", metal, r, r, r, x, 0.98, -0.56).rotation.x = -0.45; add(body, "cyl", M(0x0f2a33, { emissive: 0x145a66 }), r * 0.9, 0.02, r * 0.9, x, 0.978, -0.565).rotation.x = 1.12; add(body, "box", M(0xffc04d, { emissive: 0xff9a2e }), 0.012, r * 0.8, 0.012, x, 1.0 + r * 0.22, -0.535).rotation.z = x * 1.8; }
      const bars = group(body, 0, 1.08, -0.2); add(bars, "cyl", metal, 0.045, 1.05, 0.045).rotation.z = Math.PI / 2;
      for (const s2 of [-1, 1]) { add(bars, "cyl", dk, 0.065, 0.26, 0.065, s2 * 0.45, 0, 0).rotation.z = Math.PI / 2; add(bars, "ball", dk, 0.11, 0.09, 0.13, s2 * 0.45, 0.03, 0.02); for (let f = 0; f < 3; f++) add(bars, "ball", dk, 0.035, 0.04, 0.09, s2 * (0.38 + f * 0.07), 0.05, -0.08);
        add(bars, "cyl", orange, 0.085, 0.42, 0.085, s2 * 0.55, -0.04, 0.26).rotation.set(1.35, 0, -s2 * 0.4); add(bars, "torus", metal, 0.09, 0.09, 0.3, s2 * 0.49, -0.01, 0.1); }
      sailor = figure(body, 0xf26a1b, 0.62, 0.42);
    } else sailor = figure(body, 0xffc23f, 0.6, 0.45);
    add(body, "cyl", metal, 0.035, 1.25, 0.035, 0, 1.2, 1.65); const lamp = add(body, "ball", M(0xfff0b0, { emissive: 0xffb52e }), 0.11, 0.11, 0.11, 0, 1.9, 1.65); const halo = glow(body, 0xffc24a, 1.2, 0, 1.9, 1.65, 0.7);
    const struts = group(g);
    if (foils) for (const [x, z] of [[-1.42, -0.1], [1.42, -0.1], [0, 1.4]]) { add(struts, "box", metal, 0.09, 1.2, 0.26, x, -0.4, z); add(struts, "box", metal, 0.9, 0.06, 0.3, x, -1.0, z); }
    const wake = group(surface); const foam = new THREE.MeshBasicMaterial({ color: 0xeaf8ff, transparent: true, opacity: 0.4, depthWrite: false });
    const puffs = [...Array(26)].map(() => { const o = add(wake, "low", foam, 0.2, 0.05, 0.2); o.castShadow = false; return o; });
    return { g, body, sailor, lamp, halo, struts, wake, puffs, paint };
  }

  /* ---------- the manta: one smooth wing shape that beats ---------- */
  function manta(size = 1) {
    const g = group(), N = 28, K = 12, count = (N + 1) * (K + 1), ix = [], ixB = [];
    for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const a = i * (K + 1) + k, b = a + K + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); ixB.push(a, b, a + 1, b, b + 1, a + 1); }
    const make = (index, mat) => { const geom = new THREE.BufferGeometry(); geom.setIndex(index); geom.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3)); geom.setAttribute("color", new THREE.BufferAttribute(new Float32Array(count * 3), 3)); const m = add(g, geom, mat); m.frustumCulled = false; return geom; };
    const skin = (glowC, k) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.15, emissive: lin(glowC), emissiveIntensity: k });
    const top = make(ix, skin(0x0f5a66, 0.6)), belly = make(ixB, skin(0x7fb8c8, 0.3));
    const back = lin(0x14303f), rim = lin(0x2f6f80), pale = lin(0xe6f3f4);
    const tail = add(g, "taper", M(0x14303f, { emissive: 0x0f3a44 }), 0.05, 3.2, 0.05, 0, 0, 2.55); tail.rotation.x = Math.PI / 2;
    add(g, "cone", M(0x14303f), 0.05, 0.45, 0.3, 0, 0.17, 1.25).rotation.x = 0.7;
    for (const s2 of [-1, 1]) {
      const fin = new THREE.CatmullRomCurve3([new THREE.Vector3(s2 * 0.34, 0, -1.05), new THREE.Vector3(s2 * 0.5, 0.02, -1.5), new THREE.Vector3(s2 * 0.4, -0.08, -1.82), new THREE.Vector3(s2 * 0.24, -0.16, -1.7)]);
      add(g, new THREE.TubeGeometry(fin, 16, 0.085, 8), M(0x1b3c4c, { emissive: 0x0f3a44 }), 1, 1, 1);
      add(g, "ball", M(0x05080a, { roughness: 0.05 }), 0.09, 0.08, 0.09, s2 * 0.6, 0.12, -0.92); add(g, "ball", M(0xffffff, { emissive: 0xffffff }), 0.022, 0.022, 0.022, s2 * 0.66, 0.15, -0.95);
    }
    add(g, "ball", M(0x0a1a22), 0.3, 0.07, 0.09, 0, -0.04, -1.17);
    g.scale.setScalar(size);
    const beat = (t) => {
      const P = top.attributes.position.array, C = top.attributes.color.array, Q = belly.attributes.position.array, D = belly.attributes.color.array;
      for (let i = 0; i <= N; i++) { const u = (i / N) * 2 - 1, au = Math.abs(u); const flap = Math.sin(t * 2.2 - au * 2.0) * au * au * 1.25, lead = -1.18 + Math.pow(au, 1.35) * 1.6, trail = au * 0.6 + Math.pow(1 - au, 1.7) * 1.5 - 0.14 * Math.sin(au * Math.PI);
        for (let k = 0; k <= K; k++) { const v = k / K, o = (i * (K + 1) + k) * 3, core = Math.pow(Math.max(0, 1 - au * 2.3), 1.3), hump = Math.sin(Math.min(1, v * 1.12) * Math.PI) * (0.05 + 0.46 * core), y = flap * (0.75 + v * 0.35), z = lead + (trail - lead) * v;
          P[o] = Q[o] = u * 3.3; P[o + 2] = Q[o + 2] = z; P[o + 1] = y + hump; Q[o + 1] = y - hump * 0.55;
          const shoulder = v > 0.1 && v < 0.34 && au > 0.07 && au < 0.42 - v * 0.5, spot = au < 0.5 && Math.sin(u * 61 + v * 17) * Math.sin(v * 47 - au * 23) > 0.86;
          const c = shoulder || spot ? pale : au > 0.72 || v > 0.9 ? rim : back; C[o] = c.r; C[o + 1] = c.g; C[o + 2] = c.b;
          const b = au > 0.86 || (au > 0.55 && v > 0.82) ? back : pale; D[o] = b.r; D[o + 1] = b.g; D[o + 2] = b.b; } }
      for (const geom of [top, belly]) { geom.attributes.position.needsUpdate = true; geom.attributes.color.needsUpdate = true; geom.computeVertexNormals(); }
    };
    beat(0); return { g, beat };
  }

  /* ---------- singing buoys, towers, lanterns ---------- */
  function buoy(i) {
    const n = NOTE[i], g = group(surface), body = group(g), m = new THREE.MeshPhysicalMaterial({ color: lin(n.c), roughness: 0.3, clearcoat: 1, emissive: lin(n.c), emissiveIntensity: 0.12 }), steel = M(0x23303a, { metalness: 0.75, roughness: 0.4 });
    add(body, "cyl", steel, 0.95, 0.5, 0.95, 0, 0.18, 0); add(body, "torus", M(0x0d1218), 0.98, 0.98, 2, 0, 0.3, 0).rotation.x = Math.PI / 2; add(body, new THREE.CylinderGeometry(0.34, 0.8, 1, 8), steel, 1, 1.25, 1, 0, 1.05, 0);
    add(body, "torus", m, 0.62, 0.62, 2.2, 0, 0.92, 0).rotation.x = Math.PI / 2; add(body, "torus", m, 0.42, 0.42, 1.8, 0, 1.55, 0).rotation.x = Math.PI / 2;
    for (const s2 of [-1, 1]) add(body, "cyl", steel, 0.035, 0.75, 0.035, s2 * 0.24, 2.0, 0);
    add(body, n.shape, m, 0.5, n.shape === "cone" ? 0.95 : 0.5, 0.5, 0, 2.55, 0);
    const halo = glow(body, n.c, 5, 0, 2.45, 0, 0), ripple = add(g, "torus", new THREE.MeshBasicMaterial({ color: n.c, transparent: true, opacity: 0, depthWrite: false }), 1, 1, 1, 0, 0.3, 0); ripple.rotation.x = Math.PI / 2; ripple.castShadow = false;
    let lit = 0;
    return { g, i, flash() { lit = 1; }, tick(dt) { lit = Math.max(0, lit - dt * 1.6); halo.material.opacity = lit; m.emissiveIntensity = 0.12 + lit * 1.6; ripple.material.opacity = lit; ripple.scale.setScalar(1 + (1 - lit) * 3); body.scale.setScalar(1 + lit * 0.18); } };
  }
  function tower(colour) {
    const g = group(surface), m = M(colour, { roughness: 0.4, emissive: colour, emissiveIntensity: 0.18 });
    const shaft = add(g, "box", m, 2.2, 1, 2.2), cap = add(g, "box", white, 2.6, 0.4, 2.6), lamp = glow(g, 0xfff0a0, 4, 0, 0, 0, 0.8);
    const marks = [...Array(26)].map((_, i) => add(g, "box", M(0x10222e), i % 5 === 0 ? 2.3 : 1.2, 0.06, 0.1, 0, -20, 1.12));
    /* shows `value` of 25 when the zero line is `base` below the sea */
    const set = (value, hidden, unit) => { const h = value * unit, sunk = hidden * unit; shaft.scale.y = h; shaft.position.y = h / 2 - sunk; cap.position.y = h - sunk + 0.2; lamp.position.y = h - sunk + 1.1; marks.forEach((q, i) => (q.position.y = i * unit - sunk)); };
    return { g, set };
  }
  const lantern = (p) => { const g = group(p); add(g, "ball", M(0xffd36a, { emissive: 0xff9a1f, emissiveIntensity: 0.75 }), 0.27, 0.27, 0.27); add(g, "cyl", wood, 0.16, 0.08, 0.16, 0, 0.27, 0); glow(g, 0xffb03a, 1.1, 0, 0, 0, 0.35); return g; };
  const ring = (p, colour, r) => { const o = add(p, "torus", new THREE.MeshBasicMaterial({ color: colour }), r, r, r); o.castShadow = false; glow(o, colour, 3, 0, 0, 0, 0.4); return o; };
  const bottle = () => { const g = group(surface); add(g, "cyl", new THREE.MeshPhysicalMaterial({ color: lin(0x7fe0c0), transparent: true, opacity: 0.7, roughness: 0.05 }), 0.35, 0.9, 0.35, 0, 0.5, 0); add(g, "cyl", wood, 0.14, 0.3, 0.14, 0, 1.1, 0); add(g, "cyl", white, 0.16, 0.5, 0.16, 0, 0.5, 0); glow(g, 0x9fffe0, 3.5, 0, 0.6, 0, 0.7); return g; };

  /* ---------- the reef ---------- */
  const caustic = { value: 0 };
  const lit = (m) => { m.onBeforeCompile = (sh) => { sh.uniforms.ct = caustic;
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 cw;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\n#ifdef USE_INSTANCING\ncw=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#else\ncw=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 cw; uniform float ct;").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n{ vec2 p=cw.xz*.75; float k=abs(sin(p.x+sin(p.y*1.3+ct)+ct*.7)+sin(p.y*1.1-ct*.9+sin(p.x*.8))); totalEmissiveRadiance+=vec3(.25,.55,.6)*pow(max(0.,1.-k),3.)*.55; }"); };
    return m; };
  /* rock that is both caustic lit and rough to the eye */
  const craggy = (m) => { relief(THREE, m, { scale: 0.2, bump: 0.45, shade: 0.5 }); const rough = m.onBeforeCompile; lit(m); const light = m.onBeforeCompile; m.onBeforeCompile = (sh) => { light(sh); rough(sh); }; m.customProgramCacheKey = () => "pl-relief-lit"; return m; };
  const sandM = lit(M(0x9c8a66, { roughness: 1 })), floor = new THREE.PlaneGeometry(220, 220, 90, 90); floor.rotateX(-Math.PI / 2);
  { const p = floor.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getX(i) * 0.22) * Math.cos(p.getZ(i) * 0.19) * 0.9 + Math.sin(p.getX(i) * 0.9 + p.getZ(i)) * 0.1); floor.computeVertexNormals(); }
  add(reef, floor, sandM, 1, 1, 1, 0, -12, 0).castShadow = false;
  const stone = craggy(M(0x6d6a63, { flatShading: true, roughness: 1 }));
  /* the rock arch: the landmark that is the same before and after */
  const hexG = new THREE.CylinderGeometry(1, 1, 1, 6), columnM = craggy(M(0x3f4a52, { flatShading: true, roughness: 0.95 }));
  for (let i = 0; i <= 26; i++) { const a = (i / 26) * Math.PI; for (let k = 0; k < 6; k++) { const R = 7.4 + ran(-0.5, 1.1), h = ran(1.3, 2.9) * (i < 3 || i > 23 ? 1.8 : 1); add(reef, hexG, columnM, ran(0.36, 0.62), h, ran(0.36, 0.62), -Math.cos(a) * R + ran(-0.25, 0.25), -12 + Math.sin(a) * R + ran(-0.2, 0.5), -13.4 + ran(-1.2, 0.7)).rotation.set(ran(-0.08, 0.08), ran(0, TAU), ran(-0.1, 0.1)); } }
  for (let i = 0; i < 60; i++) { const a = ran(0, TAU), d = ran(9, 46), r = ran(0.5, 2.6); add(reef, "rock", stone, r, r * ran(0.4, 0.9), r, Math.cos(a) * d, -12, Math.sin(a) * d - 8).rotation.y = a; }

  /* coral: branching colonies drawn as instances, so there can be hundreds */
  const CORAL = [0xff6f61, 0xffb347, 0xb565d9, 0x4fd1c5, 0xf7e36b, 0xff8fc7], UP = new THREE.Vector3(0, 1, 0), dum = new THREE.Object3D();
  const branchGeo = new THREE.CylinderGeometry(0.45, 0.8, 1, 6); branchGeo.translate(0, 0.5, 0);
  const colonies = [];
  function colony(x, z, ci, wild) {
    const parts = [];
    const grow = (p, dir, len, r, depth) => { const end = p.clone().addScaledVector(dir, len); parts.push({ p, dir, len, r }); if (depth <= 0) { parts.push({ p: end, dir, len: 0.02, r: r * 1.4, tip: true }); return; }
      for (let i = 0; i < 2 + (depth > 1 ? 1 : 0); i++) grow(end, dir.clone().add(new THREE.Vector3(ran(-0.9, 0.9), ran(0.1, 0.7), ran(-0.9, 0.9))).normalize(), len * ran(0.65, 0.85), r * 0.7, depth - 1); };
    grow(new THREE.Vector3(), UP.clone(), ran(0.5, 0.9), ran(0.16, 0.26), 2);
    const mesh = new THREE.InstancedMesh(branchGeo, lit(M(CORAL[ci % CORAL.length], { roughness: 0.6, emissive: CORAL[ci % CORAL.length], emissiveIntensity: 0.14 })), parts.length);
    parts.forEach((q, i) => { dum.position.copy(q.p); dum.quaternion.setFromUnitVectors(UP, q.dir); dum.scale.set(q.r, q.tip ? q.r : q.len, q.r); dum.updateMatrix(); mesh.setMatrixAt(i, dum.matrix); });
    mesh.position.set(x, -11.9, z); mesh.rotation.y = ran(0, TAU); mesh.castShadow = true; mesh.frustumCulled = false; reef.add(mesh);
    const c = { mesh, wild, size: ran(0.85, 1.6), at: ran(0, 0.55) }; colonies.push(c); return c;
  }
  /* a few survivors, and many that only return with the years */
  for (let i = 0; i < 90; i++) { const a = ran(0, TAU), d = ran(2.5, 22); colony(Math.cos(a) * d * 1.1, Math.sin(a) * d * 0.7 - 6, i, i < 7); }
  /* life growing on the arch: a little at first, a garden years later */
  for (let i = 1; i < 30; i++) { const a = (i / 30) * Math.PI, c = colony(0, 0, i, i % 9 === 4); c.mesh.position.set(-Math.cos(a) * 7 + ran(-0.4, 0.4), -12 + Math.sin(a) * 7.8, -12.4 + ran(-0.6, 0.6)); c.size *= 0.55; }
  /* brain corals and sea fans, so it is not all one shape */
  const brainGeo = new THREE.IcosahedronGeometry(1, 3); { const q = brainGeo.attributes.position; for (let i = 0; i < q.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(q, i), k = 1 + Math.sin(v.x * 17 + Math.sin(v.y * 9) * 2) * 0.05 + Math.sin(v.z * 15 + v.y * 7) * 0.05; q.setXYZ(i, v.x * k, v.y * k * 0.7, v.z * k); } brainGeo.computeVertexNormals(); }
  const fanGeo = new THREE.CircleGeometry(1, 20, 0, Math.PI), fanTex = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 128; const x = c.getContext("2d"); x.strokeStyle = "#fff"; const twig = (px, py, ang, len, w) => { if (w < 0.8) return; const ex = px + Math.cos(ang) * len, ey = py - Math.sin(ang) * len; x.lineWidth = w; x.beginPath(); x.moveTo(px, py); x.lineTo(ex, ey); x.stroke(); twig(ex, ey, ang + 0.42, len * 0.76, w * 0.66); twig(ex, ey, ang - 0.42, len * 0.76, w * 0.66); }; for (const a of [0.45, 1.05, 1.57, 2.1, 2.7]) twig(128, 128, a, 36, 6); return new THREE.CanvasTexture(c); })();
  for (let i = 0; i < 34; i++) { const a = ran(0, TAU), d = ran(3, 20), px = Math.cos(a) * d, pz = Math.min(1, Math.sin(a) * d * 0.7 - 6), col = CORAL[(i * 5) % CORAL.length];
    const mesh = i % 2 ? new THREE.Mesh(brainGeo, lit(M(col, { roughness: 0.85, emissive: col, emissiveIntensity: 0.08 }))) : new THREE.Mesh(fanGeo, M(col, { map: fanTex, alphaTest: 0.35, side: THREE.DoubleSide, emissive: col, emissiveIntensity: 0.2 }));
    mesh.position.set(px, -11.85, pz); mesh.rotation.y = ran(-0.6, 0.6); mesh.castShadow = i % 2 === 1; reef.add(mesh); colonies.push({ mesh, wild: i < 3, size: i % 2 ? ran(0.45, 0.9) : ran(1.2, 2), at: ran(0, 0.55) }); }
  const rubble = group(reef);
  { const deadM = lit(M(0xe9e4d8, { roughness: 1 })), twig = new THREE.CylinderGeometry(0.4, 0.8, 1, 5); twig.translate(0, 0.5, 0);
    for (let c = 0; c < 26; c++) { const bush = group(rubble, ran(-11, 11), -11.9, ran(-11, 2)); for (let k = 0; k < 9; k++) { const t = add(bush, twig, deadM, 0.09, ran(0.5, 1.3), 0.09); t.rotation.set(ran(-1, 1), ran(0, TAU), ran(-1, 1)); t.castShadow = false; } } } for (let i = 0; i < 160; i++) { const o = add(rubble, "taper", stone, 0.08, ran(0.3, 0.9), 0.08, ran(-18, 18), -11.8, ran(-18, 8)); o.rotation.set(ran(1.2, 1.9), ran(0, TAU), 0); o.castShadow = false; }
  /* seagrass that sways */
  const sway = { value: 0 }, blade = new THREE.PlaneGeometry(0.14, 2, 1, 5); blade.translate(0, 1, 0);
  const grassMat = M(0x3f9a4f, { side: THREE.DoubleSide, roughness: 0.8, emissive: 0x0d3a18 });
  grassMat.onBeforeCompile = (sh) => { sh.uniforms.sw = sway; sh.vertexShader = "uniform float sw;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed.x += sin(sw*1.4 + instanceMatrix[3][0]*.7 + instanceMatrix[3][2]) * .22 * position.y * position.y;"); };
  const grass = new THREE.InstancedMesh(blade, grassMat, 900); for (let i = 0; i < 900; i++) { const a = ran(0, TAU), d = ran(12, 34), px = Math.cos(a) * d + ran(-2, 2), pz = Math.min(2 - ran(0, 6), Math.sin(a) * d * 0.8 - 6); dum.position.set(Math.abs(px) < 11 && pz > -17 ? (px < 0 ? px - 11 : px + 11) : px, -12, pz); dum.rotation.set(0, ran(0, TAU), 0); dum.scale.setScalar(ran(0.35, 0.9)); dum.updateMatrix(); grass.setMatrixAt(i, dum.matrix); } grass.frustumCulled = false; reef.add(grass);
  /* shafts of light from above */
  const rays = [...Array(9)].map((_, i) => { const o = add(reef, new THREE.ConeGeometry(2.2, 22, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.045, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }), 1, 1, 1, -20 + i * 5, -1, -6 - (i % 3) * 7); o.rotation.z = 0.18; o.castShadow = false; return o; });
  const bubbles = [...Array(60)].map(() => glow(reef, 0xcff6ff, ran(0.08, 0.22), ran(-16, 16), ran(-12, 0), ran(-18, 6), 0.55));

  /* fish: bodies with tails, each shoal swims its own loop */
  const fishGeo = (() => { const b = new THREE.SphereGeometry(1, 10, 8); b.scale(0.2, 0.3, 0.55); const t = new THREE.ConeGeometry(0.26, 0.36, 4); t.rotateX(-Math.PI / 2); t.scale(0.2, 1, 1); t.translate(0, 0, 0.66);
    const pos = [...b.toNonIndexed().attributes.position.array, ...t.toNonIndexed().attributes.position.array]; const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3)); g.computeVertexNormals(); return g; })();
  const shoals = [0xffd23f, 0x3fc7ff, 0xff7a45, 0xd7e6f5, 0x8affc1].map((c, k) => { const mesh = new THREE.InstancedMesh(fishGeo, M(c, { metalness: 0.35, roughness: 0.35, emissive: c, emissiveIntensity: 0.12 }), 26); mesh.frustumCulled = false; reef.add(mesh);
    return { mesh, r: 5 + k * 2.4, y: -9.5 + (k % 3) * 1.6, z: -5 - k * 1.5, sp: 0.22 + k * 0.05, dir: k % 2 ? 1 : -1, seed: [...Array(26)].map(() => [ran(-1.4, 1.4), ran(-0.8, 0.8), ran(-0.5, 0.5), ran(0.7, 1.25)]) }; });
  let shown = 6, recovery = 0;
  /* 0 = the first survey, 1 = four years later */
  function recover(v) { recovery = v; colonies.forEach((c) => { const k = c.wild ? 1 : Math.max(0, Math.min(1, (v - c.at * 0.8) / 0.45)); c.mesh.visible = k > 0.02; c.mesh.scale.setScalar(c.size * k * (c.wild ? 0.8 + v * 0.3 : 1)); }); rubble.visible = v < 0.6; shown = Math.round(3 + v * 23); }
  recover(0);
  const frame = (x, z) => { const g = group(reef, x, -11.75, z), pole = lit(M(0xd8c49a, { roughness: 0.7 })), block = lit(M(0x9a9a92, { roughness: 1 })), tie = M(0xf26a1b);
    const stick = (a, b, r = 0.06) => { const p1 = new THREE.Vector3(...a), p2 = new THREE.Vector3(...b), d = p2.clone().sub(p1), o = add(g, "cyl", pole, r, d.length(), r); o.position.copy(p1).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(UP, d.normalize()); };
    const ringAt = (r, y) => Array.from({ length: 6 }, (_, i) => [Math.cos((i / 6) * TAU) * r, y, Math.sin((i / 6) * TAU) * r]);
    const lo = ringAt(1.25, 0.15), mid = ringAt(0.95, 0.95), head = [0, 1.55, 0];
    for (let i = 0; i < 6; i++) { stick(lo[i], lo[(i + 1) % 6]); stick(mid[i], mid[(i + 1) % 6]); stick(lo[i], mid[i]); stick(mid[i], head); stick(lo[i], mid[(i + 1) % 6], 0.035); add(g, "ball", tie, 0.09, 0.09, 0.09, ...mid[i]); if (i % 2 === 0) add(g, "box", block, 0.42, 0.26, 0.42, lo[i][0], 0.08, lo[i][2]); }
    for (let i = 0; i < 6; i++) add(g, "taper", M(CORAL[i], { emissive: CORAL[i], emissiveIntensity: 0.25 }), 0.08, 0.42, 0.08, mid[i][0] * 0.92, 1.18, mid[i][2] * 0.92);
    return g; };
  const crab = (() => { const g = group(reef, -12, -11.5, -1), m = M(0xe0522f, { roughness: 0.4 }); add(g, "ball", m, 0.7, 0.34, 0.5); const legs = []; for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { const l = add(g, "taper", m, 0.09, 0.7, 0.09, s * 0.8, -0.1, -0.3 + i * 0.3); l.rotation.z = s * 2.3; legs.push(l); } add(g, "ball", m, 0.26, 0.18, 0.22, s * 0.7, 0.25, -0.55); add(g, "cyl", M(0x111111), 0.05, 0.3, 0.05, s * 0.2, 0.4, -0.3); add(g, "ball", M(0x111111), 0.09, 0.09, 0.09, s * 0.2, 0.55, -0.3); }
    const toy = group(g, 0, 0.55, 0.05); add(toy, hullGeo, M(0x2fd1c0), 0.34, 0.34, 0.34); add(toy, "cyl", white, 0.02, 0.6, 0.02, 0, 0.5, -0.1); add(toy, "box", red, 0.02, 0.2, 0.3, 0, 0.7, 0.05); g.visible = false; return { g, legs }; })();

  const turtle = (() => { const g = group(reef), shell = M(0x5a6b34, { roughness: 0.5 }), sk = M(0x8fa85a); add(g, "ball", shell, 0.8, 0.34, 1); add(g, "ball", M(0xd9c98a), 0.72, 0.18, 0.9, 0, -0.14, 0); add(g, "ball", sk, 0.26, 0.22, 0.34, 0, 0.02, -1.18);
    const flips = []; for (const [x, z, l] of [[-0.85, -0.55, 0.8], [0.85, -0.55, 0.8], [-0.6, 0.7, 0.45], [0.6, 0.7, 0.45]]) { const f = group(g, x * 0.8, -0.05, z); add(f, "ball", sk, l, 0.05, 0.2, Math.sign(x) * l * 0.7, 0, 0.1); flips.push(f); } g.visible = false; return { g, flips }; })();
  const hands = group(reef, 0, -7.9, 6.4);
  for (const s2 of [-1, 1]) { const h = group(hands, s2 * 0.82, 0, 0), dk = M(0x1d2733, { roughness: 0.65, emissive: 0x0a1420 }), pad = M(0x6b7a8a, { roughness: 0.6 }); h.rotation.y = s2 * 0.3;
    add(h, "cyl", M(0xf26a1b, { emissive: 0x5a2005 }), 0.2, 1.6, 0.2, 0, -0.5, 0.95).rotation.x = -1.12; add(h, "cyl", pad, 0.19, 0.12, 0.19, 0, -0.14, 0.22).rotation.x = -1.12; add(h, "cyl", dk, 0.16, 0.24, 0.16, 0, -0.07, 0.08).rotation.x = -1.12;
    add(h, "ball", dk, 0.19, 0.08, 0.22, 0, 0, -0.14); for (let f = 0; f < 4; f++) { const x = -0.135 + f * 0.09, far = Math.abs(f - 1.5) * 0.045; add(h, "ball", dk, 0.042, 0.042, 0.13, x * 1.15, 0, -0.38 + far); add(h, "ball", dk, 0.037, 0.037, 0.09, x * 1.35, -0.015, -0.52 + far * 1.4); add(h, "ball", pad, 0.035, 0.03, 0.04, x, 0.065, -0.24); }
    add(h, "ball", dk, 0.055, 0.05, 0.16, -s2 * 0.22, -0.01, -0.18).rotation.y = s2 * 0.75; }
  const above = group(reef, 7, -0.9, -19); add(above, hullGeo, M(0xf26a1b), 1.1, 0.5, 1.1).rotation.y = 1.3; add(above, "box", M(0x171d26), 2.6, 0.12, 0.8, 0, -0.1, 0);

  /* ---------- weather and the two worlds ---------- */
  const fogSea = new THREE.Fog(0x6c7896, 40, 260), fogReef = new THREE.Fog(0x0f6478, 10, 52);
  let rough = 1, roughGoal = 1, under = false;
  function weather(calm) { roughGoal = calm ? 0.45 : 1; }
  const mix = (u, a, b, k) => u.value.copy(lin(a)).lerp(lin(b), k);
  function dive(on) {
    under = on; surface.visible = !on; reef.visible = on; dome.visible = !on; scene.fog = on ? fogReef : fogSea; scene.background = on ? lin(0x0f6478) : null;
    S.hemi.color.set(on ? 0x9fe8ff : 0xc4d2f0); S.hemi.groundColor.set(on ? 0x2a4a3a : 0x1d2a38); S.hemi.intensity = on ? 0.75 : 0.7; S.sun.intensity = on ? 0.95 : 1.25; dusk.intensity = on ? 0 : 0.3;
  }
  S.sun.shadow.camera.far = 120;
  const dusk = new THREE.DirectionalLight(0xff9a4a, 0.3); dusk.position.set(-40, 8, 6); scene.add(dusk); dive(false);

  function update(dt, t, focus, still) {
    rough += (roughGoal - rough) * Math.min(1, dt * 0.6); const c = 1 - (rough - 0.45) / 0.55;
    sky.t.value = t; sea.t.value = t; sea.rough.value = rough; caustic.value = t; sway.value = t;
    mix(sky.top, 0x171340, 0x2a6fc4, c); mix(sky.mid, 0x55467a, 0x8ec9ee, c); mix(sky.low, 0xe8928a, 0xffd9a0, c); sky.cloud.value = 1 - c * 0.55;
    mix(sea.skyc, 0x66789c, 0xb9d9f0, c); mix(sea.deep, 0x041f33, 0x05486a, c); mix(sea.fogc, 0x5e6a88, 0xbfd4e2, c); fogSea.color.copy(sea.fogc.value);
    if (!under) {
      dome.position.set(camera.position.x, 0, camera.position.z); water.position.set(Math.round(focus.x / 4) * 4, 0, Math.round(focus.z / 4) * 4);
      rain.visible = c < 0.7 && !still; if (rain.visible) { for (let i = 0; i < DROPS; i++) { const s = rseed[i], y = ((s[1] - t * 17) % 18 + 18) % 18, o = i * 6; rp[o] = focus.x + s[0] - y * 0.12; rp[o + 1] = y; rp[o + 2] = focus.z + s[2]; rp[o + 3] = rp[o] + 0.08; rp[o + 4] = y + 0.55; rp[o + 5] = rp[o + 2]; } rain.geometry.attributes.position.needsUpdate = true; rain.material.opacity = 0.32 * (1 - c); }
      beams.forEach((b, i) => (b.rotation.y = t * 0.45 + i * 2));
      gulls.forEach(({ bird, i }) => { const a = t * 0.35 + i * 0.9; bird.position.set(Math.cos(a) * (9 + i), Math.sin(t + i) * 1.5 + i * 0.6, Math.sin(a) * 6); bird.rotation.y = -a; bird.children.forEach((w, k) => { const e = k ? 1 : -1; w.rotation.z = e * Math.sin(t * 5 + i) * 0.4; w.children[0].rotation.z = e * Math.sin(t * 5 + i - 1.1) * 0.55; }); });
      S.sun.position.set(focus.x + 14, 24, focus.z - 30); S.sun.target.position.set(focus.x, 0, focus.z);
    } else {
      S.sun.position.set(REEF.x + 6, 14, 10); S.sun.target.position.set(REEF.x, -12, -6);
      rays.forEach((r, i) => (r.material.opacity = 0.035 + Math.sin(t * 0.7 + i) * 0.018));
      turtle.g.visible = recovery > 0.75; turtle.g.position.set(Math.sin(t * 0.18) * 8, -8.4 + Math.sin(t * 0.5) * 0.3, -5 + Math.cos(t * 0.18) * 2); turtle.g.rotation.y = -Math.PI / 2 * Math.sign(Math.cos(t * 0.18)); turtle.flips.forEach((f, i) => (f.rotation.z = Math.sin(t * 2.2 + i) * 0.4));
      hands.position.y = -7.9 + Math.sin(t * 1.1) * 0.07;
      bubbles.forEach((b, i) => { b.position.y += dt * (0.6 + (i % 5) * 0.2); if (b.position.y > 1) b.position.y = -12; });
      shoals.forEach((s, k) => { s.mesh.count = Math.max(0, Math.min(26, shown - k * 3)); for (let i = 0; i < s.mesh.count; i++) { const [dx, dy, dz, sz] = s.seed[i], a = t * s.sp * s.dir + i * 0.06 + dx * 0.12 + k;
          dum.position.set(Math.cos(a) * (s.r + dz), s.y + dy + Math.sin(t * 1.5 + i) * 0.2, s.z + Math.sin(a) * (s.r + dz) * 0.6); dum.rotation.set(0, Math.atan2(Math.sin(a) * s.dir, -Math.cos(a) * 0.6 * s.dir) + Math.sin(t * 9 + i) * 0.12, 0); dum.scale.setScalar(sz * 0.75); dum.updateMatrix(); s.mesh.setMatrixAt(i, dum.matrix); } s.mesh.instanceMatrix.needsUpdate = true; });
      if (crab.g.visible) { crab.g.position.x += dt * 0.9; if (crab.g.position.x > 13) crab.g.position.x = -13; crab.legs.forEach((l, i) => (l.rotation.x = Math.sin(t * 9 + i * 2) * 0.35)); }
    }
  }
  return { THREE, scene, M, lin, add, group, glow, surface, reef, boat, manta, buoy, tower, lantern, ring, bottle, frame, crab: crab.g, recover, weather, dive, update, get rough() { return rough; }, get under() { return under; }, get recovery() { return recovery; } };
}
