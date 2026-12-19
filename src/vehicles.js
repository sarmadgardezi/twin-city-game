// Custom-modelled vehicles. Model space: +z forward, +x left, y up, ground at 0, metres.
'use strict';
{
  const { T, M, G } = RD, PI2 = Math.PI / 2;
  const LITE = { rough: 'matte', skin: 'matte', vinyl: 'matte', metal: 'chrome' }; // fewer draw calls for traffic
  const lerpTable = (t, z) => { for (let i = 0; i < t.length - 1; i++) if (z <= t[i + 1][0]) { const k = (z - t[i][0]) / (t[i + 1][0] - t[i][0]); return RD.lerp(t[i][1], t[i + 1][1], RD.clamp(k, 0, 1)); } return t[t.length - 1][1]; };
  // ---- wheels ----
  const wheelGeo = {};
  function wheel(r, w, style) {
    const key = r + '|' + w + style; if (wheelGeo[key]) return wheelGeo[key];
    const b = new RD.Batch(); b.alias = LITE; const tire = [[r * .62, -w / 2], [r * .9, -w / 2], [r, -w * .32], [r, w * .32], [r * .9, w / 2], [r * .62, w / 2]];
    const lathe = (pts, n = 24) => { const g = new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), n); g.rotateZ(PI2); return g; };
    b.add('rough', lathe(tire), null, 0x141414);
    const rim = style === 'alloy' ? 0xb9bec2 : style === 'truck' ? 0xc23b22 : style === 'rick' ? 0xd9dcde : 0x9a9da0;
    b.add('metal', lathe([[0, w * .28], [r * .18, w * .34], [r * .2, w * .26], [r * .5, w * .22], [r * .62, w * .46]]), null, rim); b.add('metal', lathe([[r * .62, -w * .46], [r * .5, -w * .22], [r * .2, -w * .26], [r * .18, -w * .34], [0, -w * .28]]), null, rim);
    if (style === 'rick') for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; for (const s of [-1, 1]) b.sph('paint', s * w * .27, Math.cos(a) * r * .4, Math.sin(a) * r * .4, .02, .02, .02, [0xd11, 0xf2c200, 0x0a7d4b][i % 3], 6); }
    else for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; for (const s of [-1, 1]) b.box('rough', s * w * .25, Math.cos(a) * r * .42, Math.sin(a) * r * .42, .03, r * .16, r * .16, 0x2a2a2a, { rx: a }); }
    return wheelGeo[key] = b.geos();
  }
  function spokeWheel(r) { const key = 'bike' + r; if (wheelGeo[key]) return wheelGeo[key]; const b = new RD.Batch(); b.alias = LITE; b.add('rough', G.tor(r - .035, .038, 24), M(0, 0, 0, 1, 1, 1, 0, PI2, 0), 0x121212); b.add('chrome', G.tor(r - .075, .018, 24), M(0, 0, 0, 1, 1, 1, 0, PI2, 0), 0xcccccc); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; b.rod('chrome', [(i % 2 ? 1 : -1) * .04, 0, 0], [0, Math.cos(a) * (r - .08), Math.sin(a) * (r - .08)], .004, 0xbbbbbb, 4); } b.cyl('metal', 0, 0, 0, .06, .14, 0x777777, { rz: PI2 }); return wheelGeo[key] = b.geos(); }
  const meshes = (geos, parent, paint) => geos.map(({ mat, geo }) => { const m = new T.Mesh(geo, mat === 'body' ? paint : RD.mats[mat]); m.userData.mat = mat; m.castShadow = !m.material.transparent; m.receiveShadow = true; parent.add(m); return m; });
  // A wheel assembly: pivot (steer) > spinner
  const mountWheel = (parent, geos, x, y, z) => { const p = new T.Group(), s = new T.Group(); p.position.set(x, y, z); p.add(s); meshes(geos, s); parent.add(p); p.spin = s; return p; };

  // ---- generic car ----
  // s: L,W,H, wb (wheelbase), wr (wheel radius), gc, belt[[z,y]], plan[[z,w]], cab: {f0,f1,r1,r0,y,w}
  const CARS = {
    mehran: { name: 'Suzuki Mehran', badge: 'MEHRAN VXR', make: 'SUZUKI', L: 3.3, W: 1.4, wb: 2.17, wr: .265, gc: .2, top: [[-1.65, .84], [-1.55, .9], [.62, .9], [.75, .88], [1.5, .78], [1.65, .66]], plan: [[-1.65, .62], [-1.5, .69], [1.2, .7], [1.55, .66], [1.65, .58]], cab: [.78, .28, -1.2, -1.58, 1.41, .58], lamp: 'square', cols: [0xe8e8e4, 0xb9bdbf, 0x8f1d1d, 0x26456b, 0xd7c9a3] },
    cultus: { name: 'Suzuki Cultus', badge: 'CULTUS', make: 'SUZUKI', L: 3.6, W: 1.6, wb: 2.36, wr: .285, gc: .2, top: [[-1.8, .86], [-1.68, .95], [.7, .95], [.85, .93], [1.6, .78], [1.8, .6]], plan: [[-1.8, .66], [-1.6, .78], [1.2, .8], [1.65, .72], [1.8, .58]], cab: [.95, .25, -1.2, -1.72, 1.5, .64], lamp: 'sweep', cols: [0xdfe2e3, 0x3f4650, 0x2a4f87, 0x7a1b22] },
    corolla: { name: 'Toyota Corolla', badge: 'COROLLA GLi', make: 'TOYOTA', L: 4.4, W: 1.7, wb: 2.6, wr: .3, gc: .2, top: [[-2.2, .78], [-2.1, .93], [-1.4, .96], [.85, .95], [1.05, .93], [2.0, .78], [2.2, .6]], plan: [[-2.2, .7], [-2, .81], [1.5, .85], [2.05, .77], [2.2, .64]], cab: [.98, .3, -.85, -1.45, 1.42, .63], lamp: 'sweep', cols: [0xf0f0ec, 0xc3c6c8, 0x1c1c1e, 0x55606a] },
    civic: { name: 'Honda Civic', badge: 'CIVIC', make: 'HONDA', L: 4.64, W: 1.8, wb: 2.7, wr: .33, gc: .17, top: [[-2.32, .82], [-2.22, .98], [-1.6, 1], [.9, .92], [1.1, .9], [2.1, .72], [2.32, .55]], plan: [[-2.32, .72], [-2.1, .86], [1.5, .9], [2.1, .8], [2.32, .62]], cab: [1.2, .25, -.8, -1.8, 1.41, .62], lamp: 'sweep', alloy: 1, cols: [0x101114, 0xf3f3f0, 0x27364d, 0x8d1119] },
    bolan: { name: 'Suzuki Bolan', badge: 'BOLAN', make: 'SUZUKI', L: 3.25, W: 1.4, wb: 1.85, wr: .265, gc: .24, van: 1, top: [[-1.62, 1], [1.2, 1], [1.5, .98], [1.62, .9]], plan: [[-1.62, .64], [-1.5, .69], [1.3, .7], [1.55, .67], [1.62, .6]], cab: [1.56, 1.12, -1.5, -1.6, 1.82, .61], lamp: 'square', cols: [0xe9e7df, 0x9fb1bd, 0xd9d2b8] },
    hiace: { name: 'Toyota Hiace', badge: 'HIACE', make: 'TOYOTA', L: 4.7, W: 1.7, wb: 2.57, wr: .32, gc: .25, van: 1, top: [[-2.35, 1.1], [1.75, 1.1], [2.15, 1.02], [2.35, .86]], plan: [[-2.35, .78], [-2.2, .84], [1.9, .85], [2.2, .8], [2.35, .7]], cab: [2.1, 1.45, -2.2, -2.32, 2, .74], lamp: 'sweep', cols: [0xf1efe8, 0xe9e4d2], stripe: 0x0a6b43 },
  };
  function car(kind) {
    const s = CARS[kind], roofMat = s.roof !== undefined ? 'paint' : 'body', roofCol = s.roof ?? 0xffffff, b = new RD.Batch(); b.alias = LITE; const L2 = s.L / 2, hw = z => lerpTable(s.plan, z), ty = z => lerpTable(s.top, z), CLAD = 0x1b1c1e;
    const N = 26, rings = []; for (let i = 0; i <= N; i++) { const z = -L2 + s.L * (i / N), w = hw(z), y = ty(z), e = Math.abs(z) / L2, bot = s.gc + (e > .86 ? (e - .86) * .9 : 0), cr = s.van ? .0 : .025; const half = [[w * .8, bot], [w * .96, bot + .06], [w, bot + .2], [w * 1.0, y * .72], [w * .985, y - .07], [w * .93, y - .015], [w * .6, y + cr * .7], [0, y + cr]]; const r = half.map(p => [p[0], p[1], z]); const l = half.slice(0, -1).reverse().map(p => [-p[0], p[1], z]); rings.push([...r, ...l]); }
    b.add('body', RD.loft(rings, { capA: true, capB: true, crease: .6 }), null, 0xffffff);
    // greenhouse
    const [f0, f1, r1, r0, top, rw] = s.cab, bw = z => hw(z) * .93, rect = (zf, zr, wf, wr_, y, round) => { const p = []; const c = round; const q = [[wf - c, zf], [wf, zf - c * 1.4], [wr_, zr + c * 1.4], [wr_ - c, zr], [-wr_ + c, zr], [-wr_, zr + c * 1.4], [-wf, zf - c * 1.4], [-wf + c, zf]]; for (const a of q) p.push([a[0], y, a[1]]); return p; };
    const belt = rect(f0, r0, bw(f0), bw(r0), ty(0) - .03, .06), roofE = rect(f1, r1, rw, rw * .97, top - .07, .07), roofI = rect(f1 - .1, r1 + .08, rw * .86, rw * .84, top, .06);
    belt.forEach(p => { p[1] = ty(p[2]) - .02; });
    b.add('glass', RD.loft([belt, roofE], { crease: .5 }), null, 0x59676d); b.add(roofMat, RD.loft([roofE, roofI], { capB: true, crease: .9 }), null, roofCol);
    const out = (p, k) => [p[0] * k, p[1], p[2]]; for (const i of [0, 1, 2, 3, 4, 5, 6, 7]) b.rod(roofMat, out(belt[i], 1.004), out(roofE[i], 1.004), .032, roofCol, 6);
    for (let i = 0; i < 8; i++) b.rod(roofMat, roofE[i], roofE[(i + 1) % 8], .03, roofCol, 6);
    const zb = s.van ? [f0 - .75, (f0 + r0) / 2 - .25] : [(f1 + r1) / 2 + .02]; for (const z of zb) for (const q of [-1, 1]) { const t = RD.clamp((z - r0) / (f0 - r0), 0, 1); b.rod('body', [q * bw(z) * 1.005, ty(z) - .02, z], [q * rw * 1.005, top - .07, z], .035, 0xffffff, 6); }
    // doors, handles, sills, mirrors
    for (const q of [-1, 1]) { const dz = s.van ? [f0 - .1, f0 - .95, r0 + .7] : [f0 - .2, (f1 + r1) / 2 + .02, r1 + .12]; for (const z of dz) b.box('matte', q * hw(z) * 1.0, (s.gc + ty(z)) / 2 + .03, z, .012, ty(z) - s.gc - .2, .014, 0x26282a); b.box('matte', q * hw(0) * 1.0, s.gc + .13, 0, .02, .09, s.wb - s.wr * 2.3, CLAD); for (const z of [dz[1] + .16, dz[2] + .16]) b.box(kind === 'mehran' ? 'matte' : 'chrome', q * hw(z) * 1.005, ty(z) - .13, z, .03, .03, .15, kind === 'mehran' ? 0x222222 : 0xcccccc); b.sph('matte', q * (bw(f0) + .13), ty(f0) + .1, f0 - .25, .09, .06, .05, 0x1c1d1f); }
    if (s.stripe) for (const q of [-1, 1]) b.box('paint', q * hw(0) * 1.002, .78, 0, .014, .12, s.L * .86, s.stripe);
    // wheel arches
    for (const z of [s.wb / 2, -s.wb / 2]) for (const q of [-1, 1]) b.cyl('rough', q * (hw(z) - .1), s.wr + .015, z, s.wr * 1.16, .212, 0x0b0b0b, { rz: PI2, n: 20 });
    // front
    const zf = L2, bump = s.gc + .18, fw = s.W * .48; for (const q of [1, -1]) { const bz = q * (L2 - .03); b.add(s.lamp === 'square' ? 'matte' : 'body', RD.loft([.9, 1, 1, .9].map((k, i) => { const y = bump - .1 + i * .075, w = fw * k; return [[w, y, bz - q * .16], [w * .86, y, bz + q * .03], [0, y, bz + q * .07], [-w * .86, y, bz + q * .03], [-w, y, bz - q * .16], [-w * .8, y, bz - q * .2], [w * .8, y, bz - q * .2]]; }), { capA: true, capB: true, crease: .4 }), null, s.lamp === 'square' ? 0x25272a : 0xffffff); }
    const ly = s.van ? .72 : ty(L2 - .12) - .13; const lz = L2 - .04; b.box('matte', 0, ly, lz, s.W * .52, .13, .06, 0x141516); for (let i = -1; i <= 1; i++) b.box('chrome', 0, ly + i * .035, lz + .035, s.W * .5, .012, .012, 0x9a9da0); b.sph('chrome', 0, ly, lz + .04, .045, .045, .012, 0xdddddd);
    for (const q of [-1, 1]) { const x = q * s.W * .34; if (s.lamp === 'square') { b.box('chrome', x, ly, lz, .27, .17, .06, 0x999999); b.box('head', x, ly, lz + .02, .23, .14, .05, 0xf4f1e2); b.box('amber', x + q * .16, ly, lz - .02, .07, .14, .07, 0xd97a14); } else { b.sph('chrome', x, ly, lz - .06, .2, .075, .12, 0x888c90); b.sph('head', x, ly, lz - .035, .16, .06, .11, 0xf4f1e2); }
      const tx = q * s.W * .39, ty2 = s.van ? .78 : ty(-L2 + .1) - .16; b.box('tail', tx, ty2, -lz - .005, .17, s.van ? .26 : .15, .05, 0x9c0f0f); b.box('amber', tx, ty2 - (s.van ? .18 : .1), -lz - .005, .17, .06, .05, 0xc96a10); }
    for (const q of [1, -1]) b.quad('plate', 0, bump + (q < 0 ? .2 : 0), q * (L2 + .055), .36, .13, 0xffffff, { ry: q > 0 ? 0 : Math.PI, cell: RD.plateCell(1 + Object.keys(CARS).indexOf(kind) % 7) });
    b.cyl('metal', -.4, s.gc + .02, -L2 + .02, .03, .2, 0x555555, { rx: PI2 }); if (s.van) { for (let i = 0; i < 4; i++) b.box('metal', (i - 1.5) * .3, top + .12, -.3, .03, .03, s.L * .5, 0x55585a); for (const z of [-1, .3]) b.box('metal', 0, top + .09, z, 1.1, .03, .03, 0x55585a); }
    // rear badges, window chrome, wipers
    if (s.badge) { const y = s.van ? top - .55 : Math.min(ty(-L2 + .1) - .07, 1.02), z = -L2 - .045; b.quad('badge', .3, y, z, .36, .068, 0xdfe3e6, { ry: Math.PI, cell: RD.badgeCell(s.badge) }); if (s.make) b.quad('badge', -.32, y, z, .3, .056, 0xdfe3e6, { ry: Math.PI, cell: RD.badgeCell(s.make) }); }
    if (!s.van) for (const q of [-.28, .18]) b.rod('matte', [q, ty(f0) + .02, f0 - .02], [q + .34, RD.lerp(ty(f0), top, .3), RD.lerp(f0, f1, .34)], .009, 0x101112, 4);
    if (s.extra) s.extra(b, { hw, ty, L2, top, rw, s });
    // driver silhouette
    b.add('skin', RD.posedPerson(Math.floor(s.L * 7) % 9, 'sit'), M(-.32, .58, s.van ? f0 - .9 : .05), 0xffffff);
    return { s, geos: b.geos(), w: [s.wr, .19, s.alloy ? 'alloy' : 'std'], at: [s.wb / 2, -s.wb / 2].flatMap(z => [1, -1].map(q => [q * (hw(z) - .05), s.wr, z])), steer: 2 };
  }
  function truck(bus) {
    const b = new RD.Batch(); b.alias = LITE; const L = bus ? 8.6 : 7.2, W = 2.3, H = bus ? 2.95 : 3.3, base = bus ? 0xb01e28 : 0x0c6b3f;
    const art = (i, x, y, z, w, h, ry, rx = 0) => b.quad('art', x, y, z, w, h, 0xffffff, { cell: RD.artCell(i), ry, rx });
    if (bus) {
      const r = (z, k) => [[1, .5], [1, 1.5], [.97, 2.6], [.85, H], [0, H + .06], [-.85, H], [-.97, 2.6], [-1, 1.5], [-1, .5]].map(p => [p[0] * W / 2 * k, p[1], z]); b.add('paint', RD.loft([r(-L / 2, .95), r(-L / 2 + .2, 1), r(L / 2 - .35, 1), r(L / 2, .92)], { capA: true, capB: true, crease: .5 }), null, 0xf0ead8);
      for (const q of [-1, 1]) { for (let i = 0; i < 6; i++) { b.box('glass', q * W / 2 * .985, 2, -L / 2 + 1.1 + i * 1.2, .06, .8, 1.02, 0x59676d); } b.box('paint', q * W / 2 * 1.003, 1.2, 0, .03, .42, L * .96, base); b.box('paint', q * W / 2 * 1.004, .88, 0, .03, .1, L * .96, 0xf2c200); art(2, q * W / 2 * 1.015, 2.72, 0, L * .92, .4, q * PI2); }
      b.quad('glass', 0, 2, L / 2 + .02, 1.9, 1, 0x59676d); b.quad('sign', 0, 2.72, L / 2 + .04, 1.8, .34, 0xffffff, { cell: RD.boardCell(1) }); art(1, 0, 1.6, -L / 2 - .03, 1.9, 1.6, Math.PI); for (const q of [-1, 1]) { b.sph('head', q * .8, .95, L / 2 - .02, .15, .12, .08, 0xfff6dd); b.box('tail', q * .9, .9, -L / 2 - .02, .2, .3, .05, 0x9c0f0f); } b.box('chrome', 0, .55, L / 2 + .05, 2.1, .22, .12, 0xaaaaaa); b.box('matte', 0, .55, -L / 2 - .05, 2.1, .2, .12, 0x333333);
    } else {
      const cz = L / 2 - 1.1, r = (y, zf, w) => [[w, y, cz - 1], [w, y, zf - .25], [w * .8, y, zf], [-w * .8, y, zf], [-w, y, zf - .25], [-w, y, cz - 1]];
      b.add('paint', RD.loft([r(.65, L / 2, 1.06), r(1.5, L / 2, 1.1), r(1.75, L / 2 - .05, 1.1), r(2.35, L / 2 - .35, 1.02), r(2.5, L / 2 - .45, .95)], { capA: true, capB: true, crease: .4 }), null, 0xc0271f);
      b.quad('glass', 0, 2.02, L / 2 - .12, 1.75, .6, 0x59676d, { rx: -.43 }); for (const q of [-1, 1]) { b.box('glass', q * 1.085, 2, cz + .2, .05, .55, .9, 0x59676d); art(1, q * 1.12, 1.15, cz + .1, 1.5, .85, q * PI2); }
      // taj (crown) above the cab
      const cr = []; for (let i = 0; i <= 8; i++) { const a = (i / 8 - .5) * 1.5; cr.push([Math.sin(a) * 1.45, 0, Math.cos(a) * .6]); } const up = k => cr.map((p, i) => [p[0], 2.5 + k * (1.15 + .3 * Math.sin(i / 8 * Math.PI)), p[2] + L / 2 - .75 + k * .35]); b.add('art', RD.loft([up(0), up(.5), up(1)], { closed: false, crease: 1 }), null, 0xffffff); for (let i = 0; i <= 8; i++) { const p = up(1)[i]; b.sph('chrome', p[0], p[1] + .08, p[2], .08, .12, .08, i % 2 ? 0xf2c200 : 0xd12a2a, 8); }
      // cargo body
      const bl = L - 2.35, bz = -L / 2 + bl / 2; b.box('paint', 0, 1.95, bz, W, 2.2, bl, 0x7a1420); for (const q of [-1, 1]) { for (let i = 0; i < 3; i++) art([1, 3, 1][i], q * (W / 2 + .02), 2.2, bz + (i - 1) * bl / 3, bl / 3, 1.55, q * PI2); for (let i = 0; i < 2; i++) art(2, q * (W / 2 + .03), 1.15, bz + (i - .5) * bl / 2, bl / 2, .55, q * PI2); for (let i = 0; i < 12; i++) { b.box('wood' && 'rough', q * (W / 2 + .03), 2.0, -L / 2 + .2 + i * bl / 12, .05, 2.2, .04, 0x3a2412); } }
      art(0, 0, 1.45, -L / 2 - .02, W, 1.0, Math.PI); art(1, 0, 2.5, -L / 2 - .02, W, 1.15, Math.PI); for (let i = 0; i < 7; i++) b.sph('rough', (i % 3 - 1) * .62, 3.15 + (i % 2) * .12, bz + (i - 3) * .62, .55, .38, .5, [0xb59b6a, 0xa98d5e, 0xc2aa79][i % 3], 9);
      for (let i = 0; i < 22; i++) { const x = -1.05 + i * .1; b.rod('chrome', [x, .62, L / 2 + .12], [x, .32, L / 2 + .12], .008, 0xcccccc, 4); b.sph('chrome', x, .3, L / 2 + .12, .022, .022, .022, 0xe0c060, 6); b.rod('chrome', [x, .7, -L / 2], [x, .36, -L / 2], .008, 0xcccccc, 4); }
      b.box('chrome', 0, .72, L / 2 + .08, 2.3, .2, .12, 0xc0c0c0); art(2, 0, 1.12, L / 2 + .015, 1.6, .6, 0); for (const q of [-1, 1]) { b.sph('head', q * .85, 1.05, L / 2 + .03, .13, .13, .06, 0xfff6dd); b.box('tail', q * 1, .85, -L / 2 - .03, .22, .14, .05, 0x9c0f0f); b.cyl('chrome', q * 1.2, 2.1, L / 2 - .1, .1, .04, 0xbbbbbb, { rx: PI2 }); } b.box('matte', 0, .7, -.4, 1, .25, L * .9, 0x222222); b.cyl('metal', 1, .65, .3, .28, 1.1, 0x3a5a7a, { rx: PI2 });
    }
    b.add('skin', RD.posedPerson(0, 'sit'), M(-.6, 1.25, L / 2 - 1.3), 0xffffff);
    const f = L / 2 - (bus ? 1.8 : 1.15), k = -L / 2 + (bus ? 2 : 1.5); const at = [[.95, .5, f], [-.95, .5, f], [.95, .5, k], [-.95, .5, k]]; if (!bus) at.push([.95, .5, k + 1.15], [-.95, .5, k + 1.15]);
    return { s: { name: bus ? 'Local Bus' : 'Decorated Truck', L, W, wr: .5, cols: [0xffffff] }, geos: b.geos(), w: [.5, .32, 'truck'], at, steer: 2 };
  }
  const BIKES = {
    cd70: { name: 'Honda CD 70', c: 0xb3121d, badge: 'HONDA', plate: 3, riders: [[{ kameez: 0xd9d3c3, skin: 0xb98560, beard: 1, cap: 'helmet' }, .87, -.2], [1, .9, -.5]] },
    cg125: { name: 'Honda CG 125', c: 0x16181b, chrome: 1, badge: 'HONDA', plate: 2, riders: [[{ kameez: 0x556b5b, skin: 0xa8744f, cap: 'helmet', helmetCol: 0x1a1a1a }, .87, -.2]] },
    gs150: { name: 'Suzuki GS 150', c: 0x14356e, chrome: 1, badge: 'SUZUKI', plate: 1, riders: [[{ kameez: 0x2b2f38, pants: 0x2b3650, skin: 0xb98560, cap: 'helmet', helmetCol: 0xd8d8d8 }, .87, -.2]] },
    family70: { name: 'Honda CD 70 (family)', c: 0x9c1119, badge: 'HONDA', plate: 4, riders: [[23, .88, .12, .62], [8, .87, -.18], [14, .9, -.5], [11, .92, -.72, .6]] },
    delivery: { name: 'Delivery rider', c: 0xb3121d, badge: 'HONDA', plate: 7, box: 1, riders: [[{ kameez: 0xc2185b, pants: 0x20242c, skin: 0xa8744f, cap: 'helmet', helmetCol: 0xc2185b }, .87, -.15]] },
    parked70: { name: 'Honda CD 70', c: 0x8f1017, badge: 'HONDA', plate: 3, riders: [] },
    parked125: { name: 'Honda CG 125', c: 0x141518, chrome: 1, badge: 'HONDA', plate: 4, riders: [] },
  };
  function bike(kind) {
    const o = BIKES[kind], b = new RD.Batch(); b.alias = LITE; bikeParts(b, o);
    for (const [look, y, z, k = 1] of o.riders) b.add('skin', RD.posedPerson(look, 'ride'), M(0, y, z, k, k, k), 0xffffff);
    if (o.box) { b.box('matte', 0, 1.12, -.66, .46, .46, .42, 0xc2185b); b.box('matte', 0, 1.36, -.66, .48, .04, .44, 0x8d1043); }
    return { s: { name: o.name, L: 1.9, W: .7, wr: .3, cols: [0xffffff] }, geos: b.geos(), bike: true, wg: () => spokeWheel(.3), at: [[0, .3, .6], [0, .3, -.6]], steer: 1 };
  }
  function bikeParts(b, o) {
    const cg = !!o.chrome, c = o.c, r = .3, wb = 1.2;
    for (const q of [-.07, .07]) { b.rod('chrome', [q, .3, wb / 2], [q, .78, .42], .022, 0xbfc3c6); b.rod('chrome', [q, .3, -wb / 2], [q * 1.4, .66, -.48], .026, 0xaaaaaa); b.rod('metal', [q, .3, -wb / 2], [q, .34, -.1], .02, 0x222222); }
    b.rod('metal', [0, .78, .42], [0, .34, .16], .03, 0x202020); b.rod('metal', [0, .76, .4], [0, .68, -.5], .03, 0x202020); b.rod('metal', [0, .34, .16], [0, .34, -.2], .03, 0x202020);
    const E = (z, y, w, h) => { const o = []; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; o.push([Math.cos(a) * w, y + Math.sin(a) * h, z]); } return o; };
    b.add('paint', RD.loft([E(.4, .82, .05, .05), E(.34, .83, .12, .1), E(.18, .83, .135, .115), E(0, .8, .11, .09), E(-.07, .79, .07, .05)], { capA: true, capB: true, crease: 1.2 }), null, c); b.add('vinyl', RD.loft([E(-.03, .8, .07, .04), E(-.15, .8, .12, .055), E(-.45, .8, .125, .055), E(-.66, .82, .1, .04)], { capA: true, capB: true, crease: 1.2 }), null, 0x121212); for (const q of [-1, 1]) { b.add('paint', RD.loft([E(-.08, .62, .015, .1), E(-.3, .6, .02, .09), E(-.38, .6, .01, .04)], { capA: true, capB: true }), M(q * .1, 0, 0), c); b.box('chrome', q * .135, .84, .2, .01, .05, .2, 0xe8e8e8); b.quad('badge', q * .142, .845, .2, .2, .042, 0x7a1010, { ry: q * PI2, cell: RD.badgeCell(o.badge || 'HONDA') }); }
    b.box('metal', 0, .42, .02, .22, .22, .26, 0x8b8e90); b.cyl('metal', 0, .47, .2, .075, .24, 0x77797b, { rx: 1.25 }); for (let i = 0; i < 5; i++) b.cyl('metal', 0, .455 + i * .012, .14 + i * .04, .1, .012, 0x9a9c9e, { rx: 1.25 });
    b.rod('chrome', [-.1, .4, .2], [-.14, .27, .05], .024, 0xc8ccd0); b.rod('chrome', [-.14, .27, .05], [-.15, .36, -.8], .04, 0xc8ccd0);
    const fender = (z, a0, a1) => { const g = new T.TorusGeometry(.335, .05, 6, 14, a1 - a0); g.rotateZ(a0); g.rotateY(-PI2); g.scale(1.1, 1, 1); b.add(cg ? 'chrome' : 'paint', g.toNonIndexed(), M(0, .3, z), cg ? 0xcccccc : c); }; fender(wb / 2, .5, 2.5); fender(-wb / 2, .8, 2.9);
    b.rod('chrome', [-.33, 1, .28], [.33, 1, .28], .014, 0xcccccc); for (const q of [-1, 1]) { b.rod('rough', [q * .24, 1, .28], [q * .35, 1, .25], .02, 0x111111); b.rod('chrome', [q * .25, 1, .3], [q * .28, 1.16, .32], .006, 0xaaaaaa); b.sph('chrome', q * .28, 1.18, .32, .06, .04, .012, 0xbbbbbb); b.sph('amber', q * .14, .86, .52, .03, .03, .03, 0xe0801a, 6); b.rod('metal', [q * .07, .28, 0], [q * .22, .28, 0], .018, 0x222222); }
    b.sph('chrome', 0, .9, .5, .1, .1, .09, 0xbbbbbb); b.sph('head', 0, .9, .55, .085, .085, .05, 0xfff6dd); b.box('tail', 0, .78, -.72, .13, .07, .05, 0xa01010); b.quad('plate', 0, .64, -.78, .18, .12, 0xffffff, { ry: Math.PI, cell: RD.plateCell(o.plate || 3) }); b.rod('metal', [.1, .28, -.1], [.22, .02, -.15], .012, 0x333333);
  }

  // ---- the hero: Peshawari rickshaw ----
  function rickshaw(player) {
    const b = new RD.Batch(); if (!player) b.alias = LITE; const GRN = 0x0b6b3a, YEL = 0xf0b90b, RED = 0xb5121b, art = (i, x, y, z, w, h, o = {}) => b.quad('art', x, y, z, w, h, 0xffffff, { cell: RD.artCell(i), ...o });
    const sec = (y, pts) => pts.map(p => [p[0], y, p[1]]);
    // --- front cowl (nose), lofted bottom to top; plan-view rounded wedge
    const nose = (y, zf, wf, wb, zb) => { const p = []; const n = 12; for (let i = 0; i <= n; i++) { const a = -PI2 + i / n * Math.PI; const t = Math.cos(a); p.push([Math.sin(a) * RD.lerp(wb, wf, t), y, zb + (zf - zb) * Math.pow(t, .55)]); } return p; };
    b.add('art2', RD.loft([nose(.34, 1.02, .16, .56, .42), nose(.46, 1.16, .2, .6, .42), nose(.66, 1.22, .27, .62, .42), nose(.82, 1.16, .33, .62, .42), nose(.92, 1.0, .38, .61, .42), nose(.97, .86, .42, .6, .42)], { capA: true, capB: true, crease: .9 }), null, 0xffffff, { cell: RD.art2Cell(3) });
    b.add('paint', RD.loft([nose(.735, 1.212, .305, .628, .42), nose(.775, 1.205, .32, .628, .42)], { crease: .9 }), null, YEL); b.add('chrome', RD.loft([nose(.5, 1.195, .22, .615, .42), nose(.53, 1.21, .23, .617, .42)], { crease: .9 }), null, 0xdddddd);
    // mudguard over front wheel + fork
    { const g = new T.TorusGeometry(.275, .085, 8, 18, 2.5); g.rotateZ(.35); g.rotateY(-PI2); b.add('paint', g.toNonIndexed(), M(0, .235, 1.03), YEL); for (const q of [-1, 1]) b.rod('chrome', [q * .09, .235, 1.03], [q * .07, .62, .95], .022, 0xb8bcc0); }
    // headlamp, indicators, bumper
    b.sph('chrome', 0, .85, 1.12, .125, .125, .1, 0xd0d4d8, 18); b.sph('head', 0, .85, 1.17, .105, .105, .07, 0xfff8e0, 16); b.add('chrome', G.tor(.108, .014, 24), M(0, .85, 1.185), 0xeeeeee); for (const q of [-1, 1]) { b.sph('amber', q * .36, .8, 1.0, .05, .05, .045, 0xe07a10, 10); b.sph('chrome', q * .36, .8, .985, .06, .06, .04, 0xcccccc, 10); } b.add('chrome', RD.tube([[-.46, .4, .86, .022], [-.36, .4, 1.14, .022], [0, .4, 1.36, .022], [.36, .4, 1.14, .022], [.46, .4, .86, .022]], 8), null, 0xd8dcdf); b.quad('plate', 0, .56, 1.262, .32, .13, 0xffffff, { rx: -.1, cell: RD.plateCell(0) });
    // --- floor pan + chassis
    b.box('matte', 0, .33, -.25, 1.16, .06, 1.5, 0x1c1e1f); b.box('rough', 0, .37, .12, 1.1, .03, .8, 0x262626);
    // --- rear tub: side profile loft from front (z .02) to back (z -1.28)
    const tub = (z, w, yb, yt) => [[w * .93, yb, z], [w, yb + .1, z], [w, yt - .08, z], [w * .97, yt, z], [w * .88, yt, z], [w * .86, yb + .05, z], [-w * .86, yb + .05, z], [-w * .88, yt, z], [-w * .97, yt, z], [-w, yt - .08, z], [-w, yb + .1, z], [-w * .93, yb, z]];
    b.add('paint', RD.loft([tub(-1.3, .6, .42, .86), tub(-1.24, .655, .36, .88), tub(-.5, .67, .33, .86), tub(-.2, .67, .33, .78), tub(-.05, .665, .33, .5), tub(.06, .66, .33, .42)], { capA: true, capB: true, crease: .5 }), null, GRN);
    for (const q of [-1, 1]) { b.quad('art2', q * .678, .62, -.78, .9, .46, 0xffffff, { ry: q * PI2, cell: RD.art2Cell(7) }); b.box('paint', q * .672, .4, -.42, .02, .06, 1.0, YEL); b.box('chrome', q * .675, .865, -.82, .03, .03, .9, 0xd8dcdf); b.box('chrome', q * .6, .445, .24, .04, .03, .42, 0xc0c4c8); }
    // rear wall, big truck-art panel
    b.add('paint', RD.loft([[[.6, .42, -1.3], [.6, .86, -1.34], [.6, 1.02, -1.335], [-.6, 1.02, -1.335], [-.6, .86, -1.34], [-.6, .42, -1.3]], [[.6, .42, -1.24], [.6, .86, -1.26], [.6, 1.02, -1.26], [-.6, 1.02, -1.26], [-.6, .86, -1.26], [-.6, .42, -1.24]]], { capA: true, capB: true, crease: .3 }), null, RED);
    b.quad('art2', 0, .8, -1.348, 1.14, .42, 0xffffff, { ry: Math.PI, cell: RD.art2Cell(1) }); b.box('chrome', 0, 1.03, -1.335, 1.2, .025, .03, 0xe0e0e0); b.box('chrome', 0, .57, -1.335, 1.2, .022, .03, 0xe0e0e0);
    b.quad('plate', 0, .475, -1.338, .34, .14, 0xffffff, { ry: Math.PI, cell: RD.plateCell(0) }); for (const q of [-1, 1]) { b.box('chrome', q * .48, .48, -1.31, .2, .13, .05, 0xbbbbbb); b.box(player ? 'brake' : 'tail', q * .45, .48, -1.335, .1, .1, .03, 0xb01010); b.box('amber', q * .53, .48, -1.335, .06, .1, .03, 0xe07a10); b.cyl('rough', q * .45, .28, -1.27, .004, .01, 0x111111); b.box('rough', q * .56, .26, -1.2, .22, .22, .02, 0x151515); b.sph('amber', q * .56, .26, -1.215, .035, .035, .01, 0xe03030, 8); } b.add('chrome', RD.tube([[-.62, .4, -1.22, .025], [-.52, .37, -1.43, .025], [0, .37, -1.46, .025], [.52, .37, -1.43, .025], [.62, .4, -1.22, .025]], 8), null, 0xd8dcdf);
    // engine + exhaust
    b.box('metal', 0, .3, -1.02, .5, .26, .42, 0x4a4c4e); b.cyl('metal', .1, .34, -1.22, .1, .16, 0x6a6c6e, { rx: PI2 }); b.rod('metal', [.2, .28, -1], [.34, .24, -1.3], .03, 0x555555); b.rod('chrome', [.34, .24, -1.2], [.34, .235, -1.52], .035, 0x8f8a84); b.rod('metal', [-.5, .235, -.86], [.5, .235, -.86], .03, 0x333333);
    // --- seats: tufted red vinyl
    const cushion = (x, y, z, w, h, d, n, rx = 0) => { for (let i = 0; i < n; i++) b.add('vinyl', RD.loft([[.8, -h / 2], [1, -h * .3], [1, h * .25], [.82, h / 2]].map(([k, yy]) => RD.ellipseRing(0, yy, 0, w / n * .5 * k, d / 2 * k, 12).map(p => [Math.sign(p[0]) * Math.pow(Math.abs(p[0]) / (w / n * .5), .5) * w / n * .5, p[1], Math.sign(p[2]) * Math.pow(Math.abs(p[2]) / (d / 2), .5) * d / 2])), { capA: true, capB: true, crease: .9 }), M(x - w / 2 + (i + .5) * w / n, y, z, 1, 1, 1, rx, 0, 0), i % 2 ? 0x8f1420 : 0xa81a26); };
    b.box('rough', 0, .46, -.85, 1.06, .22, .46, 0x232323); cushion(0, .62, -.82, 1.1, .14, .5, 4); cushion(0, .92, -1.13, 1.1, .12, .5, 4, PI2 - .15); b.box('rough', 0, .46, .12, .5, .2, .36, 0x232323); cushion(0, .6, .12, .52, .1, .38, 1); cushion(0, .82, -.07, .44, .07, .26, 1, PI2 - .1);
    // --- windscreen frame and canopy
    const wb = [.585, .96, .84], wt = [.52, 1.56, .5]; for (const q of [-1, 1]) { b.rod('chrome', [q * wb[0], wb[1], wb[2] - .26], [q * wt[0], wt[1], wt[2]], .024, 0xd4d8db); b.rod('metal', [q * .6, .5, -.06], [q * .58, 1.55, -.1], .02, 0x2a2c2e); b.rod('chrome', [q * .55, .96, -1.27], [q * .55, 1.4, -1.2], .02, 0xcccccc); b.rod('chrome', [q * .62, .88, -.5], [q * .59, 1.5, -.55], .016, 0xcccccc); b.rod('chrome', [q * .63, .88, -.52], [q * .64, .88, -1.2], .014, 0xcccccc); }
    b.rod('chrome', [-.52, 1.56, .5], [.52, 1.56, .5], .024, 0xd4d8db); b.rod('chrome', [-.585, .97, .62], [.585, .97, .62], .02, 0xd4d8db); { const g = new T.BufferGeometry(); const A = [.575, .98, .6], B = [-.575, .98, .6], C = [.51, 1.55, .5], D = [-.51, 1.55, .5]; g.setAttribute('position', new T.Float32BufferAttribute([...B, ...A, ...C, ...B, ...C, ...D], 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(12), 2)); g.computeVertexNormals(); b.add('screen', g, null, 0xffffff); } b.rod('rough', [.1, .99, .625], [.3, 1.3, .56], .008, 0x111111);
    // sun-visor strip on the windscreen (truck art)
    art(2, 0, 1.525, .52, 1.0, .07, { rx: -.17 });
    const arch = (z, w, y, rise) => { const p = []; const n = 14; for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; const c = Math.cos(a), s = Math.sin(a); p.push([Math.sign(c) * Math.pow(Math.abs(c), .42) * w, y + Math.pow(s, .5) * rise, z]); } return p; };
    b.add('art2', RD.loft([arch(.64, .5, 1.545, .1), arch(.56, .58, 1.52, .19), arch(.2, .62, 1.5, .25), arch(-.5, .64, 1.49, .27), arch(-1.05, .63, 1.46, .27), arch(-1.26, .6, 1.4, .24), arch(-1.35, .55, 1.32, .18)].reverse(), { closed: false, crease: .9 }), null, 0xffffff, { cell: RD.art2Cell(2) });
    b.add('vinyl', RD.loft([arch(.64, .5, 1.545, .1), arch(.64, .49, 1.54, .02)], { closed: false }), null, GRN);
    for (const z of [.18, -.5, -1.04]) { const k = z > 0 ? [.625, 1.5, .258] : z > -.8 ? [.645, 1.49, .278] : [.635, 1.46, .278]; b.add('vinyl', RD.loft([arch(z + .05, k[0], k[1], k[2]), arch(z - .05, k[0], k[1], k[2])], { closed: false }), null, z < -.8 ? RED : GRN); }
    // rear canopy curtain with window and painted panel
    b.add('vinyl', RD.loft([[.55, 1.33], [.56, 1.25], [.57, 1.02]].map(([w, y]) => [[w, y, -1.33], [0, y, -1.35], [-w, y, -1.33]]), { closed: false }), null, GRN); { const r = arch(-1.35, .55, 1.32, .18), c = r.map(() => [0, 1.36, -1.36]); b.add('vinyl', RD.loft([r, c], { closed: false }), null, GRN); } b.quad('art2', 0, 1.405, -1.368, .96, .15, 0xffffff, { ry: Math.PI, cell: RD.art2Cell(0) }); b.quad('glass', 0, 1.19, -1.362, .62, .2, 0x57666c, { ry: Math.PI }); for (const [x, y, w, h] of [[0, 1.295, .68, .02], [0, 1.085, .68, .02], [.33, 1.19, .02, .22], [-.33, 1.19, .02, .22]]) b.box('chrome', x, y, -1.365, w, h, .015, 0xe0c25a); for (const q of [-1, 1]) art(3, q * .455, 1.19, -1.362, .2, .24, { ry: Math.PI });
    // fringe of pompoms along the roof edge
    const pc = [0xd1182b, 0xf5c518, 0x0a7d4b, 0xff6fa5, 0x1560bd]; let n = 0; for (const q of [-1, 1]) for (let z = .5; z > -1.2; z -= .085) { const w = z > .3 ? .6 : .64; b.rod('vinyl', [q * w, 1.51, z], [q * (w + .006), 1.46, z], .005, 0xf5c518, 4); b.sph('vinyl', q * (w + .006), 1.445, z, .019, .024, .019, pc[n++ % 5], 6); } for (let x = -.5; x <= .5; x += .085) b.sph('vinyl', x, 1.535, .66, .019, .024, .019, pc[n++ % 5], 6); for (let x = -.52; x <= .53; x += .08) b.sph('vinyl', x, 1.325, -1.385, .02, .024, .02, pc[n++ % 5], 6);
    // dashboard, handlebar, meter, mirrors, flags
    b.box('matte', 0, .95, .56, 1.0, .08, .2, 0x15181a); b.cyl('chrome', -.16, 1.0, .53, .06, .03, 0xcccccc, { rx: .9 }); b.cyl('matte', -.16, 1.008, .524, .05, .03, 0xf2f2ea, { rx: .9 }); b.box('matte', .22, 1.03, .55, .16, .1, .08, 0x0f3d25); for (let i = 0; i < 9; i++) b.sph('matte', -.4 + i * .1, 1.0, .64, .03, .03, .03, pc[i % 5], 6);
    for (const q of [-1, 1]) { b.rod('chrome', [q * .53, 1.3, .54], [q * .74, 1.36, .62], .009, 0xcccccc, 6); b.sph('chrome', q * .77, 1.36, .62, .075, .055, .018, 0xe2e6e8, 12); b.sph('matte', q * .77, 1.36, .63, .08, .06, .016, 0x1a1a1a, 12); for (let k = 0; k < 3; k++) b.rod('vinyl', [q * .74, 1.3, .62 + k * .012], [q * (.74 + k * .008), 1.16, .61 + k * .015], .006, pc[k], 4); }
    b.rod('chrome', [0, 1.76, .1], [0, 1.82, .1], .012, 0xcccccc); for (const q of [-1, 1]) { b.rod('chrome', [q * .4, .96, .86], [q * .42, 1.3, .9], .005, 0xcccccc, 4); b.box('vinyl', q * .42 - .06, 1.27, .9, .12, .07, .004, q > 0 ? 0x01411c : 0xd1182b); }
    // driver
    b.add('skin', RD.posedPerson({ kameez: 0x6f8f9f, skin: 0xb07c56, vest: 0x2e2822, cap: 'pakol', beard: 1 }, 'drive'), M(0, .66, .1, .98, .95, .98), 0xffffff);
    const bar = new RD.Batch(); bar.rod('chrome', [-.3, .06, 0], [.3, .06, 0], .017, 0xcccccc); bar.rod('metal', [0, -.35, .2], [0, .06, 0], .025, 0x333333); for (const q of [-1, 1]) bar.rod('rough', [q * .2, .06, 0], [q * .33, .06, -.02], .023, 0x151515);
    return { s: { name: 'Peshawari Rickshaw', L: 2.75, W: 1.34, wr: .235, cols: [0xffffff] }, geos: b.geos(), bar: bar.geos(), w: [.235, .13, 'rick'], at: [[0, .235, 1.03], [.55, .235, -.86], [-.55, .235, -.86]], steer: 1 };
  }

  const cache = {}; const defs = { mehran: () => car('mehran'), cultus: () => car('cultus'), corolla: () => car('corolla'), civic: () => car('civic'), bolan: () => car('bolan'), hiace: () => car('hiace'), truck: () => truck(false), bus: () => truck(true), rickshaw: () => rickshaw(false), player: () => rickshaw(true) };
  for (const k in BIKES) defs[k] = () => bike(k);
  // shared with desi.js, which adds the rest of the Pakistani fleet
  RD.veh = { LITE, CARS, BIKES, defs, car, bike, bikeParts, spokeWheel, wheel, wheelGeo };
  // indicators are separate left and right so they can blink
  const splitAmber = d => { const out = []; for (const part of ['geos', 'bar']) if (d[part]) d[part] = d[part].flatMap(({ mat, geo }) => { if (mat !== 'amber') return [{ mat, geo }]; const P = geo.attributes.position, s = { L: [], R: [] }; for (let i = 0; i < P.count; i += 3) s[P.getX(i) + P.getX(i + 1) + P.getX(i + 2) > 0 ? 'L' : 'R'].push(i, i + 1, i + 2); return ['L', 'R'].filter(k => s[k].length).map(k => { const g = new T.BufferGeometry(); for (const n in geo.attributes) { const a = geo.attributes[n]; g.setAttribute(n, new T.Float32BufferAttribute(s[k].flatMap(i => Array.from({ length: a.itemSize }, (_, j) => a.array[i * a.itemSize + j])), a.itemSize)); } g.computeBoundingSphere(); return { mat: 'amber' + k, geo: g }; }); }); return d; };
  RD.vehicleDef = k => cache[k] || (cache[k] = Object.assign(splitAmber(defs[k]()), { id: k }));
  const wheelsOf = d => d.wg ? d.wg() : wheel(...d.w);
  const paints = {}; const paintFor = c => paints[c] || (paints[c] = new T.MeshStandardMaterial({ vertexColors: true, color: c, metalness: .42, roughness: .26, envMapIntensity: 1.15 }));
  RD.makeVehicle = (kind, color) => {
    const d = RD.vehicleDef(kind), g = new T.Group(), body = new T.Group(); g.add(body); const s = d.s; if (color === undefined) color = s.cols[Math.random() * s.cols.length | 0];
    if (kind === 'player') RD.mats.brake = RD.mats.tail.clone(); meshes(d.geos, body, paintFor(color));
    const wg = wheelsOf(d); const wheels = d.at.map(([x, y, z], i) => { const w = mountWheel(g, wg, x, y, z); if (!d.bike && x < 0) w.spin.parent.scale.x = 1; return w; });
    let bar = null; if (d.bar) { bar = new T.Group(); bar.position.set(...(d.barAt || [0, .98, .46])); meshes(d.bar, bar); body.add(bar); }
    const legs = (d.legs || []).map(l => { const o = new T.Group(); o.position.set(l.x, l.y, l.z); meshes(l.geos, o); body.add(o); return [o, l.ph]; });
    // distant version: body colour + one plain material, so a packed street stays cheap to draw
    let lod = null; if (kind !== 'player') { lod = new T.Group(); for (const { mat, geo } of farGeos(d)) { const m = new T.Mesh(geo, mat === 'body' ? paintFor(color) : RD.mats[mat]); m.receiveShadow = true; lod.add(m); } lod.visible = false; g.add(lod); }
    const lamps = { tail: [], amberL: [], amberR: [] }; body.traverse(o => { if (o.isMesh && lamps[o.userData.mat]) lamps[o.userData.mat].push(o); }); let lit = '';
    const tz = d.at.slice(0, Math.max(1, d.steer)).map(a => a[2])[0], rz = d.at[d.at.length - 1][2], wb = d.steer ? tz - rz : s.L * .5, half = d.at[0][0];
    return { kind, group: g, body, wheelbase: wb, front: d.steer ? tz : s.L * .3, rear: d.steer ? rz : d.at[0][2],
      lights(brake, left, right) { const key = (brake ? 'b' : '') + (left ? 'l' : '') + (right ? 'r' : ''); if (key === lit) return; lit = key; const M = RD.mats; for (const o of lamps.tail) o.material = brake ? M.tailOn : M.tail; for (const o of lamps.amberL) o.material = left ? M.amberOn : M.amber; for (const o of lamps.amberR) o.material = right ? M.amberOn : M.amber; }, wheels, legs, gait: 0, isFar: false,
      setFar(f) { if (!lod || f === this.isFar) return; this.isFar = f; lod.visible = f; body.visible = !f; for (const w of wheels) w.visible = !f; }, steerCount: d.steer, bar, L: s.L, W: s.W, wr: s.wr, name: s.name, def: d, bike: !!d.bike, spinA: 0,
      spin(v, dt, steer) { this.spinA += v / s.wr * dt; for (let i = 0; i < wheels.length; i++) { wheels[i].spin.rotation.x = this.spinA; if (i < d.steer) wheels[i].rotation.y = d.steer === 2 && steer ? Math.atan(1 / (1 / Math.tan(steer) - (wheels[i].position.x > 0 ? 1 : -1) * Math.abs(half) / wb)) : steer; } if (bar) bar.rotation.y = steer; if (legs.length) { this.gait += v * dt * 3.4; const a = Math.min(.55, v * .28); for (const [o, ph] of legs) o.rotation.x = Math.sin(this.gait + ph) * a; } } };
  };
  // body, wheels and legs merged into very few meshes, for anything far away
  const KEEP = new Set(['body', 'art', 'art2', 'sign', 'sirR', 'sirB']), SKIP = new Set(['screen', 'badge', 'plate']);
  function farGeos(d) {
    if (d.far) return d.far; const groups = new Map(), push = (mat, geo, m) => { if (SKIP.has(mat)) return; const k = KEEP.has(mat) ? mat : 'lod'; groups.has(k) || groups.set(k, []); groups.get(k).push(m ? geo.clone().applyMatrix4(m) : geo); };
    const low = RD.liteDef && RD.liteDef(d.id); for (const x of (low || d).geos) push(x.mat, x.geo); if (d.barAt) for (const x of d.bar) push(x.mat, x.geo, M(...d.barAt)); for (const a of d.at) for (const x of wheelsOf(d)) push(x.mat, x.geo, M(...a)); for (const l of d.legs || []) for (const x of l.geos) push(x.mat, x.geo, M(l.x, l.y, l.z));
    return d.far = [...groups].map(([mat, list]) => { const geo = new T.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3]]) { const out = new Float32Array(list.reduce((t, x) => t + x.attributes[k].array.length, 0)); let o = 0; for (const x of list) { out.set(x.attributes[k].array, o); o += x.attributes[k].array.length; } geo.setAttribute(k, new T.BufferAttribute(out, n)); } return { mat, geo }; });
  }
  // body + wheels merged, for parked instances
  RD.parkedGeos = kind => { const src = RD.emptyDef && RD.emptyDef(kind) || RD.vehicleDef(kind), one = m => m === 'amberL' || m === 'amberR' || m === 'amber' ? 'matte' : m, d = { ...src, geos: [...src.geos, ...(src.barAt ? src.bar.map(g => ({ mat: g.mat, geo: g.geo.clone().translate(...src.barAt) })) : [])].map(g => ({ mat: one(g.mat), geo: g.geo })) }, wg = wheelsOf(d); const out = new Map(); for (const g of d.geos.concat(wg)) out.set(g.mat, 1); return [...out.keys()].map(mat => { const list = d.geos.filter(g => g.mat === mat).map(g => [g.geo, null]); for (const at of d.at) for (const g of wg) if (g.mat === mat) list.push([g.geo, M(...at)]); const acc = { position: [], normal: [], uv: [], color: [] }; for (const [g, m] of list) { const q = m ? g.clone().applyMatrix4(m) : g; for (const k in acc) for (const v of q.attributes[k].array) acc[k].push(v); } const geo = new T.BufferGeometry(); for (const k in acc) geo.setAttribute(k, new T.Float32BufferAttribute(acc[k], k === 'uv' ? 2 : 3)); return { mat, geo }; }); };
  RD.CAR_KINDS = ['mehran', 'cultus', 'corolla', 'civic', 'bolan', 'hiace'];
}
