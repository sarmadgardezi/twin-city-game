// Builds a recognisable car from a config entry: real dimensions, a body silhouette, a face and a tail.
// Model space: +z forward, +x left, y up, metres. Heights in face/tail presets are metres below the bonnet/boot edge;
// widths are fractions of half the car's width.
'use strict';
{
  const { T, M, G } = RD, PI = Math.PI, PI2 = PI / 2, lerp = RD.lerp, clamp = RD.clamp, smooth = RD.smooth;
  const DARK = 0x141517, TRIM = 0x1d1f21, GLASS = 0x2b343a;

  // ---- silhouettes ---- A windscreen base, B roof front, C roof rear, D rear glass base (fractions of length from the nose);
  // by beltline, hy bonnet at the windscreen, ny bonnet at the nose, ty boot lid (fractions of height)
  const SHAPES = {
    hatch: { A: .235, B: .41, C: .9, D: .975, by: .64, hy: .635, ny: .5, roof: .79, kF: .24, kR: .18, rakeF: .12, rakeR: .07, fo: .46, crown: .05, win: [[.05, .46], [.51, .84]] },
    sedan: { A: .285, B: .44, C: .7, D: .845, by: .655, hy: .64, ny: .505, ty: .7, roof: .74, kF: .25, kR: .2, rakeF: .14, rakeR: .1, fo: .44, crown: .05, win: [[.07, .47], [.52, .88]] },
    suv: { A: .255, B: .4, C: .9, D: .975, by: .615, hy: .605, ny: .53, roof: .79, kF: .2, kR: .16, rakeF: .09, rakeR: .06, fo: .45, crown: .045, win: [[.05, .39], [.43, .72], [.755, .93]] },
    mpv: { A: .18, B: .36, C: .93, D: .985, by: .58, hy: .57, ny: .48, roof: .8, kF: .22, kR: .14, rakeF: .14, rakeR: .04, fo: .46, crown: .05, win: [[.06, .37], [.41, .68], [.72, .94]] },
    van: { A: .03, B: .145, C: .965, D: .992, by: .595, hy: .58, ny: .53, roof: .84, kF: .1, kR: .08, rakeF: .02, rakeR: .02, fo: .42, crown: .01, win: [[.05, .28], [.33, .6], [.645, .93]] },
    pickup: { A: .255, B: .37, C: .58, D: .625, by: .645, hy: .635, ny: .565, roof: .77, kF: .18, kR: .08, rakeF: .08, rakeR: .02, fo: .42, crown: .05, win: [[.06, .5], [.55, .92]] },
    micro: { A: .03, B: .13, C: .36, D: .385, by: .56, hy: .55, ny: .53, bed: .4, roof: .82, kF: .1, kR: .04, rakeF: .02, rakeR: 0, fo: .42, crown: .01, win: [[.1, .88]] },
    coach: { A: .015, B: .06, C: .985, D: .996, by: .5, hy: .48, ny: .46, roof: .86, kF: .1, kR: .07, rakeF: .03, rakeR: .02, fo: .45, crown: .01, win: [[.03, .14], [.16, .31], [.33, .48], [.5, .65], [.67, .82], [.84, .97]] },
  };

  // ---- faces ----
  // lamp [xa, xb, ya0, ya1, yb0, yb1] : inner edge bottom/top, outer edge bottom/top
  const FACES = {
    mehran: { lamp: [.5, .96, -.2, -.05, -.19, -.04], clear: 1, grille: [.47, -.16, -.055, 'mesh', 'body'], bumper: 'black', bumpH: .5, slot: [.4, -.4, -.36], fogStrip: 1 },
    box80: { lamp: [.56, .93, -.19, -.04, -.19, -.04], grille: [.54, -.18, -.05, 'bars'], bumper: 'black', bumpH: .42, corner: 1 },
    bolan: { panel: [.93, -.25, -.03], lamp: [.6, .85, -.21, -.07, -.21, -.07], grille: [.52, -.21, -.08, 'bars', 'black'], bumper: 'black', bumpH: .45, fogStrip: 1 },
    indus: { lamp: [.46, .86, -.15, -.04, -.14, -.02], corner: 1, grille: [.4, -.13, -.055, 'thin'], slot: [.6, -.42, -.35], amberStrip: 1 },
    nineties: { lamp: [.5, .9, -.17, -.05, -.15, -.03], corner: 1, grille: [.42, -.14, -.06, 'bars'], slot: [.55, -.42, -.34] },
    oval2000: { lamp: [.46, .95, -.2, -.07, -.14, .02], grille: [.36, -.15, -.07, 'thin'], slot: [.5, -.44, -.33], fog: [.76, -.4] },
    altis: { lamp: [.44, .97, -.16, -.075, -.17, .0], grille: [.5, -.17, -.06, 'bars3'], slot: [.62, -.45, -.31], fog: [.82, -.37], badgePlate: 1 },
    gli: { lamp: [.45, .95, -.21, -.08, -.16, .01], grille: [.38, -.16, -.07, 'bars'], slot: [.56, -.46, -.34], fog: [.78, -.41] },
    civicx: { lamp: [.5, .98, -.16, -.07, -.13, -.0], wing: [.97, -.075, -.03], grille: [.5, -.17, -.075, 'black'], slot: [.5, -.47, -.28], wedge: [.6, .95, -.45, -.27], drl: 1 },
    civic96: { lamp: [.45, .95, -.17, -.07, -.14, -.02], grille: [.4, -.14, -.07, 'black'], slot: [.6, -.44, -.34] },
    reborn: { lamp: [.42, .97, -.2, -.08, -.14, .02], grille: [.4, -.15, -.09, 'wing'], slot: [.6, -.45, -.33], fog: [.8, -.38] },
    hex: { lamp: [.56, .98, -.17, -.08, -.14, -.0], grille: [.5, -.42, -.07, 'hexbars'], wedge: [.66, .93, -.45, -.28], fog: [.8, -.37], drl: 1 },
    hexbig: { lamp: [.64, .98, -.15, -.07, -.12, -.01], grille: [.6, -.5, -.06, 'diamond'], wedge: [.7, .95, -.48, -.26], drl: 1 },
    tiger: { lamp: [.5, .97, -.17, -.075, -.16, .01], grille: [.44, -.19, -.08, 'tiger'], slot: [.5, -.48, -.3], fog: [.8, -.38], drl: 1 },
    split: { lamp: [.62, .95, -.36, -.22, -.35, -.2], slim: [.45, .98, -.1, -.045], grille: [.56, -.4, -.12, 'hexbars'], slot: [.5, -.5, -.44] },
    ev: { slim: [.35, .98, -.13, -.06], lamp: [.66, .95, -.3, -.2, -.28, -.16], slot: [.6, -.46, -.36] },
    evbar: { bar: [.96, -.1, -.065], lamp: [.68, .95, -.24, -.14, -.22, -.13], slot: [.66, -.46, -.34] },
    round: { round: [.68, -.16, .1], grille: [.46, -.2, -.1, 'black'], slot: [.5, -.42, -.35] },
    tough: { lamp: [.58, .95, -.22, -.05, -.22, -.05], grille: [.54, -.28, -.05, 'slots'], bumper: 'black', bumpH: .3, skid: 1, fog: [.8, -.42] },
    revo: { lamp: [.5, .98, -.17, -.07, -.16, .01], grille: [.5, -.3, -.07, 'hexchrome'], slot: [.5, -.48, -.38], fog: [.83, -.4], drl: 1, skid: 1 },
    vigo: { lamp: [.54, .97, -.28, -.09, -.2, .02], angel: 1, grille: [.5, -.26, -.06, 'bars3chrome'], slot: [.5, -.52, -.38], fog: [.84, -.48], skid: 1, guard: 1 },
    tank: { lamp: [.6, .96, -.21, -.07, -.2, -.05], grille: [.56, -.42, -.05, 'bars3chrome'], slot: [.6, -.54, -.47], drl: 1, skid: 1 },
    hiace: { lamp: [.56, .95, -.23, -.07, -.2, -.02], grille: [.52, -.17, -.07, 'bars3'], slot: [.6, -.5, -.4], fog: [.8, -.46] },
    staria: { bar: [.97, -.02, .0], lamp: [.68, .94, -.42, -.22, -.42, -.22], grille: [.62, -.5, -.2, 'diamond'] },
    truckface: { panel: [.9, -.26, -.04], lamp: [.62, .87, -.22, -.07, -.22, -.07], grille: [.55, -.2, -.07, 'bars', 'black'], bumper: 'black', bumpH: .48, corner: 1 },
  };
  const TAILS = { // lamp like above, below the boot/tailgate edge
    block: { lamp: [.6, .95, -.2, -.05, -.2, -.05] }, wide: { lamp: [.42, .96, -.18, -.05, -.18, -.04] }, tall: { lamp: [.74, .97, -.34, -.02, -.34, -.02] }, slab: { lamp: [.45, .95, -.2, -.07, -.2, -.07], mid: 1 },
    sweep: { lamp: [.5, .97, -.17, -.07, -.2, -.0], chrome: 1 }, cshape: { lamp: [.52, .97, -.09, -.03, -.08, .0], lamp2: [.82, .97, -.3, -.08, -.28, -.07], lamp3: [.6, .9, -.3, -.25, -.3, -.25] },
    bar: { bar: [.96, -.12, -.07], lamp: [.7, .96, -.16, -.05, -.16, -.04] }, round: { round: [.7, -.14, .1] }, pick: { lamp: [.78, .97, -.36, -.05, -.36, -.05] },
  };
  RD.CAR_SHAPES = SHAPES; RD.CAR_FACES = FACES; RD.CAR_TAILS = TAILS;

  // ---- wheels ----
  const wheelCache = {};
  const lathe = pts => { const g = new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), 22); g.rotateZ(PI2); return g; };
  RD.carWheel = (r, w, style) => {
    const key = r + '|' + w + style; if (wheelCache[key]) return wheelCache[key]; const b = new RD.Batch(); b.alias = RD.veh.LITE; const k = style === 'steel' ? .6 : .68, rim = style === 'black' ? 0x2a2c2e : 0xc4c8cb;
    b.add('rough', lathe([[r * k, -w / 2], [r * .93, -w / 2], [r, -w * .34], [r, w * .34], [r * .93, w / 2], [r * k, w / 2]]), null, 0x131313);
    for (const s of [-1, 1]) {
      b.add('matte', lathe(s > 0 ? [[0, w * .2], [r * k, w * .2]] : [[r * k, -w * .2], [0, -w * .2]]), null, 0x1a1a1b); b.add('metal', lathe(s > 0 ? [[r * k * .9, w * .34], [r * k, w * .47]] : [[r * k, -w * .47], [r * k * .9, -w * .34]]), null, rim);
      if (style === 'steel') { b.add('metal', lathe(s > 0 ? [[0, w * .36], [r * .24, w * .34], [r * .46, w * .28], [r * .58, w * .4]] : [[r * .58, -w * .4], [r * .46, -w * .28], [r * .24, -w * .34], [0, -w * .36]]), null, 0x9fa3a6); for (let i = 0; i < 8; i++) { const a = i * PI / 4; b.box('matte', s * w * .3, Math.cos(a) * r * .45, Math.sin(a) * r * .45, .03, r * .12, r * .16, 0x1e1e1f, { rx: a }); } }
      else { const n = style === 'multi' ? 10 : 5, sw = style === 'multi' ? .07 : .17; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; b.box('metal', s * w * .38, Math.cos(a) * r * k * .5, Math.sin(a) * r * k * .5, .03, r * k * .98, r * sw, rim, { rx: a }); } b.cyl('metal', s * w * .38, 0, 0, r * .16, .05, 0x8c9093, { rz: PI2 }); }
    }
    return wheelCache[key] = b.geos();
  };

  // a grid surface; fn(u, v) -> [x, y, z], flipped so that it faces `out`
  let lite = false; // low-detail build, for parked and distant cars
  const patch = (b, mat, fn, nu, nv, color, out) => {
    if (lite) { nu = Math.max(1, Math.round(nu * .45)); nv = Math.max(1, Math.round(nv * .4)); }
    const p = [], uv = [], idx = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(...fn(i / nu, j / nv)); uv.push(i / nu, j / nv); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, c = a + nu + 1; idx.push(a, a + 1, c, a + 1, c + 1, c); }
    let s = 0; for (let i = 0; i < idx.length; i += 3) { const q = k => new T.Vector3(p[idx[i + k] * 3], p[idx[i + k] * 3 + 1], p[idx[i + k] * 3 + 2]), A = q(0), N = q(1).sub(A).cross(q(2).sub(A)); s += N.x * out[0] + N.y * out[1] + N.z * out[2]; } if (s < 0) for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]];
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); b.add(mat, g, null, color);
  };
  RD.patch = patch;
  const interp = (t, x) => { for (let i = 0; i < t.length - 1; i++) if (x <= t[i + 1][0]) return lerp(t[i][1], t[i + 1][1], clamp((x - t[i][0]) / (t[i + 1][0] - t[i][0]), 0, 1)); return t[t.length - 1][1]; };

  RD.buildCar = cfg => { lite = !!cfg.lite; try { return build(cfg); } finally { lite = false; } };
  const build = cfg => {
    if (cfg.lite) cfg = { ...cfg, empty: 1 };
    const s = { ...SHAPES[cfg.shape], ...cfg.o }, [L, W, H, wb] = cfg.dim, F = { ...FACES[cfg.face || 'nineties'], ...s.faceO }, R = TAILS[cfg.tail || 'block'], b = new RD.Batch(); b.alias = RD.veh.LITE;
    const L2 = L / 2, wr = cfg.wr, gc = cfg.gc, X = new Set(cfg.x || []), old = cfg.era === 'old', low = cfg.shape === 'micro' || cfg.shape === 'pickup';
    const zA = L2 - s.A * L, zB = L2 - s.B * L, zC = L2 - s.C * L, zD = L2 - s.D * L, by = s.by * H, hy = s.hy * H, ny = s.ny * H, te = s.ty ? s.ty * H - .04 : s.bed ? s.bed * H : by, zF = L2 - (L - wb) * s.fo, zR = zF - wb, ra = wr + (X.has('clad') ? .085 : .06);
    const table = s.ty ? [[0, ny - .03], [.025, ny], [s.A, hy], [s.D, by], [s.D + .02, s.ty * H], [.985, s.ty * H], [1, te]] : s.bed ? [[0, ny - .03], [.025, ny], [s.A, hy], [s.D, by], [s.D + .012, s.bed * H], [1, s.bed * H]] : [[0, ny - .03], [.025, ny], [s.A, hy], [1, by]];
    const fz = z => (L2 - z) / L, ys = z => interp(table, fz(z)), crown = z => fz(z) < s.A ? s.crown * smooth(0, .06, fz(z)) : .02;
    const P = 2.6, zs = L * .24, planW = z => { const uf = clamp((z - (L2 - zs)) / zs, 0, 1), ur = clamp((-z - (L2 - zs)) / zs, 0, 1); return W / 2 * (1 - s.kF * Math.pow(uf, P) - s.kR * Math.pow(ur, P)); };
    const yB = lerp(gc, ny, .45), yBr = lerp(gc, te, .42);
    const shF = y => s.rakeF * Math.pow(clamp((y - yB) / (ny - yB), 0, 1.2), 1.6) + .05 * Math.pow(clamp((yB - y) / (yB - gc), 0, 1), 2), shR = y => s.rakeR * Math.pow(clamp((y - yBr) / (te - yBr), 0, 1.2), 1.6) + .05 * Math.pow(clamp((yBr - y) / (yBr - gc), 0, 1), 2);
    const shear = (y, z) => z - shF(y) * smooth(zF + ra * .6, L2, z) + shR(y) * smooth(zR - ra * .6, -L2, z);
    const archY = z => { let y = gc; for (const zc of [zF, zR]) { const d = Math.abs(z - zc); if (d < ra) y = Math.max(y, wr + Math.sqrt(ra * ra - d * d)); } return y; };
    const half = z => { const yb = archY(z), S = ys(z), m = lerp(gc, S, .52); return [[.95, yb], [.985, Math.max(yb, gc + .1)], [1, Math.max(yb + .004, m)], [.99, Math.max(yb + .01, S - .13)], [.955, Math.max(yb + .02, S - .035)], [.9, S], [.5, S + crown(z) * .8], [0, S + crown(z)]]; };
    const sideX = (z, y) => { const h = half(z), w = planW(z); for (let i = 0; i < 5; i++) if (y <= h[i + 1][1]) return w * lerp(h[i][0], h[i + 1][0], clamp((y - h[i][1]) / (h[i + 1][1] - h[i][1] || 1), 0, 1)); return w * .9; };
    // --- lower body: cross-sections nose to tail, with the wheel arches cut out
    const zset = new Set(); const NZ = lite ? 12 : 40, NA = lite ? 5 : 12; for (let i = 0; i <= NZ; i++) zset.add(L2 - L * i / NZ); for (const zc of [zF, zR]) { for (let k = 0; k <= NA; k++) zset.add(zc + Math.cos(k / NA * PI) * ra * .999); zset.add(zc + ra * 1.004); zset.add(zc - ra * 1.004); } for (const t of table) zset.add(L2 - t[0] * L);
    const zl = [...zset].filter(z => Math.abs(z) <= L2 + 1e-6).sort((a, c) => c - a).filter((z, i, a) => !i || a[i - 1] - z > .0015);
    const ring = z => { const w = planW(z), h = half(z).map(p => [p[0] * w, p[1], shear(p[1], z)]); return [...h, ...h.slice(0, -1).reverse().map(p => [-p[0], p[1], p[2]])]; };
    b.add('body', RD.loft(zl.map(ring), { closed: false, crease: .55 }), null, 0xffffff);
    const endCap = q => { const z = q * L2, h = half(z), w = planW(z); patch(b, 'body', (u, v) => { const j = v * 7, i = Math.min(6, Math.floor(j)), t = j - i, px = lerp(h[i][0], h[i + 1][0], t) * w, y = lerp(h[i][1], h[i + 1][1], t), x = (u * 2 - 1) * px; return [x, y, shear(y, z) + q * .05 * (1 - (u * 2 - 1) ** 2) * smooth(1, .8, v)]; }, 10, 14, 0xffffff, [0, 0, q]); }; endCap(1); endCap(-1);
    b.box('rough', 0, gc + .04, 0, W * .6, .1, L * .94, 0x101010); b.box('rough', 0, gc + .05, (zF + zR) / 2, W * .9, .08, wb - ra * 2.1, 0x141414);
    // wheel housings and arch lips
    for (const zc of [zF, zR]) for (const q of [-1, 1]) {
      const w = planW(zc); b.cyl('rough', q * (w - .34), wr + .02, zc, ra, .24, 0x0b0b0b, { rz: PI2, n: 18 }); patch(b, 'rough', (u, v) => [q * lerp(w * .97, w - .24, v), wr + Math.sin(u * PI) * ra, zc + Math.cos(u * PI) * ra], 14, 1, 0x0d0d0d, [0, -1, 0]);
      const lip = X.has('clad') ? .075 : old ? .018 : .026; patch(b, X.has('clad') ? 'matte' : 'body', (u, v) => { const r = ra + (v - .12) * lip * 1.2, y = wr + Math.sin(u * PI) * r, z = zc + Math.cos(u * PI) * r; return [q * (sideX(clamp(z, -L2, L2), Math.max(y, archY(z) + .02)) + .012 + .012 * (1 - v)), y, z]; }, 16, 2, X.has('clad') ? TRIM : 0xffffff, [q, 0, 0]);
    }
    // --- greenhouse
    const roofW = W / 2 * s.roof, baseW = z => planW(z) * .9, edgeY = f => H - .055 - .035 * Math.pow((f - .42) / .5, 2), rl = (f, t) => lerp(lerp(zA, zB, t), lerp(zD, zC, t), f);
    const side = (q, f, t) => { const z0 = rl(f, 0), z = rl(f, t), y = lerp(ys(z0) - .005, edgeY(f), t), x = lerp(baseW(z0), roofW, Math.pow(t, 1.15)); return [q * x, y, z]; };
    const black = old && X.has('blackpillar') ? 0 : 1, roofMat = s.roofCol !== undefined ? 'paint' : 'body', roofCol = s.roofCol ?? 0xffffff;
    for (const q of [-1, 1]) {
      const strip = (mat, f0, f1, t0, t1, col, o = 0) => patch(b, mat, (u, v) => { const p = side(q, lerp(f0, f1, u), lerp(t0, t1, v)); p[0] += q * o; return p; }, 5, 4, col, [q, .2, 0]);
      strip('tint', 0, 1, .04, .9, GLASS); strip(roofMat, 0, 1, .9, 1, roofCol, .004); strip(X.has('chrome') ? 'chrome' : 'matte', 0, 1, 0, .05, X.has('chrome') ? 0xc8ccd0 : TRIM, .006);
      let f = 0; s.win.forEach((w, i) => { strip(i && black && cfg.shape !== 'van' ? 'matte' : roofMat, f, w[0], .03, .92, i && black && cfg.shape !== 'van' ? TRIM : roofCol, .005); f = w[1]; }); strip(roofMat, f, 1, .03, .92, roofCol, .005);
      for (const [a, c, d] of [[zA, zB, 0], [zD, zC, 1]]) b.rod(roofMat, side(q, d, 0), side(q, d, 1), .028, roofCol, 6); b.rod(roofMat, side(q, 0, 1), side(q, 1, 1), .026, roofCol, 6);
      // door shut-lines, handles, mirror, sill
      const doorF = [s.win[0][0] - .02, s.win[0][1] + .02, ...(s.win[1] && cfg.shape !== 'coach' ? [s.win[1][1] + .01] : [])]; for (const df of doorF) { const z = rl(clamp(df, .02, .98), 0); if (cfg.shape === 'coach') break; const y0 = Math.max(gc + .16, archY(z) + .03), y1 = ys(z) - .04; if (y1 > y0) patch(b, 'matte', (u, v) => { const y = lerp(y0, y1, v); return [q * (sideX(z, y) + .004), y, z + (u - .5) * .012]; }, 1, 6, 0x2b2d2f, [q, 0, 0]); }
      s.win.slice(0, cfg.shape === 'coach' ? 1 : 2).forEach(w => { const z = rl(lerp(w[0], w[1], .9), 0), y = ys(z) - .15; b.box(X.has('chrome') ? 'chrome' : old ? 'matte' : 'body', q * (sideX(z, y) + .014), y, z, .025, .028, .16, X.has('chrome') ? 0xcfd3d6 : old ? TRIM : 0xffffff); });
      const ms = side(q, .07, .16); b.sph(old ? 'matte' : 'body', ms[0] + q * .1, ms[1] + .03, ms[2] - .02, .085, .065, .06, old ? TRIM : 0xffffff, 10); b.sph('chrome', ms[0] + q * .1, ms[1] + .03, ms[2] - .075, .068, .05, .014, 0x9aa6ad, 10); b.rod('matte', ms, [ms[0] + q * .1, ms[1], ms[2]], .02, TRIM, 5);
      if (X.has('strip')) patch(b, 'matte', (u, v) => { const z = lerp(zF - ra * 1.15, zR + ra * 1.15, u), y = gc + .34 + v * .05; return [q * (sideX(z, y) + .012), y, z]; }, 8, 1, TRIM, [q, 0, 0]);
      if (X.has('clad')) patch(b, 'matte', (u, v) => { const z = lerp(zF - ra * 1.12, zR + ra * 1.12, u), y = gc + .02 + v * .15; return [q * (sideX(z, y) + .012), y, z]; }, 8, 2, TRIM, [q, 0, 0]);
      if (X.has('steps')) b.box('matte', q * (W / 2 + .02), gc + .1, (zF + zR) / 2, .2, .05, wb - ra * 2.3, TRIM); if (X.has('rails')) { b.rod('chrome', [q * roofW * .86, H + .03, zB - .15], [q * roofW * .86, H + .02, zC + .2], .02, 0xb9bdc0, 6); }
      if (X.has('flaps')) b.box('rough', q * (W / 2 - .13), wr, zR - ra * .95, .22, .24, .02, 0x151515);
    }
    patch(b, roofMat, (u, v) => { const f = v, x = (u * 2 - 1), e = side(1, f, 1); return [x * e[0], e[1] + .055 * Math.pow(1 - x * x, .7), e[2] + (.05 * (1 - v) - .04 * v) * (1 - x * x)]; }, 10, 10, roofCol, [0, 1, 0]);
    const screen = (f, bow0, bow1, mat, col, o = 0, v0 = 0, v1 = 1) => patch(b, mat, (u, v) => { const t = lerp(v0, v1, v), p = side(1, f, t), x = u * 2 - 1; return [x * p[0], p[1] + (t * .05 + o) * Math.pow(1 - x * x, .7), p[2] + (lerp(bow0, bow1, t) + o * Math.sign(bow0)) * (1 - x * x) + o * Math.sign(bow0)]; }, 10, 5, col, [0, .3, f ? -1 : 1]);
    screen(0, .15, .05, 'tint', GLASS); screen(1, -.07, -.04, 'tint', GLASS); screen(0, .15, .05, 'matte', DARK, .006, 0, .05); if (X.has('band')) screen(0, .15, .05, 'matte', 0x0c0d0e, .006, .82, 1); if (X.has('ma')) { const p = side(1, 0, .9), q = side(1, 0, .8), tilt = Math.atan2(p[2] - q[2], p[1] - q[1]); b.quad('badge', 0, (p[1] + q[1]) / 2 + .035, (p[2] + q[2]) / 2 + .085, W * .52, .13, 0xe8e8e8, { rx: tilt, cell: RD.badgeCell('ماشاءاللہ') }); }
    for (const q of [-.3, .12]) b.rod('matte', [q * W, ys(zA) + .03, zA + .12], [q * W + .34, lerp(by, H, .28), lerp(zA, zB, .28) + .12], .009, 0x0c0c0c, 4);
    // --- cabin: dark floor at belt height, dashboard, seats, wheel, driver
    const deck = rl(.5, 0); patch(b, 'matte', (u, v) => { const z = lerp(zA - .03, zD + .03, v); return [(u * 2 - 1) * baseW(z) * .97, ys(z) + crown(z) + .004, z]; }, 1, 12, 0x17181a, [0, 1, 0]);
    const seatY = by - .06, rows = cfg.shape === 'van' || cfg.shape === 'mpv' || cfg.shape === 'coach' ? 3 : cfg.shape === 'micro' ? 1 : 2, first = cfg.shape === 'van' || cfg.shape === 'micro' || cfg.shape === 'coach' ? zA - .95 : zA - L * .22, gap = cfg.shape === 'coach' ? 1.1 : .88, scol = old ? 0x5b5348 : 0x33363a;
    for (let r = 0; r < rows; r++) { const z = first - r * gap; if (z < zC - .05) break; for (const q of [-1, 1]) { const sk = Math.min(1, (H - by - .1) / .64); b.box('matte', q * W * .22, seatY + .2 * sk, z - .2, W * .27, .5 * sk, .12, scol, { rx: -.16 }); b.box('matte', q * W * .22, seatY + .5 * sk, z - .26, W * .13, .16 * sk, .08, scol); } }
    b.box('matte', 0, by + .0, zA - .16, W * .74, .16, .3, 0x1c1e20); b.add('matte', G.tor(.17, .018, 16), M(-W * .22, by + .1, zA - .42, 1, 1, 1, -.5, 0, 0), 0x101010);
    const tall = H - by; if (!cfg.empty) b.add('skin', RD.posedPerson(cfg.driver ?? cfg.n % 9, 'drive'), M(-W * .22, by - .5 + Math.min(.12, (tall - .5) * .25), first, .93, .93, .93), 0xffffff); if (!cfg.empty && cfg.n % 3 === 0) b.add('skin', RD.posedPerson([11, 14, 4, 1, 12][cfg.n % 5], 'sit'), M(W * .22, by - .52, first, .9, .9, .9), 0xffffff);

    // --- face and tail, drawn onto the curved ends
    const face = (q, F, e) => {
      const end = q * L2, wEnd = planW(end), k = q > 0 ? s.kF : s.kR, lampMat = q > 0 ? 'head' : 'tail', lampCol = q > 0 ? 0xf1f3f0 : 0xa01010, sh = q > 0 ? shF : shR;
      const Z = (x, y, o) => { const ax = Math.abs(x); if (ax <= wEnd * .97) return q * (L2 - sh(y) + .05 * (1 - (x / wEnd) ** 2) * (y > e - .05 ? .6 : 1) + o); const u = Math.pow(clamp((1 - 2 * ax / W) / k, 0, 1), 1 / P); return q * (L2 - zs + zs * u - sh(y) * smooth(L2 - Math.abs(q > 0 ? zF : zR) - ra, L2, L2) + o); };
      const quad = (mat, col, xa, xb, ya0, ya1, yb0, yb1, o = .014, n = 6) => patch(b, mat, (u, v) => { const x = lerp(xa, xb, u) * W / 2, y = e + lerp(lerp(ya0, yb0, u), lerp(ya1, yb1, u), v); return [x, y, Z(x, y, o)]; }, n, 3, col, [0, 0, q]);
      const both = (mat, col, xa, xb, ...r) => { quad(mat, col, xa, xb, ...r); quad(mat, col, -xa, -xb, ...r); };
      // bumper
      const bh = F.bumpH || .46, yb = gc - e + .02, yt = lerp(gc, e, bh) - e; if (q > 0 ? F.bumper === 'black' : old && F !== TAILS.sweep && X.has('blackbumper')) quad('matte', 0x26282a, -.93, .93, yb, yt, yb, yt, .05, 14); else quad('body', 0xffffff, -.8, .8, lerp(yb, yt, .35), yt, lerp(yb, yt, .35), yt, .02, 14);
      quad('matte', TRIM, -.78, .78, yb, yb + .06, yb, yb + .06, .03, 12);
      if (F.panel) quad('matte', DARK, -F.panel[0], F.panel[0], F.panel[1], F.panel[2], F.panel[1], F.panel[2], .012, 12);
      if (F.slot) { quad('matte', DARK, -F.slot[0], F.slot[0], F.slot[1], F.slot[2], F.slot[1], F.slot[2], .03, 10); if (!old) for (const t of [.35, .7]) { const y = lerp(F.slot[1], F.slot[2], t); quad('matte', 0x3a3d40, -F.slot[0] * .94, F.slot[0] * .94, y - .008, y + .008, y - .008, y + .008, .036, 8); } }
      if (F.wedge) both('matte', DARK, F.wedge[0], F.wedge[1], F.wedge[2], lerp(F.wedge[2], F.wedge[3], .35), F.wedge[2] + .02, F.wedge[3], .03); if (F.skid) quad('metal', 0xa9adb0, -.42, .42, yb - .01, yb + .08, yb - .01, yb + .08, .05, 6);
      if (F.grille) {
        const [w, y0, y1, st, c] = F.grille, hex = st.startsWith('hex') || st === 'diamond', taper = hex ? .72 : 1; const row = (mat, col, y, h, o, ww = w) => quad(mat, col, -ww, ww, y - h, y + h, y - h, y + h, o, 8);
        if (c !== 'body') quad('matte', DARK, -w, w, y0, y1, y0, y1, .02, 8); if (hex) { quad('body', 0xffffff, -w, -w * taper, y0, y0 + .001, y0, lerp(y0, y1, .5), .022, 2); quad('body', 0xffffff, w, w * taper, y0, y0 + .001, y0, lerp(y0, y1, .5), .022, 2); }
        const n = { bars: 4, bars3: 3, bars3chrome: 3, hexbars: 5, hexchrome: 4, thin: 0, black: 0, wing: 1, mesh: 4, slots: 0, tiger: 0, diamond: 0 }[st] || 0, chrome = /chrome|bars3|wing/.test(st); for (let i = 0; i < n; i++) { const t = (i + .5) / n; row(chrome ? 'chrome' : 'metal', st === 'mesh' ? 0x555a5d : chrome ? 0xd9dde0 : 0x6b6f72, lerp(y0, y1, t), chrome ? (y1 - y0) * .075 : .006, .027); }
        if (st === 'mesh') for (let i = -9; i <= 9; i++) quad('matte', 0x3c3f41, i * w / 10 - .006, i * w / 10 + .006, y0, y1, y0, y1, .025, 1);
        if (st === 'diamond') for (let r = 0; r < 5; r++) for (let i = -5; i <= 5; i++) { const x = (i + (r % 2) * .5) * w / 6, y = lerp(y0, y1, (r + .5) / 5); quad('chrome', 0xb9bdc0, x - .03, x + .03, y - .012, y + .012, y - .012, y + .012, .027, 1); }
        if (st === 'slots') for (let i = -3; i <= 3; i++) quad('chrome', 0xb4b8bb, i * w / 4 - .02, i * w / 4 + .02, y0 + .02, y1 - .02, y0 + .02, y1 - .02, .027, 1); if (st === 'tiger') { row('chrome', 0xd9dde0, y1, .006, .028); row('chrome', 0xd9dde0, y0, .006, .028); for (const t of [-1, 1]) quad('body', 0xffffff, -.07, .07, t > 0 ? y1 - .03 : y0, t > 0 ? y1 : y0 + .03, t > 0 ? y1 - .03 : y0, t > 0 ? y1 : y0 + .03, .03, 2); }
        if (st === 'thin' || st === 'hexchrome' || st === 'bars3chrome') { row('chrome', 0xd9dde0, y1, .009, .028); row('chrome', 0xd9dde0, y0, .006, .028); for (const t of [-w, w]) quad('chrome', 0xd9dde0, t - .012, t + .012, y0, y1, y0, y1, .028, 1); }
        const my = e + lerp(y0, y1, .6); b.add('chrome', G.tor(.05, .011, 18), M(0, my, Z(0, my, .04), 1.15, .85, 1), 0xe4e8ea);
      }
      if (F.wing) quad('chrome', 0xdde1e4, -F.wing[0] * .55, F.wing[0] * .55, F.wing[1], F.wing[2], F.wing[1], F.wing[2], .03, 10); if (F.bar) quad(lampMat, q > 0 ? 0xffffff : 0xc01818, -F.bar[0], F.bar[0], F.bar[1], F.bar[2], F.bar[1], F.bar[2], .02, 14); if (F.slim) both('head', 0xffffff, F.slim[0], F.slim[1], F.slim[2], F.slim[2] + .025, F.slim[2], F.slim[3], .02);
      if (F.round) for (const t of [-1, 1]) { const x = t * F.round[0] * W / 2, y = e + F.round[1]; b.sph('chrome', x, y, Z(x, y, -.01), F.round[2] + .015, F.round[2] + .015, .06, 0xb0b4b7, 14); b.sph(lampMat, x, y, Z(x, y, .012), F.round[2], F.round[2], .06, lampCol, 14); }
      for (const key of ['lamp', 'lamp2', 'lamp3']) if (F[key]) {
        const [xa, xb, a0, a1, c0, c1] = F[key], m = .008; both('matte', 0x1a1c1e, xa - .012, xb + .008, a0 - m, a1 + m, c0 - m, c1 + m, .012); const inset = q > 0 ? .012 : .004; both(lampMat, lampCol, xa + .01, xb, a0 + inset, a1 - inset, c0 + inset, c1 - inset, .019);
        if (q > 0 && !F.clear) for (const t of F.angel ? [.3, .68] : [.45]) for (const g of [-1, 1]) { const x = g * lerp(xa, xb, t) * W / 2, y = e + (lerp(a0, c0, t) + lerp(a1, c1, t)) / 2, r = Math.min(.06, (lerp(a1, c1, t) - lerp(a0, c0, t)) * .4); b.sph('matte', x, y, Z(x, y, .012), r * 1.25, r * 1.25, .015, 0x26292c, 10); b.sph('head', x, y, Z(x, y, .02), r, r, .02, 0xffffff, 10); if (F.angel) b.add('head', G.tor(r * 1.2, .008, 16), M(x, y, Z(x, y, .035)), 0xffffff); }
        if (q > 0 && F.drl) both('head', 0xffffff, xa, xb, a0, a0 + .012, c0, c0 + .012, .026);
        if (q < 0 && key === 'lamp') both('head', 0xd9d4cc, lerp(xa, xb, .12), lerp(xa, xb, .4), a0 + .015, lerp(a0, a1, .4), c0 + .015, lerp(c0, c1, .4), .024);
        if (key === 'lamp') { const ia = lerp(xa, xb, q > 0 ? .82 : .5); for (const t of [1, -1]) quad(t > 0 ? 'amberL' : 'amberR', 0xe07a14, t * ia, t * xb, lerp(a0, c0, .8) + .012, lerp(a0, c0, .8) + (q > 0 ? .045 : .06), c0 + .012, c0 + (q > 0 ? .045 : .06), .027, 2); }
      }
      if (!F.lamp) for (const t of [1, -1]) quad(t > 0 ? 'amberL' : 'amberR', 0xe07a14, t * .84, t * .95, -.3, -.25, -.3, -.25, .02, 2);
      if (F.corner) for (const t of [1, -1]) quad(t > 0 ? 'amberL' : 'amberR', 0xe08a24, t * (F.lamp[1] + .012), t * Math.min(.985, F.lamp[1] + .12), F.lamp[4], F.lamp[5], F.lamp[4] + .01, F.lamp[5] - .01, .02, 3); if (F.amberStrip) for (const t of [1, -1]) quad(t > 0 ? 'amberL' : 'amberR', 0xe08a24, t * .55, t * .85, -.27, -.22, -.27, -.22, .035, 4);
      if (F.fogStrip) both('head', 0xe8e6dc, .58, .78, yt - .13, yt - .07, yt - .13, yt - .07, .058, 2); if (F.fog) for (const t of [-1, 1]) { const x = t * Math.min(F.fog[0], .7) * W / 2, y = e + F.fog[1]; b.sph('matte', x, y, Z(x, y, .012), .085, .065, .03, DARK, 10); b.sph('head', x, y, Z(x, y, .03), .045, .045, .03, 0xf6f4e8, 10); }
      if (F.guard) { quad('chrome', 0xc9cdd0, -.36, .36, .01, .028, .01, .028, .02, 8); }
      if (F.chrome) quad('chrome', 0xd5d9dc, -.4, .4, -.1, -.075, -.1, -.075, .024, 6); if (F.mid) quad('tail', 0x7a1010, -.44, .44, -.17, -.09, -.17, -.09, .018, 8);
      const py = e + (q > 0 ? Math.max(yb + .16, yt - .16) : F.bar ? -.28 : Math.max(yt - .02, yb + .3)); b.quad('plate', 0, py, Z(0, py, .06), .4, .15, 0xffffff, { ry: q > 0 ? 0 : PI, cell: RD.plateCell(cfg.plate) });
    };
    face(1, F, ny); face(-1, R, te);
    if (cfg.badge) { const y = te - .075, z = -L2 + shR(y) - .075; b.quad('badge', W * .21, y - .1, z - .0, .34, .06, 0xe3e6e8, { ry: PI, cell: RD.badgeCell(cfg.badge) }); b.quad('badge', -W * .21, y - .1, z, .3, .052, 0xe3e6e8, { ry: PI, cell: RD.badgeCell(cfg.make) }); }
    b.box('tail', 0, H - .09, zC - .03, .22, .025, .02, 0x8a1010); b.cyl('metal', W * .28, gc + .02, -L2 + .02, .03, .16, 0x777b7e, { rx: PI2 });

    // --- extras
    const ctx = { b, L, W, H, L2, by, ny, te, gc, wr, zA, zB, zC, zD, zF, zR, ys, sideX, planW, roofW, patch, side };
    if (X.has('spare')) { b.cyl('rough', 0, te - .1, -L2 - .12, wr * .95, .2, 0x151515, { rx: PI2, n: 20 }); b.cyl('body', 0, te - .1, -L2 - .2, wr * .72, .06, 0xffffff, { rx: PI2, n: 20 }); }
    if (X.has('spoiler')) b.box('body', 0, H - .05, zC - .12, roofW * 1.8, .035, .24, 0xffffff); if (X.has('lip')) b.box('body', 0, te + .05, -L2 + .12, W * .68, .03, .14, 0xffffff); if (X.has('sun')) patch(b, 'matte', (u, v) => [(u - .5) * roofW * 1.1, H + .006, lerp(zB - .12, zB - .8, v)], 1, 1, 0x0c0d0f, [0, 1, 0]);
    if (X.has('scoop')) { b.box('body', 0, hy + .055, zA + .45, .56, .07, .5, 0xffffff, { rx: .06 }); b.box('matte', 0, hy + .06, zA + .705, .48, .045, .02, DARK); } if (X.has('guard')) b.box('matte', 0, ny + .05, L2 - .12, W * .74, .05, .05, 0x1a1c1e, { rx: .6 });
    if (X.has('rack')) { for (const z of [zB - .1, zC + .15]) b.rod('matte', [-roofW * .9, H + .08, z], [roofW * .9, H + .08, z], .02, 0x222222, 6); for (const q of [-1, 0, 1]) b.rod('metal', [q * roofW * .85, H + .12, zB - .02], [q * roofW * .85, H + .12, zC + .05], .018, 0x8d9194, 6); b.add('metal', RD.loft([-1, -.6, .6, 1].map(t => RD.ellipseRing(0, H + .2 + 0, 0, 1, 1, 10).map(p => [p[0] * .42 * (Math.abs(t) === 1 ? .7 : 1), H + .2 + p[2] * .1, (zB + zC) / 2 + t * .55])), { capA: true, capB: true }), null, 0xa7abae); }
    if (X.has('snork')) { b.rod('matte', [-W * .47, hy, zA + .2], [-W * .4, H + .04, zB], .035, 0x17181a, 8); b.box('matte', -W * .4, H + .07, zB + .03, .1, .12, .12, 0x17181a); } if (X.has('mirrorwing')) b.rod('metal', [W * .3, H, zB - .3], [W * .34, H + .5, zB - .75], .006, 0x222222, 4);
    if (low) { const bw = W / 2 * .86, y = te, z0 = zD - .06, z1 = -L2 + .08; patch(b, 'matte', (u, v) => [(u * 2 - 1) * bw, y + .012, lerp(z0, z1, v)], 1, 2, 0x191a1c, [0, 1, 0]); const wall = cfg.shape === 'micro' ? .34 : .1; for (const q of [-1, 1]) b.box('body', q * (bw + .03), y + wall / 2 - .02, (z0 + z1) / 2, .05, wall, z0 - z1, 0xffffff); b.box('body', 0, y + wall / 2 - .02, z1, bw * 2 + .1, wall, .05, 0xffffff); if (cfg.shape === 'micro') b.box('body', 0, y + .3, z0, bw * 2, .7, .04, 0xffffff); ctx.bedY = y; ctx.bed0 = z0; ctx.bed1 = z1; ctx.bedW = bw; }
    if (X.has('rollbar')) { const z = zD - .25; for (const q of [-1, 1]) b.add('chrome', RD.tube([[q * W * .36, by, z - .4, .03], [q * W * .34, H - .12, z, .03], [q * W * .28, H - .06, z, .03]], 8), null, 0xd2d6d9); b.rod('chrome', [-W * .28, H - .06, z], [W * .28, H - .06, z], .03, 0xd2d6d9); }
    if (cfg.extra) cfg.extra(ctx);
    // road dust along the sills, heavier on old cars
    const geos = b.geos(), k = old ? .5 : .22; for (const g of geos) if (g.mat === 'body') { const C = g.geo.attributes.color, Y = g.geo.attributes.position; for (let i = 0; i < C.count; i++) { const t = k * smooth(gc + .5, gc, Y.getY(i)); C.setXYZ(i, lerp(C.getX(i), .5, t), lerp(C.getY(i), .42, t), lerp(C.getZ(i), .31, t)); } }
    const tw = cfg.tw || (wr > .34 ? .23 : .18); return { s: { name: cfg.name, L, W, wr, cols: cfg.colors, wb }, geos, wg: () => RD.carWheel(wr, tw, cfg.wheel), at: [zF, zR].flatMap(z => [1, -1].map(q => [q * (planW(z) - tw / 2 - .025), wr, z])), steer: 2 };
  };
}
