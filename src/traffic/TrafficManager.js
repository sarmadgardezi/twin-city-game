// Left-hand traffic. Every vehicle steers its front axle along a smooth path and the rear axle follows at wheelbase
// distance, so it turns like a real vehicle: no sideways slip, no spinning on the spot, no snapping to a new heading.
// States: Driving, Following, Braking, Stopped, Turning, Overtaking, Yielding, Parking (at a bus stop), Recovering.
'use strict';
{
  const { T } = RD, C = RD.TRAFFIC, DB = RD.VEHICLES, rnd = Math.random, clamp = RD.clamp, hypot = Math.hypot, sin = Math.sin, cos = Math.cos;
  const pickW = list => { let t = 0; for (const l of list) t += l[1]; let r = rnd() * t; for (const l of list) if ((r -= l[1]) <= 0) return l[0]; return list[0][0]; };
  const inBazaar = n => n.z >= 600 && Math.abs(n.x) < 200, heavy = k => !!DB[k].mainOnly, cat = k => DB[k].category;
  const STOPS = new Set(C.busStop.kinds), q0 = {}, q1 = {}, q2 = {}, MAX_MODELS = 64; // model types kept in memory at once
  let blobMat = null; RD.blob = (w, l) => { blobMat = blobMat || new T.MeshBasicMaterial({ map: RD.tex.puff, color: 0, transparent: true, opacity: .55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }); const m = new T.Mesh(new T.PlaneGeometry(w, l), blobMat); m.rotation.x = -Math.PI / 2; m.position.y = .025; return m; };
  const built = new Set(), byCat = {}; for (const id in DB) if (DB[id].spawnWeight > 0) (byCat[DB[id].category] = byCat[DB[id].category] || []).push(id);
  // weighted choice: category share first, then the model, favouring old or new according to the city
  const choose = (zone, ok, knownOnly) => { for (let i = 0; i < 12; i++) { const c = pickW(Object.entries(C.mix[zone])), list = (byCat[c] || []).filter(k => ok(k) && (!knownOnly || built.has(k))); if (list.length) return pickW(list.map(k => [k, DB[k].spawnWeight * (C.era[zone][DB[k].era] || 1)])); } return 'cd70'; };
  RD.chooseVehicle = choose;
  const at = (c, d, o) => { let i = 0; while (i < c.s.length - 2 && c.s[i + 1] < d) i++; const a = c.pts[i], b = c.pts[i + 1], l = c.s[i + 1] - c.s[i] || 1, t = clamp((d - c.s[i]) / l, 0, 1); o.x = a[0] + (b[0] - a[0]) * t; o.z = a[1] + (b[1] - a[1]) * t; o.dx = (b[0] - a[0]) / l; o.dz = (b[1] - a[1]) / l; return o; };

  RD.Traffic = class {
    constructor(scene) { this.scene = scene; this.list = []; this.pool = {}; this.base = 0; this.honkT = 0; this.growT = 0; this.clock = 0; this.ids = 0; }
    want(p) { return Math.min(90, Math.round(this.base * C.crowd[RD.zoneAt(p.x, p.z)])); }
    setCount(n, p) { this.base = n; this.trim(this.want(p)); while (this.list.length < this.want(p)) this.add(p, 40); }
    trim(n) { while (this.list.length > n && this.list.some(v => !v.special)) this.remove(this.list.findLast(v => !v.special)); }
    add(p, min) { const v = { id: ++this.ids, m: null, x: 1e4, z: 1e4, v: 0, h: 0, stuck: 0, ignore: 0, hornT: 0, pitch: 0, pv: 0, roll: 0, filt: 0, st: 0, latV: 0, yaw: 0, jw: 0, state: 'Driving', e: RD.edges[0], s: 0, li: 0, lat: RD.edges[0].lanes[0] }; this.list.push(v); this.setKind(v, choose(RD.zoneAt(p.x, p.z), () => true, built.size >= MAX_MODELS)); this.respawn(v, p, min); return v; }
    release(v) { this.unclaim(v); if (v.m) { this.scene.remove(v.m.group); (this.pool[v.m.kind] = this.pool[v.m.kind] || []).push(v.m); v.m = null; } }
    remove(v) { this.freePassengers(v); this.release(v); this.list.splice(this.list.indexOf(v), 1); }
    setKind(v, kind) {
      if (v.m && v.m.kind === kind) return; this.release(v); built.add(kind); const stock = this.pool[kind], c = DB[kind], ph = c.physics;
      const m = stock && stock.length ? stock.splice(rnd() * stock.length | 0, 1)[0] : RD.makeVehicle(kind); if (!m.blob) { m.blob = RD.blob(m.W * 1.5, m.L * 1.25); m.group.add(m.blob); } m.group.rotation.set(0, 0, 0); m.group.visible = false; m.lights(false, false, false); this.scene.add(m.group);
      Object.assign(v, { m, c, ph, L: m.L, W: m.W, wb: m.wheelbase, rear: -m.rear, nose: m.L / 2 - m.front, vmax: ph.vmax * (.86 + rnd() * .22), cart: RD.CARTS.has(kind), sh: undefined });
    }
    populate(p) { for (const v of this.list) if (!v.special) { this.unclaim(v); this.freePassengers(v); v.x = v.z = 9999; } this.trim(this.want(p)); while (this.list.length < this.want(p)) this.add(p, 22); for (const v of this.list) if (v.x === 9999) this.respawn(v, p, 22); }
    // could the player see this spot? used so that nothing pops into view
    seen(x, z) { const c = RD.game.camera, dx = x - c.position.x, dz = z - c.position.z, d = hypot(dx, dz); if (d > 190) return false; const e = c.matrixWorld.elements, fx = -e[8], fz = -e[10], fl = hypot(fx, fz) || 1; if ((dx * fx + dz * fz) / (d * fl || 1) < .55) return d < 14; for (let t = 10; t < d - 6; t += 3) if (RD.hitStatic(c.position.x + dx / d * t, c.position.z + dz / d * t, -.2)) return false; return true; }
    settle(v) { const q = RD.edgePos(v.e, v.s, v.lat, q0); v.h = Math.atan2(q.dx, q.dz); v.rx = q.x - q.dx * v.wb; v.rz = q.z - q.dz * v.wb; v.x = v.rx + q.dx * v.rear; v.z = v.rz + q.dz * v.rear; v.yaw = v.st = v.latV = v.roll = v.pitch = v.pv = 0; }
    respawn(v, p, min = 120) {
      const pindi = RD.zoneAt(p.x, p.z) === 'pindi', zoneP = pindi ? 'pindi' : 'isb', max = C.radius[zoneP], start = min < 50, gap = C.spacing[zoneP];
      const mine = (RD.nearRoads(p.x, p.z)[0] || {}).road, near = RD.edges.filter(e => e.len > 30 && e.pts.some(a => { const d = hypot(a[0] - p.x, a[1] - p.z); return d > min && d < max; })); if (!near.length) return false;
      for (let tries = 0; tries < 40; tries++) {
        const e = near[rnd() * near.length | 0]; if (pindi && tries < 12 && e.road !== mine) continue; if (pindi && tries < 25 && !(inBazaar(e.from) && inBazaar(e.to) && e.road.name !== 'IJP Road')) continue; const s = 8 + rnd() * (e.len - 12), li = rnd() * e.lanes.length | 0, q = RD.edgePos(e, s, e.lanes[li], {}), d = hypot(q.x - p.x, q.z - p.z); if (d < min || d > max) continue;
        const ahead = (q.x - p.x) * sin(p.h) + (q.z - p.z) * cos(p.h) > 0; if (pindi && tries < 22 && (start ? d > 85 : !ahead)) continue; if (!start && this.seen(q.x, q.z) && d < (pindi ? 105 : 170)) continue;
        const zone = RD.zoneAt(q.x, q.z), bazaar = zone === 'pindi' && inBazaar(e.from) && inBazaar(e.to), ok = k => !(heavy(k) && !e.main) && !(RD.CARTS.has(k) && !bazaar) && k !== 'police' || k === 'police' && zone === 'isb';
        let kind = C.must[zone].find(k => ok(k) && !this.list.some(o => o !== v && o.m && o.m.kind === k && o.x < 9e3 && RD.zoneAt(o.x, o.z) === zone)); if (!kind) kind = choose(zone, ok, built.size >= MAX_MODELS || !start && rnd() < .8);
        const len = kind === 'bus' || heavy(kind) ? 8 : 4; if (this.list.some(o => o !== v && hypot(o.x - q.x, o.z - q.z) < Math.max(gap, (o.L + len) / 2 + 2.5))) continue;
        this.freePassengers(v); this.setKind(v, kind); this.unclaim(v);
        const slow = v.cart || cat(kind) === 'bike' || cat(kind) === 'rick' || heavy(kind);
        Object.assign(v, { e, s, li: slow ? e.lanes.length - 1 : li, v: v.vmax * (pindi ? .3 : .6), turn: null, plan: null, next: null, stuck: 0, ignore: 0, filt: 0, jw: 0, push: 0, hurry: 0, skirt: 0, pw: 0, latT: undefined, stopAt: STOPS.has(kind) && s < e.len * .4 && e.len > 45 && rnd() < .7 ? e.len * (.5 + rnd() * .15) : null, dwell: 0, reckless: rnd() < C.reckless, state: 'Driving' }); v.lat = e.lanes[v.li]; this.settle(v); return true;
      }
      return false;
    }
    // a vehicle on a fixed list of edges (the ambulance)
    addSpecial(kind, e, s, route) { const v = this.add({ x: 1e6, z: 0, h: 0 }, 1e9); this.setKind(v, kind); Object.assign(v, { special: { route }, e, s, li: 0, lat: e.main ? 5.3 : .95, v: 12, vmax: 16.5, turn: null, plan: null, next: null, stopAt: null }); this.settle(v); return v; }
    pickNext(v) {
      if (v.special && v.special.route.length) return v.special.route.shift();
      const back = o => o.to === v.e.from, fit = o => !back(o) && (o.main || !heavy(v.m.kind)) && (!v.cart || inBazaar(o.to)); let outs = v.e.to.out.filter(fit); if (!outs.length) outs = v.e.to.out.filter(o => !back(o)); if (v.e.lanes.length > 1 && !v.e.to.circle) { const e = v.e, a = RD.edgePos(e, e.len, 0, {}), turn = o => { const b = RD.edgePos(o, 0, 0, {}); return RD.angDiff(Math.atan2(b.dx, b.dz), Math.atan2(a.dx, a.dz)); }, ours = outs.filter(o => v.li ? turn(o) > -.6 : turn(o) < .6); if (ours.length) outs = ours; } return outs.length ? outs[rnd() * outs.length | 0] : v.e.to.out[0];
    }
    laneLat(v, e, li) { return v.special ? (e.main ? 5.3 : .95) : e.lanes[Math.min(li, e.lanes.length - 1)]; }
    // smooth curve for the front axle from this edge to the next
    makeTurn(v) {
      const e = v.e, n = v.next, a = RD.edgePos(e, e.len, v.lat, {}), li = Math.min(v.li, n.lanes.length - 1), lat2 = this.laneLat(v, n, li), b = RD.edgePos(n, 0, lat2, {}); let pts = []; const bend = RD.angDiff(Math.atan2(b.dx, b.dz), Math.atan2(a.dx, a.dz));
      const bez = (P, pd, Q, qd, k, n) => { const d = hypot(Q[0] - P[0], Q[1] - P[1]), h = d * k; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, c0 = u * u * u, c1 = 3 * u * u * t, c2 = 3 * u * t * t, c3 = t * t * t; pts.push([c0 * P[0] + c1 * (P[0] + pd[0] * h) + c2 * (Q[0] - qd[0] * h) + c3 * Q[0], c0 * P[1] + c1 * (P[1] + pd[1] * h) + c2 * (Q[1] - qd[1] * h) + c3 * Q[1]]); } };
      if (e.to.circle) { // curve onto the ring, round it, curve off again
        const Rr = v.li ? 23 : 18.5, w = .42; let a0 = Math.atan2(a.z, a.x), a1 = Math.atan2(b.z, b.x); while (a1 < a0 + .35) a1 += Math.PI * 2; const s0 = a0 + w, s1 = Math.max(s0 + .05, a1 - w), P = t => [cos(t) * Rr, sin(t) * Rr], D = t => [-sin(t), cos(t)];
        bez([a.x, a.z], [a.dx, a.dz], P(s0), D(s0), .36, 10); const k = Math.max(1, Math.ceil((s1 - s0) / .09)); for (let i = 1; i < k; i++) pts.push(P(s0 + (s1 - s0) * i / k)); bez(P(s1), D(s1), [b.x, b.z], [b.dx, b.dz], .36, 10); pts = pts.filter((q, i) => !i || hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) > .05);
      } else { const t90 = Math.abs(bend) > .6; bez([a.x, a.z], [a.dx, a.dz], [b.x, b.z], [b.dx, b.dz], t90 ? .39 : .34, 24); }
      const s = [0]; let R = 99; for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); for (let i = 2; i < pts.length - 2; i++) { const A = pts[i - 2], B = pts[i], D = pts[i + 2], t = Math.abs(RD.angDiff(Math.atan2(D[0] - B[0], D[1] - B[1]), Math.atan2(B[0] - A[0], B[1] - A[1]))); if (t > .01) R = Math.min(R, (s[i + 2] - s[i - 2]) / 2 / t); }
      return { pts, s, len: s[s.length - 1] || .1, at: 0, lat2, li, bend, R, circle: !!e.to.circle, vmax: Math.max(v.cart ? 1.6 : 2.6, Math.sqrt(v.ph.latG * Math.max(3, R))) };
    }
    guide(v, ds, o) { if (v.turn) { const d = v.turn.at + ds; return d <= v.turn.len ? at(v.turn, d, o) : RD.edgePos(v.next, d - v.turn.len, v.turn.lat2, o); } const s = v.s + ds, over = s - v.e.len; if (over <= 0 || !v.plan) { const need = (v.latT ?? v.lat) - v.lat, k = (v.skirt > 0 ? .45 : .15) * ds; return RD.edgePos(v.e, s, v.lat + clamp(need, -k, k), o); } return over < v.plan.len ? at(v.plan, over, o) : RD.edgePos(v.next, over - v.plan.len, v.plan.lat2, o); }

    // ---- junctions: a vehicle must reserve its path before entering ----
    unclaim(v) { if (v.claim) { v.claim.claims = v.claim.claims.filter(c => c.v !== v); v.claim = null; } }
    crosses(a, b, d) { for (let i = 0; i < a.length; i += 2) for (let j = 0; j < b.length; j += 2) { const x = a[i][0] - b[j][0], z = a[i][1] - b[j][1]; if (x * x + z * z < d * d) return true; } return false; }
    mayEnter(v) {
      const n = v.e.to; if (v.claim === n) return true; n.claims = n.claims || []; let ok = true;
      if (!v.special) {
        const pts = v.plan.pts;
        if (n.circle) { const p0 = pts[Math.min(8, pts.length - 1)], a0 = Math.atan2(p0[1], p0[0]); for (const o of this.list) if (o !== v && o.turn && o.turn.circle) { const f = ((a0 - Math.atan2(o.z, o.x)) % 6.2832 + 6.2832) % 6.2832; if (f < .75 || f > 6.1) { ok = false; break; } } }
        else for (const c of n.claims) if ((c.from !== v.e || Math.abs(c.lat - v.lat) > 1.5) && this.crosses(c.pts, pts, (c.v.W + v.W) / 2 + .7)) { ok = false; break; }
        // keep the box clear: wait until there is room on the far side
        if (ok && v.jw < 14) for (const o of this.list) if (o !== v && !o.turn && o.e === v.next && o.v < 1.5 && Math.abs(o.lat - v.plan.lat2) < 1.6 && o.s - o.L < v.L + 2.5) { ok = false; break; }
        // fair turns: let whoever has waited much longer go first
        if (ok && !n.circle) for (const o of this.list) if (o !== v && o.e.to === n && !o.turn && !o.claim && o.plan && o.jw > v.jw + 4 && o.jw < 14 && o.e !== v.e && this.crosses(o.plan.pts, pts, 2.4)) { ok = false; break; }
      }
      if (ok) { n.claims.push({ v, from: v.e, lat: v.lat, pts: v.plan.pts }); v.claim = n; v.claimFrom = v.e; } return ok;
    }

    honk(v) { this.honkT = (RD.zoneAt(v.x, v.z) === 'pindi' ? .5 : 1.6) + rnd() * 1.4; v.hornT = 2.5 + rnd() * 5; const c = cat(v.m.kind), big = c === 'truck' || c === 'bus'; RD.audio.play(big ? (rnd() < .5 ? 'horn_air' : 'horn_truck') : c === 'bike' ? 'horn_bike' : c === 'rick' ? 'horn_rick' : 'horn_car', { bus: 'traffic', pos: v, ref: 8, rate: .92 + rnd() * .16 }); }
    // the player sounded the horn: whoever is in front hurries or pulls over
    horned(p) { const fx = sin(p.h), fz = cos(p.h); for (const v of this.list) { const dx = v.x - p.x, dz = v.z - p.z, f = dx * fx + dz * fz, l = Math.abs(dx * fz - dz * fx); if (v.special || f < 1 || f > 18 || l > 3 || cos(RD.angDiff(v.h, p.h)) < .5) continue; v.hurry = 4; v.push = 5; if (v.e.lanes.length > 1 && v.li === 0 && !v.turn && this.laneClear(v, 1, p)) v.li = 1; if (rnd() < .25 && v.hornT < 0) setTimeout(() => v.m && this.honk(v), 500 + rnd() * 700); } }
    laneClear(v, li, p, round) { const dx = sin(v.h), dz = cos(v.h), dl = v.e.lanes[li] - v.lat; const free = (o, L, ov) => { const rx = o.x - v.x, rz = o.z - v.z, f = rx * dx + rz * dz, l = rx * dz - rz * dx; if (round && o === p) return true; if (Math.abs(l - dl) > 1.95 && !(o.e === v.e && !o.turn && Math.abs((o.latT ?? o.lat) - v.e.lanes[li]) < 1.5)) return true; const m = (v.L + L) / 2 + 2; return f > m + Math.max(0, v.v - ov) * 1.4 || f < -m - Math.max(0, ov - v.v) * 1.6; }; return free(p, 2.8, p.v) && this.list.every(o => o === v || free(o, o.L, o.v)); }
    freePassengers(v) { for (const q of v.board || []) if (q.gather && q.gather.v === v) { q.gather = null; if (RD.game.peds) RD.game.peds.place(q, RD.game.player); } v.board = null; }

    update(dt, p, peds, clock) {
      const all = this.list, pindi = RD.zoneAt(p.x, p.z) === 'pindi', reach = pindi ? 150 : 300, menu = RD.game.state === 'menu', blink = clock * 1.5 % 1 < .5; this.clock = clock; this.honkT -= dt;
      if ((this.growT -= dt) < 0) { this.growT = .35; const want = this.want(p), n = all.filter(v => !v.special).length; if (n < want) this.add(p, pindi ? 60 : 120); else if (n > want) { const far = all.find(v => !v.special && hypot(v.x - p.x, v.z - p.z) > 125 && !this.seen(v.x, v.z)); if (far) this.remove(far); } }
      const sirens = all.filter(v => v.special && !v.special.hold);
      for (const v of [...all]) {
        if (v.x > 9e3) { v.m.group.visible = false; if (!v.special && (v.retry = (v.retry || 0) - dt) <= 0) { v.retry = .4; this.respawn(v, p, pindi ? 60 : 120); } continue; } // not placed yet
        const ph = v.ph, dp = hypot(v.x - p.x, v.z - p.z), dx = sin(v.h), dz = cos(v.h), lx = dz, lz = -dx, zone = RD.zoneAt(v.x, v.z), P = zone === 'pindi';
        const back = pindi && dp > 45 && (v.x - p.x) * sin(p.h) + (v.z - p.z) * cos(p.h) < -40; // queue left behind: send it round to the front
        if (!v.special && (v.retry = (v.retry || 0) - dt) <= 0 && (dp > reach || back || v.lost)) { v.retry = .3 + rnd() * .4; if (dp > reach || !this.seen(v.x, v.z)) { v.lost = false; if (this.respawn(v, p, pindi ? 60 : 120)) continue; } }
        const b = ph.brake * .5, cap = v.vmax * (P && !v.special && !v.cart ? C.pace.pindi : 1) * (v.hurry > 0 ? 1.18 : 1); v.hurry -= dt; v.push -= dt; let want = cap, why = '', slow = null, red = false;
        if (!v.next) { v.next = this.pickNext(v); v.plan = null; } const left = v.turn ? 0 : v.e.len - v.s;
        if (!v.turn && left < 42 && (!v.plan || Math.abs(v.planLat - v.lat) > .06)) { v.plan = this.makeTurn(v); v.planLat = v.lat; }
        // --- look along the path ahead for anything in the way
        const look = clamp(v.v * v.v / (2 * b) + v.v * .7 + 5, 6, 34) + v.nose, side = v.special ? -.05 : v.m.bike ? .12 : P ? .2 : .32, near = [];
        if (v.ignore <= 0) for (const o of all) if (o !== v) { const rx = o.x - v.x, rz = o.z - v.z; if (rx * rx + rz * rz < (look + o.L / 2 + v.L / 2) ** 2 && rx * dx + rz * dz > -v.L / 2) near.push(o); }
        const test = (o, L, W, ov, oh, kind, g) => { // capsule against swept path: first contact distance
          const hl = Math.max(0, L / 2 - W / 2), ox = sin(oh), oz = cos(oh), al = kind ? 0 : cos(RD.angDiff(oh, v.h)); const m = (al < -.4 && !kind ? Math.min(side, .02) : kind === 2 ? .4 : side) + (v.W + W) / 2;
          if (!kind) { const f = (o.x - v.x) * dx + (o.z - v.z) * dz; if (f < (v.L * .15) && al > -.2) return; }
          const ex = g.x - o.x, ez = g.z - o.z, t = clamp(ex * ox + ez * oz, -hl, hl); return hypot(ex - ox * t, ez - oz * t) < m;
        };
        const hit = new Map(), cands = near.map(o => [o, o.L * .96, o.W, o.v, o.h, 0]); if (!menu || dp > 9) cands.push([p, 2.75, 1.35, p.v, p.h, 1]); for (const q of peds) if (hypot(q.x - v.x, q.z - v.z) < look + 6 && (q.down ? !v.special : q.crossing && !v.reckless)) cands.push([q, .7, .7, 0, v.h, 2]);
        if (cands.length) for (let d = v.nose * .5; d < look; d += 1.4) { const g = this.guide(v, d, q1); for (const c of cands) if (!hit.has(c) && test(...c, g)) { let a = Math.max(0, d - 1.4), z = d; for (let i = 0; i < 4; i++) { const k = (a + z) / 2; if (test(...c, this.guide(v, k, q2))) z = k; else a = k; } hit.set(c, z); } if (hit.size === cands.length) break; }
        for (const [[o, , , ov, oh, kind], d] of hit) { if (v.special && kind === 0 && v.ignore > 0) continue; const al = kind === 2 ? 0 : cos(RD.angDiff(oh, v.h)); if (!kind && al < .6 && o.claim && v.claim === o.claim && v.id < o.id && d > 3) continue; /* both inside a junction: lower id goes first */ const gap = d - v.nose - (kind === 1 && ov < .5 && v.e.lanes.length > 1 && !v.turn ? (v.m.bike ? 4 : 8) - Math.min(v.m.bike ? 2.7 : 6.7, Math.max(0, v.skirt || 0) * 20) : kind ? 1.3 : C.followGap[P ? 'pindi' : 'isb']) + .4, w = gap < .15 ? 0 : Math.sqrt(2 * b * gap + Math.max(0, ov * al) ** 2 * .85); if (w < want) { want = w; slow = o; why = kind === 1 ? 'player' : kind === 2 ? 'ped' : 'queue'; } }
        // --- make way for the ambulance
        let yielding = false; for (const a of sirens) if (a !== v) { const f = (v.x - a.x) * dx + (v.z - a.z) * dz, l = Math.abs((v.x - a.x) * lx + (v.z - a.z) * lz); if (f > -4 && f < 34 && l < 8 && cos(RD.angDiff(a.h, v.h)) > .6) yielding = true; } if (yielding) want = Math.min(want, cap * .6);
        if (!v.turn) {
          const toLine = left - v.nose - .6, hold = g => { if (g > -2.5) { const w = Math.sqrt(Math.max(0, 2 * b * (g - .3))); if (w < want) { want = w; why = 'line'; } red = true; } };
          if (v.e.to.signal && !v.special && !(v.m.bike && v.reckless) && v.claim !== v.e.to) { const st = RD.signalState(clock, Math.abs(dz) > Math.abs(dx)); if (st === 'r' || st === 'y' && toLine > v.v * v.v / (2 * b)) hold(toLine); }
          if (!red && v.plan && toLine < v.v * v.v / (2 * b) + 7) { if (!this.mayEnter(v)) { hold(toLine); if (v.v < .5 && (v.jw += dt) > (v.tries || 0) * 5 + 5 && !v.special) { v.tries = (v.tries || 0) + 1; v.next = this.pickNext(v); v.plan = null; } } }
          if (v.plan) want = Math.min(want, Math.sqrt(v.plan.vmax ** 2 + 2 * b * .8 * Math.max(0, left))); if (v.special && v.special.stop !== undefined && v.e === v.special.edge) want = Math.min(want, Math.sqrt(Math.max(0, 2 * 3 * (v.special.stop - v.s - .3))));
          // --- buses pull in, let people on, and leave
          if (v.stopAt !== null && v.stopAt !== undefined) { const g = v.stopAt - v.s; if (g < -6) v.stopAt = null; else if (g < 40) { want = Math.min(want, Math.sqrt(Math.max(0, 2 * 1.4 * g))); if (g < 1.2 && v.v < .4) { if (!v.dwell) { v.dwell = C.busStop.wait[0] + rnd() * (C.busStop.wait[1] - C.busStop.wait[0]); if (dp < 70) RD.audio.play('airbrake', { bus: 'traffic', pos: v, ref: 6, gain: .7 }); const door = { x: v.x + lx * (v.W / 2 + .5) + dx * (v.L / 2 - 1.5), z: v.z + lz * (v.W / 2 + .5) + dz * (v.L / 2 - 1.5) }; v.board = peds.filter(q => !q.down && !q.gather && !q.crossing && hypot(q.x - door.x, q.z - door.z) < 30).slice(0, 3); v.board.forEach((q, i) => { q.gather = { x: door.x + lx * i * .7, z: door.z + lz * i * .7, cx: v.x, cz: v.z, v }; q.arrived = false; }); } want = 0; v.state = 'Parking'; if ((v.dwell -= dt) <= 0) { v.dwell = 0; v.stopAt = null; this.freePassengers(v); } } } }
          // --- overtake using the other lane
          if (v.e.lanes.length > 1 && slow && slow.v !== undefined && v.v > 1.5 && cat(v.m.kind) !== 'truck' && !v.cart && !v.special && !v.stopAt && left > 45 && Math.abs(v.lat - v.e.lanes[v.li]) < .25 && v.v < cap * .8) { const ol = 1 - v.li; if (this.laneClear(v, ol, p)) { v.li = ol; v.over = 3; } }
          v.pw = why === 'player' && v.v < .4 && p.v < .5 ? (v.pw || 0) + dt : 0; v.skirt = (v.skirt || 0) - dt; if (v.pw > 2 && v.e.lanes.length > 1 && left > 18) { const ol = 1 - v.li; if (this.laneClear(v, ol, p, true)) { v.li = ol; v.skirt = 6; v.over = 4; v.pw = 0; v.latT = v.e.lanes[ol]; } }
        } else want = Math.min(want, v.turn.vmax); v.over = (v.over || 0) - dt;
        if (v.special && v.special.hold) want = 0;
        // --- stuck? wait patiently, then be replaced out of sight; squeeze through only as a last resort
        if (v.v < .3 && slow && why === 'queue') v.stuck += dt; else v.stuck = Math.max(0, v.stuck - dt * 3); if (v.stuck > 12 && !v.special) v.lost = true; v.dead = v.v < .3 && why === 'queue' && slow && slow.e && (v.turn ? slow.turn || slow.e !== v.e : slow.turn) ? (v.dead || 0) + dt : 0; if (v.special ? v.stuck > 2 : v.dead > 18) { v.ignore = v.special ? 1.5 : 2; v.stuck = v.dead = 0; } v.ignore -= dt;
        v.filt = v.m.bike && !v.turn && slow && v.v < 4 ? Math.min(1, v.filt + dt) : Math.max(0, v.filt - dt * .25);
        if (v.filt > .1) want = Math.min(want, 3.6); v.hornT -= dt; if (v.hornT < 0 && this.honkT < 0 && !v.cart && !v.special && !menu && dp < 60 && v.v < 2 && slow && (v.wait = (v.wait || 0) + dt) > (why === 'player' ? 1.6 : 3) && rnd() < dt * 1.4) this.honk(v); if (v.v > 2) v.wait = 0;
        // --- speed, with limited jerk
        const acc = clamp((want - v.v) / .25, -(want < v.v - 3 ? ph.brake : b * 1.15), (v.special ? 1.2 : 1) * ph.accel * (1 - .55 * v.v / Math.max(cap, 1))); v.a = RD.damp(v.a || 0, acc, acc < 0 ? 14 : 5, dt); if (want <= .01 && v.v < .25) { v.v = 0; v.a = 0; } v.v = Math.max(0, v.v + v.a * dt);
        if (v.a < -5.2 && v.v > 5 && dp < 45 && (v.sq = (v.sq || 0) - dt) < 0) { v.sq = 5; RD.audio.play('squeal', { bus: 'traffic', pos: v, ref: 6, gain: .5 }); }
        // --- advance along the path
        const step = v.v * dt;
        if (!v.turn) {
          let lat = this.laneLat(v, v.e, v.li); const kerb = v.e.road.half - v.W / 2 - .25; if (yielding && v.li === v.e.lanes.length - 1) lat = kerb; else if (v.stopAt !== null && v.stopAt !== undefined && v.stopAt - v.s < 24) lat = kerb; else if (v.filt > .3) lat += v.e.main ? 1.8 : 1.45; else if (v.push > 0 && v.li === v.e.lanes.length - 1) lat = Math.min(kerb, lat + .6); if (left < 14 && v.filt <= .3) lat = this.laneLat(v, v.e, v.li); v.latT = lat;
          const need = lat - v.lat, vLat = clamp(Math.sign(need) * Math.sqrt(2 * .7 * Math.abs(need)), -1, 1) * Math.min(1.25, v.v * (v.skirt > 0 ? .45 : .17)); v.latV += clamp(vLat - v.latV, -(v.skirt > 0 ? 4 : 1.5) * dt, (v.skirt > 0 ? 4 : 1.5) * dt); if (v.v < .2) v.latV = 0; v.lat += v.latV * dt; v.s += step;
          if (v.s >= v.e.len) { const over = v.s - v.e.len; v.s = v.e.len; v.turn = this.makeTurn(v); v.turn.at = over; v.plan = null; v.li = v.turn.li; v.latV = 0; v.jw = v.tries = 0; }
        } else { v.turn.at += step; if (v.turn.at >= v.turn.len) { const tn = v.turn; v.e = v.next; v.next = v.plan = v.turn = null; v.s = tn.at - tn.len; v.lat = tn.lat2; v.latV = 0; v.stopAt = STOPS.has(v.m.kind) && v.e.len > 45 && rnd() < .8 ? v.e.len * (.45 + rnd() * .15) : null; } }
        if (v.claim && !v.turn && v.e !== v.claimFrom && v.s > v.L * .5 + v.rear) this.unclaim(v);
        // --- rear axle follows the front
        const g = this.guide(v, 0, q0), rx0 = v.rx, rz0 = v.rz; let ax = g.x - v.rx, az = g.z - v.rz, al = hypot(ax, az) || 1; ax /= al; az /= al; v.rx = g.x - ax * v.wb; v.rz = g.z - az * v.wb; const h = Math.atan2(ax, az), dh = RD.angDiff(h, v.h); v.h = h; v.x = v.rx + ax * v.rear; v.z = v.rz + az * v.rear; const yr = dh / Math.max(dt, .004); v.yaw = RD.damp(v.yaw, yr, 10, dt);
        const wheel = clamp(RD.angDiff(Math.atan2(g.dx, g.dz), h) + (v.turn ? 0 : Math.atan2(v.latV, Math.max(v.v, 2))), -ph.steerDeg / 57.3, ph.steerDeg / 57.3); v.st = RD.damp(v.st, wheel, 9, dt);
        v.state = v.dwell ? 'Parking' : v.ignore > 0 && !v.special ? 'Recovering' : yielding ? 'Yielding' : v.v < .15 ? 'Stopped' : v.turn ? 'Turning' : v.over > 0 ? 'Overtaking' : v.a < -1.4 ? 'Braking' : slow ? 'Following' : 'Driving';
        // --- draw
        const m = v.m, gr = m.group; gr.visible = dp < 270 && !(menu && dp < 11) && !RD.game.hides(v); gr.position.set(v.x, 0, v.z); gr.rotation.y = v.h;
        if (gr.visible) {
          v.pv += ((clamp(-v.a * .0058, -.03, .035) - v.pitch) * ph.spring * 14 - v.pv * ph.damp * 11) * dt; v.pitch += v.pv * dt; v.roll = RD.damp(v.roll, clamp(v.yaw * v.v * ph.roll, -.07, .07), ph.spring, dt); m.body.rotation.x = v.pitch; m.body.rotation.z = m.bike ? 0 : v.roll; if (v.cart) m.body.position.y = Math.abs(sin(m.gait)) * .02;
          if (m.bike) { v.lean = RD.damp(v.lean || 0, clamp(Math.atan(v.v * v.yaw / 9.8), -.5, .5), 6, dt); gr.rotation.z = -v.lean; }
          m.setFar(dp > (pindi ? 40 : 48)); if (dp < 60) m.spin(v.v, dt, v.st); if (dp < 90) { const bend = v.turn ? v.turn.bend : v.plan && left < 32 ? v.plan.bend : 0, pull = v.over > 0 ? (v.li ? 1 : -1) : v.dwell || v.stopAt - v.s < 24 && v.stopAt !== null ? 1 : 0, sig = Math.abs(bend) > .5 && !(v.turn && v.turn.circle) ? Math.sign(bend) : pull; m.lights(v.a < -.7 || v.v < .2 && !v.cart, blink && sig > 0, blink && sig < 0); }
          if ((cat(m.kind) === 'truck' || cat(m.kind) === 'bus' || m.kind === 'chingchi') && dp < 60 && RD.game.smoke && rnd() < dt * (v.a > .3 ? 12 : 4)) { const r = m.L / 2; RD.game.smoke.emit(v.x - dx * r - lx * .6, .55, v.z - dz * r - lz * .6, (rnd() - .5) * .4 - dx * .6, .5 + rnd() * .5, (rnd() - .5) * .4 - dz * .6, .28, v.a > .3 ? .3 : .12, 0); }
          const sh = dp < 70; if (v.sh !== sh) { v.sh = sh; gr.traverse(o => { if (o.isMesh && o.material !== blobMat) o.castShadow = sh && !o.material.transparent; }); }
        }
      }
    }
  };
}
