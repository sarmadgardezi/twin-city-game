// Pakistani motorcycles: Honda CD 70 and CG 125 classics, the newer 125-150s, and a cruiser. The whole front end steers.
'use strict';
{
  const { T, M, G } = RD, V = RD.veh, B = V.BIKES, PI2 = Math.PI / 2, R = .3, WB = 1.2, HEAD = [0, .8, .44];
  const batch = () => { const b = new RD.Batch(); b.alias = V.LITE; return b; };
  const E = (z, y, w, h, n = 14) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832; return [Math.cos(a) * w, y + Math.sin(a) * h, z]; });
  const R1 = { kameez: 0xd9d3c3, skin: 0xb98560, beard: 1, cap: 'helmet' }, R2 = { kameez: 0x556b5b, skin: 0xa8744f, cap: 'helmet', helmetCol: 0x1a1a1a }, R3 = { kameez: 0x2b2f38, pants: 0x2b3650, skin: 0xb98560, cap: 'helmet', helmetCol: 0xd8d8d8 };
  const solo = (l, y = .87, z = -.2) => [[l, y, z]];
  Object.assign(B, {
    cd70: { ...B.cd70, style: 'cd', c: 0xb3121d, panel: 'CD 70', badge: 'HONDA', stripe: [0xd9dcde, 0x1f9b52, 0xf0c419], riders: [[R1, .87, -.2], [1, .9, -.52]] },
    family70: { ...B.family70, style: 'cd', c: 0x9c1119, panel: 'CD 70', stripe: [0xd9dcde, 0x1f9b52, 0xf0c419] }, delivery: { ...B.delivery, style: 'cd', panel: 'CD 70', stripe: [0xd9dcde, 0x1c5fa8, 0xf0c419] }, parked70: { ...B.parked70, style: 'cd', panel: 'CD 70', stripe: [0xd9dcde, 0x1f9b52, 0xf0c419] },
    cg125: { ...B.cg125, style: 'cg', c: 0xa5121a, panel: 'CG 125', stripe: [0xf0c419, 0xe8e8e8], riders: solo(R2) }, parked125: { ...B.parked125, style: 'cg', c: 0x141518, panel: 'CG 125', stripe: [0xf0c419, 0xe8e8e8] },
    cg125_se: { name: 'Honda CG 125 SE', style: 'cg', alloy: 1, c: 0x141518, panel: 'CG 125 SE', badge: 'HONDA', stripe: [0xf0b90b, 0xd9dcde], plate: 14, riders: solo(R3) },
    gs150: { ...B.gs150, style: 'cg', c: 0x15171a, panel: 'GS 150', stripe: [0xb3121d, 0xd9dcde] },
    gd110: { name: 'Suzuki GD 110S', style: 'cg', c: 0x1f4e8c, panel: 'GD 110S', badge: 'SUZUKI', stripe: [0xd9dcde, 0xf0c419], plate: 15, riders: solo(R2) },
    pridor: { name: 'Honda Pridor', style: 'mod', c: 0x1b3f8f, panel: 'PRIDOR', badge: 'HONDA', stripe: [0xd9dcde, 0xc8102e], plate: 5, riders: [[R3, .87, -.2], [8, .9, -.52]] },
    cb125f: { name: 'Honda CB 125F', style: 'mod', alloy: 1, c: 0xb3121d, panel: 'CB 125F', badge: 'HONDA', stripe: [0x15171a, 0xd9dcde], plate: 8, riders: solo(R3) },
    cb150f: { name: 'Honda CB 150F', style: 'mod', alloy: 1, shroud: 1, c: 0x15171a, panel: 'CB 150F', badge: 'HONDA', stripe: [0xb3121d, 0xd9dcde], plate: 9, riders: solo(R3) },
    ybr125: { name: 'Yamaha YBR 125', style: 'mod', alloy: 1, shroud: 1, c: 0x1a3fa0, panel: 'YBR 125', badge: 'YAMAHA', stripe: [0xd9dcde, 0x15171a], plate: 10, riders: solo(R2) },
    ybr125g: { name: 'Yamaha YBR 125G', style: 'mod', alloy: 1, shroud: 1, c: 0x2f353b, panel: 'YBR 125G', badge: 'YAMAHA', stripe: [0xf0b90b, 0x15171a], plate: 16, riders: solo(R3) },
    ybz125: { name: 'Yamaha YBZ 125', style: 'cg', c: 0xb3121d, panel: 'YBZ 125', badge: 'YAMAHA', stripe: [0xd9dcde, 0x15171a], plate: 17, riders: [[R1, .87, -.2], [8, .9, -.52]] },
    sp70: { name: 'Super Power SP 70', style: 'cd', c: 0x15171a, panel: 'SP 70', badge: 'SUPER POWER', stripe: [0xf0c419, 0xc8102e], plate: 18, riders: [[R2, .87, -.2]] },
    united70: { name: 'United US 70', style: 'cd', c: 0x16181b, panel: 'US 70', badge: 'UNITED', stripe: [0xc8102e, 0xd9dcde], plate: 11, riders: [[21, .87, -.2]] },
    roadprince70: { name: 'Road Prince RP 70', style: 'cd', c: 0xb3121d, panel: 'RP 70', badge: 'ROAD PRINCE', stripe: [0x1c5fa8, 0xd9dcde], plate: 12, riders: [[7, .87, -.2], [22, .9, -.52]] },
    raptor: { name: 'Regal Raptor', style: 'cru', c: 0x101114, panel: 'RAPTOR', badge: 'REGAL', stripe: [0xc8ccd0], plate: 13, riders: [[R3, .78, -.28]] },
  });

  const alloyWheel = () => { const key = 'bikeAlloy'; if (V.wheelGeo[key]) return V.wheelGeo[key]; const b = batch(); b.add('rough', G.tor(R - .04, .045, 24), M(0, 0, 0, 1, 1, 1, 0, PI2, 0), 0x121212); b.add('metal', G.tor(R - .085, .018, 24), M(0, 0, 0, 1, 1, 1, 0, PI2, 0), 0x22252a); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832; b.box('metal', 0, Math.cos(a) * .12, Math.sin(a) * .12, .035, .24, .04, 0x2b2e33, { rx: a }); } b.cyl('metal', .05, 0, 0, .11, .01, 0xb9bdc0, { rz: PI2, n: 18 }); b.cyl('metal', 0, 0, 0, .05, .14, 0x777777, { rz: PI2 }); return V.wheelGeo[key] = b.geos(); };

  // b: body batch; f: front-end batch (steers), or b itself for fixed models such as the Qingqi
  function parts(b, o, f = b) {
    const st = o.style || 'cd', cd = st === 'cd', cg = st === 'cg', mod = st === 'mod', cru = st === 'cru', c = o.c, BLK = 0x17181a, hz = WB / 2, fz = cru ? hz + .06 : hz;
    const fend = (bt, z, a0, a1, mat, col, w = 1.15, r = .345) => { const g = new T.TorusGeometry(r, .05, 6, 16, a1 - a0); g.rotateZ(a0); g.rotateY(-PI2); g.scale(w, 1, 1); bt.add(mat, g.toNonIndexed(), M(0, R, z), col); };
    // --- front end
    for (const q of [-.075, .075]) { f.rod('chrome', [q, R, fz], [q, .74, .46], .02, 0xc3c7ca); f.rod(cd ? 'metal' : 'chrome', [q, .52, (fz + .46) / 2 + .02], [q, .84, .42], .028, cd ? 0x3a3d40 : 0x9fa3a6); } f.box('metal', 0, .8, .43, .2, .03, .06, 0x2a2c2e); fend(f, fz, .55, 2.45, cd ? 'metal' : cg || cru ? 'chrome' : 'paint', cd ? 0xb4b8bb : cg || cru ? 0xd5d9dc : c);
    f.cyl('metal', 0, R, fz, cd ? .075 : .1, .12, 0x8c9093, { rz: PI2, n: 16 });
    if (mod) { f.add('paint', RD.loft([E(.4, .86, .1, .1), E(.52, .88, .12, .12), E(.58, .86, .09, .1)], { capA: true, capB: true, crease: 1 }), null, c); f.add('head', RD.loft([E(.575, .85, .085, .085), E(.605, .85, .06, .06)], { capB: true }), null, 0xfff6dd); f.box('matte', 0, .99, .5, .16, .1, .02, 0x1b1d20, { rx: -.5 }); } else { f.sph(cd ? 'paint' : 'chrome', 0, .88, .48, .1, .1, .1, cd ? c : 0xc9cdd0, 14); f.add('chrome', G.tor(.09, .014, 20), M(0, .88, .55), 0xdddddd); f.sph('head', 0, .88, .545, .085, .085, .045, 0xfff6dd, 14); f.cyl('chrome', .06, .99, .42, .05, .04, 0xcccccc, { rx: .5 }); }
    const hy = cru ? 1.08 : 1, hzb = cru ? .12 : .26; f.rod('chrome', [0, .86, .42], [0, hy - .04, hzb + .08], .025, 0x888888); for (const q of [-1, 1]) { f.rod('chrome', [0, hy - .04, hzb + .08], [q * .22, hy + .02, hzb + .05], .013, 0xd0d4d7); f.rod('chrome', [q * .22, hy + .02, hzb + .05], [q * .36, hy, hzb - .04], .013, 0xd0d4d7); f.rod('rough', [q * .25, hy + .015, hzb + .03], [q * .37, hy, hzb - .05], .021, 0x111111); f.rod('chrome', [q * .25, hy, hzb + .05], [q * .3, hy + .19, hzb + .06], .006, 0xaaaaaa, 5); f.sph('chrome', q * .3, hy + .21, hzb + .06, .062, .042, .014, 0xc9cdd0, 10); f.sph(q > 0 ? 'amberL' : 'amberR', q * .17, .86, .48, .034, .034, .04, 0xe0801a, 8); b.sph(q > 0 ? 'amberL' : 'amberR', q * .15, .73, -.7, .03, .03, .035, 0xe0801a, 8); }
    // --- frame, engine, exhaust
    b.rod('metal', [0, .78, .4], [0, .4, .16], .026, BLK); b.rod('metal', [0, .76, .38], [0, .7, -.55], .026, BLK); b.rod('metal', [0, .4, .16], [0, .36, -.25], .026, BLK); for (const q of [-1, 1]) { b.rod('metal', [q * .07, .36, -.2], [q * .08, R, -hz], .022, BLK); b.rod('metal', [q * .06, .4, -.25], [q * .07, .7, -.4], .018, BLK); b.rod(cg || cru ? 'chrome' : 'metal', [q * .1, R + .03, -hz + .02], [q * .12, .7, -hz + .12], .034, cd ? 0xb3121d : 0xb9bdc0); b.rod('metal', [q * .07, .26, -.02], [q * .23, .26, -.02], .017, 0x222222); }
    b.box('metal', 0, .4, 0, cd ? .2 : .25, .2, .3, 0x9da1a4); b.cyl('metal', .11, .4, -.05, .11, .05, 0xaeb2b5, { rz: PI2, n: 18 }); b.cyl('metal', -.11, .39, -.05, .1, .05, 0xaeb2b5, { rz: PI2, n: 18 }); const tilt = cd ? 1.25 : .25, cy = cd ? [0, .46, .22] : [0, .58, .06]; for (let i = 0; i < 7; i++) { const t = (i / 6 - .5) * .2; b.cyl('metal', 0, cy[1] + Math.cos(tilt) * t, cy[2] + Math.sin(tilt) * t, i > 4 ? .075 : .095, .014, i > 4 ? 0x7a7d80 : 0xb4b8bb, { rx: tilt, n: 14 }); }
    b.add('chrome', RD.tube([[-.06, cy[1] - .02, cy[2] + .1, .02], [-.13, .36, cy[2] + .12, .022], [-.15, .25, .02, .024], [-.16, .27, -.3, .028], [-.165, .33, -.42, .045], [-.165, .37, -.88, .048]], 8), null, 0xd0d4d7); b.add('chrome', new T.TorusGeometry(R * .42, .012, 6, 18).toNonIndexed(), M(.09, R, -hz, 1, 1, 1, 0, PI2, 0), 0x777777); if (cd) b.box('metal', .1, .34, -.32, .03, .12, .5, BLK); else b.rod('rough', [.1, .4, -.05], [.1, .34, -hz], .012, 0x222222); b.rod('metal', [.12, .3, -.12], [.26, .02, -.17], .012, 0x333333);
    fend(b, -hz, .75, 2.95, cd ? 'metal' : cg || cru ? 'chrome' : 'matte', cd ? 0xb4b8bb : cg || cru ? 0xd5d9dc : BLK, cru ? 1.5 : 1.2);
    // --- tank, side panels, seat, grab rail
    const ty = cru ? .76 : .81, tank = cd ? [E(.4, ty, .05, .05), E(.35, ty + .005, .115, .085), E(.2, ty + .01, .135, .1), E(.04, ty - .01, .125, .085), E(-.06, ty - .03, .07, .05)] : mod ? [E(.4, ty, .06, .06), E(.34, ty + .03, .15, .12), E(.18, ty + .04, .165, .135), E(0, ty, .12, .09), E(-.08, ty - .02, .08, .05)] : [E(.4, ty, .05, .05), E(.34, ty + .02, .125, .1), E(.16, ty + .03, .14, .115), E(-.02, ty, .12, .09), E(-.1, ty - .02, .07, .05)];
    b.add('paint', RD.loft(tank, { capA: true, capB: true, crease: 1.2 }), null, c); (o.stripe || []).forEach((sc, i) => { for (const q of [-1, 1]) b.add('paint', RD.loft([0, 1].map(k => [.33, .22, .1, 0].map((z, j) => [q * ((mod ? .155 : .122) + (j === 1 || j === 2 ? .012 : 0) + .004), ty + .035 - i * .028 - k * .02 + (z - .15) * .22, z])), { closed: false, crease: 0 }), null, sc); }); for (const q of [-1, 1]) b.quad('badge', q * (mod ? .178 : .146), ty + .05, .17, .2, .046, 0xf2f2ee, { ry: q * PI2, cell: RD.badgeCell(o.badge || 'HONDA') });
    if (o.shroud) for (const q of [-1, 1]) b.add('paint', RD.loft([E(.42, .74, .012, .03), E(.28, .7, .03, .1), E(.1, .64, .015, .06)], { capA: true, capB: true }), M(q * .13, 0, 0), c); for (const q of [-1, 1]) { b.add(cd ? 'matte' : 'paint', RD.loft([E(-.05, .6, .012, .09), E(-.2, .6, .022, .1), E(-.36, .62, .012, .06)], { capA: true, capB: true }), M(q * .1, 0, 0), cd ? BLK : c); if (o.panel) b.quad('badge', q * .124, .6, -.2, .2, .05, 0xf2f2ee, { ry: q * PI2, cell: RD.badgeCell(o.panel) }); }
    const seat = cru ? [E(-.06, .7, .1, .04), E(-.2, .7, .16, .06), E(-.4, .74, .15, .07), E(-.46, .8, .11, .05), E(-.7, .82, .1, .045)] : [E(-.04, .79, .08, .04), E(-.15, .8, .125, .055), E(-.5, .815, .135, .055), E(-.74, .83, .1, .035)]; b.add('vinyl', RD.loft(seat, { capA: true, capB: true, crease: 1.2 }), null, 0x141414); b.add('chrome', RD.tube([[.13, .74, -.4, .014], [.14, .8, -.78, .014], [0, .83, -.88, .014], [-.14, .8, -.78, .014], [-.13, .74, -.4, .014]], 6), null, 0xd5d9dc);
    b.box('tail', 0, .71, -.79, .14, .08, .06, 0xa01010); b.quad('plate', 0, .58, -.86, .2, .13, 0xffffff, { ry: Math.PI, rx: .15, cell: RD.plateCell(o.plate || 3) }); if (mod) b.add('paint', RD.loft([E(-.4, .74, .13, .04), E(-.8, .78, .07, .03)], { capA: true, capB: true }), null, c);
  }
  V.bikeParts = (b, o) => parts(b, o);
  const bike = kind => {
    const o = B[kind], b = batch(), f = batch(); f.base = M(-HEAD[0], -HEAD[1], -HEAD[2]); parts(b, o, f);
    for (const [look, y, z, k = 1] of o.riders) b.add('skin', RD.posedPerson(look, 'ride'), M(0, y, z, k, k, k), 0xffffff); if (o.box) { b.box('matte', 0, 1.12, -.72, .46, .46, .42, 0xc2185b); b.box('matte', 0, 1.36, -.72, .48, .04, .44, 0x8d1043); }
    return { s: { name: o.name, L: 1.95, W: .72, wr: R, cols: [0xffffff], wb: WB }, geos: b.geos(), bar: f.geos(), barAt: HEAD, bike: true, wg: () => o.alloy ? alloyWheel() : V.spokeWheel(R), at: [[0, R, WB / 2], [0, R, -WB / 2]], steer: 1 };
  };
  for (const k in B) V.defs[k] = () => bike(k);
}
