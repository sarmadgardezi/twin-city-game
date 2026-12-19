// Shared helpers: random numbers, geometry builders, static batching, asset loading.
'use strict';
const RD = window.RD = { T: window.THREE };
{
  const T = RD.T;
  RD.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  RD.lerp = (a, b, t) => a + (b - a) * t;
  RD.damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  RD.angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  RD.smooth = (a, b, x) => { x = RD.clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  RD.rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // ---- assets (embedded base64 pack) ----
  RD.warnings = [];
  RD.bytes = name => {
    const b64 = window.RD_PACK && window.RD_PACK[name];
    if (!b64) { RD.warnings.push('missing asset: ' + name); return null; }
    const s = atob(b64), a = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
    return a.buffer;
  };
  RD.loadTex = (name, { srgb = true, repeat = true, aniso = 8 } = {}) => new Promise(res => {
    const t = new T.Texture();
    if (srgb) t.colorSpace = T.SRGBColorSpace;
    if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = aniso;
    const img = new Image();
    img.onload = () => { t.image = img; t.needsUpdate = true; res(t); };
    img.onerror = () => { RD.warnings.push('missing texture: ' + name); const c = document.createElement('canvas'); c.width = c.height = 4; const g = c.getContext('2d'); g.fillStyle = srgb ? '#999' : '#8080ff'; g.fillRect(0, 0, 4, 4); t.image = c; t.needsUpdate = true; res(t); };
    img.src = 'data:image/jpeg;base64,' + ((window.RD_PACK || {})[name] || '');
  });

  // ---- geometry ----
  // Loft: rings = array of arrays of [x,y,z], all the same length.
  RD.loft = (rings, { closed = true, capA = false, capB = false, crease = 0.7 } = {}) => {
    const p = [], uv = [], idx = [], n = rings[0].length;
    rings.forEach((r, i) => r.forEach((v, j) => { p.push(v[0], v[1], v[2]); uv.push(j / n, i / (rings.length - 1)); }));
    const m = closed ? n : n - 1;
    for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < m; j++) {
      const a = i * n + j, b = i * n + (j + 1) % n, c = a + n, d = b + n;
      idx.push(a, b, c, b, d, c);
    }
    const cap = (k, flip) => {
      const c = [0, 0, 0]; rings[k].forEach(v => { c[0] += v[0] / n; c[1] += v[1] / n; c[2] += v[2] / n; });
      const ci = p.length / 3; p.push(...c); uv.push(.5, .5);
      const base = k * n;
      for (let j = 0; j < n; j++) { const a = base + j, b = base + (j + 1) % n; flip ? idx.push(ci, a, b) : idx.push(ci, b, a); }
    };
    if (capA) cap(0, false); if (capB) cap(rings.length - 1, true);
    // orient outward: flip everything if the signed volume is negative
    let vol = 0, mx = 0, my = 0, mz = 0; const N = p.length / 3;
    for (let i = 0; i < N; i++) { mx += p[i * 3] / N; my += p[i * 3 + 1] / N; mz += p[i * 3 + 2] / N; }
    for (let i = 0; i < idx.length; i += 3) { const q = k => [p[idx[i + k] * 3] - mx, p[idx[i + k] * 3 + 1] - my, p[idx[i + k] * 3 + 2] - mz], a = q(0), b = q(1), c = q(2); vol += a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0]); }
    if (vol < 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; }
    let g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return crease ? T.toCreasedNormals(g, crease) : g;
  };
  RD.ellipseRing = (cx, y, cz, rx, rz, n = 14) => { const r = []; for (let i = 0; i < n; i++) { const a = -i / n * Math.PI * 2; r.push([cx + Math.cos(a) * rx, y, cz + Math.sin(a) * rz]); } return r; };
  // Tube of varying radius between points; pts: [x,y,z,r]
  RD.tube = (pts, n = 10) => {
    const rings = [];
    for (let i = 0; i < pts.length; i++) {
      const a = new T.Vector3(...pts[Math.max(0, i - 1)]), b = new T.Vector3(...pts[Math.min(pts.length - 1, i + 1)]);
      const d = b.sub(a).normalize(), ref = Math.abs(d.y) > .9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0);
      const u = ref.clone().cross(d).normalize(), w = d.clone().cross(u), ring = [], r = pts[i][3];
      for (let j = 0; j < n; j++) { const t = -j / n * Math.PI * 2, c = Math.cos(t) * r, s = Math.sin(t) * r; ring.push([pts[i][0] + u.x * c + w.x * s, pts[i][1] + u.y * c + w.y * s, pts[i][2] + u.z * c + w.z * s]); }
      rings.push(ring);
    }
    return RD.loft(rings, { capA: true, capB: true, crease: 1.2 });
  };
  const cache = {};
  const G = RD.G = {
    box: () => cache.box || (cache.box = new T.BoxGeometry(1, 1, 1).toNonIndexed()),
    cyl: (n = 12) => cache['c' + n] || (cache['c' + n] = new T.CylinderGeometry(.5, .5, 1, n).toNonIndexed()),
    sph: (n = 10) => cache['s' + n] || (cache['s' + n] = new T.SphereGeometry(.5, n, Math.ceil(n * .7)).toNonIndexed()),
    quad: () => cache.q || (cache.q = new T.PlaneGeometry(1, 1).toNonIndexed()),
    tor: (r, t, n = 20) => new T.TorusGeometry(r, t, 8, n).toNonIndexed(),
  };
  const M = RD.M = (x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) =>
    new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(sx, sy, sz));

  const v = new T.Vector3(), nrm = new T.Matrix3(), col = new T.Color(), mt = new T.Matrix4();
  // Batch: accumulate coloured geometry per material, output merged meshes.
  RD.Batch = class {
    constructor(chunk = 0) { this.m = new Map(); this.chunk = chunk; this.base = new T.Matrix4(); }
    add(mat, geo, mtx, color = 0xffffff, o = {}) {
      if (this.alias && this.alias[mat]) mat = this.alias[mat];
      if (geo.index) geo = geo.toNonIndexed();
      mt.multiplyMatrices(this.base, mtx || new T.Matrix4()); nrm.getNormalMatrix(mt);
      const e = mt.elements;
      const key = mat + (this.chunk ? '|' + Math.floor(e[12] / this.chunk) + ',' + Math.floor(e[14] / this.chunk) : '');
      let b = this.m.get(key); if (!b) this.m.set(key, b = { mat, p: [], n: [], u: [], c: [] });
      const P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv, K = geo.attributes.color; col.set(color);
      const flip = mt.determinant() < 0;
      for (let k = 0; k < P.count; k++) {
        const i = flip ? k - k % 3 + [0, 2, 1][k % 3] : k;
        v.fromBufferAttribute(P, i).applyMatrix4(mt); b.p.push(v.x, v.y, v.z);
        const x = v.x, y = v.y, z = v.z;
        v.fromBufferAttribute(N, i).applyMatrix3(nrm).normalize(); b.n.push(v.x, v.y, v.z);
        if (o.wuv) { const ax = Math.abs(v.x), ay = Math.abs(v.y), az = Math.abs(v.z), s = o.wuv; ay > ax && ay > az ? b.u.push(x * s, z * s) : ax > az ? b.u.push(z * s, y * s) : b.u.push(x * s, y * s); }
        else if (o.cell) b.u.push(o.cell[0] + U.getX(i) * o.cell[2], o.cell[1] + U.getY(i) * o.cell[3]);
        else b.u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0);
        K ? b.c.push(col.r * K.getX(i), col.g * K.getY(i), col.b * K.getZ(i)) : b.c.push(col.r, col.g, col.b);
      }
      return this;
    }
    box(mat, x, y, z, w, h, d, color, o) { return this.add(mat, G.box(), M(x, y, z, w, h, d, (o && o.rx) || 0, (o && o.ry) || 0, (o && o.rz) || 0), color, o); }
    cyl(mat, x, y, z, r, h, color, o = {}) { return this.add(mat, G.cyl(o.n || 12), M(x, y, z, r * 2, h, r * 2, o.rx || 0, o.ry || 0, o.rz || 0), color, o); }
    sph(mat, x, y, z, rx, ry, rz, color, n) { return this.add(mat, G.sph(n || 10), M(x, y, z, rx * 2, ry * 2, rz * 2), color); }
    // cylinder between two points
    rod(mat, a, b, r, color, n = 8) {
      const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), L = d.length();
      const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
      return this.add(mat, G.cyl(n), new T.Matrix4().compose(A.add(B).multiplyScalar(.5), q, new T.Vector3(r * 2, L, r * 2)), color);
    }
    // quad centred at x,y,z facing +z before rotation
    quad(mat, x, y, z, w, h, color, o = {}) { return this.add(mat, G.quad(), M(x, y, z, w, h, 1, o.rx || 0, o.ry || 0, o.rz || 0), color, o); }
    geos() {
      const out = [];
      for (const b of this.m.values()) {
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3));
        g.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(b.c, 3));
        g.computeBoundingSphere(); out.push({ mat: b.mat, geo: g });
      }
      this.m.clear(); return out;
    }
    build(parent, mats, o = {}) {
      return this.geos().map(({ mat, geo }) => {
        const m = new T.Mesh(geo, mats[mat] || RD.mats[mat]); if (!m.material.isMaterial) throw Error('no material ' + mat);
        m.castShadow = o.cast !== false && !m.material.transparent; m.receiveShadow = o.receive !== false; parent.add(m); return m;
      });
    }
  };
}
