// Connects the vehicle library (src/config/vehicles.config.js) to the builders. Models are built the first time they are needed.
'use strict';
{
  const { M } = RD, V = RD.veh, { defs, LITE } = V, DB = RD.VEHICLES, PI = Math.PI, PI2 = PI / 2;
  const person = (b, look, pose, x, y, z, ry = 0) => b.add('skin', RD.posedPerson(look, pose), M(x, y, z, 1, 1, 1, 0, ry, 0), 0xffffff);
  const lightbar = (b, y, z, w = .46) => { b.box('matte', 0, y - .06, z, w * 2.2, .05, .26, 0x1a1a1a); b.box('sirR', w / 2, y, z, w, .13, .22, 0xff2020); b.box('sirB', -w / 2, y, z, w, .13, .22, 0x2040ff); };
  const CARGO = {
    veg: c => { const { b, bedY: y, bed0, bed1, bedW } = c, n = 22, l = bed0 - bed1; for (const q of [-1, 1]) { for (let i = 0; i < 4; i++) { const z = bed1 + .1 + (l - .2) * i / 3; b.rod('metal', [q * bedW, y + .2, z], [q * bedW, y + .85, z], .018, 0x3c3f42, 5); } b.rod('metal', [q * bedW, y + .85, bed1 + .1], [q * bedW, y + .85, bed0 - .1], .018, 0x3c3f42, 5); } for (let i = 0; i < n; i++) b.sph('rough', (i % 4 - 1.5) * bedW * .45, y + .2 + (i / 8 | 0) * .24, bed1 + .25 + (i * .618 % 1) * (l - .5), .24, .18, .23, [0x2f6b2c, 0x3b7d33, 0xc23b22, 0xc2aa79][i % 4], 8); person(b, 21, 'sit', .1, y + .85, (bed0 + bed1) / 2, PI); },
    sacks: c => { const { b, bedY: y, bed0, bed1, bedW } = c, l = bed0 - bed1; for (let i = 0; i < 18; i++) b.sph('rough', (i % 3 - 1) * bedW * .6, y + .17 + (i / 9 | 0) * .26, bed1 + .35 + (i % 9 / 8) * (l - .7), .34, .17, .28, [0xd8cfb4, 0xc9bc98, 0xe2dbc6][i % 3], 8); },
    boxes: c => { const { b, bedY: y, bed0, bed1, bedW } = c, l = bed0 - bed1; for (let i = 0; i < 10; i++) b.box('rough', (i % 2 - .5) * bedW * .95, y + .27 + (i > 5 ? .5 : 0), bed1 + .4 + (i % 3) * (l - .8) / 2.4, bedW * .85, .5, .62, [0xb08a5a, 0x9d7848, 0xc09a68][i % 3], { ry: (i % 3 - 1) * .05 }); b.rod('matte', [-bedW, y + .4, bed1 + l * .5], [bedW, y + .9, bed1 + l * .5], .01, 0x2a5f9e, 4); },
    box: c => { const { b, bedY: y, bed0, bed1, W, H, L2 } = c, l = bed0 - bed1; b.box('paint', 0, y + (H - y) / 2 + .28, (bed0 + bed1) / 2 - .03, W * 1.02, H - y + .5, l + .04, 0xe9e6da); for (const q of [-1, 1]) { b.box('paint', q * W * .512, y + .35, (bed0 + bed1) / 2, .012, .3, l, 0x1c5fa8); b.box('paint', q * W * .512, y + .62, (bed0 + bed1) / 2, .012, .07, l, 0xc8102e); } b.box('metal', 0, y + 1, -L2 + .02, .03, 1.7, .04, 0x777777); },
  };
  const car = (id, over = {}) => { const c = DB[id]; return RD.buildCar({ ...c, ...over, extra: x => {
    if (c.cargo) CARGO[c.cargo](x);
    if (c.stripe) for (const q of [-1, 1]) x.b.box('paint', q * x.W * .502, x.by - .2, 0, .012, .16, x.L * .86, c.stripe);
    if (c.guards && !over.empty) { const g = { kameez: 0x20242c, pants: 0x20242c, vest: 0x10131a, skin: 0xa8744f, cap: 'pakol' }; person(x.b, g, 'sit', .5, x.bedY + .24, x.bed0 - .5, -PI2); person(x.b, g, 'sit', -.5, x.bedY + .24, x.bed0 - .95, PI2); }
    if (over.more) over.more(x);
  } }); };
  for (const id of RD.VEHICLE_ROWS) defs[id] = () => car(id);
  defs.taxi = () => car('mehran', { name: DB.taxi.name, colors: [0x15161a], badge: 'TAXI', o: { ...DB.mehran.o, roofCol: 0xf2b705 }, more: ({ b, H }) => { b.box('paint', 0, H + .1, .05, .5, .15, .2, 0xf2b705); for (const q of [0, PI]) b.quad('badge', 0, H + .1, .05 + (q ? -.105 : .105), .44, .1, 0x111111, { ry: q, cell: RD.badgeCell('TAXI') }); for (const q of [-1, 1]) b.rod('metal', [q * .45, H + .07, 0], [q * .45, H + .07, -1.1], .018, 0x3c3f42, 5); b.box('rough', 0, H + .18, -.72, .85, .24, .48, 0x7c4a2a); } });
  defs.police = () => car('corolla', { name: DB.police.name, colors: [0xf4f5f6], make: 'POLICE', more: ({ b, H, W, by }) => { lightbar(b, H + .1, -.1); for (const q of [-1, 1]) { b.box('paint', q * W * .5, by - .36, -.1, .016, .2, 2.9, 0x12306e); b.box('paint', q * W * .5, by - .5, -.1, .016, .05, 2.9, 0xc01622); b.quad('badge', q * (W * .5 + .016), by - .36, -.1, .9, .16, 0xffffff, { ry: q * PI2, cell: RD.badgeCell('POLICE') }); } } });
  defs.ambulance = () => car('hiace', { name: DB.ambulance.name, colors: [0xfbfbf8], more: ({ b, H, W, L2, by }) => { lightbar(b, H + .08, 1.2, .6); for (const q of [-1, 1]) { b.quad('sign', q * (W * .5 + .02), by - .12, -.7, 2.2, .34, 0xffffff, { ry: q * PI2, cell: RD.boardCell(16) }); b.box('paint', q * W * .503, by - .42, -.1, .014, .1, 3.2, 0xe9c400); for (const s of [[.42, .14], [.14, .42]]) b.box('paint', q * (W * .5 + .01), by - .18, .95, .014, s[0], s[1], 0xd01820); } b.quad('sign', 0, by - .05, -L2 - .06, 1.15, .24, 0xffffff, { ry: PI, cell: RD.boardCell(16) }); b.quad('badge', 0, by - .08, L2 + .075, 1, .18, 0xd01820, { cell: RD.badgeCell('AMBULANCE') }); b.box('sirR', .4, H - .06, -L2 + .12, .2, .1, .08, 0xff2020); b.box('sirB', -.4, H - .06, -L2 + .12, .2, .1, .08, 0x2040ff); } });
  // parked versions have nobody inside
  RD.emptyDef = id => RD.VEHICLE_ROWS.includes(id) ? car(id, { empty: 1, lite: 1 }) : null;
  const lites = {}; RD.liteDef = id => RD.VEHICLE_ROWS.includes(id) ? lites[id] || (lites[id] = car(id, { lite: 1 })) : null;
  // list of every usable id, for tools and tests
  RD.vehicleIds = () => Object.keys(DB).filter(id => defs[id]);
}
