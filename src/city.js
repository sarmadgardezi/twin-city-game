// Buildings, landmarks, vegetation, street furniture, terrain and static collision.
'use strict';
{
  const { T, M } = RD; const R = RD.rng(20260), pick = a => a[R() * a.length | 0], rr = (a, b) => a + (b - a) * R();

  // ---- static collision ----
  const CS = 24, hash = new Map();
  const put = (o, x0, z0, x1, z1) => { for (let a = Math.floor(x0 / CS); a <= Math.floor(x1 / CS); a++) for (let b = Math.floor(z0 / CS); b <= Math.floor(z1 / CS); b++) { const k = a * 8192 + b; hash.has(k) || hash.set(k, []); hash.get(k).push(o); } };
  RD.addCircle = (x, z, r, soft) => put({ x, z, r, soft }, x - r, z - r, x + r, z + r);
  RD.addBox = (x, z, hw, hd, ry) => { const e = Math.hypot(hw, hd); put({ x, z, hw, hd, c: Math.cos(ry), s: Math.sin(ry) }, x - e, z - e, x + e, z + e); };
  // Push a circle out of static geometry. Returns [nx,nz,depth] or null.
  RD.hitStatic = (x, z, r) => {
    let best = null;
    for (const o of hash.get(Math.floor(x / CS) * 8192 + Math.floor(z / CS)) || []) {
      const dx = x - o.x, dz = z - o.z; let nx, nz, dep;
      if (o.r !== undefined) { const d = Math.hypot(dx, dz) || 1e-4; dep = o.r + r - d; nx = dx / d; nz = dz / d; }
      else {
        const lx = dx * o.c - dz * o.s, lz = dx * o.s + dz * o.c, qx = RD.clamp(lx, -o.hw, o.hw), qz = RD.clamp(lz, -o.hd, o.hd); let ex = lx - qx, ez = lz - qz, d = Math.hypot(ex, ez);
        if (d < 1e-4) { const px = o.hw - Math.abs(lx), pz = o.hd - Math.abs(lz); if (px < pz) { ex = Math.sign(lx); ez = 0; dep = px + r; } else { ex = 0; ez = Math.sign(lz); dep = pz + r; } } else { dep = r - d; ex /= d; ez /= d; }
        nx = ex * o.c + ez * o.s; nz = -ex * o.s + ez * o.c;
      }
      if (dep > 0 && (!best || dep > best[2])) best = [nx, nz, dep];
    }
    return best;
  };

  RD.buildCity = async (scene, step) => {
    const B = new RD.Batch(200), far = []; RD.chunks = [];
    const spots = RD.spots = { seats: [], stand: [], vendors: [], parked: [], animals: [] };
    const W = { wuv: .28 };
    const placed = []; // [x,z,r]
    const free = (x, z, r) => placed.every(p => Math.hypot(p[0] - x, p[1] - z) > p[2] + r);
    let shopN = 0;

    // ---- local-space building pieces (front faces +z at z=0) ----
    const DIRTY = [0xd8c39c, 0xc8b493, 0xdccfae, 0xbcc4b0, 0xe0bd92, 0xb8b2a6, 0xd9ab90, 0x9fb8b4]; let dirty = false;
    const WALLS = [0xe9dfc8, 0xd9c7a3, 0xcfc9bd, 0xe6d0bd, 0xb9b4ab, 0xd8ddd6, 0xc9a98a, 0xefe9dc];
    const FR = 0x2d3133, WFR = 0xe8e6df;
    const windowAt = (x, y, z, w, h, dark) => { B.box('concrete', x, y, z, w + .2, h + .2, .12, dark ? FR : WFR); B.quad('glass', x, y, z + .075, w, h, 0x9fb4bd); B.box('concrete', x, y, z + .07, .05, h, .05, dark ? FR : WFR); B.box('concrete', x, y - h / 2 - .14, z + .1, w + .35, .08, .3, 0xb5b0a6); };
    const ac = (x, y, z) => { B.box('concrete', x, y, z + .28, .85, .6, .42, 0xd9d9d3); B.cyl('concrete', x - .12, y, z + .5, .22, .03, 0x4a4d4f, { rx: Math.PI / 2, n: 10 }); };
    const tank = (x, y, z) => { const c = pick([0x1d4f91, 0x1a1a1a, 0x2b6cb0]); B.box('concrete', x, y + .3, z, 1.3, .6, 1.3, 0xa8a39a); B.cyl('matte', x, y + 1.35, z, .7, 1.5, c); B.cyl('matte', x, y + 2.2, z, .25, .25, c); };
    const balcony = (x, y, z, w) => { B.box('concrete', x, y, z + .6, w, .16, 1.2, 0xcfcabf); B.box('metal', x, y + .95, z + 1.15, w, .06, .06, 0x3a3d3f); for (let i = -w / 2; i <= w / 2 + .01; i += w / Math.round(w / .4)) B.box('metal', x + i, y + .5, z + 1.15, .035, .9, .035, 0x3a3d3f); for (const s of [-1, 1]) B.box('metal', x + s * w / 2, y + .95, z + .6, .05, .06, 1.1, 0x3a3d3f); };
    const signboard = (cell, x, y, z, w, h, o = {}) => { B.box('metal', x, y, z, w + .12, h + .12, .16, 0x44484a, o); const s = Math.sin(o.ry || 0), c = Math.cos(o.ry || 0); B.quad('sign', x + s * .1, y, z + c * .1, w, h, 0xffffff, { cell, ry: o.ry || 0 }); };
    const awning = (x, y, z, w) => { const a = pick([0xa3201e, 0x1d6b3c, 0xd08a1c, 0x1f4f8a]); const n = Math.round(w / .5); for (let i = 0; i < n; i++) B.box('vinyl', x - w / 2 + (i + .5) * w / n, y, z + .75, w / n, .05, 1.6, i % 2 ? 0xf2ecdc : a, { rx: .32 }); };

    const commercial = (w, floors, depth) => {
      const fh = 3.5, H = floors * fh + .6, wall = pick(dirty ? DIRTY : WALLS), brick = R() < (dirty ? .3 : .18), wm = brick ? 'brick' : 'wall', bays = Math.max(2, Math.round(w / 4.4)), bw = w / bays;
      B.box(wm, 0, H / 2 + 1.9, -depth / 2 - .6, w, H - 3.8 + .2, depth - 1.2, brick ? 0xd9b8a4 : wall, W); // upper volume
      B.box(wm, 0, 1.95, -depth / 2 - 1.2, w, 3.9, depth - 2.4, wall, W);
      for (let i = 0; i <= bays; i++) B.box('wall', -w / 2 + i * bw + (i === 0 ? .2 : i === bays ? -.2 : 0), 1.9, -.75, .4, 3.8, .85, 0xbab2a2, W);
      B.box('concrete', 0, 3.85, -.55, w, .35, 1.8, 0xb7b1a5);
      for (let i = 0; i < bays; i++) {
        const x = -w / 2 + (i + .5) * bw, si = (shopN++ * 7 + (R() * 3 | 0)) % RD.SHOPS.length, s = RD.SHOPS[si], kind = R() < .1 ? 5 : { food: 0, store: R() < .5 ? 1 : 7, cloth: 2, fruit: 3, work: 4 }[s[4]], k2 = kind !== 5 && kind !== 0 && kind !== 3 && R() < .3 ? 6 : kind;
        B.quad('shop', x, 1.62, -1.1, bw - .4, 3.2, 0xffffff, { cell: RD.shopCell(k2) });
        B.box('paving', x, .12, -.6, bw, .24, 1.4, 0xcfc8ba, { wuv: .9 });
        signboard(RD.signCell(si), x, 4.35, .42, bw - .15, 1.05);
        if (R() < .4) awning(x, 3.35, .3, bw - .3);
        if (s[4] === 'food' && R() < .6) spots.stand.push(wp(x, 2.4));
        if (s[4] === 'fruit') { B.box('rough', x, .55, .6, bw - 1, .7, 1, 0x6e4f2c); for (let f = 0; f < 5; f++) for (let q = 0; q < 8; q++) B.sph('matte', x - bw / 2 + .9 + f * (bw - 1.8) / 4 + rr(-.16, .16), .98 + rr(0, .12), .6 + rr(-.35, .35), .09, .09, .09, [0xd9480f, 0xe0b000, 0x3c8a2a, 0xb01c1c, 0xd98e04][f], 6); }
      }
      for (let f = 1; f < floors; f++) {
        const y = 4.4 + (f - 1) * fh + 2.1; if (f > 0) B.box('concrete', 0, y + 1.7, -.5, w + .1, .22, .5, 0xd7d1c4);
        const bal = R() < .4;
        for (let i = 0; i < bays; i++) { const x = -w / 2 + (i + .5) * bw; windowAt(x, y + .1, -.6, bw * .55, 1.7, R() < .5); if (bal && i % 2 === 0) balcony(x, y - 1.2, -.6, bw * .8); else if (R() < .45) ac(x + bw * .12, y - 1.1, -.6); }
        for (const s of [-1, 1]) for (let q = 0; q < 2; q++) { B.box('concrete', s * w / 2, y, -4 - q * 5, .12, 1.7, 1.5, FR); B.box('glass', s * (w / 2 + .02), y, -4 - q * 5, .12, 1.5, 1.3, 0x8fa3ab); }
      }
      const top = H + .65; B.box(wm, 0, top, -.75, w, 1.1, .25, wall, W); B.box(wm, 0, top, -depth + .1, w, 1.1, .25, wall, W); for (const s of [-1, 1]) B.box(wm, s * (w / 2 - .12), top, -depth / 2, .25, 1.1, depth - 1.5, wall, W);
      tank(rr(-w / 3, w / 3), top - .5, -depth * .5); if (R() < .6) tank(rr(-w / 3, w / 3), top - .5, -depth * .75);
      B.box('wall', rr(-w / 4, w / 4), top + 1, -depth * .75, 3.4, 2.8, 3.2, wall, W);
      if (R() < .35) { const x = rr(-w / 5, w / 5); for (const s of [-1, 1]) B.box('metal', x + s * 2.4, top + 1.2, -1.2, .12, 2.6, .12, 0x555); signboard(RD.signCell(R() * RD.SHOPS.length | 0), x, top + 2.1, -1, 6.2, 1.25); }
    };
    const tower = (w, floors, depth) => {
      const fh = 3.6, H = floors * fh + 4.5, g = pick([0x7e98a6, 0x8aa39b, 0x9aa7b5, 0xb09a82]), st = pick([0xd9d4c8, 0xa7a49d, 0xc9b79c]);
      B.box('glass', 0, 2.2, -depth / 2 - 1, w - 1.2, 4.4, depth - 2, 0x8ba0a8); B.box('glass', 0, H / 2 + 2.2, -depth / 2, w - .3, H - 4.4, depth - .3, g);
      for (let f = 0; f <= floors; f++) B.box('concrete', 0, 4.5 + f * fh, -depth / 2, w + .1, f % 2 ? .5 : 1.1, depth + .1, st);
      const n = Math.round(w / 2.6); for (let i = 0; i <= n; i++) B.box('concrete', -w / 2 + i * w / n, H / 2, -.05, i === 0 || i === n ? 1 : .22, H, .35, st);
      for (const s of [-1, 1]) for (let i = 0; i <= 4; i++) B.box('concrete', s * w / 2, H / 2, -i * depth / 4, .3, H, .3, st);
      B.box('concrete', 0, H + .5, -depth / 2, w * .6, 3, depth * .5, st); B.rod('metal', [0, H + 2, -depth / 2], [0, H + 11, -depth / 2], .1, 0x888888);
      const c = [RD.boardCell(3), RD.signCell(20), RD.signCell(19)][R() * 3 | 0]; signboard(c, 0, 5, .35, Math.min(9, w * .6), 1.7); B.box('concrete', 0, 4.2, 1.2, w * .4, .25, 3, 0x888880); for (const s of [-1, 1]) B.cyl('metal', s * w * .18, 2.1, 2.4, .16, 4.2, 0xcccccc);
    };
    const house = (w, depth) => {
      const wall = pick([0xf0e8d8, 0xe2d3b5, 0xdedbd2, 0xd2b48c, 0xf4f0e6]), bw = w - 3, z0 = -6; const brick = R() < .3;
      B.box('wall', 0, 1.8, z0 - 5, bw, 3.6, 10, wall, W); B.box(brick ? 'brick' : 'wall', -bw * .1, 5.4, z0 - 5.4, bw * .8, 3.6, 9, brick ? 0xd8b7a0 : wall, W);
      B.box('concrete', 0, 3.65, z0 - 4.6, bw + .8, .28, 11.2, 0xcac3b4); B.box('concrete', -bw * .1, 7.3, z0 - 5.2, bw * .8 + .9, .3, 10.2, 0xc4bcab);
      windowAt(-bw * .28, 1.9, z0, 2.4, 1.6, true); windowAt(-bw * .3, 5.5, z0 - .9, 2, 1.6, true); windowAt(bw * .08, 5.5, z0 - .9, 2, 1.6, true); balcony(-bw * .1, 3.75, z0 - .9, bw * .75);
      B.box('rough', bw * .05, 1.25, z0 + .06, 1.2, 2.5, .1, 0x5d3a1c); B.box('concrete', bw * .28, 3.5, z0 + 2, bw * .42, .25, 4.2, 0xd5cdbd); for (const s of [.1, .46]) B.cyl('wall', bw * s, 1.75, z0 + 3.8, .22, 3.5, 0xefe9dd);
      tank(-bw * .2, 7.4, z0 - 7); ac(bw * .3, 2.6, z0);
      B.box('wall', -w * .2 - .2, .95, -.2, w * .6 - .4, 1.9, .25, wall, W); B.box('wall', w / 2 - .5, .95, -.2, 1, 1.9, .25, wall, W); B.box('concrete', -w * .2 - .2, 1.95, -.2, w * .6 - .2, .12, .45, 0xb8a98c);
      for (const s of [-1, 1]) B.box('wall', s * w / 2, .95, -7, .2, 1.9, 14, wall, W);
      B.box('metal', w * .27, 1, -.2, w * .3, 2, .1, pick([0x1f3b2d, 0x3b2a1f, 0x22303d])); for (let i = 0; i < 6; i++) B.box('metal', w * .13 + i * w * .055, 1, -.12, .06, 1.9, .06, 0xb59a4e);
      for (const x of [w * .11, w * .43]) { B.box('brick', x, 1.2, -.2, .55, 2.4, .55, 0xffffff, W); B.sph('head', x, 2.6, -.2, .2, .2, .2, 0xfff6dd); }
    };
    // world position from local building coords
    let cur; const wp = (x, z) => { const v = new T.Vector3(x, 0, z).applyMatrix4(cur); return { x: v.x, z: v.z, ry: cur.ry }; };
    const at = (x, y, z, ry) => { cur = M(x, y, z, 1, 1, 1, 0, ry, 0); cur.ry = ry; B.base = cur; };
    const reset = () => { B.base = new T.Matrix4(); };

    // ---- frontage placement ----
    const zone = (x, z, road, side) => {
      if (road.id === 8) return z < 425 ? 'tower' : z < 575 ? 'none' : 'shop'; if (road.id === 9) return z > 600 && Math.abs(x) < 330 ? 'shop' : 'none'; if (road.pindi) return 'shop';
      if (road.id === 2) return 'tower'; if (road.id === 0) return side < 0 ? 'house' : 'none'; // set below for direction
      if (road.id === 6 || road.id === 7) return z < 0 ? 'shop' : (road.id === 6 ? 'house' : 'shop');
      if (road.id === 1) return z < 0 || x < 0 ? 'shop' : 'house';
      if (road.id === 4) return z > 180 ? 'tower' : z < -330 ? 'none' : 'shop';
      return Math.abs(x) > 560 ? 'none' : z > 0 ? 'shop' : 'house';
    };
    RD.frontages = [];
    for (const road of RD.roads) for (const side of [1, -1]) {
      for (let i = 2; i < road.pts.length - 2;) {
        const p = road.pts[i], t = road.tan[i], lx = t[1] * side, lz = -t[0] * side; // outward
        let k = zone(p[0] + lx * 20, p[1] + lz * 20, road, road.id === 0 ? (lz < 0 ? 1 : -1) : side);
        if (Math.abs(p[0]) > 640 || p[1] > 440 && !road.pindi) k = 'none'; dirty = road.pindi;
        if (k === 'none') { i += 2; continue; }
        const w = k === 'tower' ? rr(20, 30) : k === 'house' ? rr(15, 19) : dirty ? pick([8.8, 8.8, 13.2]) : pick([13.2, 17.6, 17.6, 22]), depth = k === 'tower' ? 20 : k === 'house' ? 20 : dirty ? 11 : 14, set = road.main ? (k === 'shop' ? 11 : 9) : dirty ? 3.7 : 4.4;
        const off = road.half + set, cx = p[0] + lx * (off + depth / 2), cz = p[1] + lz * (off + depth / 2), rad = Math.hypot(w, depth) / 2 * .86;
        let ok = free(cx, cz, rad * .93);
        if (ok) for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) { const x = cx + t[0] * a * w / 2 + lx * b * depth / 2, z = cz + t[1] * a * w / 2 + lz * b * depth / 2; if (Math.hypot(x, z) < 42 || RD.nearRoads(x, z).some(n => n.ad < n.road.half + (n.road.main ? 5.5 : 3.5))) ok = false; }
        if (!ok) { i += 1; continue; }
        const ry = Math.atan2(-lx, -lz), fx = p[0] + lx * off, fz = p[1] + lz * off; at(fx, .1, fz, ry);
        if (k === 'shop') {
          commercial(w, 2 + (R() * 3 | 0), depth); B.box('paving', 0, -.02, set / 2 - 1.4, w, .12, set - 2.8, 0xd6d0c4, { wuv: .55 }); RD.frontages.push({ x: fx, z: fz, ry, w, set, main: road.main });
          if (road.main) { for (let q = -w / 2 + 2; q < w / 2 - 1; q += 3) if (R() < .5) spots.parked.push(wp(q, 5.4)); if (R() < .5) dhaba(rr(-w / 4, w / 4), 2.2); }
          else if (R() < (dirty ? .75 : .4)) { const s = wp(rr(-3, 3), 1.6); if (dirty && R() < .22) s.kind = 'beg'; spots.stand.push(s); }
        } else if (k === 'tower') { tower(w, 5 + (R() * 9 | 0), depth); B.box('paving', 0, -.02, set / 2 - 1.4, w, .12, set - 2.8, 0xcfcac0, { wuv: .55 }); }
        else house(w, depth);
        const c = wp(0, -depth / 2 - (k === 'house' ? 0 : .5)); RD.addBox(c.x, c.z, w / 2, depth / 2 - (k === 'house' ? 0 : .5), ry); placed.push([cx, cz, rad * .93]); reset();
        i += Math.max(1, Math.round((w + (k === 'shop' ? .6 : 3)) / 4) - 1);
      }
      await step('Building ' + road.name);
    }
    function dhaba(x, z) { // tables, chairs, tea counter (local space)
      for (const dx of [-1.6, 1.6]) {
        B.cyl('matte', x + dx, .74, z, .5, .05, 0xb5171f, { n: 14 }); B.cyl('metal', x + dx, .37, z, .04, .72, 0x555555);
        for (const [cx, cz, r] of [[.85, 0, -Math.PI / 2], [-.85, 0, Math.PI / 2]]) { B.box('matte', x + dx + cx, .44, z + cz, .42, .05, .42, 0x1c5fa8); B.box('matte', x + dx + cx * 1.22, .74, z + cz, .05, .55, .42, 0x1c5fa8); for (const a of [-.18, .18]) for (const b of [-.18, .18]) B.box('metal', x + dx + cx + a, .22, z + cz + b, .03, .44, .03, 0x333333); if (R() < .75) { const s = wp(x + dx + cx, z + cz); s.ry += r; spots.seats.push(s); } }
        B.cyl('metal', x + dx + .1, .82, z + .1, .035, .09, 0xdfe7ea); 
      }
      B.box('rough', x + 4.2, .5, z - .6, 1.6, 1, .7, 0x7a5a34); B.cyl('metal', x + 4, 1.2, z - .6, .22, .4, 0xc9ccce); B.sph('metal', x + 4, 1.45, z - .6, .16, .1, .16, 0xc9ccce); spots.vendors.push(wp(x + 4.2, z - 1.4));
    }

    // ---- petrol station on 7th Avenue & bus stops & roundabout monument ----
    at(526, 0, -205, Math.PI / 2 ); // faces east toward 7th avenue
    if (true) { const c = wp(0, -10); placed.push([c.x, c.z, 16]); for (const p of [-5, 5]) { for (const q of [-4, 4]) { B.cyl('metal', p, 2.6, -6 + q, .22, 5.2, 0xeeeeee); const a = wp(p, -6 + q); RD.addCircle(a.x, a.z, .4); } B.box('concrete', p, .1, -6, 1.4, .25, 6, 0xbbbbbb); for (const q of [-1.6, 1.6]) { B.box('paint', p, 1, -6 + q, .7, 1.7, .5, 0x0a7a4b); B.box('concrete', p, 1.35, -6 + q + .27, .5, .5, .02, 0x111111); } const a = wp(p, -6); RD.addCircle(a.x, a.z, 1.2); }
      B.box('paint', 0, 5.6, -6, 18, 1, 12, 0x0a7a4b); B.box('paint', 0, 5.6, -6, 18.1, .25, 12.1, 0xffe14d); signboard(RD.boardCell(7), 0, 5.6, .1, 6, .95); B.box('paving', 0, .03, -6, 24, .1, 16, 0xb5b2aa, { wuv: .55 }); B.box('wall', 0, 2, -17, 14, 4, 5, 0xf1ede2, W); B.quad('shop', -3, 1.6, -14.45, 5, 3, 0xffffff, { cell: RD.shopCell(6) }); B.quad('shop', 3, 1.6, -14.45, 5, 3, 0xffffff, { cell: RD.shopCell(1) }); signboard(RD.signCell(4), 0, 3.6, -14.4, 6, .8); const s = wp(0, -17); RD.addBox(s.x, s.z, 7, 2.5, cur.ry); B.box('metal', 11, 4, 1.5, .3, 8, .3, 0x777777); signboard(RD.boardCell(7), 11, 8, 1.6, 4.5, 1.3); }
    for (const [x, z, ry] of [[-120, 14, Math.PI], [160, -14, 0], [-13.8, 180, Math.PI / 2], [14, -190, -Math.PI / 2], [210, 336, 0], [-400, 336, 0], [-180, -380, 0]]) {
      at(x, .15, z, ry); const back = -1.2;
      for (const s of [-2.3, 2.3]) { B.box('metal', s, 1.3, back, .1, 2.6, .1, 0x555b5e); B.box('metal', s, 1.3, .4, .1, 2.6, .1, 0x555b5e); } B.box('paint', 0, 2.65, -.3, 5.4, .12, 2.4, 0xb01e28); B.quad('screen', 0, 1.5, back, 4.6, 1.8, 0xffffff); B.box('rough', 0, .5, back + .4, 4, .08, .45, 0x6d4c2b); signboard(RD.boardCell(8), 0, 2.95, .85, 4.4, .6);
      for (let i = -1; i <= 1; i += 2) { const s = wp(i * 1.2, back + .45); spots.seats.push(s); } spots.stand.push(wp(2.6, .9)); const c = wp(0, back); RD.addBox(c.x, c.z, 2.5, .2, ry); placed.push([x, z, 4]); reset();
    }
    reset(); dirty = false; // monument
    B.cyl('wall', 0, .7, 0, 4.2, 1, 0xe8e2d4, { n: 32 }); B.cyl('rough', 0, 1.23, 0, 3.9, .1, 0x2a5b2a, { n: 32 }); for (let i = 0; i < 46; i++) { const a = i / 46 * 6.28; B.sph('matte', Math.cos(a) * 3.5, 1.35, Math.sin(a) * 3.5, .2, .16, .2, [0xd6336c, 0xf2b705, 0xffffff, 0xc81d25][i % 4], 6); }
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78, rings = []; for (let k = 0; k <= 8; k++) { const t = k / 8, w = 1.5 * Math.sin(Math.PI * (t * .82 + .14)), o = .5 + 1.9 * t * t; rings.push([[-w, 1 + t * 6.5, o], [0, 1 + t * 6.5, o + .5], [w, 1 + t * 6.5, o], [0, 1 + t * 6.5, o + .2]]); } B.add('wall', RD.loft(rings, { crease: .5 }), M(0, 0, 0, 1, 1, 1, 0, a, 0), 0xe9d9c9, W); }
    B.cyl('metal', 0, 12, 0, .16, 22, 0xe6e6e6); RD.addCircle(0, 0, RD.CIRCLE.island - 6);

    // ---- signal poles, lights, boards ----
    RD.signalLamps = [];
    for (const j of RD.junctions) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { // approach from direction d, traffic moving -d; left kerb
      const lx = -dz, lz = dx; const x = j.x + dx * 11.5 + lx * 10.4, z = j.z + dz * 11.5 + lz * 10.4; const ry = Math.atan2(dx, dz);
      at(x, 0, z, ry); B.cyl('metal', 0, 2.9, 0, .1, 5.8, 0x3e4447); B.box('metal', 2.2, 5.7, 0, 4.6, .12, .12, 0x3e4447); for (const [bx, by] of [[0, 3.4], [4.1, 5.4]]) { B.box('matte', bx, by, .12, .42, 1.25, .3, 0x16181a); ['r', 'y', 'g'].forEach((c, n) => { const m = new T.Mesh(RD.G.sph(8), null); m.scale.set(.27, .27, .16); m.position.set(bx, by + .38 - n * .38, .3).applyMatrix4(cur); m.rotation.y = ry; m.userData = { c, ns: !!dz }; RD.signalLamps.push(m); scene.add(m); }); } RD.addCircle(x, z, .25); reset();
    }
    const lampMat = { off: new T.MeshBasicMaterial({ color: 0x1d1d1d }), r: new T.MeshBasicMaterial({ color: 0xff2a1a }), y: new T.MeshBasicMaterial({ color: 0xffb400 }), g: new T.MeshBasicMaterial({ color: 0x1dff6a }) };
    RD.updateSignals = t => { for (const m of RD.signalLamps) m.material = RD.signalState(t, m.userData.ns) === m.userData.c ? lampMat[m.userData.c] : lampMat.off; };
    RD.updateSignals(0);
    const gantry = (x, z, ry, cells) => { at(x, 0, z, ry); for (const s of [-4.6, 4.6]) B.cyl('metal', s, 3.2, 0, .13, 6.4, 0x777d80); cells.forEach((c, n) => signboard(RD.boardCell(c), 0, 6.4 - n * 1.75, .1, 8.4, 1.62)); for (const s of [-4.6, 4.6]) { const p = wp(s, 0); RD.addCircle(p.x, p.z, .25); } reset(); };
    gantry(-5.4 - 9, 120, 0, [0, 4]); gantry(-14, -70, 0, [4, 5]); gantry(14, -240, Math.PI, [3, 11]); gantry(120, -14.6, -Math.PI / 2 + Math.PI, [1, 6]); gantry(-120, 14.6, -Math.PI / 2, [2, 11]); gantry(-340, 364.5, -Math.PI / 2, [3, 11]); gantry(330, -391, Math.PI / 2, [4, 5]); gantry(584, 150, 0, [2, 5]); gantry(-604, -150, Math.PI, [10, 6]);
    // road ends
    for (const [x, z, ry] of [[-686, -350, 0], [686, -350, 1], [-686, 0, 0], [686, 0, 1], [-686, 350, 0], [686, 350, 1], [-550, -446, 2], [550, -446, 2], [-550, 632, 3], [550, 632, 3], [-582, 600, 0], [582, 600, 1], [0, -516, 2]]) {
      const a = [Math.PI / 2, -Math.PI / 2, 0, Math.PI][ry]; at(x, 0, z, a); for (let i = -4; i <= 4; i++) { B.box('concrete', i * 2.3, .45, 0, 2.2, .9, .5, i % 2 ? 0xe8e2d0 : 0xd9a51f); B.box('concrete', i * 2.3, .12, 0, 2.2, .24, .9, 0xbdb7a8); } signboard(RD.boardCell(9), 0, 1.7, .1, 5, 1); RD.addBox(x, z, 11, .5, a); reset();
    }
    await step('Raja Bazaar, Rawalpindi'); RD.dressPindi({ B, R, rr, pick, at, wp, reset, signboard, gantry, tank, spots, placed, free, scene });
    await step('Faisal Mosque');

    // ---- Faisal Mosque ----
    { at(0, 0, -640, 0); const Wt = 0xf3f1ea, S = 33, top = 40;
      B.box('concrete', 0, 1.2, 0, 150, 2.4, 110, 0xd9d4c8); B.box('concrete', 0, .7, 60, 60, 1.4, 12, 0xd0cbc0); B.box('paving', 0, 2.45, 0, 148, .1, 108, 0xe9e5da, { wuv: .1 });
      const g = (pts) => { const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(pts.flat(), 3)); ge.setAttribute('uv', new T.Float32BufferAttribute(pts.flatMap(() => [0, 0]), 2)); ge.computeVertexNormals(); return ge; };
      for (let i = 0; i < 4; i++) { const m = M(0, 2.4, -8, 1, 1, 1, 0, i * Math.PI / 2, 0);
        // 8-sided folded shell: each side = two leaning triangles meeting at a raised ridge
        const A = [-S, 3, S], C = [S, 3, S], Ri = [0, top, 0], P = [0, 17, S * .86], Ml = [-S * .5, top * .56, S * .5], Mr = [S * .5, top * .56, S * .5];
        B.add('concrete', g([A, P, Ml, Ml, P, Ri, C, Mr, P, Mr, Ri, P]), m, Wt); B.add('glass', g([A, C, P]), m, 0x6f8790);
        for (const [a, b] of [[A, P], [C, P], [P, Ri]]) { const B0 = B.base; B.base = cur.clone().multiply(m); B.rod('concrete', a, b, .7, Wt, 6); B.base = B0; }
        // Minaret
        const mx = [1, -1, -1, 1][i] * (S + 9), mz = [1, 1, -1, -1][i] * (S + 9) - 8; B.add('concrete', RD.loft([[4, 0], [3.2, 22], [2.6, 48], [2.4, 56]].map(([r, y]) => RD.ellipseRing(0, y, 0, r, r, 8)), { crease: .4 }), M(mx, 2.4, mz), Wt); B.add('concrete', RD.loft([[3.2, 56], [3.2, 58.5], [2.5, 59], [.12, 88]].map(([r, y]) => RD.ellipseRing(0, y, 0, r, r, 8)), { crease: .4, capA: true }), M(mx, 2.4, mz), Wt); B.sph('metal', mx, 91, mz, .6, .6, .6, 0xd9b54a); }
      B.sph('metal', 0, top + 4, -8, .9, .9, .9, 0xd9b54a); B.rod('metal', [0, top, -8], [0, top + 9, -8], .18, 0xd9b54a); reset(); }
    // ---- Centaurus-inspired towers ----
    [[392, 0], [420, 24], [452, 4]].forEach(([x, dz], i) => { const H = 92, z = 415 + dz, rings = []; for (let k = 0; k <= 20; k++) { const t = k / 20, w = 13 - 4.5 * t * t, d = 8 * (1 - t * t * .55); rings.push(RD.ellipseRing(0, t * H, -t * t * 3, w, d, 20)); } B.add('glass', RD.loft(rings, { capB: true, crease: .6 }), M(x, 6, z, 1, 1, 1, 0, (i - 1) * .5, 0), 0x7fa3bd); for (let k = 1; k < 26; k++) { const t = k / 26, w = 13 - 4.5 * t * t + .12, d = 8 * (1 - t * t * .55) + .12; B.add('concrete', RD.loft([RD.ellipseRing(0, 0, 0, w, d, 20), RD.ellipseRing(0, .5, 0, w, d, 20)], {}), M(x, 6 + t * H, z, 1, 1, 1, 0, (i - 1) * .5, 0).multiply(M(0, 0, -t * t * 3)), 0xdfe4e6); } RD.addCircle(x, z, 13); });
    B.box('concrete', 422, 3.2, 418, 95, 6.4, 50, 0xd8d5cd); B.box('glass', 422, 3.4, 392.9, 80, 4, .4, 0x8aa0aa);

    // ---- street lights, poles + wires ----
    const inst = {}; const add = (n, m) => (inst[n] = inst[n] || []).push(m);
    for (const r of RD.roads) {
      for (let i = 3; i < r.pts.length - 3; i += 8) { const [x, z] = r.pts[i], t = r.tan[i]; if (r.main && !RD.insideOther(r, x, z, 6)) { add('lamp', M(x, .15, z, 1, 1, 1, 0, Math.atan2(t[0], t[1]), 0)); RD.addCircle(x, z, .18); } }
      let prev = null; for (let i = 2; i < r.pts.length - 2; i += 9) { const t = r.tan[i], o = -(r.half + 2.1), x = r.pts[i][0] + t[1] * o, z = r.pts[i][1] - t[0] * o; if (r.id === 2 || r.id === 4 || RD.insideOther(r, x, z, 2) || RD.spots.parked.some(p => Math.hypot(p.x - x, p.z - z) < 1)) { prev = null; continue; } add('pole', M(x, 0, z, 1, 1, 1, 0, Math.atan2(t[0], t[1]), 0)); RD.addCircle(x, z, .22); if (prev) for (const [dy, dx] of [[7.6, -.8], [7.6, 0], [7.6, .8], [6.6, 0]]) { const P = k => k === 0 ? prev : [x, z, t]; const a = P(0), b = P(1); for (let s = 0; s < 5; s++) { const f = q => [RD.lerp(a[0] + a[2][1] * dx, b[0] + b[2][1] * dx, q), dy - 1.1 * 4 * q * (1 - q) * .5, RD.lerp(a[1] - a[2][0] * dx, b[1] - b[2][0] * dx, q)]; B.rod('matte', f(s / 5), f((s + 1) / 5), .018, 0x151515, 3); } } prev = [x, z, t]; }
    }
    await step('Planting trees');
    // ---- trees ----
    const okTree = (x, z, pad) => !RD.nearRoads(x, z).some(n => n.ad < n.road.half + pad) && Math.hypot(x, z) > 36 && free(x, z, 1.5) && !RD.frontages.some(f => { const dx = x - f.x, dz = z - f.z, lx = dx * Math.cos(f.ry) - dz * Math.sin(f.ry), lz = dx * Math.sin(f.ry) + dz * Math.cos(f.ry); return Math.abs(lx) < f.w / 2 && lz > -2 && lz < f.set - 4.5; });
    const tree = (x, z, s) => { add('tree' + (R() * 3 | 0), M(x, -.05, z, s, s * rr(.9, 1.15), s, 0, R() * 6.28, 0)); if (Math.abs(x) < 720 && Math.abs(z) < 540) RD.addCircle(x, z, .32 * s); };
    for (const r of RD.roads) for (const s of [1, -1]) for (let i = 2; i < r.pts.length - 2; i += 3) { if (R() < (r.pindi ? .72 : .3)) continue; if (r.pindi && !r.main) continue; const t = r.tan[i], o = s * (r.half + (r.main ? rr(3.9, 4.8) : 3.4)), x = r.pts[i][0] + t[1] * o, z = r.pts[i][1] - t[0] * o; if (okTree(x, z, 3.1)) tree(x, z, rr(.75, 1.15)); }
    for (let i = 0; i < 1500; i++) { const x = rr(-760, 760), z = rr(-600, 560); if (z < 545 && okTree(x, z, 12) && !(Math.abs(x) < 90 && z < -560) && !(Math.abs(x - 422) < 60 && Math.abs(z - 418) < 45) && Math.hypot(x - 516, z + 205) > 24) if (free(x, z, 4)) { tree(x, z, rr(.8, 1.5)); } }
    for (let i = 0; i < 700; i++) { const x = rr(-900, 900), z = rr(-860, -455); if (!(Math.abs(x) < 95 && z > -720)) if (okTree(x, z, 8)) tree(x, z, rr(.9, 1.6)); }
    for (const r of RD.roads) if (r.main) for (let i = 1; i < r.pts.length - 1; i++) for (const f of [0, .5]) { const x = RD.lerp(r.pts[i][0], r.pts[i + 1][0], f), z = RD.lerp(r.pts[i][1], r.pts[i + 1][1], f); if (!RD.insideOther(r, x, z, 6) && R() < .75) add('shrub', M(x + rr(-.4, .4), .15, z + rr(-.4, .4), rr(.6, 1.1), rr(.5, 1), rr(.6, 1.1), 0, R() * 6, 0)); }
    for (let a = 0; a < 6.28; a += .22) add('shrub', M(Math.cos(a) * 10.3, .2, Math.sin(a) * 10.3, 1.1, .9, 1.1, 0, a, 0));

    const treeGeo = (seed, h, rad, n, leafKey) => {
      const q = RD.rng(seed), t = new RD.Batch(), l = new RD.Batch(), clumps = [[0, h, 0, rad]];
      t.add('bark', RD.tube([[0, 0, 0, .3], [.05, h * .3, .04, .2], [-.05, h * .65, 0, .15], [0, h, 0, .07]], 7), null, 0xffffff);
      for (let i = 0; i < 5; i++) { const a = i * 1.257 + q(), r = rad * (.55 + q() * .4), y = h * (.72 + q() * .35), x = Math.cos(a) * r, z = Math.sin(a) * r; t.add('bark', RD.tube([[0, h * .5, 0, .1], [x * .5, RD.lerp(h * .5, y, .6), z * .5, .07], [x, y, z, .03]], 5), null, 0xffffff); clumps.push([x, y, z, rad * (.6 + q() * .25)]); }
      const cy = h;
      for (let i = 0; i < n; i++) { const c = clumps[i % clumps.length], a = q() * 6.28, u = q() * 2 - 1, r = c[3] * (.35 + .6 * Math.cbrt(q())), s = Math.sqrt(1 - u * u); const x = c[0] + Math.cos(a) * s * r, y = c[1] + u * r * .75, z = c[2] + Math.sin(a) * s * r, sz = 1.5 + q() * .9; const sh = .62 + .38 * RD.clamp((y - cy + rad) / (rad * 2), 0, 1); l.quad('L', x, y, z, sz, sz, new T.Color(sh, sh, sh), { rx: q() * 3, ry: q() * 6, rz: q() * 6 }); }
      const lg = l.geos()[0].geo, P = lg.attributes.position, N = lg.attributes.normal; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i) - cy + rad * .5, z = P.getZ(i), d = Math.hypot(x, y, z) || 1; N.setXYZ(i, x / d, y / d, z / d); }
      const merged = t.geos()[0].geo; return [[merged, 'bark'], [lg, leafKey]];
    };
    const shr = () => { const l = new RD.Batch(), q = RD.rng(4); for (let i = 0; i < 12; i++) l.quad('L', (q() - .5) * .7, .25 + q() * .45, (q() - .5) * .7, .85, .85, 0xdddddd, { rx: q() * 3, ry: q() * 6 }); const g = l.geos()[0].geo, P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) { const v = new T.Vector3(P.getX(i), P.getY(i) + .2, P.getZ(i)).normalize(); N.setXYZ(i, v.x, v.y, v.z); } return [[g, 'leafB']]; };
    const lampG = () => { const b = new RD.Batch(); b.add('metal', RD.tube([[0, 0, 0, .13], [0, 4, 0, .1], [0, 8.2, 0, .07]], 8), null, 0x8b9194); for (const s of [1, -1]) { b.rod('metal', [0, 8.1, 0], [s * 2.2, 8.7, 0], .045, 0x8b9194, 6); b.box('head', s * 2.5, 8.7, 0, .9, .12, .32, 0xf4f1e6); } return b.geos().map(g => [g.geo, g.mat]); };
    const poleG = () => { const b = new RD.Batch(); b.add('concrete', RD.tube([[0, 0, 0, .2], [0, 8.2, 0, .12]], 8), null, 0x9b968c); b.box('metal', 0, 7.5, 0, 2, .1, .1, 0x555555); for (const x of [-.8, 0, .8]) b.cyl('matte', x, 7.6, 0, .05, .16, 0x7a3c22); return b.geos().map(g => [g.geo, g.mat]); };
    const defs = { tree0: treeGeo(1, 4.2, 2.1, 85, 'leafA'), tree1: treeGeo(2, 5.4, 2.4, 100, 'leafB'), tree2: treeGeo(3, 3.6, 1.8, 70, 'leafC'), shrub: shr(), lamp: lampG(), pole: poleG() };
    for (const n in inst) { const chunks = new Map(); for (const m of inst[n]) { const k = Math.floor(m.elements[12] / 160) + ',' + Math.floor(m.elements[14] / 160); chunks.has(k) || chunks.set(k, []); chunks.get(k).push(m); }
      for (const list of chunks.values()) for (const [g, mat] of defs[n]) { const im = new T.InstancedMesh(g, RD.mats[mat], list.length); list.forEach((m, i) => im.setMatrixAt(i, m)); im.castShadow = n !== 'shrub'; im.receiveShadow = !mat.startsWith('leaf'); im.computeBoundingSphere(); im.userData.far = n === 'shrub' ? .35 : n.startsWith('tree') ? 1.2 : .7; scene.add(im); RD.chunks.push(im); } }
    await step('Assembling city');
    for (const m of B.build(scene, {})) { m.userData.far = m.material === RD.mats.glass || m.material === RD.mats.concrete || m.material === RD.mats.metal || m.geometry.boundingSphere.center.z < -560 ? 9 : 1.3; if (m.geometry.boundingSphere.center.z > 560) m.userData.far = .8; RD.chunks.push(m); }

    // ---- ground and Margalla Hills ----
    const gp = new T.PlaneGeometry(2400, 2700, 60, 66); gp.rotateX(-Math.PI / 2); gp.translate(0, 0, 350); { const P = gp.attributes.position, U = gp.attributes.uv, c = []; const N = RD.noise; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); U.setXY(i, x * .18, z * .18); const n = N(x * .02, z * .02) * .3 + N(x * .006, z * .006) * .3; c.push(.92 + n * .5, .92 + n * .15, .72 + n * .2); } gp.setAttribute('color', new T.Float32BufferAttribute(c, 3)); }
    const gmat = RD.mats.grass.clone(); gmat.polygonOffset = true; gmat.polygonOffsetFactor = 3; gmat.polygonOffsetUnits = 6; const gm = new T.Mesh(gp, gmat); gm.position.y = -.06; gm.receiveShadow = true; scene.add(gm);
    const hg = new T.PlaneGeometry(6400, 2600, 220, 100); hg.rotateX(-Math.PI / 2); hg.translate(0, 0, -2080);
    { const P = hg.attributes.position, U = hg.attributes.uv, c = [], N = RD.noise; const ridge = (x, z) => { let a = 1, f = 1, s = 0, w = 1; for (let o = 0; o < 6; o++) { const n = o < 2 ? .5 + .5 * N(x * f, z * f) : 1 - Math.abs(N(x * f, z * f)); s += n * a * w; w = RD.clamp(n * 1.3, .2, 1); a *= o < 2 ? .5 : .42; f *= 2.1; } return s; };
      for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), d = RD.smooth(-800, -1750, z); const back = 1 - .55 * RD.smooth(-2500, -3380, z); const side = 1 - .4 * RD.smooth(1400, 3200, Math.abs(x)); const h = d * back * side * (40 + 235 * ridge(x * .0017 + 3, z * .0019)) - 6 * (1 - d); P.setY(i, h - 1); U.setXY(i, x * .022, z * .022); const g = .5 + .5 * N(x * .01, z * .01), k = .42 + .34 * g + h / 1800; c.push(k * .72, k * .95, k * .5); } hg.setAttribute('color', new T.Float32BufferAttribute(c, 3)); hg.computeVertexNormals(); }
    const hills = new T.Mesh(hg, RD.mats.hill); hills.receiveShadow = false; scene.add(hills);

    // flag
    const fg = new T.PlaneGeometry(4.8, 3.2, 16, 4); fg.translate(2.4, 0, 0); const fm = new T.Mesh(fg, new T.MeshStandardMaterial({ map: RD.tex.flag, side: T.DoubleSide, roughness: .8 })); fm.position.set(.15, 21.2, 0); fm.castShadow = true; scene.add(fm); RD.flag = fm; const base = fg.attributes.position.clone();
    RD.updateFlag = t => { const P = fg.attributes.position; for (let i = 0; i < P.count; i++) { const x = base.getX(i); P.setZ(i, Math.sin(x * 1.5 - t * 5) * .12 * x); P.setY(i, base.getY(i) + Math.sin(x * 1.1 - t * 4) * .04 * x); } P.needsUpdate = true; fg.computeVertexNormals(); };
  };

  // 2D value-gradient noise (-1..1)
  const pr = Array.from({ length: 512 }, (_, i) => i & 255); { const q = RD.rng(99); for (let i = 255; i > 0; i--) { const j = q() * (i + 1) | 0; [pr[i], pr[j]] = [pr[j], pr[i]]; } for (let i = 0; i < 256; i++) pr[i + 256] = pr[i]; }
  RD.noise = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, f = t => t * t * t * (t * (t * 6 - 15) + 10), g = (h, a, b) => { const t = h / 256 * 6.2832; return Math.cos(t) * a + Math.sin(t) * b; }, xi = X & 255, yi = Y & 255, a = pr[pr[xi] + yi], b = pr[pr[xi + 1] + yi], c = pr[pr[xi] + yi + 1], d = pr[pr[xi + 1] + yi + 1], U = f(u), V = f(v); return 1.4 * RD.lerp(RD.lerp(g(a, u, v), g(b, u - 1, v), U), RD.lerp(g(c, u, v - 1), g(d, u - 1, v - 1), U), V); };
}
