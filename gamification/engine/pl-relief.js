/* Relief and light for surfaces (standards 3bbb). Both patch a MeshStandardMaterial.
   relief(): a rock colour texture and its matching bumps, laid on by world position, so meshes need no UVs.
   rimLight(): a warm edge on wings, fins and shoulders, from the side the sun is on. */
let rockTex = null;
function rock(THREE) {
  if (rockTex) return rockTex;
  const w = 256, c = document.createElement("canvas"); c.width = c.height = w; const x = c.getContext("2d"), img = x.createImageData(w, w);
  let a = 11; const R = () => (a = (a * 16807) % 2147483647) / 2147483647;
  const pts = Array.from({ length: 60 }, () => [R() * w, R() * w, R()]);
  for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) {
    let d1 = 1e9, d2 = 1e9, tone = 0;
    for (const [px, py, t] of pts) { let dx = Math.abs(u - px), dy = Math.abs(v - py); dx = Math.min(dx, w - dx); dy = Math.min(dy, w - dy); const d = Math.hypot(dx, dy * 1.6); if (d < d1) { d2 = d1; d1 = d; tone = t; } else if (d < d2) d2 = d; }
    const crack = Math.min(1, (d2 - d1) / 9), grain = R() * 0.06, h = crack * (0.62 + tone * 0.3) + grain, i = (v * w + u) * 4;
    img.data.set([h * 235, h * 235, h * 235, 255], i);
  }
  x.putImageData(img, 0, 0); rockTex = new THREE.CanvasTexture(c); rockTex.wrapS = rockTex.wrapT = THREE.RepeatWrapping; rockTex.anisotropy = 4;
  return rockTex;
}
export function relief(THREE, material, { scale = 0.13, bump = 0.4, shade = 0.45 } = {}) {
  const u = { rockMap: { value: rock(THREE) }, rockScale: { value: scale }, rockBump: { value: bump }, rockShade: { value: shade } };
  material.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = "varying vec3 rwPos; varying vec3 rwNor;\n" + sh.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n \n#ifdef USE_INSTANCING\n rwPos = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz; rwNor = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal);\n#else\n rwPos = (modelMatrix * vec4(transformed, 1.0)).xyz; rwNor = normalize(mat3(modelMatrix) * objectNormal);\n#endif\n");
    sh.fragmentShader = "uniform sampler2D rockMap; uniform float rockScale, rockBump, rockShade; varying vec3 rwPos; varying vec3 rwNor;\n" + sh.fragmentShader
      .replace("#include <color_fragment>", "#include <color_fragment>\n vec3 rw = pow(abs(rwNor), vec3(4.0)); rw /= rw.x + rw.y + rw.z;\n float rh = dot(rw, vec3(texture2D(rockMap, rwPos.zy * rockScale).r, texture2D(rockMap, rwPos.xz * rockScale).r, texture2D(rockMap, rwPos.xy * rockScale).r));\n /* grass and leaves stay soft, bare rock, sand and snow get the full relief */\n float rocky = 1.0 - 0.95 * smoothstep(0.01, 0.12, diffuseColor.g - max(diffuseColor.r, diffuseColor.b));\n diffuseColor.rgb *= 1.0 + (rh - 0.6) * rockShade * rocky;")
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1);\n normal = normalize(abs(det) * normal - sign(det) * rockBump * rocky * smoothstep(140.0, 40.0, length(vViewPosition)) * (dFdx(rh) * r1 + dFdy(rh) * r2));");
  };
  material.customProgramCacheKey = () => "pl-relief"; material.needsUpdate = true;
  return material;
}
export function rimLight(THREE, object, color = 0xffb45a, strength = 0.9) {
  const done = new Map(), u = { rimColor: { value: new THREE.Color(color) }, rimStrength: { value: strength } };
  object.traverse((o) => {
    if (!o.isMesh || !o.material.isMeshStandardMaterial) return;
    if (!done.has(o.material)) {
      const m = o.material.clone();
      m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, u); sh.fragmentShader = "uniform vec3 rimColor; uniform float rimStrength;\n" + sh.fragmentShader.replace("#include <tonemapping_fragment>", "gl_FragColor.rgb += rimColor * rimStrength * pow(1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), 2.5);\n#include <tonemapping_fragment>"); };
      m.customProgramCacheKey = () => "pl-rim"; done.set(o.material, m);
    }
    o.material = done.get(o.material);
  });
}
