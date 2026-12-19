// Rawalpindi street dressing: carts, garbage, potholes, wires, banners, animals, back-street houses.
'use strict';
{
  const { T, M } = RD, PI = Math.PI;
  RD.dressPindi = ({ B, R, rr, pick, at, wp, reset, signboard, gantry, tank, spots, placed, free, scene }) => {
    const roads = RD.roads.filter(r => r.pindi && r.name !== 'IJP Road'), bazaars = roads.filter(r => !r.main);
    // a point beside road r: side +1 = left of travel direction, o = distance from the kerb line (negative = on the road)
    const beside = (r, i, side, o) => { const [x, z] = r.pts[i], t = r.tan[i], d = side * (r.half + o); return { x: x + t[1] * d, z: z - t[0] * d, ry: Math.atan2(-t[1] * side, t[0] * side) }; };
    const each = (list, gap, chance, f, from = 560) => { for (const r of list) for (const side of [1, -1]) for (let i = 3; i < r.pts.length - 3; i += gap) { if (r.pts[i][1] < from || R() > chance) continue; f(r, Math.min(r.pts.length - 4, i + (R() * gap | 0)), side); } };
    const clearOf = (r, p, pad) => !RD.insideOther(r, p.x, p.z, pad);

    // bare dusty ground under the old city
    const dust = RD.mats.dirt.clone(); dust.color.setRGB(1.35, 1.32, 1.3); dust.polygonOffset = true; dust.polygonOffsetFactor = 2; const gg = new T.PlaneGeometry(760, 400); gg.rotateX(-PI / 2); gg.translate(0, 0, 752); { const P = gg.attributes.position, U = gg.attributes.uv, c = []; for (let i = 0; i < P.count; i++) { U.setXY(i, P.getX(i) * .16, P.getZ(i) * .16); c.push(1, 1, 1); } gg.setAttribute('color', new T.Float32BufferAttribute(c, 3)); } const gm = new T.Mesh(gg, dust); gm.position.y = -.035; gm.receiveShadow = true; scene.add(gm);

    // signs and the bazaar gates
    gantry(14.5, 500, PI, [12, 15]); gantry(-14.5, 545, 0, [0, 11]); gantry(14.5, 640, PI, [14, 13]);
    for (const [x, z, ry, board] of [[19, 700, -PI / 2, 13], [-19, 700, PI / 2, 13], [19, 800, -PI / 2, 17], [-19, 800, PI / 2, 17]]) {
      at(x, 0, z, ry); for (const s of [-5.6, 5.6]) { B.box('wall', s, 3, 0, 1, 6, 1, 0xd9c29a, { wuv: .28 }); B.box('concrete', s, 6.2, 0, 1.3, .4, 1.3, 0x7a1020); B.sph('wall', s, 6.8, 0, .55, .7, .55, 0x0b6b3a, 12); const c = wp(s, 0); RD.addBox(c.x, c.z, .5, .5, ry); }
      B.box('wall', 0, 6.4, 0, 10.4, 1.9, .5, 0xe8d8b4, { wuv: .28 }); signboard(RD.boardCell(board), 0, 6.4, .3, 8.4, 1.6); signboard(RD.boardCell(board), 0, 6.4, -.3, 8.4, 1.6, { ry: PI }); for (let i = -4; i <= 4; i++) B.sph('wall', i * 1.2, 7.5, 0, .22, .4, .22, 0x7a1020, 8); reset();
    }

    // hawkers' carts pushed out onto the road edge
    const rehri = (r, i, side) => {
      const p = beside(r, i, side, r.main ? 1.2 : -.15); if (!clearOf(r, p, 7) || !free(p.x, p.z, 1)) return; at(p.x, 0, p.z, p.ry); const kind = R() * 4 | 0, cols = [[0xd9480f, 0xe88a1a], [0xb01c1c, 0xd63b2a], [0x3c8a2a, 0x6aa83a], [0xe0b000, 0xf2d24a]][kind], pc = pick([0x1c5fa8, 0x8c1a1a, 0x0b6b3a]);
      B.box('rough', 0, .82, 0, 1.0, .08, 1.7, 0x7a5228); B.box('matte', 0, .72, 0, 1.04, .14, 1.74, pc); for (const s of [-.4, .4]) for (const q of [-.65, .65]) { B.box('rough', s, .42, q, .06, .6, .06, 0x5a3417); B.add('matte', RD.G.tor(.2, .04, 14), M(s * 1.15, .24, q, 1, 1, 1, 0, PI / 2, 0), 0x151515); } for (let a = 0; a < 4; a++) for (let c = 0; c < 7; c++) B.sph('matte', -.36 + a * .24, .94 + (a % 3 ? .09 : 0), -.68 + c * .23, .1, .1, .1, pick(cols), 6); if (R() < .6) { B.rod('metal', [.4, .8, -.7], [.4, 2.1, -.7], .02, 0x888888, 5); B.rod('metal', [.4, .8, .7], [.4, 2.1, .7], .02, 0x888888, 5); B.box('vinyl', .1, 2.12, 0, 1.5, .03, 2, pick([0x2a6fbf, 0xd1902a, 0x3d8a4f]), { rz: -.12 }); }
      const v = wp(side > 0 ? .95 : .95, 0); v.ry = p.ry - PI / 2; spots.vendors.push({ ...wp(-.95, 0), ry: p.ry + PI / 2 }); RD.addCircle(p.x, p.z, .85); reset();
    };
    each(bazaars, 5, .62, rehri); each(roads.filter(r => r.main), 5, .6, rehri);

    // parked motorbikes and rickshaws in ragged rows
    each(bazaars, 6, .5, (r, i, side) => { const n = 2 + (R() * 3 | 0); for (let k = 0; k < n; k++) { const p = beside(r, i, side, .55 + R() * .3), t = r.tan[i], x = p.x + t[0] * k * .95, z = p.z + t[1] * k * .95; if (!clearOf(r, { x, z }, 6) || !free(x, z, .6)) continue; spots.parked.push({ x, z, ry: p.ry + .9 + rr(-.2, .2), k: R() < .6 ? 'parked70' : 'parked125' }); } });

    // garbage heaps
    each(roads, 8, .4, (r, i, side) => { const p = beside(r, i, side, rr(.2, 1.6)); if (!clearOf(r, p, 3)) return; for (let k = 0; k < 16; k++) { const a = R() * 6.28, d = Math.sqrt(R()) * 1.1, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d, y = .2 + (1 - d) * .2; if (k < 6) B.sph('rough', x, y, z, rr(.15, .32), rr(.12, .24), rr(.15, .32), pick([0x1b1b1d, 0x24262b, 0x2d4a7a, 0xd8d4c8]), 6); else B.box('matte', x, y, z, rr(.06, .3), rr(.03, .16), rr(.06, .3), pick([0xc94f3a, 0xe9e2cf, 0x5d8a4a, 0x9a7a4a, 0x3d7fb8, 0xe6c34a]), { rx: R() * 3, ry: R() * 3 }); } B.quad('stain', p.x, .19, p.z, 3.2, 3.2, 0x3a2f20, { rx: -PI / 2 }); });

    // potholes, puddles, oil stains and drifting dust on the tarmac
    each(roads, 5, .55, (r, i, side) => {
      const p = beside(r, i, side, -rr(1, r.half - 1.6)); const k = R(), w = rr(1.1, 2.1);
      if (k < .45) { B.quad('stain', p.x, .012, p.z, w * 1.5, w * 1.3, 0x17130f, { rx: -PI / 2 }); B.quad('stain', p.x + .1, .014, p.z, w * .9, w * .8, 0x0d0a08, { rx: -PI / 2 }); RD.potholes.push({ x: p.x, z: p.z, r: w * .42 }); }
      else if (k < .65) { B.add('glass', new T.CircleGeometry(1, 18), M(p.x, .013, p.z, w * .8, w * .5, 1, -PI / 2, R() * 3, 0), 0x6b6256); B.quad('stain', p.x, .011, p.z, w * 2.4, w * 1.8, 0x2b241a, { rx: -PI / 2 }); }
      else B.quad('stain', p.x, .012, p.z, w * 2.6, w * 2.2, k < .85 ? 0x574a38 : 0x1d1a17, { rx: -PI / 2 });
    });
    each(roads, 3, .8, (r, i, side) => { const p = beside(r, i, side, -rr(0, 1)); B.quad('stain', p.x, .016, p.z, rr(2, 4), rr(2, 4), 0x5c4e3a, { rx: -PI / 2 }); });

    // tangled wires strung across the bazaar, cloth banners, strings of bunting
    for (const r of bazaars) for (let i = 6; i < r.pts.length - 6; i += 4) {
      const a = beside(r, i, 1, 3.4), j = Math.min(r.pts.length - 5, i + (R() * 5 | 0)), b = beside(r, j, -1, 3.4); if (!clearOf(r, a, 3) || !clearOf(r, b, 3)) continue; const ya = rr(5.2, 8), yb = rr(5.2, 8), sag = rr(.4, 1.2), P = (q, o) => [RD.lerp(a.x, b.x, q) + o, RD.lerp(ya, yb, q) - sag * 4 * q * (1 - q), RD.lerp(a.z, b.z, q) + o];
      const bunting = R() < .28; for (let w = 0; w < (bunting ? 1 : 3); w++) for (let s = 0; s < 6; s++) B.rod('matte', P(s / 6, w * .12), P((s + 1) / 6, w * .12), .016, 0x141414, 3); if (bunting) for (let s = 1; s < 22; s++) { const q = P(s / 22, 0); B.box('vinyl', q[0], q[1] - .16, q[2], .22, .3, .01, [0x0b6b3a, 0xf4f4ee, 0xd1182b, 0xf5c518][s % 4], { ry: Math.atan2(b.x - a.x, b.z - a.z) + PI / 2 }); }
      if (R() < .16) { const t = r.tan[i], ry = Math.atan2(t[0], t[1]), [x, z] = r.pts[i]; for (const f of [0, PI]) B.quad('sign', x + Math.sin(ry + f) * .02, 5.3, z + Math.cos(ry + f) * .02, 6.4, 1.05, 0xffffff, { cell: pick([RD.boardCell(19), RD.signCell(3), RD.signCell(23)]), ry: ry + f }); for (const s of [1, -1]) { const e = beside(r, i, s, 3.4); B.rod('matte', [x + t[1] * s * 3.2, 5.8, z - t[0] * s * 3.2], [e.x, 6.2, e.z], .012, 0x222222, 3); } }
    }

    // cows, goats, dogs and tethered donkeys
    each(roads, 11, .55, (r, i, side) => { const k = pick(['cow', 'cow', 'buffalo', 'goat', 'goat2', 'dog', 'donkey', 'goat']), n = k.startsWith('goat') ? 3 : 1; for (let q = 0; q < n; q++) { const p = beside(r, i, side, r.main ? rr(1.5, 3.5) : rr(.4, 1.6)); p.x += rr(-1, 1); p.z += rr(-1, 1); if (!clearOf(r, p, 4) || !free(p.x, p.z, 1)) continue; spots.animals.push({ x: p.x, z: p.z, ry: R() * 6.28, k: q === 1 && k === 'goat' ? 'goat2' : k }); RD.addCircle(p.x, p.z, k === 'dog' || n > 1 ? .3 : .65); } });

    // charpais (rope beds) outside the tea stalls
    each(roads.filter(r => r.main), 9, .5, (r, i, side) => { const p = beside(r, i, side, 4.6); if (!clearOf(r, p, 6) || !free(p.x, p.z, 1.6)) return; at(p.x, .1, p.z, p.ry); B.box('rough', 0, .45, 0, 1, .05, 1.9, 0xc9b182); for (const s of [-.5, .5]) { B.rod('matte', [s, .45, -.95], [s, .45, .95], .045, 0x6a3d1a, 6); for (const q of [-.95, .95]) B.cyl('matte', s, .3, q, .05, .6, 0x8c1a1a); } for (const q of [-.4, .4]) if (R() < .8) spots.seats.push({ ...wp(.2, q), ry: p.ry + PI / 2 }); RD.addBox(p.x, p.z, .55, 1, p.ry); reset(); });

    // plain brick houses filling the blocks behind the shops
    for (let x = -330; x <= 330; x += 13) for (let z = 640; z <= 960; z += 13) { const px = x + rr(-2, 2), pz = z + rr(-2, 2); if (R() < .25 || !free(px, pz, 6.8) || RD.nearRoads(px, pz).some(n => n.ad < n.road.half + 17)) continue; const w = rr(8, 11), d = rr(8, 11), h = pick([3.4, 6.6, 6.6, 9.8]), bk = R() < .55, col = pick([0xcdbb98, 0xb59f80, 0xd2c7ae, 0xa89a86]), o = { wuv: .28 }; B.box(bk ? 'brick' : 'wall', px, h / 2, pz, w, h, d, bk ? 0xcaa68e : col, o); for (const s of [-1, 1]) { B.box('wall', px + s * w / 2, h + .4, pz, .2, .8, d, col, o); B.box('wall', px, h + .4, pz + s * d / 2, w, .8, .2, col, o); B.quad('glass', px + s * 1.8, h - 1.6, pz - d / 2 - .02, 1.1, 1.2, 0x6f858f, { ry: PI }); B.quad('glass', px + s * 1.8, h - 1.6, pz + d / 2 + .02, 1.1, 1.2, 0x6f858f); } if (R() < .6) tank(px + 1.5, h, pz); RD.addBox(px, pz, w / 2, d / 2, 0); placed.push([px, pz, 6]); }
  };
}
