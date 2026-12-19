// Road accidents: someone is knocked down, a crowd gathers, traffic stops and an 1122 ambulance takes them away.
'use strict';
{
  const { T } = RD, rnd = Math.random, HIT_SPEED = 3.2; // m/s: slower than this is just a nudge
  const stretcherMesh = () => { const b = new RD.Batch(), g = new T.Group(); b.alias = RD.veh.LITE; for (const q of [-.28, .28]) b.rod('metal', [q, 0, -1.25], [q, 0, 1.25], .022, 0xc9cdd0); b.box('vinyl', 0, 0, 0, .54, .03, 1.95, 0xe8701a); b.box('vinyl', 0, .05, .82, .4, .07, .28, 0xf4f4f0); b.build(g, RD.mats); g.visible = false; return g; };

  RD.Accidents = class {
    constructor(scene, traffic, peds) {
      Object.assign(this, { scene, traffic, peds, cases: [], cool: 25, t: 0 });
      this.medics = [0, 1].map(() => { const m = new RD.Person(RD.POOL.medic); m.mesh.visible = false; scene.add(m.mesh); return m; }); this.stretcher = stretcherMesh(); scene.add(this.stretcher);
    }
    status() { const c = this.cases[0]; return c && ({ call: 'Injured person. Calling 1122', wait: 'Ambulance on the way', treat: 'Rescue team at work', leave: '' })[c.phase]; }
    clear() { for (const c of [...this.cases]) this.close(c); }

    playerHits(q, x, z, p) {
      if (RD.game.state !== 'play' || q.down || Math.abs(p.v) < HIT_SPEED) return false; const s = Math.sign(p.v), fx = Math.sin(p.h) * s, fz = Math.cos(p.h) * s; if ((x - p.x) * fx + (z - p.z) * fz < .2) return false; // clipped from behind
      q.x = x; q.z = z; this.knock(q, fx * Math.abs(p.v), fz * Math.abs(p.v), true); p.v *= .55; p.shake = .6; return true;
    }
    knock(q, vx, vz, byPlayer) {
      const sp = Math.hypot(vx, vz), k = Math.min(1, 6 / sp) * .62; q.crossing = false; q.gather = null; q.scared = 0; q.h = Math.atan2(-vx, -vz);
      q.down = { vx: vx * k, vz: vz * k, y: .15, vy: Math.min(2.6, sp * .26), t: 0, owned: false }; q.p.mesh.rotation.order = 'YXZ';
      RD.audio.play(sp > 8 ? 'crash' : 'bump', { gain: byPlayer ? .9 : .6, pos: byPlayer ? undefined : { x: q.x, z: q.z } }); if (byPlayer) { RD.stats.collisions++; RD.game.missions.bump(); RD.game.missions.fine(500); RD.ui.toast(RD.game.missions.mode === 'career' ? 'You hit someone! Fine Rs 500' : 'You hit someone!'); }
      this.cases.push({ q, byPlayer, phase: 'call', t: 0, total: 0 }); this.cool = 45;
    }

    // send an ambulance along real roads, so it arrives by driving
    dispatch(c, p) {
      const q = c.q; let { e, s } = RD.nearestEdge(q.x, q.z), o = RD.edgePos(e, s, 0); if ((q.x - o.x) * o.dz - (q.z - o.z) * o.dx < 0) { const r = RD.edges.find(x => x.from === e.to && x.to === e.from); if (r) { s = e.len - s; e = r; } }
      const stop = RD.clamp(s - 7, 3, e.len - 2); let best = null;
      for (let i = 0; i < 12; i++) { const path = [e]; let L = stop; while (L < 150) { const a = path[0], pre = RD.edges.filter(x => x.to === a.from && x.from !== a.to); if (!pre.length) break; const n = pre[rnd() * pre.length | 0]; path.unshift(n); L += n.len; } const s0 = RD.clamp(L - 170, 1, path[0] === e ? Math.max(1, stop - 10) : path[0].len - 4), a = RD.edgePos(path[0], s0, 0), d = Math.hypot(a.x - p.x, a.z - p.z); if (!best || d > best.d) best = { path, s0, d }; if (d > 110) break; }
      c.amb = this.traffic.addSpecial('ambulance', best.path[0], best.s0, best.path.slice(1)); Object.assign(c.amb.special, { edge: e, stop }); c.siren = RD.audio.siren(c.amb);
    }
    crowd(c) { const near = this.peds.list.filter(o => o !== c.q && !o.down && !o.crossing && !o.gather).map(o => [o, Math.hypot(o.x - c.q.x, o.z - c.q.z)]).filter(a => a[1] < 32).sort((a, b) => a[1] - b[1]).slice(0, 7); near.forEach(([o], i) => { const a = i / 7 * 6.28 + rnd() * .5, r = 2.2 + rnd() * .7; o.gather = { x: c.q.x + Math.cos(a) * r, z: c.q.z + Math.sin(a) * r, cx: c.q.x, cz: c.q.z, c }; o.arrived = false; }); }

    update(dt, p) {
      this.t += dt; this.cool -= dt; const on = Math.floor(this.t * 5) % 2; RD.mats.sirR.emissiveIntensity = on ? 5 : .2; RD.mats.sirB.emissiveIntensity = on ? .2 : 6;
      // now and then a careless driver hits someone crossing
      if (this.cool < 0 && !this.cases.length && RD.game.state === 'play') for (const v of this.traffic.list) if (v.v > 3.5 && !v.special && Math.hypot(v.x - p.x, v.z - p.z) < 90) { const fx = Math.sin(v.h), fz = Math.cos(v.h), q = this.peds.list.find(o => { if (o.down || !o.crossing) return false; const dx = o.x - v.x, dz = o.z - v.z, f = dx * fx + dz * fz; return f > 0 && f < v.L / 2 + .4 && Math.abs(dx * fz - dz * fx) < v.W / 2 + .2; }); if (q) { this.knock(q, fx * v.v, fz * v.v, false); v.v *= .2; break; } }
      this.cases.forEach((c, i) => { this.lie(c, dt); if (i === 0) this.run(c, dt, p); });
    }
    // falling, then lying on the ground
    lie(c, dt) {
      const q = c.q, d = q.down; if (!d || d.owned) return; d.t += dt; d.vy -= 9.8 * dt; d.y += d.vy * dt; const floor = Math.max(0, RD.groundY(q.x, q.z)) + .13; if (d.y < floor) { d.y = floor; d.vy = 0; const f = Math.exp(-5 * dt); d.vx *= f; d.vz *= f; }
      const nx = q.x + d.vx * dt, nz = q.z + d.vz * dt; if (!RD.hitStatic(nx, nz, .3)) { q.x = nx; q.z = nz; } const tip = Math.min(1, d.t / .45), m = q.p.mesh; m.rotation.set(-Math.PI / 2 * tip * tip, q.h, 0); m.position.set(q.x, d.y * tip, q.z); m.visible = true; q.p.pose(d.t < .4 ? 'scared' : 'down', dt);
    }
    run(c, dt, p) {
      const q = c.q; c.t += dt; c.total += dt; const away = Math.hypot(q.x - p.x, q.z - p.z);
      if (c.phase !== 'leave' && (away > 260 || c.total > 130)) { if (away > 200 && c.byPlayer && RD.game.state === 'play') { RD.game.missions.fine(500); RD.ui.toast('Hit and run! Police challan'); } return this.close(c); }
      if (c.siren && c.amb) { c.siren.p.positionX.value = c.amb.x; c.siren.p.positionZ.value = c.amb.z; }
      if (c.phase === 'call') { if (c.t > .8 && !c.called) { c.called = true; this.crowd(c); RD.audio.say(c.byPlayer ? 'acc2' : 'acc1', { force: true, who: 'Rahgeer' }); } if (c.t > 3.2) { RD.audio.say('acc1', { force: true, who: 'Rahgeer' }); RD.ui.toast('1122 ambulance on the way'); this.dispatch(c, p); this.phase(c, 'wait'); } }
      else if (c.phase === 'wait') {
        const v = c.amb, near = Math.hypot(v.x - q.x, v.z - q.z); if (c.t > 22) v.ignore = 1; if (c.t > 8 && !c.shout && near < 45) { c.shout = true; RD.audio.say('acc4', { force: true, who: 'Ambulance' }); } c.still = v.v < .3 ? (c.still || 0) + dt : 0;
        if (v.e === v.special.edge && !v.turn && (v.special.stop - v.s < 1.5 && v.v < .5 || near < 20 && c.still > 2.5) || near < 14 && c.still > 1.5) { v.special.hold = true; RD.audio.say('acc3', { force: true, who: 'Rescue 1122' }); this.plan(c); this.phase(c, 'treat'); if (c.siren) c.siren.g.gain.value = .25; }
        else if (c.t > 70) this.close(c);
      } else if (c.phase === 'treat') this.treat(c, dt);
      else if (c.phase === 'leave') { const v = c.amb, d = Math.hypot(v.x - p.x, v.z - p.z); if (d > 130 || c.t > 40 && d > 70 || c.t > 90) this.close(c); }
    }
    phase(c, s) { c.phase = s; c.t = 0; }
    // route for the crew: rear doors, along the side, to the casualty
    plan(c) {
      const v = c.amb, q = c.q, fx = Math.sin(v.h), fz = Math.cos(v.h), side = (q.x - v.x) * fz - (q.z - v.z) * fx >= 0 ? 1 : -1, w = side * (v.W / 2 + .9), P = (f, l) => [v.x + fx * f + fz * l, v.z + fz * f - fx * l], last = P(v.L / 2 + .6, w), dx = q.x - last[0], dz = q.z - last[1], d = Math.hypot(dx, dz) || 1;
      c.path = [P(-v.L / 2 - 1.5, 0), P(-v.L / 2 - .6, w), last, [q.x - dx / d * 1.3, q.z - dz / d * 1.3]]; c.pos = [...c.path[0]]; c.at = 1; c.dir = 1; c.h = Math.atan2(-fx, -fz); c.step = 'out'; this.stretcher.visible = true; for (const m of this.medics) m.mesh.visible = true;
    }
    treat(c, dt) {
      const q = c.q, fwd = () => [Math.sin(c.h), Math.cos(c.h)]; let mode = 'carry', lift = .78;
      if (c.step === 'out' || c.step === 'back') {
        const t = c.path[c.at], dx = t[0] - c.pos[0], dz = t[1] - c.pos[1], d = Math.hypot(dx, dz), sp = (c.step === 'out' ? 2.6 : 1.7) * dt; c.h += RD.angDiff(Math.atan2(dx, dz), c.h) * Math.min(1, dt * 6);
        if (d <= sp) { c.pos = [...t]; c.at += c.dir; if (c.at >= c.path.length) { c.step = 'help'; c.wait = 4; } else if (c.at < 0) { c.step = 'load'; c.wait = .7; } } else { c.pos[0] += dx / d * sp; c.pos[1] += dz / d * sp; }
      } else if (c.step === 'help') { mode = 'kneel'; lift = .12; c.wait -= dt; if (c.wait < 1.2 && !q.down.owned) { q.down.owned = true; for (const o of this.peds.list) if (o.gather && o.gather.c === c) o.gather = null; } if (c.wait < 0) { c.step = 'back'; c.dir = -1; c.at = c.path.length - 2; } }
      else if (c.step === 'load') { c.wait -= dt; lift = .9; if (c.wait < 0) { this.stretcher.visible = false; for (const m of this.medics) m.mesh.visible = false; q.p.mesh.visible = false; const s = c.amb.special; s.hold = false; s.stop = undefined; s.route = []; if (c.siren) c.siren.g.gain.value = .75; RD.ui.toast('Patient taken to hospital'); return this.phase(c, 'leave'); } }
      const [fx, fz] = fwd(), y0 = Math.max(0, RD.groundY(...c.pos)), st = this.stretcher; st.position.set(c.pos[0], y0 + lift, c.pos[1]); st.rotation.y = c.h;
      // both medics face the way they walk while carrying, and kneel either side of the casualty
      this.medics.forEach((m, i) => { const s = i ? -1 : 1; let x = c.pos[0] + fx * 1.35 * s, z = c.pos[1] + fz * 1.35 * s, h = c.h; if (mode === 'kneel') { const bx = -Math.sin(q.h), bz = -Math.cos(q.h); x = q.x + bx * .9 + bz * .65 * s; z = q.z + bz * .9 - bx * .65 * s; h = Math.atan2(q.x + bx * .9 - x, q.z + bz * .9 - z); } m.mesh.position.set(x, Math.max(0, RD.groundY(x, z)), z); m.mesh.rotation.y = h; m.pose(mode, dt, c.step === 'out' ? 1.7 : 1.1); });
      // casualty strapped on
      if (q.down.owned && c.step !== 'help') { q.x = c.pos[0]; q.z = c.pos[1]; q.p.mesh.rotation.set(-Math.PI / 2, c.h + Math.PI, 0); q.p.mesh.position.set(q.x - fx * .85, y0 + lift + .13, q.z - fz * .85); q.p.pose('stand', dt); }
    }
    close(c) {
      const i = this.cases.indexOf(c); if (i < 0) return; this.cases.splice(i, 1); if (c.siren) { c.siren.g.gain.value = 0; c.siren.s.stop(); } if (c.amb) this.traffic.remove(c.amb);
      if (i === 0) { this.stretcher.visible = false; for (const m of this.medics) m.mesh.visible = false; } for (const o of this.peds.list) if (o.gather && o.gather.c === c) o.gather = null;
      const q = c.q; q.down = null; q.p.mesh.rotation.set(0, 0, 0); if (q.spot !== undefined) { q.spot = null; q.x = 1e4; q.p.mesh.visible = false; } else { q.p.mesh.visible = true; this.peds.place(q, RD.game.player); }
    }
  };
}
