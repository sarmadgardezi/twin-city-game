// Menus, HUD, mini-map, settings.
'use strict';
{
  const $ = id => document.getElementById(id); let subT, toastT; const base = document.createElement('canvas'), SC = .42;
  const set = (el, s) => { if (el.textContent !== s) el.textContent = s; };
  const ui = RD.ui = {
    $, progress(p, msg) { $('loadBar').style.width = $('loadPct').textContent = Math.round(p * 100) + '%'; if (msg) $('loadMsg').textContent = msg; },
    subtitle(l, who) { if (!RD.audio.subtitles || !l) return; const e = $('subtitle'); e.replaceChildren(); const b = document.createElement('b'), s = document.createElement('span'); b.lang = 'ur'; b.dir = 'rtl'; b.textContent = l[1]; s.textContent = (who ? who + ': ' : '') + l[0]; e.append(b, s); e.classList.add('on'); clearTimeout(subT); subT = setTimeout(() => e.classList.remove('on'), 3200); },
    toast(s) { const e = $('toast'); e.textContent = s; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2200); },
    mission(s) { set($('misText'), s); }, pax(s) { set($('pax'), s); }, money(n) { set($('rupees'), 'Rs ' + n.toLocaleString('en-PK')); },
    prompt(s) { $('prompt').hidden = !s; if (s) set($('prompt'), s); },
    show(id) { for (const k of ['menu', 'pause', 'finish', 'panel']) $(k).hidden = k !== id; $('hud').hidden = id === 'menu'; const f = id && $(id).querySelector('button.primary'); if (f) f.focus({ preventScroll: true }); else document.activeElement.blur(); },
    finish(t, s) { $('finTitle').textContent = t; $('finText').textContent = s; RD.game.state = 'finish'; ui.show('finish'); },
    hud(p, mis, cam) {
      set($('speed'), String(Math.round(Math.abs(p.v) * 3.6))); set($('gear'), p.v < -.3 ? 'R' : p.v < .3 ? 'N' : p.v < 4 ? '1' : p.v < 8 ? '2' : p.v < 12 ? '3' : '4'); set($('dist'), (p.dist / 1000).toFixed(2) + ' km driven');
      const n = RD.nearRoads(p.x, p.z)[0]; if (Math.hypot(p.x, p.z) < 30) { set($('loc'), 'F-Sector Roundabout'); set($('locUr'), 'اسلام آباد'); } else if (n && n.ad < 30) { set($('loc'), n.road.name); set($('locUr'), n.road.ur); }
      const nav = mis.nav; $('misNav').hidden = !nav; if (nav) { const a = RD.angDiff(Math.atan2(nav.x - p.x, nav.z - p.z), p.h); $('navArrow').style.transform = `rotate(${-a - Math.PI / 2}rad)`; set($('navDist'), Math.round(Math.hypot(nav.x - p.x, nav.z - p.z) / 10) * 10 + ' m'); }
      set($('flags'), [RD.accidents && RD.accidents.status(), RD.audio.muted && 'Muted', p.lights && 'Headlights on', cam !== 'Chase' && cam + ' camera'].filter(Boolean).join(', '));
    },
    makeMap() { base.width = 1400 * SC; base.height = 1560 * SC; const g = base.getContext('2d'); g.fillStyle = '#4d6b4a'; g.fillRect(0, 0, base.width, base.height); for (const pass of [0, 1]) for (const r of RD.roads) { g.strokeStyle = pass ? '#dfe3df' : '#2c3a30'; g.lineWidth = (r.half * 2 + (pass ? 0 : 8)) * SC; g.beginPath(); r.pts.forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo']((x + 700) * SC, (z + 550) * SC)); g.stroke(); } g.fillStyle = '#dfe3df'; g.beginPath(); g.arc(700 * SC, 550 * SC, 28 * SC, 0, 7); g.fill(); g.fillStyle = '#4d6b4a'; g.beginPath(); g.arc(700 * SC, 550 * SC, 12 * SC, 0, 7); g.fill(); },
    map(p, traffic, mis) {
      const c = $('map'), g = c.getContext('2d'), Z = 1.05, S = c.width / 2; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#4d6b4a'; g.fillRect(0, 0, c.width, c.height); g.translate(S, S * 1.25); g.rotate(p.h - Math.PI); g.rotate(0); g.scale(Z, Z); g.translate(-p.x, -p.z); g.drawImage(base, -700, -550, 1400, 1560);
      if (mis.path && mis.path.length) { g.strokeStyle = '#e8a400'; g.lineWidth = 9; g.lineJoin = 'round'; g.beginPath(); g.moveTo(p.x, p.z); let prev = null; for (const q of mis.path) { const r = prev && RD.mapCurve(prev, q); if (r) for (const w of r) g.lineTo(w[0], w[1]); g.lineTo(q.x, q.z); prev = q; } g.stroke(); }
      for (const v of traffic) { if (Math.hypot(v.x - p.x, v.z - p.z) > 190) continue; const flash = v.special && Math.floor(performance.now() / 250) % 2; g.fillStyle = v.special ? (flash ? '#e01b24' : '#fff') : '#2b62c9'; g.beginPath(); g.arc(v.x, v.z, v.special ? 8 : 4, 0, 7); g.fill(); }
      const dot = (x, z, r, col) => { const d = Math.hypot(x - p.x, z - p.z), k = Math.min(1, 150 / d); g.fillStyle = col; g.strokeStyle = '#000'; g.lineWidth = 2; g.beginPath(); g.arc(p.x + (x - p.x) * k, p.z + (z - p.z) * k, r, 0, 7); g.fill(); g.stroke(); }; if (mis.beam.visible) dot(mis.goal.x, mis.goal.z, 9, '#ffc928'); for (const c of RD.accidents ? RD.accidents.cases : []) dot(c.q.x, c.q.z, 8, '#e01b24');
      g.setTransform(1, 0, 0, 1, S, S * 1.25); g.fillStyle = '#b5121b'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -15); g.lineTo(10, 11); g.lineTo(0, 6); g.lineTo(-10, 11); g.closePath(); g.fill(); g.stroke();
      const a = p.h - Math.PI, nx = Math.sin(a) * (S - 20), ny = -Math.cos(a) * (S - 20); g.setTransform(1, 0, 0, 1, S + nx, S + ny); g.fillStyle = '#fff'; g.font = '700 26px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', 0, 0);
    },
    bind(game) {
      const click = f => e => { RD.audio.resume(); RD.audio.play('click', { gain: 1 }); f(e); };
      const on = (id, f) => $(id).addEventListener('click', click(f)); on('bTour', () => game.start('tour')); on('bCareer', () => game.start('career')); on('bFree', () => game.start('free')); on('bPindi', () => game.start('pindi')); on('bResume', () => game.resume()); on('bRestart', () => game.start(game.mode)); on('bQuit', () => game.menu()); on('bAgain', () => game.start(game.mode)); on('bFinFree', () => { game.missions.start('free', game.player); game.resume(); }); on('bFinMenu', () => game.menu()); on('sFull', () => game.fullscreen());
      let from = 'menu'; for (const b of document.querySelectorAll('[data-panel]')) b.addEventListener('click', click(() => { from = game.state === 'menu' ? 'menu' : 'pause'; for (const k of ['settings', 'controls', 'credits']) $('p-' + k).hidden = k !== b.dataset.panel; ui.show('panel'); $('hud').hidden = true; })); on('bBack', () => ui.show(from));
      ui.closePanel = () => { if ($('panel').hidden) return false; ui.show(from); return true; };
      for (const r of document.querySelectorAll('[data-vol]')) { r.value = RD.audio.vol[r.dataset.vol]; r.oninput = () => { RD.audio.vol[r.dataset.vol] = +r.value; RD.audio.applyVolumes(); game.save(); }; }
      $('sQuality').value = game.quality; $('sQuality').onchange = e => { game.setQuality(e.target.value); game.save(); }; $('sFov').value = game.fov; $('sFov').oninput = e => { game.fov = +e.target.value; game.save(); }; $('sSens').value = game.sens; $('sSens').oninput = e => { game.sens = +e.target.value; game.save(); }; $('sSubs').checked = RD.audio.subtitles; $('sSubs').onchange = e => { RD.audio.subtitles = e.target.checked; game.save(); };
    },
  };
  // follow the curved roads between two grid nodes
  RD.mapCurve = (a, b) => { const e = RD.edges.find(e => Math.hypot(e.from.x - a.x, e.from.z - a.z) < 3 && Math.hypot(e.to.x - b.x, e.to.z - b.z) < 3); return e && e.pts; };
}
