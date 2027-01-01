/* Water that reflects what stands beside it, broken up by the moving ripples of its own normal map (standards 3bbb).
   mirrorWater(THREE, water) on a flat, level mesh whose MeshStandardMaterial has a normalMap. The reflection draws the
   scene a second time, so it runs on computers only and switches itself off if frames get slow. */
export function mirrorWater(THREE, water, { strength = 1.0, wobble = 0.022, force = null } = {}) {
  const weak = matchMedia("(pointer: coarse)").matches || (navigator.hardwareConcurrency || 4) <= 4;
  let pref = "auto"; try { pref = localStorage.getItem("dl-gfx") || "auto"; } catch {}
  if (!(force ?? (pref === "high" || (pref === "auto" && !weak)))) return null;
  const rt = new THREE.WebGLRenderTarget(512, 512), cam = new THREE.PerspectiveCamera(), matrix = new THREE.Matrix4();
  const u = { mirrorMap: { value: rt.texture }, mirrorMatrix: { value: matrix }, mirrorAmount: { value: strength }, mirrorWobble: { value: wobble } };
  water.material.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = "uniform mat4 mirrorMatrix; varying vec4 vMirror; varying vec3 vSeen;\n" + sh.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n vec4 mw = modelMatrix * vec4(transformed, 1.0); vMirror = mirrorMatrix * mw; vSeen = cameraPosition - mw.xyz;");
    sh.fragmentShader = "uniform sampler2D mirrorMap; uniform float mirrorAmount, mirrorWobble; varying vec4 vMirror; varying vec3 vSeen;\n" + sh.fragmentShader.replace("#include <tonemapping_fragment>",
      "vec2 rip = texture2D(normalMap, vUv).xy * 2.0 - 1.0; vec2 muv = vMirror.xy / vMirror.w + rip * mirrorWobble;\n" +
      " float fres = 0.3 + 0.7 * pow(1.0 - clamp(normalize(vSeen).y, 0.0, 1.0), 3.0);\n" +
      " gl_FragColor.rgb = mix(gl_FragColor.rgb, texture2D(mirrorMap, muv).rgb, clamp(fres * mirrorAmount, 0.0, 1.0));\n#include <tonemapping_fragment>");
  };
  water.material.customProgramCacheKey = () => "pl-water"; water.material.needsUpdate = true;
  const eye = new THREE.Vector3(), look = new THREE.Vector3(), up = new THREE.Vector3(), plane = new THREE.Plane(), clip = new THREE.Vector4(), q = new THREE.Vector4(), size = new THREE.Vector2(), N = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3();
  let last = 0, slow = 0, off = false;
  water.onBeforeRender = (renderer, scene, camera) => {
    if (off) return;
    const now = performance.now(), gap = now - last; last = now;
    if (gap < 200) slow = Math.max(0, slow + (gap > 34 ? 1 : -1));
    if (slow > 90) { off = true; u.mirrorAmount.value = 0; return; }
    const y = at.setFromMatrixPosition(water.matrixWorld).y;
    eye.setFromMatrixPosition(camera.matrixWorld); if (eye.y <= y) return;
    camera.getWorldDirection(look).add(eye); up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    cam.position.set(eye.x, 2 * y - eye.y, eye.z); cam.up.set(up.x, -up.y, up.z); cam.lookAt(look.x, 2 * y - look.y, look.z);
    cam.far = camera.far; cam.updateMatrixWorld(); cam.projectionMatrix.copy(camera.projectionMatrix);
    matrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    /* slant the near plane onto the water, so nothing below the surface shows in the reflection */
    plane.setFromNormalAndCoplanarPoint(N, at).applyMatrix4(cam.matrixWorldInverse); clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const p = cam.projectionMatrix.elements;
    q.set((Math.sign(clip.x) + p[8]) / p[0], (Math.sign(clip.y) + p[9]) / p[5], -1, (1 + p[10]) / p[14]); clip.multiplyScalar(2 / clip.dot(q));
    p[2] = clip.x; p[6] = clip.y; p[10] = clip.z + 1 - 0.003; p[14] = clip.w;
    renderer.getDrawingBufferSize(size); const w = Math.round(size.x / 2), h = Math.round(size.y / 2); if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
    const before = renderer.getRenderTarget(), shadows = renderer.shadowMap.autoUpdate;
    water.visible = false; renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam);
    renderer.setRenderTarget(before); renderer.shadowMap.autoUpdate = shadows; water.visible = true;
  };
  return { uniforms: u, get on() { return !off; } };
}
