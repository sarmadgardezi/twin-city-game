// Islamabad sector grid (z < 540) and the Rawalpindi bazaar grid (z > 540). Metres; north is -z, east is +x.
'use strict';
{
  const { T, M } = RD;
  const MAIN = 9.5, LOCAL = 4.6, MED = 1.3;
  const northZ = x => Math.abs(x) > 550 ? -350 : -350 - 25 * (1 - Math.cos(2 * Math.PI * x / 550));
  const sideBulge = z => Math.abs(z) > 350 ? 0 : 20 * (1 - Math.cos(2 * Math.PI * z / 350));
  const R = (name, ur, main, f, a, b) => {
    const pts = [], n = Math.ceil(Math.abs(b - a) / 4);
    for (let i = 0; i <= n; i++) pts.push(f(a + (b - a) * i / n));
    const tan = pts.map((p, i) => { const q = pts[Math.min(n, i + 1)], o = pts[Math.max(0, i - 1)], dx = q[0] - o[0], dz = q[1] - o[1], l = Math.hypot(dx, dz); return [dx / l, dz / l]; });
    return { name, ur, main, half: main ? MAIN : LOCAL, pts, tan };
  };
  const roads = RD.roads = [
    R('Margalla Road', 'مارگلہ روڈ', true, x => [x, northZ(x)], -690, 690),
    R('Service Road, F-Sectors', 'سروس روڈ', true, x => [x, 0], -690, 690),
    R('Jinnah Avenue, Blue Area', 'جناح ایونیو', true, x => [x, 350], -690, 690),
    R('9th Avenue', 'نائنتھ ایونیو', true, z => [-550 - sideBulge(z), z], -450, 636),
    R('Faisal Avenue', 'فیصل ایونیو', true, z => [0, z], -520, 352),
    R('7th Avenue', 'سیونتھ ایونیو', true, z => [550 + sideBulge(z), z], -450, 636),
    R('F-10 Markaz Street', 'ایف ٹین مرکز', false, z => [-275, z], -400, 350),
    R('F-7 Markaz Street', 'ایف سیون مرکز', false, z => [275, z], -400, 350),
    R('Murree Road', 'مری روڈ', true, z => [0, z], 348, 904),
    R('IJP Road', 'آئی جے پی روڈ', true, x => [x, 600], -586, 586),
    R('Raja Bazaar', 'راجہ بازار', false, x => [x, 700], -154, 154),
    R('Moti Bazaar', 'موتی بازار', false, x => [x, 800], -154, 154),
    R('Saddar Bank Road', 'صدر بینک روڈ', false, x => [x, 900], -154, 154),
    R('Committee Chowk Road', 'کمیٹی چوک', false, z => [-150, z], 600, 904),
    R('Liaquat Road', 'لیاقت روڈ', false, z => [150, z], 600, 904),
  ];
  const PINDI_Z = 540;
  RD.zoneAt = (x, z) => z > PINDI_Z ? 'pindi' : 'isb';
  roads.forEach((r, i) => { r.id = i; r.pindi = i >= 8; });
  RD.potholes = [];
  RD.MED = MED; RD.CIRCLE = { island: 12.5, outer: 28 };

  // spatial hash of segments
  const CELL = 24, grid = new Map(), key = (x, z) => Math.floor(x / CELL) * 4096 + Math.floor(z / CELL);
  roads.forEach(r => r.pts.forEach((p, i) => { if (i < r.pts.length - 1) { const q = r.pts[i + 1], k = key((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); grid.has(k) || grid.set(k, []); grid.get(k).push([r, i]); } }));
  // For each road near (x,z): {road, d (signed, + = left), i, t}
  RD.nearRoads = (x, z, reach = 1) => {
    const best = new Map(), cx = Math.floor(x / CELL), cz = Math.floor(z / CELL);
    for (let a = -reach; a <= reach; a++) for (let b = -reach; b <= reach; b++) for (const [r, i] of grid.get((cx + a) * 4096 + cz + b) || []) {
      const p = r.pts[i], q = r.pts[i + 1], dx = q[0] - p[0], dz = q[1] - p[1], L2 = dx * dx + dz * dz;
      const t = RD.clamp(((x - p[0]) * dx + (z - p[1]) * dz) / L2, 0, 1), ex = x - p[0] - dx * t, ez = z - p[1] - dz * t, d = Math.hypot(ex, ez);
      const c = best.get(r); if (!c || d < c.ad) best.set(r, { road: r, ad: d, d: Math.sign(ex * dz - ez * dx) * d, i, t, x: p[0] + dx * t, z: p[1] + dz * t });
    }
    return [...best.values()].sort((a, b) => a.ad - b.ad);
  };
  const onCircle = (x, z, pad = 0) => Math.hypot(x, z) < RD.CIRCLE.outer + pad;
  RD.insideOther = (road, x, z, pad) => onCircle(x, z, pad) || RD.nearRoads(x, z).some(n => n.road !== road && n.ad < n.road.half + pad);
  RD.onAsphalt = (x, z) => onCircle(x, z) ? Math.hypot(x, z) > RD.CIRCLE.island : RD.nearRoads(x, z).some(n => n.ad < n.road.half);
  // ground elevation: 0 asphalt, small kerbs elsewhere
  RD.groundY = (x, z) => {
    if (Math.hypot(x, z) < RD.CIRCLE.island) return .22;
    if (z > PINDI_Z) for (const o of RD.potholes) if (Math.hypot(x - o.x, z - o.z) < o.r) return -.08;
    if (onCircle(x, z)) return 0;
    const ns = RD.nearRoads(x, z); let in_ = null;
    for (const n of ns) if (n.ad < n.road.half) { if (in_) return 0; in_ = n; }
    if (in_) return in_.road.main && in_.ad < MED && !RD.insideOther(in_.road, x, z, 5) ? .18 : 0;
    const o = ns[0]; return o && o.ad < o.road.half + 2.8 ? .16 : -.04;
  };

  // ---- ribbons ----
  RD.buildRoads = scene => {
    const B = new RD.Batch(); const geo = new Map();
    const tri = (mat, a, b, c, d, col, uvScale) => { // quad a b / c d (left0,right0,left1,right1)
      let g = geo.get(mat); if (!g) geo.set(mat, g = { p: [], n: [], u: [], c: [] });
      const C = new T.Color(col), u = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), w = new T.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]), N = u.cross(w); let flip = false;
      if (N.y < -1e-9) flip = true; N.normalize(); if (flip) N.negate();
      for (const q of flip ? [a, c, b, b, c, d] : [a, b, c, b, d, c]) { g.p.push(...q); g.n.push(N.x, N.y, N.z); g.u.push(q[0] * uvScale, q[2] * uvScale); g.c.push(C.r, C.g, C.b); }
    };
    const strip = (r, o1, o2, y1, y2, mat, col, o = {}) => {
      let acc = 0; const s = o.sub || 1;
      for (let i = 0; i < r.pts.length - 1; i++) for (let k = 0; k < s; k++) {
        const at = f => { const a = r.pts[i], b = r.pts[i + 1], t = r.tan[i], u = r.tan[i + 1], tx = RD.lerp(t[0], u[0], f), tz = RD.lerp(t[1], u[1], f), x = RD.lerp(a[0], b[0], f), z = RD.lerp(a[1], b[1], f); return f2 => [x + tz * f2, z - tx * f2]; };
        const A = at(k / s), C = at((k + 1) / s), m = (o1 + o2) / 2, p0 = A(m), p1 = C(m); acc++;
        if (o.dash && (acc % (o.dash[0] + o.dash[1])) >= o.dash[0]) continue;
        if (o.cut !== undefined && (RD.insideOther(r, p0[0], p0[1], o.cut) || RD.insideOther(r, p1[0], p1[1], o.cut))) continue;
        const a = A(o1), b = A(o2), c = C(o1), d = C(o2);
        tri(mat, [a[0], y1, a[1]], [b[0], y2, b[1]], [c[0], y1, c[1]], [d[0], y2, d[1]], typeof col === 'function' ? col(acc) : col, o.uv || .22);
      }
    };
    const kerbCol = i => (i >> 1) % 2 ? 0x22221f : 0xd9ae2a;
    for (const r of roads) {
      const h = r.half; strip(r, h, -h, 0, 0, 'asphalt', r.pindi ? (r.main ? 0xcfc4b4 : 0xb8a78e) : 0xf2f0ee, { uv: .16 });
      for (const s of [1, -1]) {
        strip(r, s * h, s * (h + .04), 0, .17, 'kerb', r.main ? kerbCol : 0xa9a9a2, { cut: 0, sub: 2 });
        strip(r, s * (h + .04), s * (h + .3), .17, .17, 'kerb', r.main ? kerbCol : 0xb9b9b0, { cut: 0, sub: 2 });
        strip(r, s * (h + .3), s * (h + 2.8), .17, .17, 'paving', r.pindi ? 0xa8977c : 0xe6e2da, { cut: 0, sub: 2, uv: .9 });
        strip(r, s * (h + 2.8), s * (h + 2.9), .17, -.1, 'kerb', 0x8d8d86, { cut: 0, sub: 2 });
        if (r.main) { // dusty shoulder edge, edge line, lane dashes
          strip(r, s * (h - .75), s * (h - .62), .012, .012, 'mark', 0xd8d8d0, { cut: 2, sub: 2 });
          strip(r, s * 5.35, s * 5.48, .012, .012, 'mark', 0xe4e4dc, { cut: 3, dash: [1, 2], sub: 1 });
          strip(r, s * (MED + .35), s * (MED + .48), .012, .012, 'mark', 0xd9a923, { cut: 4, sub: 2 });
          strip(r, s * MED, s * (MED - .03), 0, .2, 'kerb', kerbCol, { cut: 5, sub: 2 });
          strip(r, s * (MED - .03), s * (MED - .22), .2, .2, 'kerb', kerbCol, { cut: 5, sub: 2 });
        }
      }
      if (r.main) strip(r, MED - .22, -MED + .22, .19, .19, 'grass', 0xffffff, { cut: 5, sub: 2, uv: .3 });
      else if (!r.pindi) strip(r, .06, -.06, .012, .012, 'mark', 0xe4e4dc, { cut: 2, dash: [1, 2] });
    }
    // roundabout
    const { island: I, outer: O } = RD.CIRCLE;
    const ringStrip = (r1, r2, y1, y2, mat, col, uv = .22, skip) => { const n = 72; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, p = (t, r, y) => [Math.cos(t) * r, y, Math.sin(t) * r]; if (skip && skip((a + b) / 2)) continue; tri(mat, p(a, r1, y1), p(a, r2, y2), p(b, r1, y1), p(b, r2, y2), typeof col === 'function' ? col(i) : col, uv); } };
    ringStrip(I - .5, O, 0, 0, 'asphalt', 0xf2f0ee, .16);
    ringStrip(I, I - .03, 0, .24, 'kerb', i => i % 2 ? 0x222222 : 0xe0b52e); ringStrip(I - .03, I - .4, .24, .24, 'kerb', i => i % 2 ? 0x222222 : 0xe0b52e); ringStrip(I - .4, 0.01, .24, .3, 'grass', 0xffffff, .3);
    const mouth = a => { const x = Math.abs(Math.cos(a)) * O, z = Math.abs(Math.sin(a)) * O; return x < MAIN || z < MAIN; };
    ringStrip(O, O + .05, 0, .17, 'kerb', i => i % 2 ? 0x222222 : 0xe0b52e, .22, mouth); ringStrip(O + .05, O + 4, .17, .17, 'paving', 0xd8d2c6, .35, mouth);
    ringStrip(20, 20.12, .012, .012, 'mark', i => 0xe4e4dc, .22, a => Math.round(a * 11.5) % 2 === 0);
    // zebra crossings + stop lines at the signal junctions
    for (const j of RD.junctions) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const dist = MAIN + 4.2; for (let k = -8.4; k <= 8.4; k += 1.05) {
        const x = j.x + dx * dist + (dz ? k : 0), z = j.z + dz * dist + (dx ? k : 0), a = dx ? 1.5 : .28, b = dx ? .28 : 1.5;
        const nr = RD.nearRoads(x, z)[0]; if (nr.ad < nr.road.half) tri('mark', [x - a, .014, z - b], [x + a, .014, z - b], [x - a, .014, z + b], [x + a, .014, z + b], 0xdedcd2, 1);
      }
    }
    for (const [mat, g] of geo) {
      const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(g.p, 3)); b.setAttribute('normal', new T.Float32BufferAttribute(g.n, 3)); b.setAttribute('uv', new T.Float32BufferAttribute(g.u, 2)); b.setAttribute('color', new T.Float32BufferAttribute(g.c, 3));
      const m = new T.Mesh(b, RD.mats[mat]); m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
    }
  };

  // ---- navigation graph ----
  const xs = [-550, -275, 0, 275, 550], rows = [x => x === -550 || x === 550 ? -350 : northZ(x), () => 0, () => 350];
  const nodes = RD.nodes = []; const id = (c, r) => r * 5 + c;
  rows.forEach((f, r) => xs.forEach((x, c) => nodes.push({ id: id(c, r), x, z: f(x), local: c % 2 === 1, circle: r === 1 && c === 2, out: [] })));
  const edges = RD.edges = [];
  const link = (a, b, road) => {
    const A = nodes[a], B = nodes[b]; let pts = road.pts.filter(p => { const t = ((p[0] - A.x) * (B.x - A.x) + (p[1] - A.z) * (B.z - A.z)) / ((B.x - A.x) ** 2 + (B.z - A.z) ** 2); return t > -1e-6 && t < 1 + 1e-6; });
    const trim = n => n.circle ? 27 : n.local ? 11 : 15;
    const mk = (from, to, ps) => {
      ps = ps.filter(p => Math.hypot(p[0] - from.x, p[1] - from.z) >= trim(from) && Math.hypot(p[0] - to.x, p[1] - to.z) >= trim(to));
      const s = [0]; for (let i = 1; i < ps.length; i++) s.push(s[i - 1] + Math.hypot(ps[i][0] - ps[i - 1][0], ps[i][1] - ps[i - 1][1]));
      const e = { from, to, pts: ps, s, len: s[s.length - 1], road, main: road.main, lanes: road.main ? [3.5, 7.1] : [2.3], cost: s[s.length - 1] + 30 };
      from.out.push(e); edges.push(e);
    };
    mk(A, B, pts); mk(B, A, [...pts].reverse());
  };
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) link(id(c, r), id(c + 1, r), roads[r]);
  for (let c = 0; c < 5; c++) for (let r = 0; r < 2; r++) link(id(c, r), id(c, r + 1), [roads[3], roads[6], roads[4], roads[7], roads[5]][c]);
  // Rawalpindi: Murree Road comes down from Blue Area, IJP Road joins the two outer avenues
  const addNode = (x, z, local) => { const n = { id: nodes.length, x, z, local, circle: false, out: [], pindi: true }; nodes.push(n); return n.id; };
  const west = addNode(-550, 600, false), east = addNode(550, 600, false), PX = [-150, 0, 150], PZ = [600, 700, 800, 900];
  const pn = PZ.map(z => PX.map(x => addNode(x, z, !(x === 0 && z === 600))));
  link(id(0, 2), west, roads[3]); link(id(4, 2), east, roads[5]); link(id(2, 2), pn[0][1], roads[8]);
  link(west, pn[0][0], roads[9]); link(pn[0][0], pn[0][1], roads[9]); link(pn[0][1], pn[0][2], roads[9]); link(pn[0][2], east, roads[9]);
  for (let r = 0; r < 3; r++) { link(pn[r][0], pn[r + 1][0], roads[13]); link(pn[r][1], pn[r + 1][1], roads[8]); link(pn[r][2], pn[r + 1][2], roads[14]); }
  for (let r = 1; r < 4; r++) for (let c = 0; c < 2; c++) link(pn[r][c], pn[r][c + 1], roads[9 + r]);
  // position on edge: returns x,z,dx,dz on the centreline shifted left by lat
  RD.edgePos = (e, s, lat, o = {}) => {
    s = RD.clamp(s, 0, e.len); let i = Math.min(e.pts.length - 2, Math.floor(s / e.len * (e.pts.length - 1)));
    while (i > 0 && e.s[i] > s) i--; while (i < e.pts.length - 2 && e.s[i + 1] < s) i++;
    const a = e.pts[i], b = e.pts[i + 1], l = e.s[i + 1] - e.s[i], t = (s - e.s[i]) / l; o.dx = (b[0] - a[0]) / l; o.dz = (b[1] - a[1]) / l;
    o.x = a[0] + (b[0] - a[0]) * t + o.dz * lat; o.z = a[1] + (b[1] - a[1]) * t - o.dx * lat; return o;
  };
  RD.junctions = [id(0, 1), id(4, 1), id(2, 0), id(2, 2), pn[0][1], pn[1][1], pn[2][1]].map(i => nodes[i]); RD.junctions.forEach(n => n.signal = true);
  RD.signalState = (t, ns) => { const p = t % 26; return ns ? (p < 10 ? 'g' : p < 12.5 ? 'y' : 'r') : (p >= 13 && p < 23 ? 'g' : p >= 23 && p < 25.5 ? 'y' : 'r'); };
  // Dijkstra between nodes
  RD.route = (from, to) => {
    const D = nodes.map(() => Infinity), P = [], Q = new Set(nodes.map(n => n.id)); D[from] = 0;
    while (Q.size) { let u = -1; for (const q of Q) if (u < 0 || D[q] < D[u]) u = q; Q.delete(u); if (u === to) break; for (const e of nodes[u].out) if (D[u] + e.cost < D[e.to.id]) { D[e.to.id] = D[u] + e.cost; P[e.to.id] = e; } }
    const path = []; let c = to; while (c !== from && P[c]) { path.unshift(P[c]); c = P[c].from.id; } return path;
  };
  RD.nearestEdge = (x, z) => { let b = null, bd = 1e9; for (const e of edges) for (let i = 0; i < e.pts.length; i += 3) { const d = Math.hypot(e.pts[i][0] - x, e.pts[i][1] - z); if (d < bd - .01) { bd = d; b = { e, s: e.s[i], d }; } } return b; };
}
