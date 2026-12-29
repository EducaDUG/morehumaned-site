/* The Earth globe texture used in the Library. Earth map: NASA "Land shallow topo" (public domain), see img/credits.json. */
/* NASA's map has near-black oceans, so lift them for a bright library globe */
export function earthTexture(THREE, aniso = 4, done) {
  const c = document.createElement("canvas"); c.width = 2048; c.height = 1024;
  const g = c.getContext("2d"); g.fillStyle = "#1d5f8f"; g.fillRect(0, 0, 2048, 1024);
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = aniso;
  const img = new Image();
  img.onload = () => { g.drawImage(img, 0, 0, 2048, 1024); g.globalCompositeOperation = "screen"; g.fillStyle = "#154a72"; g.fillRect(0, 0, 2048, 1024); t.needsUpdate = true; if (done) done(); };
  img.src = "img/earth.jpg";
  return t;
}
