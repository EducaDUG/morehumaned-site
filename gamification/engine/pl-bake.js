/* merge the still meshes of every group into one mesh per material, so hundreds of shapes cost a few draw calls.
   Groups survive, so legs, arms, heads and birds still move. */
export function bake(T, root) {
  const shared = {};
  const plain = (m) => m.isMeshStandardMaterial && !m.map && !m.transparent && !m.flatShading && m.side === T.FrontSide && m.emissive.getHex() === 0;
  const walk = (g) => {
    const by = new Map();
    for (const o of [...g.children]) {
      if (o.isMesh && !o.isInstancedMesh && !o.userData.keep && !o.children.length && !o.material.map && !o.material.transparent) {
        const m = o.material, key = plain(m) ? (m.metalness > 0.3 ? "metal" : "matte") : m;
        if (!by.has(key)) by.set(key, []); by.get(key).push(o);
      } else if (o.children.length) walk(o);
    }
    for (const [key, list] of by) {
      const pos = [], nor = [], col = [], vc = typeof key === "string";
      for (const o of list) {
        o.updateMatrix(); let geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); geo.applyMatrix4(o.matrix);
        const p = geo.attributes.position.array, n = geo.attributes.normal.array, c = o.material.color;
        for (let i = 0; i < p.length; i += 3) { pos.push(p[i], p[i + 1], p[i + 2]); nor.push(n[i], n[i + 1], n[i + 2]); if (vc) col.push(c.r, c.g, c.b); }
        geo.dispose(); g.remove(o);
      }
      const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
      if (vc) geo.setAttribute("color", new T.Float32BufferAttribute(col, 3));
      const mat = vc ? (shared[key] ||= new T.MeshStandardMaterial({ vertexColors: true, roughness: key === "metal" ? 0.4 : 0.85, metalness: key === "metal" ? 0.6 : 0 })) : key;
      const mesh = new T.Mesh(geo, mat); mesh.castShadow = mesh.receiveShadow = true; g.add(mesh);
    }
  };
  walk(root);
}

