/* Level 1 of Packet Post: the idea, before any flying. A 3D lesson, one zoom and one line at a time (standards 3v),
   with three things to do by hand: cut the photo, be the router, rebuild the photo. */
import { story3d } from "../../engine/pl-story3d.js?v=1";

export function runLesson(G, { THREE, url, done }) {
  const es = G.lang === "es";
  const tex = new THREE.TextureLoader().load(url); tex.encoding = THREE.sRGBEncoding;
  /* one quarter of the photo as a thick tile: 0 top left, 1 top right, 2 bottom left, 3 bottom right */
  const tile = (k, k3) => { const g = new THREE.Group(), geo = new THREE.PlaneGeometry(1.5, 1.5), uv = geo.attributes.uv;
    for (let n = 0; n < uv.count; n++) uv.setXY(n, (uv.getX(n) + (k % 2)) / 2, (uv.getY(n) + (k < 2 ? 1 : 0)) / 2);
    const face = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex })); face.position.z = 0.13;
    g.add(k3.box(1.56, 1.56, 0.22, 0xffd23f), face); return g; };
  const screen = () => new THREE.MeshBasicMaterial({ color: 0x7fdcff });
  const computer = (k, name, addr, col) => { const g = new THREE.Group();
    g.add(k.box(1.9, 1.25, 0.16, 0x2a3170), k.mesh(new THREE.PlaneGeometry(1.7, 1.05), screen(), 0, 0, 0.09), k.box(0.22, 0.42, 0.14, 0xb9c2e8, 0, -0.82, -0.02), k.box(1, 0.1, 0.6, 0xb9c2e8, 0, -1.04, 0.1));
    const who = k.label(name, 0.5, { fg: "#fff" }); who.position.set(0, 0.05, 0.3); const a = k.label(addr, 0.46, { fg: col }); a.position.set(0, 1, 0.2); g.add(who, a); return g; };
  const envelope = (k, n) => { const g = new THREE.Group(); g.add(k.box(1.3, 0.85, 0.3, 0xfff1cf));
    [[-0.3, -0.5], [0.3, 0.5]].forEach(([x, r]) => { const b = k.box(0.8, 0.07, 0.04, 0xe3a21f, x, 0.2, 0.17); b.rotation.z = r; g.add(b); });
    const l = k.label(`${n} \u2192 20.5.1.8`, 0.4); l.position.set(0, -0.18, 0.3); g.add(l); return g; };

  const sets = {
    net: (k) => { const g = new THREE.Group();
      const mia = computer(k, "Mia", "20.5.1.8", "#35e07a"); mia.position.set(-2, 2.6, 0); mia.userData.tap = "mia";
      const leo = computer(k, "Leo", "31.9.4.2", "#ff7ae0"); leo.position.set(2, 2.6, 0); leo.userData.tap = "leo";
      const phone = new THREE.Group(); phone.position.set(0, -3, 0); phone.add(k.box(1.15, 2.1, 0.22, 0x1b1f3a), k.mesh(new THREE.PlaneGeometry(0.95, 1.8), screen(), 0, 0, 0.12));
      const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshBasicMaterial({ map: tex })); pic.position.z = 0.14; phone.add(pic);
      const router = new THREE.Group(); router.add(k.box(2, 0.6, 1, 0x343c86));
      [-0.75, 0.75].forEach((x) => router.add(k.cyl(0.05, 1, 0xc9d0f5, x, 0.75, -0.2), k.ball(0.11, 0xffd23f, x, 1.27, -0.2)));
      const lamps = [-0.6, -0.2, 0.2, 0.6].map((x) => { const b = k.ball(0.09, new THREE.MeshBasicMaterial({ color: 0x3dff8a }), x, 0, 0.52); router.add(b); return b; });
      const sign = k.label("ROUTER", 0.45, { fg: "#fff" }); sign.position.set(0, -0.65, 0.5); router.add(sign);
      const road = (pts, col, key) => { const t = k.tube(pts, 0.14, k.mat(col, { emissive: k.lin(col), emissiveIntensity: 0.5 })); if (key) t.userData.tap = key; return t; };
      g.add(mia, leo, phone, router, road([[0, -2, 0], [0, -1, -0.3], [0, -0.2, 0]], 0x6f86ff), road([[-0.5, 0.2, 0], [-1.7, 0.5, 0.2], [-2, 1.5, 0]], 0x35e07a, "mia"), road([[0.5, 0.2, 0], [1.7, 0.5, 0.2], [2, 1.5, 0]], 0xff5fd2, "leo"));
      let mail = null, from = 0;
      const set = { group: g, order: [3, 1, 4, 2], n: 0, busy: false,
        load() { set.clear(); mail = envelope(k, set.order[set.n]); mail.position.set(0, -1.1, 0.8); g.add(mail); from = 0; },
        send(t) { from = t; }, clear() { if (mail) g.remove(mail); mail = null; },
        tick(t) { lamps.forEach((l, n) => (l.visible = Math.sin(t * 6 + n * 1.7) > -0.3));
          if (!mail) return; if (from) { const f = Math.min(1, (t - from) / 0.7); mail.position.set(-2 * f, -1.1 + 3.4 * f, 0.8); mail.scale.setScalar(1 - f * 0.5); } else mail.position.y = -1.1 + Math.sin(t * 4) * 0.08; } };
      return set; },
    photo: (k) => { const g = new THREE.Group(), bits = [0, 1, 2, 3].map((n) => { const m = tile(n, k); m.userData.tap = "photo"; const l = k.label(`${n + 1} \u2192 20.5.1.8`, 0.34); l.position.set(0, -0.52, 0.4); l.visible = false; m.add(l); g.add(m); return { m, l, x: n % 2 ? 1 : -1, y: n < 2 ? 1 : -1 }; });
      const set = { group: g, cut: 0, tick(t) { const f = set.cut ? Math.min(1, (t - set.cut) / 0.8) : 0; bits.forEach((b) => { b.m.position.set(b.x * (0.78 + f * 0.45), b.y * (0.78 + f * 0.45), 0); b.m.rotation.y = f * b.x * 0.18; b.l.visible = f > 0.6; }); } };
      return set; },
    tray: (k) => { const g = new THREE.Group(), slot = (n) => [n % 2 ? 0.8 : -0.8, n < 2 ? 3 : 1.4, 0];
      [0, 1, 2, 3].forEach((n) => { const s = k.box(1.54, 1.54, 0.06, k.mat(0x2a3170, { transparent: true, opacity: 0.55 })); s.position.set(...slot(n)); const l = k.label(String(n + 1), 0.6, { fg: "#8f9bdc" }); l.position.set(0, 0, 0.2); s.add(l); g.add(s); });
      const bits = [2, 0, 3, 1].map((n, i) => { const m = tile(n, k); m.userData.tap = "p" + n; const l = k.label(String(n + 1), 0.55); l.position.set(0, 0, 0.45); m.add(l); g.add(m); const home = [(i - 1.5) * 1.18, -0.6 + (i % 2 ? -0.35 : 0.35), 0]; m.position.set(...home); m.scale.setScalar(0.66); return { n, m, l, home, placed: false, no: -9 }; });
      return { group: g, next: 0, place(n) { bits.find((b) => b.n === n).placed = true; }, shake(n, t) { bits.find((b) => b.n === n).no = t; },
        tick(t, age, step, dt) { bits.forEach((b, i) => { const to = b.placed ? slot(b.n) : b.home, e = Math.min(1, dt * 8), p = b.m.position; p.x += (to[0] - p.x) * e; p.y += (to[1] - p.y) * e; p.z += ((b.placed ? 0.1 : 0.3) - p.z) * e;
          b.m.scale.setScalar(b.m.scale.x + ((b.placed ? 1 : 0.66) - b.m.scale.x) * e); b.l.visible = !b.placed; b.m.rotation.z = b.placed ? 0 : Math.sin(t * 1.6 + i * 2) * 0.12 + (t - b.no < 0.4 ? Math.sin(t * 45) * 0.2 : 0); }); } }; }
  };

  const steps = [
    { set: "net", at: [0, 0, 0], r: 4.4, dir: [0, 0.15, 1], en: ["Send a photo to Mia", "From your phone, far away"], es: ["Envía una foto a Mia", "Desde tu móvil, muy lejos"] },
    { set: "net", at: [-2, 2.8, 0], r: 1.6, dir: [0.2, 0.1, 1], en: ["Every computer has an address", "Mia's is 20.5.1.8"], es: ["Cada ordenador tiene dirección", "La de Mia es 20.5.1.8"] },
    { set: "photo", at: [0, 0, 0], r: 2.4, dir: [-0.2, 0.15, 1], en: ["Too big to send whole", "Tap the photo to cut it"], es: ["Demasiado grande para enviarla", "Toca la foto para cortarla"],
      tap: (key, api, set) => { set.cut = api.t; G.sfx.play("levelup"); api.say(es ? "¡Cuatro paquetes!" : "Four packets!", es ? "Ahora caben por el cable" : "Now they fit down the cable"); return true; } },
    { set: "photo", at: [-1.2, 1.2, 0], r: 1.25, dir: [0.15, 0.05, 1], en: ["Each packet has a label", "Where to go, and its number"], es: ["Cada paquete lleva etiqueta", "A dónde va y su número"] },
    { set: "net", at: [0, 0, 0], r: 1.7, dir: [-0.3, 0.3, 1], enter: (set) => set.clear(), en: ["This is a router", "It reads the address"], es: ["Esto es un router", "Lee la dirección"] },
    { set: "net", at: [0, 0.6, 0], r: 3.4, dir: [0, 0.2, 1], enter: (set) => { set.n = 0; set.load(); }, en: ["You are the router", "Tap the way to 20.5.1.8"], es: ["Tú eres el router", "Toca el camino a 20.5.1.8"],
      tap: (key, api, set) => { if (set.busy) return; if (key !== "mia") { G.sfx.play("wrong"); api.say(es ? "Ese va a Leo" : "That one goes to Leo", es ? "Busca 20.5.1.8" : "Look for 20.5.1.8"); return; }
        G.sfx.play("pickup"); set.send(api.t);
        if (set.n === 3) { api.say(es ? "¡Todos enviados!" : "All sent!", es ? "Misma dirección, mismo camino" : "Same address, same way"); return true; }
        set.busy = true; setTimeout(() => { set.busy = false; if (!api.open) return; set.n++; set.load(); api.say(es ? "¡Bien! Otro más" : "Yes! Another one", es ? `Quedan ${4 - set.n}` : `${4 - set.n} to go`); }, 800); } },
    { set: "tray", at: [0, 1, 0], r: 2.9, dir: [0, 0.1, 1], en: ["They arrive mixed up", "Some were faster than others"], es: ["Llegan desordenados", "Unos corrieron más que otros"] },
    { set: "tray", at: [0, 1, 0], r: 2.9, dir: [0, 0.1, 1], en: ["Tap 1, then 2, 3, 4", "The numbers rebuild the photo"], es: ["Toca 1, luego 2, 3, 4", "Los números rehacen la foto"],
      tap: (key, api, set) => { const n = +key.slice(1); if (n !== set.next) { set.shake(n, api.t); G.sfx.play("wrong"); return; } set.place(n); set.next++; G.sfx.play("pickup");
        if (set.next === 4) { G.sfx.play("levelup"); api.say(es ? "¡La foto ha llegado!" : "The photo is there!", es ? "Así funciona Internet" : "That is how the Internet works"); return true; } } },
    { set: "tray", at: [0, 2.2, 0], r: 2.2, dir: [0.2, 0.1, 1], en: ["Cut, address, send, rebuild", "Now you fly as a packet"], es: ["Cortar, dirigir, enviar, unir", "Ahora vuelas como paquete"] }
  ];
  const s = story3d(G, { THREE, id: "packet-post", sets, steps, done, ok: es ? "¡A volar!" : "Fly!" });
  return () => s.close();
}
