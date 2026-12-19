// Rigged humanoids in Pakistani dress: one smooth skinned mesh per person, built from lofted body parts.
'use strict';
{
  const { T, M } = RD;
  // bones: name, parent, pivot
  const BONES = [['hips', -1, [0, .92, 0]], ['chest', 0, [0, 1.05, 0]], ['head', 1, [0, 1.49, 0]], ['armL', 1, [.185, 1.4, 0]], ['foreL', 3, [.235, 1.14, 0]], ['armR', 1, [-.185, 1.4, 0]], ['foreR', 5, [-.235, 1.14, 0]], ['legL', 0, [.095, .92, 0]], ['shinL', 7, [.1, .5, 0]], ['legR', 0, [-.095, .92, 0]], ['shinR', 9, [-.1, .5, 0]]];
  const ID = Object.fromEntries(BONES.map((b, i) => [b[0], i]));
  const makeSkeleton = () => { const bs = BONES.map(b => { const o = new T.Bone(); o.name = b[0]; return o; }); BONES.forEach((b, i) => { const p = b[1] < 0 ? [0, 0, 0] : BONES[b[1]][2]; bs[i].position.set(b[2][0] - p[0], b[2][1] - p[1], b[2][2] - p[2]); if (b[1] >= 0) bs[b[1]].add(bs[i]); }); return bs; };
  const inverses = BONES.map(b => new T.Matrix4().makeTranslation(-b[2][0], -b[2][1], -b[2][2]));

  function build(o) {
    const pos = [], nor = [], col = [], si = [], sw = [], c = new T.Color();
    const add = (g, color, weight) => { if (g.index) g = g.toNonIndexed(); const P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); pos.push(x, y, z); nor.push(N.getX(i), N.getY(i), N.getZ(i)); c.set(typeof color === 'function' ? color(x, y, z) : color); col.push(c.r, c.g, c.b); let w = weight(x, y, z); if (typeof w === 'number') w = [[w, 1]]; for (let k = 0; k < 4; k++) { si.push(w[k] ? w[k][0] : 0); sw.push(w[k] ? w[k][1] : 0); } } };
    const E = RD.ellipseRing, loft = (r, crease = 1.3) => RD.loft(r, { capA: true, capB: true, crease }); const sph = (x, y, z, a, b, d, n = 10) => new T.SphereGeometry(1, n, 8).applyMatrix4(M(x, y, z, a, b, d));
    const H = () => ID.head, skin = o.skin, hair = o.hair || 0x17110d, female = o.female;
    // worn clothes: mottled dust and patches baked into the vertex colours
    const worn = base => { if (!o.dirty) return base; const a = new T.Color(base); return (x, y, z) => { const n = .5 + .5 * Math.sin(x * 41 + Math.sin(y * 23) * 2) * Math.cos(z * 37 + y * 17), low = RD.smooth(1.1, .2, y); return a.clone().multiplyScalar(1 - n * .32).lerp(dust, low * .35).getHex(); }; };
    const dust = new T.Color(0x7d6a4c), kz = o.kameez, kw = worn(kz), sz = worn(o.shalwar || kz), shade = (x, y, z) => typeof kw === 'function' ? kw(x, y, z) : kw;
    // head
    add(loft([[1.475, .03, .035, .022], [1.492, .046, .058, .016], [1.52, .06, .076, .012], [1.56, .069, .086, .006], [1.6, .073, .091, .001], [1.64, .072, .09, -.002], [1.68, .063, .08, -.004], [1.705, .046, .058, -.005], [1.718, .02, .026, -.005]].map(r => E(0, r[0], r[3], r[1], r[2], 18))), skin, H);
    add(loft([[1.4, .062, .058], [1.45, .05, .05], [1.5, .05, .05]].map(r => E(0, r[0], -.012, r[1], r[2], 12))), skin, (x, y) => y > 1.46 ? ID.head : ID.chest);
    add(new T.ConeGeometry(.0145, .05, 6).applyMatrix4(M(0, 1.585, .096, 1, 1, 1, -.35, 0, 0)), skin, H); add(sph(0, 1.566, .1, .017, .011, .014, 6), skin, H);
    for (const s of [-1, 1]) { add(sph(s * .03, 1.608, .082, .0135, .008, .008, 6), 0xf1ece4, H); add(sph(s * .03, 1.608, .089, .0058, .0065, .004, 6), 0x1a0f08, H); add(new T.BoxGeometry(.034, .0065, .012).applyMatrix4(M(s * .03, 1.627, .085, 1, 1, 1, 0, s * .25, -s * .12)), hair, H); add(sph(s * .074, 1.59, -.005, .011, .024, .016, 6), skin, H); }
    add(sph(0, 1.535, .085, .024, .0065, .012, 8), female ? 0x9c4040 : 0x7d4a3a, H);
    if (!female) add(new T.BoxGeometry(.056, .012, .014).applyMatrix4(M(0, 1.548, .089)), hair, H);
    if (o.beard) add(loft([[1.462, .03, .04, .03], [1.49, .05, .064, .02], [1.53, .0635, .081, .013], [1.56, .071, .0865, .003]].map(r => E(0, r[0], r[3], r[1], r[2], 18))), o.beardCol || hair, H);
    if (!female) add(loft([[1.575, .0745, .075, -.024], [1.63, .077, .0865, -.014], [1.665, .0735, .088, -.006], [1.7, .058, .07, -.006], [1.728, .022, .028, -.006]].map(r => E(0, r[0], r[3], r[1], r[2], 16))), hair, H);
    if (o.cap === 'topi') add(loft([[1.662, .079, .093], [1.72, .076, .088], [1.742, .06, .07]].map(r => E(0, r[0], -.005, r[1], r[2], 16)), .5), 0xf4f1e8, H);
    if (o.cap === 'pakol') { add(loft([[1.655, .083, .098], [1.675, .099, .113], [1.695, .095, .11], [1.705, .075, .09]].map(r => E(0, r[0], -.005, r[1], r[2], 16))), 0x8a7452, H); add(loft([[1.7, .084, .098], [1.725, .08, .094], [1.732, .04, .05]].map(r => E(0, r[0], -.005, r[1], r[2], 16)), .5), 0x9c8560, H); }
    if (o.cap === 'helmet') add(loft([[1.53, .09, .1, -.03], [1.6, .104, .118, -.02], [1.68, .1, .118, -.01], [1.74, .07, .085, -.01], [1.762, .02, .03, -.01]].map(r => E(0, r[0], r[3], r[1], r[2], 16))), o.helmetCol || 0xb01818, H);
    if (o.turban) add(loft([[1.655, .092, .105], [1.69, .118, .13], [1.73, .112, .124], [1.76, .07, .085]].map(r => E(0, r[0], -.008, r[1], r[2], 16))), (x, y, z) => Math.sin(Math.atan2(x, z) * 5 + y * 90) > .2 ? o.turban : new T.Color(o.turban).multiplyScalar(.72).getHex(), H);
    if (o.shades) { for (const s of [-1, 1]) add(sph(s * .031, 1.608, .091, .024, .017, .006, 8), 0x0b0b0d, H); add(new T.BoxGeometry(.15, .006, .008).applyMatrix4(M(0, 1.614, .084)), 0x0b0b0d, H); }
    if (o.purse) add(new T.BoxGeometry(.07, .17, .24).applyMatrix4(M(.31, .74, .03)), o.purse, () => ID.foreL);
    // kameez with skirt
    const hem = female ? .42 : .56, wide = o.fat || 1;
    const torsoW = (x, y) => { if (y > 1.12) return ID.chest; if (y > .9) { const t = (y - .9) / .22; return [[ID.chest, t], [ID.hips, 1 - t]]; } const t = RD.smooth(.92, .55, y) * .72, l = RD.clamp(.5 + x * 4, 0, 1); return [[ID.hips, 1 - t], [ID.legL, t * l], [ID.legR, t * (1 - l)]]; };
    const body = [[1.475, .055, .052, -.01], [1.45, .1, .07, -.01], [1.425, .165, .085, -.006], [1.39, .196, .098, 0], [1.33, .2, .112, .004], [1.22, .185 * wide, .112 * wide, .008], [1.1, .172 * wide, .118 * wide, .01], [1, .176 * wide, .124 * wide, .008], [.9, .188 * wide, .13, 0], [.75, .2, .138, 0], [hem + .05, .212, .15, 0], [hem, .216, .155, 0]].reverse();
    const btn = o.placket === undefined ? new T.Color(kz).multiplyScalar(.75).getHex() : o.placket;
    if (o.pants) { add(loft(body.filter(b => b[0] > .85).map(r => E(0, r[0], r[3], r[1] * .95, r[2] * .95, 20))), (x, y, z) => z > .05 && Math.abs(x) < .025 && o.tie ? o.tie : shade(x, y, z), torsoW); }
    else { add(loft(body.map(r => E(0, r[0], r[3], r[1], r[2], 20))), (x, y, z) => z > 0 && Math.abs(x) < .035 && y > 1.08 ? btn : shade(x, y, z), torsoW); add(loft([[1.44, .07, .068], [1.485, .058, .058]].map(r => E(0, r[0], -.01, r[1], r[2], 14)), .5), btn, () => ID.chest); }
    if (o.vest) add(loft([[.88, .2, .138, 0], [1, .188, .134, .008], [1.1, .184, .128, .01], [1.22, .197, .122, .008], [1.33, .209, .121, .004], [1.4, .196, .106, 0], [1.44, .12, .082, -.008]].map(r => E(0, r[0], r[3], r[1] * wide, r[2], 24))), (x, y, z) => z > .02 && Math.abs(x) < (y > 1.2 ? .03 + (y - 1.2) * .28 : .022) ? kz : o.vest, torsoW);
    if (female) { const d = o.dupatta || 0xc23b5e; add(loft([[1.38, .13, .12, -.03], [1.45, .095, .105, -.025], [1.52, .083, .088, -.03], [1.6, .086, .09, -.024], [1.67, .08, .096, -.012], [1.715, .055, .07, -.008], [1.735, .02, .03, -.008]].map(r => E(0, r[0], r[3], r[1], r[2], 18))), d, (x, y) => y > 1.48 ? ID.head : ID.chest); add(loft([[.98, .2, .03, .12], [1.2, .18, .03, .115], [1.36, .15, .035, .09], [1.44, .1, .04, .05]].map(r => E(0, r[0], r[3], r[1], r[2], 14))), d, (x, y) => torsoW(x, y)); }
    if (o.chadar) add(loft([[1, .225, .15], [1.2, .225, .14], [1.36, .222, .125], [1.45, .12, .085]].map(r => E(0, r[0], 0, r[1], r[2], 18))), o.chadar, (x, y) => ID.chest);
    if (o.apron) add(loft([[.6, .16, .02, .145], [1, .14, .02, .128], [1.3, .1, .02, .115]].map(r => E(0, r[0], r[3], r[1], r[2], 12))), o.apron, torsoW);
    if (o.bag) { add(new T.CapsuleGeometry(.12, .2, 4, 10).applyMatrix4(M(0, 1.22, -.17, 1, 1, .62)), o.bag, () => ID.chest); for (const s of [-1, 1]) add(RD.tube([[s * .1, 1.43, -.08, .016], [s * .11, 1.42, .08, .016], [s * .12, 1.25, .118, .016]], 6), o.bag, () => ID.chest); }
    // arms
    for (const s of [1, -1]) { const U = s > 0 ? ID.armL : ID.armR, F = s > 0 ? ID.foreL : ID.foreR, sl = o.short ? skin : kw;
      const w = (x, y) => { if (y > 1.2) return U; if (y < 1.08) return F; const t = (y - 1.08) / .12; return [[U, t], [F, 1 - t]]; };
      add(RD.tube([[s * .165, 1.415, 0, .05], [s * .19, 1.38, 0, .063], [s * .215, 1.26, 0, .057], [s * .235, 1.14, .004, .05]], 12), kw, w); add(RD.tube([[s * .233, 1.16, .003, .05], [s * .25, 1.02, .014, .048], [s * .262, .9, .025, .046]], 12), sl, w);
      add(RD.tube([[s * .26, .92, .024, .026], [s * .264, .87, .03, .03], [s * .264, .82, .036, .028], [s * .26, .765, .045, .013]], 8), skin, () => F); add(RD.tube([[s * .25, .875, .045, .012], [s * .238, .83, .064, .009]], 6), skin, () => F); }
    // shalwar / trousers, feet
    for (const s of [1, -1]) { const U = s > 0 ? ID.legL : ID.legR, D = s > 0 ? ID.shinL : ID.shinR; const w = (x, y) => { if (y > .58) return U; if (y < .42) return D; const t = (y - .42) / .16; return [[U, t], [D, 1 - t]]; }; const b = o.pants ? [.092, .085, .066, .06, .055] : [.112, .118, .108, .09, .058];
      add(loft([[.97, b[0], .09], [.75, b[1], .096], [.5, b[2], .1], [.28, b[3], .1], [.09, b[4], .1]].reverse().map(r => E(s * r[2], r[0], 0, r[1], r[1] * 1.06, 14))), o.pants || sz, w);
      add(RD.tube([[s * .1, .12, 0, .036], [s * .1, .06, 0, .038]], 8), skin, () => D); add(loft([[0, .048, .13, .05], [.035, .05, .132, .048], [.065, .042, .1, .03], [.088, .03, .05, 0]].map(r => E(s * .102, r[0], r[3], r[1], r[2], 12))), o.shoe || 0x2b1a10, () => D); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(sw, 4)); return g;
  }
  const SK = [0xb98560, 0xa8744f, 0xc6946c, 0x92613f, 0xbf8a63];
  const LOOKS = [
    { kameez: 0xe9e4d6, skin: SK[0], beard: 1 }, { kameez: 0x5b7f9c, skin: SK[1] }, { kameez: 0x6c6a52, skin: SK[2], vest: 0x2a2620, cap: 'pakol', beard: 1 }, { kameez: 0xf1efe8, skin: SK[3], vest: 0x1b1d22 },
    { kameez: 0x8a7a63, skin: SK[1], chadar: 0x5d4632, beard: 1, beardCol: 0xbab4aa, hair: 0xbab4aa, cap: 'topi' }, { kameez: 0x39424d, skin: SK[2] }, { kameez: 0x9fb0a0, skin: SK[4], cap: 'topi', beard: 1 }, { kameez: 0xc9b48c, skin: SK[0], fat: 1.25 },
    { kameez: 0x2f5d50, skin: SK[3], vest: 0x4a3524, fat: 1.15 }, { kameez: 0xe5e8ec, pants: 0x3b4552, skin: SK[2], bag: 0x1f3a63, tie: 0x7a1020, shoe: 0x151515 }, { kameez: 0x9db8d6, pants: 0x27303d, skin: SK[4], bag: 0x5a1f1f, shoe: 0x151515 },
    { kameez: 0xc2476a, shalwar: 0xf1e9dd, female: 1, dupatta: 0xf1d7a8, skin: SK[2] }, { kameez: 0x2d7f86, shalwar: 0x2d7f86, female: 1, dupatta: 0xe7e2cf, skin: SK[0] }, { kameez: 0x191919, shalwar: 0x191919, female: 1, dupatta: 0x191919, skin: SK[4] }, { kameez: 0xd79a2b, shalwar: 0x6d1f3d, female: 1, dupatta: 0x6d1f3d, skin: SK[1] },
    { kameez: 0xd6d2c6, skin: SK[3], apron: 0xb34a2a, cap: 'topi' },
    // 16-20 well-off Islamabad
    { kameez: 0x1c2436, pants: 0x1c2436, skin: SK[2], tie: 0x9c1c2a, shoe: 0x0c0c0c, shades: 1 }, { kameez: 0xf7f5ef, skin: SK[2], vest: 0x14161c, shades: 1, shoe: 0x3a2112 },
    { kameez: 0xe87fa8, shalwar: 0xf6eee4, female: 1, dupatta: 0xf6dfe8, skin: SK[2], shades: 1, purse: 0x8a5a2b }, { kameez: 0xc2362f, pants: 0x2d4a73, short: 1, skin: SK[4], shoe: 0xf2f2f2 }, { kameez: 0x3f8f6d, shalwar: 0xfaf5e8, female: 1, dupatta: 0xfaf5e8, skin: SK[4], purse: 0x1a1a1a },
    // 21-25 working Rawalpindi
    { kameez: 0x8f8570, skin: SK[3], dirty: 1, turban: 0xb03a2e, shoe: SK[3], beard: 1 }, { kameez: 0x6f6658, skin: SK[3], dirty: 1, chadar: 0x4f463b, beard: 1, hair: 0x8d8880, beardCol: 0x8d8880, shoe: SK[3] }, { kameez: 0x55708a, skin: SK[1], dirty: 1, short: 1, shoe: 0x5a4632 },
    { kameez: 0x7a4a52, shalwar: 0x5d5348, female: 1, dupatta: 0x6b6152, skin: SK[3], dirty: 1, shoe: SK[3] }, { kameez: 0xa59a80, skin: SK[1], dirty: 1, turban: 0xe8e2d0, chadar: 0x8c7a58 },
    // 26 rescue medic
    { kameez: 0xe8701a, pants: 0x1b2a4a, vest: 0xdfe63a, skin: SK[0], shoe: 0x111111 },
  ];
  RD.POOL = { isb: [1, 3, 5, 9, 10, 11, 12, 13, 16, 16, 17, 17, 18, 19, 20, 20], pindi: [0, 1, 2, 4, 6, 7, 8, 13, 14, 15, 21, 21, 22, 23, 23, 24, 25], beggar: [22, 24], medic: 26 };
  const geos = [];
  const geo = i => geos[i] || (geos[i] = build(LOOKS[i]));
  RD.looks = LOOKS.length;

  const POSES = RD.POSES = {
    sit: { hips: [0, 0, 0], legL: [-1.5, 0, .06], legR: [-1.5, 0, -.06], shinL: [1.5, 0, 0], shinR: [1.45, 0, 0], armL: [-.5, 0, .05], armR: [-.5, 0, -.05], foreL: [-.75, 0, 0], foreR: [-.75, 0, 0], chest: [-.04, 0, 0] },
    drive: { hips: [0, 0, 0], legL: [-1.88, 0, .12], legR: [-1.88, 0, -.12], shinL: [1.5, 0, 0], shinR: [1.5, 0, 0], armL: [-.85, 0, .12], armR: [-.85, 0, -.12], foreL: [-.55, 0, 0], foreR: [-.55, 0, 0], chest: [.06, 0, 0] },
    ride: { hips: [.1, 0, 0], legL: [-1.2, 0, .3], legR: [-1.2, 0, -.3], shinL: [1.55, 0, 0], shinR: [1.55, 0, 0], armL: [-.95, 0, .14], armR: [-.95, 0, -.14], foreL: [-.3, 0, 0], foreR: [-.3, 0, 0], chest: [.16, 0, 0], head: [-.2, 0, 0] },
    stand: { armL: [.03, 0, .07], armR: [.03, 0, -.07], foreL: [-.15, 0, 0], foreR: [-.15, 0, 0] },
    cheer: { armL: [.1, 0, .2], armR: [-2.5, 0, -.3], foreL: [-.6, 0, 0], foreR: [-.4, 0, 0], legL: [0, 0, .1], legR: [0, 0, -.1], head: [0, .4, 0] },
    hang: { armL: [-2.5, 0, .1], armR: [-1.5, 0, -.2], foreL: [-.3, 0, 0], foreR: [-.5, 0, 0], legL: [-.2, 0, 0], legR: [.35, 0, -.15], shinR: [.5, 0, 0], chest: [-.1, 0, 0], head: [0, .8, 0] },
    squat: { legL: [-1.45, 0, .55], legR: [-1.45, 0, -.55], shinL: [2, 0, 0], shinR: [2, 0, 0], armL: [-.4, 0, .1], armR: [-1, 0, -.1], foreL: [-.8, 0, 0], foreR: [-.5, 0, 0], chest: [.2, 0, 0] },
  };
  // Static posed geometry (drivers, riders, seated customers); optional custom look.
  RD.posedPerson = (look, pose) => {
    const g = (typeof look === 'object' ? build(look) : geo(look)), bs = makeSkeleton(), p = POSES[pose]; for (const k in p) bs[ID[k]].rotation.set(...p[k]);
    bs[0].updateMatrixWorld(true); const mats = bs.map((b, i) => b.matrixWorld.clone().multiply(inverses[i]));
    const P = g.attributes.position, N = g.attributes.normal, I = g.attributes.skinIndex, W = g.attributes.skinWeight, out = new T.BufferGeometry(), np = new Float32Array(P.count * 3), nn = new Float32Array(P.count * 3), v = new T.Vector3(), n = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3();
    for (let i = 0; i < P.count; i++) { a.set(0, 0, 0); b.set(0, 0, 0); for (let k = 0; k < 4; k++) { const w = W.getComponent(i, k); if (!w) continue; const m = mats[I.getComponent(i, k)]; v.fromBufferAttribute(P, i).applyMatrix4(m); a.addScaledVector(v, w); n.fromBufferAttribute(N, i).transformDirection(m); b.addScaledVector(n, w); } b.normalize(); a.toArray(np, i * 3); b.toArray(nn, i * 3); }
    out.setAttribute('position', new T.BufferAttribute(np, 3)); out.setAttribute('normal', new T.BufferAttribute(nn, 3)); out.setAttribute('color', g.attributes.color.clone()); out.setAttribute('uv', new T.BufferAttribute(new Float32Array(P.count * 2), 2)); out.translate(0, -.92, 0); return out; // origin at hips
  };
  RD.Person = class {
    constructor(look, scale = 1) {
      this.look = look; this.female = !!LOOKS[look].female; const bones = makeSkeleton(); this.b = Object.fromEntries(bones.map(b => [b.name, b]));
      this.mesh = new T.SkinnedMesh(geo(look), RD.mats.skin); this.mesh.add(bones[0]); this.mesh.bind(new T.Skeleton(bones, inverses.map(m => m.clone())), new T.Matrix4()); this.mesh.castShadow = true; this.mesh.receiveShadow = true; this.mesh.scale.setScalar(scale); this.mesh.frustumCulled = true; this.mesh.boundingSphere = new T.Sphere(new T.Vector3(0, .9, 0), 1.2); this.phase = Math.random() * 6;
    }
    // mode: walk | idle | talk | scared | sit | wave
    pose(mode, dt, speed = 1.3) {
      const b = this.b; this.phase += dt * (mode === 'walk' ? speed * 4.1 : mode === 'run' ? 11 : 2); const t = this.phase, k = Math.min(1, dt * 12 + .001);
      const set = (n, x, y = 0, z = 0) => { const r = b[n].rotation; r.x += (x - r.x) * k; r.y += (y - r.y) * k; r.z += (z - r.z) * k; };
      let lift = 0;
      if (mode === 'walk' || mode === 'run') { const a = mode === 'run' ? .8 : .44, s = Math.sin(t), q = mode === 'run' ? 1 : .55; set('legL', -s * a); set('legR', s * a); set('shinL', q * Math.max(0, Math.cos(t)) * 1.2 + .05); set('shinR', q * Math.max(0, -Math.cos(t)) * 1.2 + .05); set('armL', s * a * .75, 0, .07); set('armR', -s * a * .75, 0, -.07); set('foreL', -.25); set('foreR', -.25); set('chest', .03, s * .06, 0); set('head', 0, -s * .04); lift = Math.abs(Math.cos(t)) * .025 - .015; }
      else if (mode === 'scared') { set('armL', -2.1, 0, .5); set('armR', -2.1, 0, -.5); set('foreL', -.6); set('foreR', -.6); set('chest', -.16); set('head', .1); set('legL', -.3); set('legR', .25); set('shinL', .4); set('shinR', .15); }
      else if (mode === 'talk') { set('armL', -.5 + Math.sin(t * 1.3) * .25, 0, .1); set('armR', .03, 0, -.07); set('foreL', -1 + Math.sin(t * 2.1) * .35); set('foreR', -.2); set('head', Math.sin(t * 1.7) * .06, Math.sin(t * .6) * .25); set('chest', 0, Math.sin(t * .5) * .06); set('legL', 0); set('legR', 0); set('shinL', .03); set('shinR', .03); }
      else if (mode === 'wave') { set('armR', -2.4, 0, -.25); set('foreR', -.35, 0, Math.sin(t * 4) * .4); set('armL', .03, 0, .07); set('foreL', -.15); set('legL', 0); set('legR', 0); set('shinL', .02); set('shinR', .02); set('head', 0, 0); set('chest', 0); }
      else if (mode === 'down') { const s = Math.sin(t * 1.1); set('armL', -.5, 0, 1.1); set('armR', -.9 + s * .12, 0, -.35); set('foreL', -.5); set('foreR', -1.2); set('legL', -.5 + s * .08, 0, .18); set('legR', .05, 0, -.2); set('shinL', 1); set('shinR', .15); set('chest', 0, .1); set('head', s * .08, .5); }
      else if (mode === 'kneel') { set('legL', -1.5); set('shinL', 1.6); set('legR', .05); set('shinR', 1.6); set('chest', .5); set('head', .3); set('armL', -.9 + Math.sin(t * 3) * .12, 0, .05); set('armR', -.9 - Math.sin(t * 3) * .12, 0, -.05); set('foreL', -.4); set('foreR', -.4); lift = -.42; }
      else if (mode === 'carry') { const s = Math.sin(t); this.phase += dt * speed * 4.1; set('legL', -s * .44); set('legR', s * .44); set('shinL', Math.max(0, Math.cos(t)) * .65 + .05); set('shinR', Math.max(0, -Math.cos(t)) * .65 + .05); set('armL', -.2, 0, .04); set('armR', -.2, 0, -.04); set('foreL', -.35); set('foreR', -.35); set('chest', .08); set('head', 0); lift = Math.abs(Math.cos(t)) * .02 - .015; }
      else if (mode === 'beg') { for (const n in POSES.squat) set(n, ...POSES.squat[n]); set('armR', -1.15 + Math.sin(t * .9) * .12, 0, -.05); set('foreR', -.25); set('head', -.1, Math.sin(t * .4) * .4); lift = -.76; }
      else if (mode === 'sit') { for (const n in POSES.sit) set(n, ...POSES.sit[n]); set('head', Math.sin(t * .6) * .06, Math.sin(t * .35) * .4); lift = -.46; }
      else { set('armL', .03, 0, .07); set('armR', .03, 0, -.07); set('foreL', -.15); set('foreR', -.15); set('legL', 0); set('legR', 0); set('shinL', .02); set('shinR', .02); set('head', Math.sin(t * .3) * .05, Math.sin(t * .23) * .35); set('chest', Math.sin(t * .8) * .015); }
      b.hips.position.y = .92 + lift;
    }
  };
}
