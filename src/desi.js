// The rest of the Pakistani fleet: more cars, jeeps, taxis, decorated minibuses, Qingqi, tongas and bullock carts.
// Model space as in vehicles.js: +z forward, +x left, y up, metres.
'use strict';
{
  const { T, M, G } = RD, V = RD.veh, { CARS, LITE, defs } = V, PI = Math.PI, PI2 = PI / 2;
  const batch = () => { const b = new RD.Batch(); b.alias = LITE; return b; };
  const person = (b, look, pose, x, y, z, ry = 0, k = 1) => b.add('skin', RD.posedPerson(look, pose), M(x, y, z, k, k, k, 0, ry, 0), 0xffffff); // y = hips
  const standing = (b, look, x, floor, z, ry = 0, pose = 'stand') => person(b, look, pose, x, floor + .92, z, ry);
  const art = (b, i, x, y, z, w, h, ry = 0, rx = 0) => b.quad('art', x, y, z, w, h, 0xffffff, { cell: RD.artCell(i), ry, rx });
  const lightbar = (b, y, z, w = .46) => { b.box('matte', 0, y - .06, z, w * 2.2, .05, .26, 0x1a1a1a); b.box('sirR', w / 2, y, z, w, .13, .22, 0xff2020); b.box('sirB', -w / 2, y, z, w, .13, .22, 0x2040ff); };

  // ---- cars ----
  Object.assign(CARS, {
    alto: { name: 'Suzuki Alto', badge: 'ALTO VXL', make: 'SUZUKI', L: 3.4, W: 1.48, wb: 2.46, wr: .27, gc: .2, top: [[-1.7, .94], [-1.6, 1], [.8, 1], [.95, .98], [1.52, .86], [1.7, .66]], plan: [[-1.7, .64], [-1.5, .72], [1.2, .74], [1.6, .68], [1.7, .56]], cab: [1.02, .42, -1.35, -1.66, 1.5, .6], lamp: 'sweep', cols: [0xf2f2ee, 0xb9bdbf, 0x2f5f9e, 0x4a4d52, 0x9d1c22] },
    wagonr: { name: 'Suzuki Wagon R', badge: 'WAGON R', make: 'SUZUKI', L: 3.6, W: 1.5, wb: 2.4, wr: .275, gc: .21, top: [[-1.8, 1], [-1.7, 1.04], [1, 1.04], [1.15, 1.02], [1.66, .92], [1.8, .72]], plan: [[-1.8, .67], [-1.6, .73], [1.3, .75], [1.7, .69], [1.8, .58]], cab: [1.16, .72, -1.5, -1.76, 1.68, .64], lamp: 'sweep', cols: [0xf0f0ec, 0xa5a9ac, 0x7a5a3a, 0x24262a] },
    city: { name: 'Honda City', badge: 'CITY', make: 'HONDA', L: 4.45, W: 1.72, wb: 2.6, wr: .31, gc: .18, top: [[-2.22, .84], [-2.12, 1], [-1.5, 1.02], [.9, .95], [1.1, .93], [2.02, .76], [2.22, .58]], plan: [[-2.22, .7], [-2, .82], [1.5, .86], [2.05, .77], [2.22, .62]], cab: [1.15, .25, -.9, -1.65, 1.46, .62], lamp: 'sweep', alloy: 1, cols: [0xf3f3f0, 0x9fa3a6, 0x1b1d21, 0x6c1a20] },
    prado: { name: 'Toyota Land Cruiser Prado', badge: 'PRADO', make: 'TOYOTA', L: 4.8, W: 1.9, wb: 2.79, wr: .39, gc: .32, top: [[-2.4, 1.1], [-2.3, 1.18], [1, 1.18], [1.1, 1.16], [2.15, 1.08], [2.4, .84]], plan: [[-2.4, .84], [-2.2, .93], [1.7, .95], [2.2, .87], [2.4, .74]], cab: [1.15, .55, -2, -2.33, 1.88, .76], lamp: 'sweep', alloy: 1, cols: [0xf6f6f3, 0x0d0e10, 0xf6f6f3, 0x3c4046], extra(b, { top, L2, hw }) {
      for (const q of [-1, 1]) { b.rod('chrome', [q * .7, top + .06, .4], [q * .7, top + .06, -1.9], .025, 0xc9cdd0, 6); b.box('matte', q * hw(0) * 1.02, .42, 0, .2, .06, 1.7, 0x18191b); for (const z of [1.4, -1.4]) b.cyl('matte', q * (hw(z) - .02), .4, z, .47, .08, 0x1b1c1e, { rz: PI2, n: 20 }); }
      b.box('chrome', 0, .92, L2 + .02, 1.05, .3, .06, 0xc9cdd0); for (let i = -3; i <= 3; i++) b.box('matte', i * .14, .92, L2 + .055, .07, .24, .02, 0x141516);
      b.cyl('rough', 0, 1.02, -L2 - .13, .38, .2, 0x141414, { rx: PI2, n: 20 }); b.cyl('body', 0, 1.02, -L2 - .2, .3, .1, 0xffffff, { rx: PI2, n: 20 }); b.rod('metal', [.72, 1.1, 1.1], [.72, 1.9, .8], .008, 0x222222, 4); } },
    revo: { name: 'Toyota Hilux Revo', badge: 'REVO', make: 'TOYOTA', L: 5.2, W: 1.85, wb: 3.08, wr: .39, gc: .36, top: [[-2.6, 1.08], [-.95, 1.1], [1.3, 1.15], [2.35, 1.05], [2.6, .84]], plan: [[-2.6, .86], [-2.4, .91], [1.8, .92], [2.35, .85], [2.6, .72]], cab: [1.35, .8, -.55, -.95, 1.8, .7], lamp: 'sweep', alloy: 1, cols: [0xf2f2ee, 0x15171a, 0x2f3b2f], extra(b, { L2, hw }) {
      b.box('matte', 0, 1.105, -1.78, 1.6, .02, 1.5, 0x17181a); for (const q of [-1, 1]) { b.box('body', q * .86, 1.17, -1.78, .08, .16, 1.62, 0xffffff); b.rod('chrome', [q * .78, 1.2, -1.02], [q * .6, 1.72, -1.02], .035, 0xc9cdd0); b.box('matte', q * hw(0) * 1.02, .46, 0, .2, .06, 1.7, 0x18191b); } b.rod('chrome', [-.6, 1.72, -1.02], [.6, 1.72, -1.02], .035, 0xc9cdd0); b.box('body', 0, 1.14, -L2 + .04, 1.68, .1, .07, 0xffffff);
      const guard = { kameez: 0x20242c, pants: 0x20242c, vest: 0x10131a, skin: 0xa8744f, cap: 'pakol' }; person(b, guard, 'sit', .55, 1.3, -1.5, -PI2); person(b, guard, 'sit', -.55, 1.3, -2, PI2); } },
    ravi: { name: 'Suzuki Ravi', badge: 'RAVI', make: 'SUZUKI', L: 3.25, W: 1.4, wb: 1.85, wr: .265, gc: .24, van: 1, top: [[-1.62, .72], [.1, .72], [.18, 1], [1.5, .98], [1.62, .88]], plan: [[-1.62, .66], [-1.5, .69], [1.3, .7], [1.55, .67], [1.62, .6]], cab: [1.56, 1.1, .34, .2, 1.8, .6], lamp: 'square', cols: [0xe9e7df, 0x7f9db5, 0xcfc7a8], extra(b) {
      for (const q of [-1, 1]) { b.box('body', q * .68, .95, -.75, .05, .46, 1.75, 0xffffff); for (let i = 0; i < 4; i++) b.rod('metal', [q * .68, 1.1, -1.5 + i * .5], [q * .68, 1.6, -1.5 + i * .5], .018, 0x4a4d50, 5); b.rod('metal', [q * .68, 1.6, -1.55], [q * .68, 1.6, .05], .018, 0x4a4d50, 5); } b.box('body', 0, .9, -1.62, 1.36, .4, .05, 0xffffff);
      for (let i = 0; i < 14; i++) b.sph('rough', (i % 3 - 1) * .4, .98 + (i / 5 | 0) * .24, -1.3 + (i % 5) * .3, .24, .19, .22, [0x2f6b2c, 0x3b7d33, 0xc2aa79][i % 3], 8); person(b, 21, 'sit', .1, 1.78, -.6, PI); } },
    taxi: { name: 'Pindi taxi', badge: 'TAXI', make: 'SUZUKI', roof: 0xf2b705, cols: [0x15161a], extra(b, { top }) { b.box('paint', 0, top + .1, -.4, .5, .16, .2, 0xf2b705); for (const q of [0, PI]) b.quad('badge', 0, top + .1, -.4 + (q ? -.105 : .105), .44, .1, 0x111111, { ry: q, cell: RD.badgeCell('TAXI') }); for (const q of [-1, 1]) b.rod('metal', [q * .45, top + .1, .1], [q * .45, top + .1, -1.2], .02, 0x3c3f42, 5); b.box('rough', 0, top + .2, -.95, .9, .26, .5, 0x7c4a2a); } },
    police: { name: 'Police car', badge: 'POLICE', make: 'TOYOTA', cols: [0xf4f5f6], extra(b, { top, hw, ty }) { lightbar(b, top + .12, -.4); for (const q of [-1, 1]) { b.box('paint', q * hw(0) * 1.003, .62, -.1, .014, .22, 3.5, 0x12306e); b.box('paint', q * hw(0) * 1.004, .48, -.1, .014, .05, 3.5, 0xc01622); b.quad('badge', q * (hw(0) + .022), .62, -.1, .9, .17, 0xffffff, { ry: q * PI2, cell: RD.badgeCell('POLICE') }); } } },
    ambulance: { name: 'Ambulance 1122', badge: 'AMBULANCE', cols: [0xfbfbf8], stripe: 0xd01820, extra(b, { top, hw, L2 }) { lightbar(b, top + .12, 1, .6); for (const q of [-1, 1]) { b.quad('sign', q * (hw(0) + .02), 1.42, -.9, 2.1, .42, 0xffffff, { ry: q * PI2, cell: RD.boardCell(16) }); for (const s of [[.5, .16], [.16, .5]]) b.box('paint', q * (hw(0) + .012), 1.05, .85, .014, s[0], s[1], 0xd01820); b.box('paint', q * hw(0) * 1.003, .62, 0, .014, .1, 4.1, 0xe9c400); } b.quad('sign', 0, 1.3, -L2 - .05, 1.15, .23, 0xffffff, { ry: PI, cell: RD.boardCell(16) }); b.quad('badge', 0, 1.0, L2 + .02, 1.1, .2, 0xd01820, { cell: RD.badgeCell('AMBULANCE') }); b.box('sirR', .35, 1.85, -L2 - .02, .2, .1, .06, 0xff2020); b.box('sirB', -.35, 1.85, -L2 - .02, .2, .1, .06, 0x2040ff); } },
  });
  const inherit = (k, from) => { CARS[k] = { ...CARS[from], ...CARS[k] }; }; inherit('taxi', 'mehran'); inherit('police', 'corolla'); inherit('ambulance', 'hiace');
  for (const k of ['alto', 'wagonr', 'city', 'prado', 'revo', 'ravi', 'taxi', 'police', 'ambulance']) defs[k] = () => V.car(k);

  // ---- open Willys-style jeep ----
  defs.jeep = () => {
    const b = batch(), K = 0x17181a;
    b.box('body', 0, .72, -.45, 1.36, .46, 2.3, 0xffffff); b.box('matte', 0, .955, -.55, 1.2, .01, 1.9, K); for (const q of [-1, 1]) { b.box('body', q * .66, 1.02, -1, .06, .2, 1.15, 0xffffff); b.box('body', q * .62, .86, 1.08, .34, .05, 1.1, 0xffffff); b.rod('matte', [q * .66, .5, .4], [q * .66, .5, -.5], .03, K); }
    b.add('body', RD.loft([[.55, .7, 1.1], [1.7, .7, 1.03]].map(([z, y0, y1]) => [[.5, y0, z], [.5, y1 - .05, z], [.4, y1, z], [-.4, y1, z], [-.5, y1 - .05, z], [-.5, y0, z]]), { capA: true, capB: true, crease: .3 }), null, 0xffffff); b.box('matte', 0, .78, 1.1, .98, .3, 1.15, 0x222426);
    b.box('body', 0, .86, 1.72, 1.02, .42, .04, 0xffffff); for (let i = -3; i <= 3; i++) b.box('matte', i * .085, .86, 1.745, .045, .3, .01, K); for (const q of [-1, 1]) { b.cyl('chrome', q * .4, .9, 1.75, .11, .05, 0xcccccc, { rx: PI2 }); b.cyl('head', q * .4, .9, 1.775, .09, .02, 0xfff6dd, { rx: PI2 }); b.box('tail', q * .58, .78, -1.62, .14, .12, .04, 0x9c0f0f); }
    b.box('metal', 0, .55, 1.86, 1.5, .14, .12, 0x2c2e30); b.rod('metal', [-.45, .6, 1.9], [-.45, 1.1, 1.86], .025, K); b.rod('metal', [.45, .6, 1.9], [.45, 1.1, 1.86], .025, K); b.rod('metal', [-.45, 1.1, 1.86], [.45, 1.1, 1.86], .025, K); b.quad('plate', 0, .56, 1.93, .36, .13, 0xffffff, { cell: RD.plateCell(4) }); b.quad('plate', .4, .6, -1.63, .36, .13, 0xffffff, { ry: PI, cell: RD.plateCell(4) });
    for (const q of [-1, 1]) { b.rod('metal', [q * .62, 1, .52], [q * .6, 1.58, .4], .028, K); b.rod('metal', [q * .62, 1, -1.5], [q * .6, 1.72, -1.45], .025, K); b.rod('metal', [q * .6, 1.6, .4], [q * .6, 1.74, -1.45], .022, K); } b.rod('metal', [-.6, 1.58, .4], [.6, 1.58, .4], .028, K); b.quad('screen', 0, 1.3, .46, 1.2, .54, 0xffffff, { rx: -.2 });
    b.add('vinyl', RD.loft([.42, -.5, -1.5].map(z => [[.64, 1.56, z], [.6, 1.72, z], [.3, 1.79, z], [-.3, 1.79, z], [-.6, 1.72, z], [-.64, 1.56, z]]), { closed: false, crease: .6 }), null, 0x4c4a38); b.cyl('rough', 0, 1, -1.72, .36, .2, 0x141414, { rx: PI2, n: 20 });
    for (const q of [-.33, .33]) { b.box('rough', q, .98, -.3, .46, .16, .46, 0x3a2f24); b.box('rough', q, 1.22, -.55, .46, .4, .1, 0x3a2f24); } person(b, 2, 'drive', -.33, 1.12, -.28); person(b, 8, 'sit', .33, 1.12, -.28); person(b, 0, 'sit', .3, 1.12, -1.2); person(b, 5, 'sit', -.3, 1.12, -1.2);
    return { s: { name: 'Jeep', L: 3.8, W: 1.6, wr: .37, cols: [0x4b5b3a, 0x7a1f1f, 0xcbb98d, 0x2f4a66] }, geos: b.geos(), w: [.37, .24, 'std'], at: [[.64, .37, 1.1], [-.64, .37, 1.1], [.64, .37, -.95], [-.64, .37, -.95]], steer: 2 };
  };

  // ---- W-11 style decorated minibus, passengers on the roof and hanging off the doors ----
  defs.kbus = () => {
    const b = batch(), L = 7.4, W = 2.24, H = 2.62, F = L / 2, cs = [0xf5c518, 0xc8102e, 0x0a7d4b, 0x1560bd, 0xff6fa5];
    const ring = (z, k) => [[.96, .5], [1, .8], [1, 1.5], [.96, 2.35], [.82, H - .04], [0, H], [-.82, H - .04], [-.96, 2.35], [-1, 1.5], [-1, .8], [-.96, .5]].map(p => [p[0] * W / 2 * k, p[1], z]);
    b.add('body', RD.loft([ring(-F, .96), ring(-F + .15, 1), ring(F - .4, 1), ring(F - .1, .95), ring(F, .86)], { capA: true, capB: true, crease: .5 }), null, 0xffffff);
    for (const q of [-1, 1]) {
      const x = q * (W / 2 + .012); for (let i = 0; i < 5; i++) { b.box('glass', q * (W / 2 - .015), 1.88, -F + 1 + i * 1.14, .05, .66, .94, 0x59676d); b.box('chrome', x, 1.53, -F + 1 + i * 1.14, .03, .03, 1, 0xe0e0e0); art(b, [1, 3, 1, 3, 1][i], x + q * .012, 1.06, -F + 1 + i * 1.14, 1.1, .74, q * PI2); }
      art(b, 2, q * (W / 2 - .005), 2.36, 0, L * .94, .26, q * PI2); b.box('chrome', x, .66, 0, .03, .07, L * .95, 0xd8dcdf); b.box('paint', x, 1.47, 0, .03, .05, L * .95, 0xf2c200);
      for (let i = 0; i < 30; i++) b.sph('matte', q * (W / 2 + .03), 2.52, -F + .3 + i * (L - .6) / 29, .035, .045, .035, cs[i % 5], 6);
      b.quad('badge', x + q * .02, 1.88, F - .75, .6, .2, 0xffe14d, { ry: q * PI2, cell: RD.badgeCell('W-11') });
      b.rod('chrome', [q * .95, H + .3, -F + .5], [q * .95, H + .3, F - 1.2], .03, 0xd8dcdf); for (let i = 0; i < 7; i++) b.rod('chrome', [q * .95, H - .05, -F + .5 + i * .95], [q * .95, H + .3, -F + .5 + i * .95], .02, 0xd8dcdf, 5);
      b.sph('head', q * .72, .86, F + .01, .15, .15, .07, 0xfff6dd, 12); b.add('chrome', G.tor(.16, .02, 18), M(q * .72, .86, F + .04), 0xdddddd); b.box('tail', q * .85, .85, -F - .02, .2, .28, .05, 0x9c0f0f); b.rod('chrome', [q * .98, 1.6, F - .1], [q * 1.28, 1.75, F + .05], .015, 0xcccccc, 5); b.box('chrome', q * 1.3, 1.75, F + .05, .18, .28, .04, 0xd8dcdf);
    }
    b.rod('chrome', [-.95, H + .3, -F + .5], [.95, H + .3, -F + .5], .03, 0xd8dcdf);
    // doorways (left side) and footboard
    for (const z of [F - 1.55, -F + 1.15]) { b.box('matte', W / 2 + .006, 1.45, z, .03, 1.65, .8, 0x14100c); b.rod('chrome', [W / 2 + .07, .8, z + .42], [W / 2 + .07, 2.3, z + .42], .022, 0xdddddd); b.box('metal', W / 2 + .16, .46, z, .34, .05, .95, 0x666a6d); }
    // face: windscreen, crown, grille, chains
    b.quad('glass', 0, 1.86, F + .02, 1.75, .76, 0x59676d); for (let i = 0; i < 9; i++) b.rod('vinyl', [-.8 + i * .2, 2.24, F + .04], [-.8 + i * .2, 2.1 - Math.abs(i - 4) * .03, F + .05], .012, cs[i % 5], 4); b.quad('sign', 0, 2.4, F - .02, 1.7, .3, 0xffffff, { cell: RD.boardCell(18) }); art(b, 2, 0, 1.28, F + .02, 1.8, .3); b.box('chrome', 0, .92, F + .03, 1, .34, .05, 0xbfc3c6); for (let i = -5; i <= 5; i++) b.box('matte', i * .085, .92, F + .06, .03, .28, .01, 0x202224); b.box('chrome', 0, .5, F + .1, 2.2, .2, .14, 0xc8ccd0); for (let i = 0; i < 20; i++) { const x = -1 + i * .105; b.rod('chrome', [x, .42, F + .16], [x, .2, F + .16], .008, 0xcccccc, 4); }
    const crown = k => Array.from({ length: 9 }, (_, i) => [(i / 4 - 1) * 1.05, H - .02 + k * (.42 + .24 * Math.sin(i / 8 * PI)), F - .3 + k * .25 - Math.abs(i - 4) * .03]); b.add('art', RD.loft([crown(0), crown(.5), crown(1)], { closed: false, crease: 1 }), null, 0xffffff); crown(1).forEach((p, i) => b.sph('chrome', p[0], p[1] + .05, p[2], .06, .09, .06, i % 2 ? 0xf2c200 : 0xd12a2a, 8));
    // back: painted panel, ladder
    art(b, 1, -.35, 1.4, -F - .02, 1.35, 1.2, PI); art(b, 0, 0, 2.25, -F - .02, 1.9, .4, PI); b.quad('plate', 0, .62, -F - .06, .4, .15, 0xffffff, { ry: PI, cell: RD.plateCell(6) }); b.box('matte', 0, .5, -F - .04, 2.1, .16, .1, 0x2a2c2e); for (const q of [.5, .9]) b.rod('chrome', [q, .6, -F - .1], [q, H + .3, -F - .1], .02, 0xd8dcdf); for (let i = 0; i < 6; i++) b.rod('chrome', [.5, .75 + i * .35, -F - .1], [.9, .75 + i * .35, -F - .1], .016, 0xd8dcdf, 5);
    // luggage + people on the roof
    b.box('rough', -.2, H + .2, -F + 1, .9, .42, .6, 0x6e4a2c); b.sph('rough', .45, H + .22, -F + 1.05, .36, .28, .34, 0xb59b6a, 8);
    for (const [look, x, z, ry, pose] of [[21, .25, 1.5, .4, 'cheer'], [7, -.4, .75, -.5, 'stand'], [23, .35, .1, 1.2, 'stand'], [1, -.3, -.75, 2.6, 'cheer'], [25, .3, -1.4, -2.2, 'stand']]) standing(b, look, x, H + .02, z, ry, pose);
    for (const [look, q, z] of [[0, 1, 1.0], [4, 1, -.5], [6, 1, -1.8], [22, -1, 1.7], [8, -1, .1], [5, -1, -1.2], [2, -1, -2]]) person(b, look, 'sit', q * .98, H + .1, z, q * PI2);
    for (const [look, z, d] of [[23, F - 1.3, 0], [7, F - 1.8, .12], [21, -F + 1.35, 0], [1, -F + .9, .14]]) standing(b, look, W / 2 + .26 + d, .48, z, -PI2, 'hang');
    standing(b, 5, .72, .6, -F - .36, 0, 'hang');
    return { s: { name: 'W-11 minibus', L, W, wr: .46, cols: [0xb01e28, 0x0c6b3f, 0xd9a514, 0x1c4fa0] }, geos: b.geos(), w: [.46, .3, 'truck'], at: [[.92, .46, 2.1], [-.92, .46, 2.1], [.92, .46, -2], [-.92, .46, -2]], steer: 2 };
  };

  // ---- Qingqi: motorbike front, six-seat cabin behind ----
  defs.chingchi = () => {
    const b = batch(), GR = 0x0b6b3a, YE = 0xf0b90b; b.base = M(0, 0, 1.05); V.bikeParts(b, { c: 0xb3121d, badge: 'HONDA' }); person(b, 23, 'ride', 0, .87, -.2); b.base = new T.Matrix4();
    b.box('paint', 0, .48, -.75, 1.3, .1, 1.9, GR); b.box('metal', 0, .42, .35, .12, .1, .8, 0x2a2c2e); for (const q of [-1, 1]) { art(b, 1, q * .665, .74, -.75, 1.3, .46, q * PI2); b.box('paint', q * .65, .74, -.75, .02, .48, 1.4, YE); for (const z of [.1, -1.62]) b.rod('chrome', [q * .6, .5, z], [q * .6, 1.86, z], .022, 0xd4d8db); }
    b.box('vinyl', 0, .86, -.5, 1.16, .14, .42, 0xa81a26); b.box('vinyl', 0, 1.16, -.74, 1.16, .5, .12, 0x8f1420); b.box('vinyl', 0, .86, -1.02, 1.16, .14, .42, 0xa81a26);
    const arch = z => Array.from({ length: 11 }, (_, i) => { const a = PI * i / 10; return [Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), .5) * .68, 1.8 + Math.pow(Math.sin(a), .6) * .26, z]; }); b.add('vinyl', RD.loft([arch(.25), arch(-.75), arch(-1.8)], { closed: false, crease: .9 }), null, YE); for (const z of [.2, -1.75]) b.add('vinyl', RD.loft([arch(z + .05).map(p => [p[0] * 1.01, p[1] + .01, p[2]]), arch(z - .05).map(p => [p[0] * 1.01, p[1] + .01, p[2]])], { closed: false }), null, 0xb5121b); art(b, 2, 0, 1.84, .27, 1.1, .16);
    const pc = [0xd1182b, 0xf5c518, 0x0a7d4b, 0xff6fa5]; for (const q of [-1, 1]) for (let i = 0; i < 18; i++) b.sph('vinyl', q * .69, 1.76, .2 - i * .115, .022, .03, .022, pc[i % 4], 6);
    b.box('chrome', 0, .46, -1.74, 1.3, .1, .06, 0xc8ccd0); for (const q of [-1, 1]) b.box('tail', q * .5, .56, -1.71, .12, .1, .04, 0x9c0f0f); b.quad('plate', 0, .58, -1.72, .34, .14, 0xffffff, { ry: PI, cell: RD.plateCell(3) });
    person(b, 4, 'sit', .34, 1, -.46); person(b, 24, 'sit', -.3, 1, -.46); person(b, 14, 'sit', .3, 1, -1.02, PI); person(b, 0, 'sit', -.32, 1, -1.02, PI);
    return { s: { name: 'Qingqi rickshaw', L: 3.6, W: 1.36, wr: .3, cols: [0xffffff] }, geos: b.geos(), wg: () => V.spokeWheel(.3), at: [[0, .3, 1.65], [.62, .3, -.8], [-.62, .3, -.8]], steer: 1 };
  };

  // ---- animals ----
  const BEASTS = {
    horse: { s: 1, col: 0x6b3f22, dark: 0x1c120a, horse: 1 }, donkey: { s: .74, col: 0x8b857c, dark: 0x3b3631, horse: 1, bigEars: 1 }, goat: { s: .52, col: 0x2a221c, dark: 0x15100c, horns: .4, beard: 1 }, goat2: { s: .5, col: 0xe6ddca, dark: 0x8c7b62, horns: .35 },
    bull: { s: 1, col: 0xb8ad98, dark: 0x6d665a, hump: 1, horns: 1 }, cow: { s: .95, col: 0x8a5a33, dark: 0x3a2413, hump: .5, horns: .6 }, buffalo: { s: 1.06, col: 0x2a2623, dark: 0x141210, horns: 1.1 }, dog: { s: .44, col: 0xb08a5a, dark: 0x5b4327, dog: 1 },
  };
  // legs: array to collect moving legs, or null to bake them in
  function beast(b, kind, x, z, legs) {
    const o = BEASTS[kind], s = o.s, c = o.col, base0 = b.base.clone(); b.base = base0.clone().multiply(M(x, 0, z, s, s, s));
    const ring = (rz, y, rx, ry) => Array.from({ length: 14 }, (_, i) => [Math.cos(i / 14 * 2 * PI) * rx, y + Math.sin(i / 14 * 2 * PI) * ry, rz]);
    b.add('matte', RD.loft((o.horse ? [[-.8, 1.2, .08, .1], [-.7, 1.2, .24, .27], [-.35, 1.17, .28, .31], [.05, 1.13, .27, .32], [.4, 1.18, .26, .33], [.65, 1.22, .19, .26], [.78, 1.22, .08, .12]] : [[-.82, 1.14, .1, .14], [-.7, 1.14, .27, .27], [-.3, 1.08, .34, .34], [.1, 1.08, .34, .35], [.45, 1.12, .28, .33], [.7, 1.14, .18, .26], [.8, 1.14, .08, .12]]).map(r => ring(...r)), { capA: true, capB: true, crease: 1.4 }), null, c);
    const up = o.horse ? [[0, 1.2, .55, .22], [0, 1.5, .8, .15], [0, 1.74, .93, .11]] : o.dog ? [[0, 1.2, .6, .18], [0, 1.45, .85, .14]] : [[0, 1.16, .58, .25], [0, 1.28, .84, .18], [0, 1.36, 1, .14]], e = up[up.length - 1];
    b.add('matte', RD.tube(up, 10), null, c); b.add('matte', RD.tube([[0, e[1] + .1, e[2] - .06, .11], [0, e[1] + .02, e[2] + .13, .115], [0, e[1] - .15, e[2] + .34, .075], [0, e[1] - .21, e[2] + .42, .055]], 10), null, c); b.sph('matte', 0, e[1] - .2, e[2] + .42, .058, .055, .05, o.dark, 8);
    for (const q of [-1, 1]) { b.sph('matte', q * .1, e[1] + .05, e[2] + .12, .022, .022, .03, 0x080504, 6); const ear = o.bigEars ? .26 : .13; b.add('matte', RD.tube(o.horse ? [[q * .06, e[1] + .14, e[2] - .02, .04], [q * .09, e[1] + .16 + ear, e[2], .01]] : [[q * .08, e[1] + .1, e[2], .045], [q * .25, e[1] + .06, e[2] - .04, .02]], 6), null, c); if (o.horns) { const h = o.horns; b.add('matte', RD.tube([[q * .07, e[1] + .14, e[2], .035], [q * (.07 + .2 * h), e[1] + .2 + .1 * h, e[2] - .02, .028], [q * (.07 + .22 * h), e[1] + .22 + .38 * h, e[2] + .05, .006]], 6), null, 0x3a332a); } }
    if (o.hump) b.sph('matte', 0, 1.42, .42, .16, .2 * o.hump + .04, .24, c, 10); if (o.beard) b.add('matte', RD.tube([[0, e[1] - .2, e[2] + .34, .03], [0, e[1] - .42, e[2] + .34, .008]], 5), null, o.dark);
    if (o.horse) for (let i = 0; i < 7; i++) b.box('matte', 0, 1.46 + i * .065, .55 + i * .052, .05, .17, .14, o.dark, { rx: -.5 });
    b.add('matte', RD.tube(o.dog ? [[0, 1.25, -.78, .05], [0, 1.5, -.95, .035], [0, 1.65, -.85, .01]] : [[0, 1.28, -.78, .05], [0, 1.05, -.92, .04], [0, .6, -.93, .06], [0, .45, -.92, .01]], 6), null, o.horse ? o.dark : c);
    for (const [lx, lz, ph] of [[.16, .55, 0], [-.16, .55, PI], [.17, -.55, PI], [-.17, -.55, 0]]) { const pts = [[0, .06, 0, .13], [0, -.28, lz < 0 ? -.05 : 0, .085], [0, -.55, lz < 0 ? .03 : 0, .06], [0, -.95, 0, .042], [0, -1.02, .01, .06]], leg = legs ? batch() : b, m = legs ? M(0, 0, 0, s, s, s) : M(lx, 1.02, lz); leg.add('matte', RD.tube(pts, 8), m, c); leg.box('matte', ...(legs ? [0, -1.01 * s, .015 * s] : [lx, .01, lz + .015]), .12 * (legs ? s : 1), .06 * (legs ? s : 1), .15 * (legs ? s : 1), o.dark); if (legs) legs.push({ geos: leg.geos(), x: x + lx * s, y: 1.04 * s, z: z + lz * s, ph: ph + x }); }
    b.base = base0;
  }
  RD.beastGeos = kind => { const b = batch(); beast(b, kind, 0, 0, null); return b.geos(); };

  const cartWheel = r => { const key = 'cart' + r; if (V.wheelGeo[key]) return V.wheelGeo[key]; const b = batch(); b.add('matte', G.tor(r - .05, .05, 28), M(0, 0, 0, 1, 1, 1, 0, PI2, 0), 0x6a3d1a); b.add('matte', G.tor(r - .012, .02, 28), M(0, 0, 0, 1, 1, 1, 0, PI2, 0), 0x3b3b3b); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; b.rod('matte', [0, 0, 0], [0, Math.cos(a) * (r - .06), Math.sin(a) * (r - .06)], .024, i % 2 ? 0xc22a1c : 0xe0b020, 5); } b.cyl('matte', 0, 0, 0, .11, .26, 0x7a1f14, { rz: PI2 }); return V.wheelGeo[key] = b.geos(); };
  const harness = (b, z, y = 1.3) => { b.box('rough', 0, y, z + .35, .6, .06, .12, 0x7a1420); b.add('rough', G.tor(.3, .05, 16), M(0, y - .12, z + .62, 1, 1.15, 1), 0x8c1a1a); };

  defs.tonga = () => {
    const b = batch(), legs = [], Z = -1.15; beast(b, 'horse', 0, 1.1, legs); harness(b, 1.1, 1.36); b.rod('matte', [0, 1.95, 2.02], [0, 2.25, 2], .01, 0xcccccc, 4); b.sph('vinyl', 0, 2.3, 2, .07, .14, .07, 0xd1182b, 8); for (const q of [-1, 1]) { b.rod('rough', [q * .13, 1.65, 2.2], [q * .3, 1.45, -.5], .008, 0x2a1a10, 4); b.box('rough', q * .115, 1.85, 2.13, .02, .12, .12, 0x2a1a10); }
    for (const q of [-1, 1]) { b.rod('matte', [q * .5, .92, -.6], [q * .36, 1.12, 1.75], .04, 0x7a1f14); art(b, 2, q * .585, 1.06, Z, 1.5, .4, q * PI2); b.box('paint', q * .57, 1.06, Z, .03, .44, 1.55, 0x8c1a1a); b.box('chrome', q * .585, 1.3, Z, .04, .03, 1.6, 0xe0c25a); const g = new T.TorusGeometry(.7, .06, 6, 16, 2.2); g.rotateZ(.48); g.rotateY(-PI2); b.add('paint', g.toNonIndexed(), M(q * .74, .62, Z, 1.5, 1, 1), 0x0b6b3a); for (const z of [-.55, -1.85]) b.rod('chrome', [q * .55, 1.1, z], [q * .55, 2.2, z], .018, 0xd4c26a); b.sph('head', q * .62, 1.4, -.4, .07, .1, .07, 0xfff0c0, 8); }
    b.box('paint', 0, .82, Z, 1.2, .08, 1.9, 0x8c1a1a); b.box('paint', 0, .6, -.3, 1, .05, .4, 0x5a1010); b.box('vinyl', 0, 1.16, Z + .28, 1.06, .16, .44, 0x1d6b3c); b.box('vinyl', 0, 1.16, Z - .34, 1.06, .16, .44, 0x1d6b3c); b.box('vinyl', 0, 1.42, Z - .03, 1.06, .4, .08, 0xb5121b); b.rod('metal', [-.72, .6, Z], [.72, .6, Z], .035, 0x333333);
    b.add('vinyl', RD.loft([-.4, Z, -2].map(z => Array.from({ length: 9 }, (_, i) => { const a = PI * i / 8; return [Math.cos(a) * .64, 2.18 + Math.sin(a) * .16, z]; })), { closed: false, crease: 1 }), null, 0xf0b90b); for (const q of [-1, 1]) for (let i = 0; i < 14; i++) b.sph('vinyl', q * .64, 2.13, -.42 - i * .12, .024, .035, .024, [0xd1182b, 0x0a7d4b, 0xff6fa5][i % 3], 6);
    person(b, 25, 'drive', -.25, 1.3, Z + .32); person(b, 6, 'sit', .28, 1.3, Z + .3); person(b, 14, 'sit', .28, 1.3, Z - .34, PI); person(b, 24, 'sit', -.28, 1.3, Z - .34, PI);
    return { s: { name: 'Tonga', L: 4.9, W: 1.6, wr: .62, cols: [0xffffff] }, geos: b.geos(), legs, wg: () => cartWheel(.62), at: [[.72, .62, Z], [-.72, .62, Z]], steer: 0 };
  };
  defs.bullcart = () => {
    const b = batch(), legs = [], Z = -1.1; for (const q of [-1, 1]) beast(b, 'bull', q * .42, 1.35, legs); b.rod('matte', [-.85, 1.5, 1.95], [.85, 1.5, 1.95], .06, 0x5a3417); b.rod('matte', [0, .95, -.4], [0, 1.45, 1.95], .06, 0x5a3417); for (const q of [-1, 1]) b.sph('metal', q * .42, 1.0, 2.1, .06, .08, .06, 0xd9b54a, 8);
    b.box('matte', 0, .95, Z, 1.36, .1, 2.6, 0x6a4420); for (let i = 0; i < 6; i++) for (const q of [-1, 1]) b.rod('matte', [q * .66, .95, Z - 1.2 + i * .48], [q * .74, 1.6, Z - 1.2 + i * .48], .03, 0x5a3417, 5); for (const q of [-1, 1]) b.rod('matte', [q * .74, 1.55, Z - 1.25], [q * .74, 1.55, Z + 1.25], .03, 0x5a3417, 5); b.rod('metal', [-.75, .68, Z], [.75, .68, Z], .05, 0x333333);
    for (let i = 0; i < 26; i++) { const k = i / 26; b.sph('rough', Math.sin(i * 2.4) * .5 * (1 - k * .5), 1.2 + k * .95, Z - .25 + Math.cos(i * 1.7) * .85 * (1 - k * .45), .36, .26, .4, [0xc9a94e, 0xb8953c, 0xd6bb68][i % 3], 7); } person(b, 21, 'sit', 0, 1.15, Z + 1.15); person(b, 4, 'sit', .1, 2.3, Z - .2, .4);
    return { s: { name: 'Bullock cart', L: 5.2, W: 1.7, wr: .68, cols: [0xffffff] }, geos: b.geos(), legs, wg: () => cartWheel(.68), at: [[.8, .68, Z], [-.8, .68, Z]], steer: 0 };
  };
  defs.donkeycart = () => {
    const b = batch(), legs = [], Z = -.85; beast(b, 'donkey', 0, .95, legs); harness(b, .75, .98); for (const q of [-1, 1]) b.rod('matte', [q * .42, .66, -.1], [q * .3, .8, 1.4], .03, 0x5a3417); b.box('matte', 0, .62, Z, 1.16, .09, 1.7, 0x7a5228); for (const q of [-1, 1]) b.box('matte', q * .57, .74, Z, .04, .18, 1.7, 0x1c5fa8); b.rod('metal', [-.6, .28, Z], [.6, .28, Z], .03, 0x333333); b.box('metal', 0, .45, Z, .1, .3, .5, 0x333333);
    for (let i = 0; i < 9; i++) b.sph('rough', (i % 3 - 1) * .36, .84 + (i > 5 ? .26 : 0), Z - .5 + (i % 4) * .3, .26, .2, .24, [0xcfc5a8, 0xb9ad8c, 0xd8cfb4][i % 3], 8); person(b, 23, 'sit', -.3, .78, -.2, 0, .9);
    return { s: { name: 'Donkey cart', L: 3.7, W: 1.3, wr: .28, cols: [0xffffff] }, geos: b.geos(), legs, w: [.28, .12, 'std'], at: [[.56, .28, Z], [-.56, .28, Z]], steer: 0 };
  };
  RD.CARTS = new Set(['tonga', 'bullcart', 'donkeycart']);
}
