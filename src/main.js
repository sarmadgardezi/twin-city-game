// Game loop, player physics, cameras, rendering.
'use strict';
{
  const { T } = RD, $ = RD.ui.$;
  const Q = { low: { pr: .8, shadow: 1024, range: 45, post: false, traffic: RD.TRAFFIC.density.low, peds: 12, far: 330 }, medium: { pr: 1, shadow: 1536, range: 60, post: true, msaa: 2, traffic: RD.TRAFFIC.density.medium, peds: 22, far: 480 }, high: { pr: 1.5, shadow: 2048, range: 75, post: true, msaa: 4, traffic: RD.TRAFFIC.density.high, peds: 34, far: 650 }, ultra: { pr: 2, shadow: 4096, range: 90, post: true, msaa: 4, traffic: RD.TRAFFIC.density.ultra, peds: 44, far: 900 } };
  const CAMS = ['Chase', 'Driver', 'Cinematic', 'Free-look'];
  const keys = {}, mouse = { yaw: 0, pitch: .25, down: false };
  const game = RD.game = { state: 'loading', mode: 'tour', quality: 'high', fov: 60, sens: 1, cam: 0, fps: 60, time: 0, vehicle: 'player', Q };
  try { const s = JSON.parse(localStorage.getItem('rickshaw') || '{}'); if (Q[s.quality]) game.quality = s.quality; else if ((navigator.hardwareConcurrency || 4) < 8) game.quality = 'medium'; if (s.fov) game.fov = s.fov; if (s.sens) game.sens = s.sens; if (s.vol) Object.assign(RD.audio.vol, s.vol); if (s.subs === false) RD.audio.subtitles = false; if (s.vehicle) game.vehicle = s.vehicle; } catch (e) {}
  game.save = () => { try { localStorage.setItem('rickshaw', JSON.stringify({ quality: game.quality, fov: game.fov, sens: game.sens, vol: RD.audio.vol, subs: RD.audio.subtitles, vehicle: game.vehicle })); } catch (e) {} };

  let renderer, scene, camera, composer, bloom, sun, traffic, peds, missions, rick, smoke, sunDir = new T.Vector3(.5, .7, .4).normalize(), scale = 1;
  const p = game.player = { x: -7, z: 300, h: Math.PI, v: 0, steer: 0, throttle: 0, rpm: 0, dist: 0, yv: 0, y: 0, roll: 0, pitch: 0, shake: 0, lights: false, hitT: 0, yaw: 0, acc: 0, slip: 0, rollV: 0, pitchV: 0, sqT: 0 };
  const pause = () => new Promise(r => setTimeout(r, 0));

  async function load() {
    const fail = m => { $('error').hidden = false; $('error').textContent = m; };
    if (!window.RD_PACK) return fail('lib/assets.pack.js is missing. Run "npm run pack" to rebuild it, then reload.');
    const c = $('game'); try { renderer = new T.WebGLRenderer({ canvas: c, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return fail('This browser could not start WebGL. Turn on hardware acceleration or use a current Chrome, Edge, Firefox or Safari.'); }
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); fail('The graphics driver reset. Reload the page to continue.'); });
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    scene = game.scene = new T.Scene(); camera = game.camera = new T.PerspectiveCamera(game.fov, innerWidth / innerHeight, .35, 5200); game.renderer = renderer;
    let k = 0; RD.ui.progress(.02); await RD.makeMaterials(n => RD.ui.progress(.03 + Math.min(.16, ++k * .012), 'Loading ' + n));
    RD.ui.progress(.2, 'Loading the sky'); const bg = await RD.loadTex('textures/sky.jpg', { repeat: false }); bg.mapping = T.EquirectangularReflectionMapping; scene.background = bg; scene.backgroundIntensity = 1.35;
    try { const h = new T.RGBELoader().parse(RD.bytes('textures/sky.hdr')), n = h.width * h.height; let b = -1, bi = 0; const half = h.type === T.HalfFloatType, f = v => half ? T.DataUtils.fromHalfFloat(v) : v; for (let i = 0; i < n; i++) { const v = f(h.data[i * 4]) + f(h.data[i * 4 + 1]) + f(h.data[i * 4 + 2]); if (v > b) { b = v; bi = i; } } const u = (bi % h.width + .5) / h.width, w = 1 - (Math.floor(bi / h.width) + .5) / h.height, el = (w - .5) * Math.PI, az = (u - .5) * Math.PI * 2; sunDir.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)).normalize();
      // clamp the sun disc so it is lit by the directional light only
      for (let i = 0; i < n * 4; i++) if (i % 4 !== 3 && f(h.data[i]) > 12) h.data[i] = half ? T.DataUtils.toHalfFloat(12) : 12; const t = new T.DataTexture(h.data, h.width, h.height, T.RGBAFormat, h.type); t.mapping = T.EquirectangularReflectionMapping; t.minFilter = t.magFilter = T.LinearFilter; t.flipY = true; t.needsUpdate = true; const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(t).texture; scene.environmentIntensity = .9; t.dispose(); } catch (e) { RD.warnings.push('sky lighting: ' + e.message); scene.add(new T.HemisphereLight(0xbfd8ff, 0x6b6a50, 2)); }
    // swing the sky so the late-afternoon sun sits in the south-west, lighting what the player sees driving north
    const want = Math.atan2(.75, -.65), have = Math.atan2(sunDir.z, sunDir.x), rot = want - have, hl = Math.hypot(sunDir.x, sunDir.z); sunDir.set(Math.cos(want) * hl, sunDir.y, Math.sin(want) * hl); scene.backgroundRotation.y = scene.environmentRotation.y = -rot; game.sunDir = sunDir;
    sun = new T.DirectionalLight(0xffe6c0, 3.3); sun.castShadow = true; sun.shadow.bias = -.0004; sun.shadow.normalBias = .04; scene.add(sun, sun.target); scene.fog = new T.FogExp2(0xa9c0d6, .00042);
    RD.ui.progress(.26, 'Paving Islamabad roads'); await pause(); RD.buildRoads(scene);
    k = 0; await RD.buildCity(scene, async m => { RD.ui.progress(.3 + Math.min(.28, ++k * .025), m); await pause(); });
    RD.ui.progress(.6, 'Parking cars at the markaz'); await pause(); RD.dressCity(scene); RD.ui.makeMap();
    RD.ui.progress(.66, 'Painting your rickshaw'); await pause(); buildPlayerVehicle(game.vehicle);
    const vSel = $('sVehicle'); if (vSel) { vSel.value = game.vehicle; vSel.addEventListener('change', e => game.setVehicle(e.target.value)); }
    makeSmoke(); game.smoke = smoke; RD.ui.progress(.72, 'Starting traffic'); await pause(); traffic = game.traffic = new RD.Traffic(scene); peds = game.peds = new RD.Peds(scene); missions = game.missions = new RD.Missions(scene); RD.accidents = game.accidents = new RD.Accidents(scene, traffic, peds); RD.onNearMiss = () => missions.nearMiss++;
    RD.ui.progress(.8, 'Tuning the engine'); await RD.audio.load((f, q) => RD.ui.progress(.8 + q * .17, 'Loading ' + f)); setQuality(game.quality); RD.ui.progress(.98, 'Chai break'); await pause();
    RD.ui.bind(game); menu(); updateCull(true); renderer.compile(scene, camera); requestAnimationFrame(frame); RD.ui.progress(1, 'Chalo!'); setTimeout(() => { $('loading').classList.add('done'); setTimeout(() => $('loading').hidden = true, 700); }, 400); if (RD.warnings.length) console.warn(RD.warnings);
  }

  function buildPlayerVehicle(id) {
    if (rick && rick.group) scene.remove(rick.group);
    const key = id && id !== 'player' && RD.VEHICLES[id] ? id : 'player';
    game.vehicle = key;
    const def = RD.VEHICLES[key];
    const col = key === 'player' ? 0xffffff : (def && def.colors && def.colors[0]) || 0xffffff;
    rick = game.rick = RD.makeVehicle(key, col);
    const isBike = def && def.category === 'bike';
    rick.group.add(RD.blob(isBike ? .85 : 2, isBike ? 2 : 3.6));
    scene.add(rick.group);
    const hl2 = new T.SpotLight(0xfff0cc, 0, 45, .5, .6, 1.2);
    hl2.position.set(0, .9, 1.2); hl2.target.position.set(0, 0, 14);
    rick.body.add(hl2, hl2.target); rick.lamp = hl2;
  }
  game.setVehicle = id => { buildPlayerVehicle(id); game.save(); poseRick(0, game.time); RD.ui.toast((RD.VEHICLES[game.vehicle] ? RD.VEHICLES[game.vehicle].name : 'Auto Rickshaw') + ' selected'); };
  function setQuality(q) {
    game.quality = q; const o = Q[q]; scale = 1; renderer.shadowMap.needsUpdate = true; sun.shadow.mapSize.set(o.shadow, o.shadow); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } const s = sun.shadow.camera; s.left = s.bottom = -o.range; s.right = s.top = o.range; s.near = 1; s.far = 400; s.updateProjectionMatrix();
    if (composer) { composer.dispose(); composer = null; } if (o.post) { const rt = new T.WebGLRenderTarget(innerWidth, innerHeight, { type: T.HalfFloatType, samples: o.msaa }); composer = new T.EffectComposer(renderer, rt); composer.addPass(new T.RenderPass(scene, camera)); bloom = new T.UnrealBloomPass(new T.Vector2(innerWidth / 2, innerHeight / 2), .13, .5, .96); composer.addPass(bloom); composer.addPass(new T.OutputPass()); }
    traffic.setCount(o.traffic, p); peds.setCount(o.peds, p); resize(); updateCull(true);
  }
  function resize() { const pr = Math.min(devicePixelRatio * (game.quality === 'low' ? .8 : 1), Q[game.quality].pr) * scale; renderer.setPixelRatio(pr); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); if (composer) { composer.setPixelRatio(pr); composer.setSize(innerWidth, innerHeight); } }
  let cullT = 0; function updateCull() { const f = Q[game.quality].far, c = camera.position; for (const m of RD.chunks) { const b = m.boundingSphere || m.geometry.boundingSphere; m.visible = b.center.distanceTo(c) - b.radius < f * m.userData.far; } }

  // ---- particles (exhaust + dust) ----
  function makeSmoke() { const N = 140, g = new T.BufferGeometry(), pos = new Float32Array(N * 3), dat = new Float32Array(N * 4); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('d', new T.BufferAttribute(dat, 4)); const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: RD.tex.puff }, h: { value: 800 } }, vertexShader: 'attribute vec4 d;varying vec4 v;uniform float h;void main(){v=d;vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=d.x*h/max(.5,-q.z);}', fragmentShader: 'uniform sampler2D map;varying vec4 v;void main(){float a=texture2D(map,gl_PointCoord).a*v.y;vec3 c=mix(vec3(.32,.32,.34),vec3(.55,.47,.36),v.z);gl_FragColor=vec4(c,a);}' }); const pts = new T.Points(g, m); pts.frustumCulled = false; scene.add(pts); const P = Array.from({ length: N }, () => ({ life: 0 })); let i = 0;
    smoke = { emit(x, y, z, vx, vy, vz, size, a, dust) { Object.assign(P[i = (i + 1) % N], { x, y, z, vx, vy, vz, size, a, dust, life: 1 }); }, update(dt) { m.uniforms.h.value = renderer.domElement.height; P.forEach((q, k) => { q.life -= dt * (q.dust ? .8 : 1.1); const on = q.life > 0; if (on) { q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; pos[k * 3] = q.x; pos[k * 3 + 1] = q.y; pos[k * 3 + 2] = q.z; dat[k * 4] = q.size * (2.4 - q.life * 1.8); dat[k * 4 + 1] = q.a * q.life; dat[k * 4 + 2] = q.dust ? 1 : 0; } else dat[k * 4 + 1] = dat[k * 4] = 0; }); g.attributes.position.needsUpdate = g.attributes.d.needsUpdate = true; } }; }

  // ---- states ----
  function place(x, z, h) { Object.assign(p, { x, z, h, v: 0, steer: 0, roll: 0, pitch: 0, shake: 0, yaw: 0, acc: 0, slip: 0, rollV: 0, pitchV: 0 }); sim = null; camera.position.set(x - Math.sin(h) * 10, 4, z - Math.cos(h) * 10); snap = true; }
  let snap = true, smokeT = 0, dustT = 0, zone = 'isb', dusty = 0; const CLEAR = new T.Color(0xa9c0d6), DUST = new T.Color(0xc9b697);
  function menu() { game.state = 'menu'; if (RD.accidents) RD.accidents.clear(); place(-5.5, 150, .55); p.dist = 0; RD.ui.show('menu'); RD.audio.stopEngine(); RD.audio.applyVolumes(); }
  game.menu = menu;
  game.start = mode => { for (const k in keys) keys[k] = false; game.mode = mode; game.state = 'play'; game.cam = 0; RD.accidents.clear(); mode === 'pindi' ? place(7, 634, 0) : place(-7, 292, Math.PI); p.dist = 0; missions.start(mode, p); traffic.populate(p); for (const q of peds.list) peds.place(q, p, 14); zone = RD.zoneAt(p.x, p.z); RD.ui.show(null); RD.audio.resume(); RD.audio.stopEngine(); RD.audio.startEngine(); };
  game.resume = () => { game.state = 'play'; RD.ui.show(null); RD.audio.resume(); RD.audio.applyVolumes(); };
  game.pause = () => { if (game.state !== 'play') return; game.state = 'pause'; RD.ui.show('pause'); for (const k in keys) keys[k] = false; if (RD.audio.ctx) RD.audio.ctx.suspend(); };
  game.fullscreen = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => {}); };
  game.setQuality = setQuality; game.place = place; game.p = p; game.keys = keys; game.mouse = mouse;
  function resetCar() { const n = RD.nearestEdge(p.x, p.z), q = RD.edgePos(n.e, n.s, n.e.lanes[n.e.lanes.length - 1]); let h = Math.atan2(q.dx, q.dz); if (Math.cos(RD.angDiff(h, p.h)) < 0) { const e = RD.edges.find(e => e.from === n.e.to && e.to === n.e.from), q2 = RD.edgePos(e, e.len - n.s, e.lanes[e.lanes.length - 1]); place(q2.x, q2.z, Math.atan2(q2.dx, q2.dz)); } else place(q.x, q.z, h); }
  let hornT = 0; function horn() { if (hornT > 0) return; hornT = .9; RD.audio.play('horn_rick', { gain: 1.1 }); peds.horn(p); traffic.horned(p); }
  const nextCam = () => { game.cam = (game.cam + 1) % 4; snap = true; RD.ui.toast(CAMS[game.cam] + ' camera'); };

  addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (e.target.matches('input,select')) { if (k !== 'escape') return; } if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k) && game.state === 'play') e.preventDefault(); if (k === 'f' && !e.repeat) return game.fullscreen(); if (k === 'm' && !e.repeat) { RD.audio.muted = !RD.audio.muted; return RD.audio.applyVolumes(); } if ((k === 'escape' || k === 'p') && !e.repeat) { if (RD.ui.closePanel && RD.ui.closePanel()) return; if (game.state === 'play') game.pause(); else if (game.state === 'pause') game.resume(); return; } if (game.state !== 'play') return; keys[k] = true; if (e.repeat) return; if (k === 'h') horn(); if (k === 'c') nextCam(); if (k === 'r') resetCar(); if (k === 'l') { p.lights = !p.lights; } if (k === 'e') missions.interact(p); });
  addEventListener('keyup', e => keys[e.key.toLowerCase()] = false); addEventListener('blur', () => { for (const k in keys) keys[k] = false; }); document.addEventListener('visibilitychange', () => { if (document.hidden) game.pause(); }); addEventListener('resize', () => renderer && camera && resize());
  const cv = $('game'); cv.addEventListener('pointerdown', e => { mouse.down = true; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointerup', () => mouse.down = false); cv.addEventListener('pointermove', e => { if (!mouse.down) return; mouse.yaw -= e.movementX * .005 * game.sens; mouse.pitch = RD.clamp(mouse.pitch + e.movementY * .004 * game.sens, -.05, 1.2); });
  const padPrev = {}; function pad() { const g = navigator.getGamepads && [...navigator.getGamepads()].find(Boolean); if (!g) return null; const b = i => g.buttons[i] && g.buttons[i].pressed, edge = i => { const v = b(i), r = v && !padPrev[i]; padPrev[i] = v; return r; }; if (game.state === 'play') { if (edge(0)) horn(); if (edge(2)) missions.interact(p); if (edge(3)) nextCam(); if (edge(9)) game.pause(); } const ax = g.axes[0] || 0; return { steer: Math.abs(ax) > .12 ? -ax : 0, gas: g.buttons[7] ? g.buttons[7].value : 0, brake: g.buttons[6] ? g.buttons[6].value : 0, hand: b(1) }; }
  // ---- mobile / touch controls ----
  let touchSteer = 0;
  if ('ontouchstart' in window || navigator.maxTouchPoints > 0) document.body.classList.add('has-touch');
  const steerEl = $('tSteer'), knobEl = $('tKnob');
  if (steerEl && knobEl) {
    let steerId = null;
    const setSteer = e => {
      const r = steerEl.getBoundingClientRect(), max = Math.max(1, (Math.min(r.width, r.height) - knobEl.offsetWidth) / 2);
      let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const dist = Math.hypot(dx, dy);
      if (dist > max) { dx = dx / dist * max; dy = dy / dist * max; }
      const nx = dx / max, ny = dy / max;
      touchSteer = -nx; // left is positive in sIn
      keys.w = ny < -0.18 || Math.abs(nx) > 0.25 && ny <= 0.18;
      keys.s = ny > 0.18;
      steerEl.style.setProperty('--sx', dx + 'px');
      steerEl.style.setProperty('--sy', dy + 'px');
    };
    const clearSteer = () => { steerId = null; touchSteer = 0; keys.w = false; keys.s = false; steerEl.classList.remove('on'); steerEl.style.setProperty('--sx', '0px'); steerEl.style.setProperty('--sy', '0px'); };
    steerEl.addEventListener('pointerdown', e => { e.preventDefault(); if (game.state !== 'play') return; steerId = e.pointerId; steerEl.classList.add('on'); if (steerEl.setPointerCapture) steerEl.setPointerCapture(e.pointerId); setSteer(e); });
    steerEl.addEventListener('pointermove', e => { if (e.pointerId !== steerId) return; e.preventDefault(); setSteer(e); });
    steerEl.addEventListener('pointerup', e => { if (e.pointerId === steerId) clearSteer(); });
    steerEl.addEventListener('pointercancel', e => { if (e.pointerId === steerId) clearSteer(); });
    addEventListener('blur', clearSteer);
  }
  const bindHold = (id, key) => { const el = $(id); if (!el) return; const on = e => { e.preventDefault(); if (game.state !== 'play') return; keys[key] = true; el.classList.add('on'); if (el.setPointerCapture) el.setPointerCapture(e.pointerId); }, off = e => { e.preventDefault(); keys[key] = false; el.classList.remove('on'); }; el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('pointerleave', off); };
  bindHold('tBrake', 's'); bindHold('tHand', ' ');
  const bindTap = (id, fn) => { const el = $(id); if (!el) return; el.addEventListener('pointerdown', e => { e.preventDefault(); if (game.state === 'play') fn(); }); };
  bindTap('tVeh', () => { game.pause(); const b = document.querySelector('#pause [data-panel="settings"]'); if (b) b.click(); }); bindTap('tHorn', horn); bindTap('tCam', nextCam); bindTap('tAct', () => missions.interact(p)); bindTap('tPause', () => game.pause());

  // ---- player physics: single-track model tuned for a light three-wheeler ----
  function drive(dt) {
    const g = pad() || { steer: 0, gas: 0, brake: 0 }; const gas = Math.max(keys.w || keys.arrowup ? 1 : 0, g.gas), brk = Math.max(keys.s || keys.arrowdown ? 1 : 0, g.brake), hand = keys[' '] || g.hand; const sIn = RD.clamp((keys.a || keys.arrowleft ? 1 : 0) - (keys.d || keys.arrowright ? 1 : 0) + g.steer + touchSteer, -1, 1);
    const road = RD.onAsphalt(p.x, p.z), PH = RD.PHYSICS.rickshaw, grip = road ? 1 : .62, VM = PH.maxSpeed, sp = Math.abs(p.v);
    const V = PH.maxSpeed; let want = 0; p.braking = false;
    if (gas > 0) { if (p.v < -.2) { want += 7 * grip; p.braking = true; } else want += gas * (p.v < 5 ? PH.accel : PH.accel * Math.max(0, 1 - Math.pow((p.v - 5) / (V - 5), 1.35))) * (road ? 1 : .7); }
    if (brk > 0) { if (p.v > .3) { want -= PH.brake * brk * grip; p.braking = true; } else if (p.v > -PH.reverse) want -= 2 * brk; }
    p.acc += RD.clamp(want - p.acc, -PH.jerk * (p.braking ? 4 : 2) * dt, PH.jerk * 2 * dt); const a = p.acc;
    const drag = .28 + sp * .022 + (road ? 0 : .5 + sp * .13) + (gas || brk ? 0 : .45); if (hand) p.braking = true; const res = (drag + (hand ? PH.handbrake * grip : 0)) * dt; p.v += a * dt; p.v = Math.abs(p.v) <= res && !gas && !(brk && p.v <= .3) ? 0 : p.v - Math.sign(p.v) * Math.min(res, Math.abs(p.v));
    // single front wheel: lock shrinks with speed, the bars turn at a finite rate, and lateral g is capped below tipping
    const lock = RD.lerp(PH.steerHigh, PH.steerLow, 1 / (1 + (sp / PH.steerFade) ** 2.4)) / 57.3, goal = sIn * lock, rate = (Math.abs(goal) < Math.abs(p.steer) || goal * p.steer < 0 ? PH.steerReturn : PH.steerRate) / 57.3 * (.35 + .65 * lock * 57.3 / PH.steerLow); p.steer += RD.clamp(goal - p.steer, -rate * dt, rate * dt);
    const lim = PH.maxLatAccel * grip * (hand && sp > 4 ? 1.25 : 1) / Math.max(sp, 1), turnTo = RD.clamp(p.v / PH.wheelbase * Math.tan(p.steer), -lim, lim); p.yaw += (turnTo - p.yaw) * (1 - Math.exp(-PH.yawResponse * dt)); if (sp < .05) p.yaw = 0; p.h += p.yaw * dt; const yaw = p.yaw;
    // the body pivots about the rear axle; only the handbrake lets the tail step out a little
    p.slip = RD.damp(p.slip, hand && sp > 5 ? RD.clamp(-yaw * p.v * .3, -1.6, 1.6) : 0, PH.slipRecover, dt); const lat = yaw * PH.rearAxle + p.slip;
    if ((p.sqT -= dt) < 0 && sp > 5 && (hand || brk > .9 && sp > 11) && road) { p.sqT = 1.6; RD.audio.play('squeal', { gain: .4 }); }
    const x0 = p.x, z0 = p.z; p.x += (Math.sin(p.h) * p.v + Math.cos(p.h) * lat) * dt; p.z += (Math.cos(p.h) * p.v - Math.sin(p.h) * lat) * dt; p.hitT -= dt;
    const push = (nx, nz, dep, ov, isV) => { p.x += nx * dep; p.z += nz * dep; const f = Math.sin(p.h) * nx + Math.cos(p.h) * nz, rel = (ov || 0) - p.v * f; const impact = Math.max(0, -(p.v * f - (ov || 0))); if (impact > .4) { p.v *= 1 - Math.min(1, Math.abs(f) * 1.15); if (Math.abs(f) > .75) p.v -= Math.sign(f) * -Math.min(1.4, impact * .16); if (p.hitT <= 0 && impact > 1.5) { p.hitT = .6; p.shake = Math.min(1, impact / 9); RD.audio.play(impact > 6 ? 'crash' : 'bump', { gain: RD.clamp(impact / 8, .25, 1) }); missions.bump(); RD.stats.collisions++; } } };
    for (const s of [.72, -.75]) { const cx = p.x + Math.sin(p.h) * s, cz = p.z + Math.cos(p.h) * s, c = RD.hitStatic(cx, cz, .58); if (c) push(...c); }
    // vehicles as capsules along their length
    for (const v of traffic.list) { const dx = p.x - v.x, dz = p.z - v.z; if (dx * dx + dz * dz > 90) continue; const vx = Math.sin(v.h), vz = Math.cos(v.h), r = v.W / 2 + .56, hl = Math.max(.1, v.L / 2 - v.W / 2); for (const s of [.72, -.75]) { const cx = dx + Math.sin(p.h) * s, cz = dz + Math.cos(p.h) * s, t = RD.clamp(cx * vx + cz * vz, -hl, hl), ex = cx - vx * t, ez = cz - vz * t, d = Math.hypot(ex, ez); if (d < r && d > .001) { const nx = ex / d, nz = ez / d; push(nx, nz, r - d, v.v * (vx * nx + vz * nz)); v.v *= .3; } } }
    p.x = RD.clamp(p.x, -720, 720); p.z = RD.clamp(p.z, -560, 960); p.dist += Math.hypot(p.x - x0, p.z - z0); p.throttle = gas; p.rpm = RD.damp(p.rpm, RD.clamp(sp / VM * .85 + gas * .15, 0, 1), 5, dt);
    // suspension
    const gy = (RD.groundY(p.x + Math.sin(p.h), p.z + Math.cos(p.h)) + RD.groundY(p.x - Math.sin(p.h) * .8, p.z - Math.cos(p.h) * .8)) / 2; p.yv += ((gy - p.y) * 130 - p.yv * 13) * dt; p.y += p.yv * dt; if (p.y < gy - .08) p.y = gy - .08;
    p.rollV += ((RD.clamp(yaw * p.v * PH.rollGain, -PH.rollMax, PH.rollMax) - p.roll) * PH.rollSpring - p.rollV * PH.rollDamp) * dt; p.roll += p.rollV * dt; p.pitchV += ((RD.clamp(-a * PH.pitchGain, -.045, .05) - p.pitch) * PH.pitchSpring - p.pitchV * PH.pitchDamp) * dt; p.pitch += p.pitchV * dt;
    // effects
    smokeT -= dt; if (smokeT < 0) { smokeT = gas ? .04 : .1; const bx = p.x - Math.sin(p.h) * 1.5 + Math.cos(p.h) * .34, bz = p.z - Math.cos(p.h) * 1.5 - Math.sin(p.h) * .34; smoke.emit(bx, p.y + .25, bz, -Math.sin(p.h) * .8 + Math.sin(p.h) * p.v * .25 + Math.random() * .5 - .25, .5 + Math.random() * .4, -Math.cos(p.h) * .8 + Math.cos(p.h) * p.v * .25, .2 + Math.random() * .12, gas ? .13 : .07, 0); } dustT -= dt; if (!road && sp > 3 && dustT < 0) { dustT = .06; for (const s of [-.5, .5]) smoke.emit(p.x - Math.sin(p.h) * .9 + Math.cos(p.h) * s, p.y + .1, p.z - Math.cos(p.h) * .9 - Math.sin(p.h) * s, Math.random() - .5, .6, Math.random() - .5, .5, .3, 1); }
  }
  // fixed-step simulation, drawn in between steps so that motion is the same at any frame rate
  const POSE = ['x', 'z', 'h', 'y', 'roll', 'pitch']; let sim = null, simT = 0;
  const snapPose = () => Object.fromEntries(POSE.map(k => [k, p[k]]));
  function physics(dt) {
    const H = RD.PHYSICS.step; if (!sim || p.x !== sim.shown.x || p.z !== sim.shown.z || p.h !== sim.shown.h) { const s = snapPose(); sim = { prev: s, cur: s, shown: s }; simT = 0; }
    Object.assign(p, sim.cur); simT += dt; while (simT >= H) { sim.prev = snapPose(); drive(H); sim.cur = snapPose(); simT -= H; }
    const k = simT / H; for (const n of POSE) p[n] = RD.lerp(sim.prev[n], sim.cur[n], k); sim.shown = snapPose();
  }
  function poseRick(dt, t) { rick.group.position.set(p.x, p.y, p.z); rick.group.rotation.set(0, p.h, 0); const vib = .0022 + .002 * p.throttle; rick.body.position.y = Math.sin(t * 92) * vib + Math.sin(t * 9 + p.dist) * Math.min(.006, Math.abs(p.v) * .0005); rick.body.rotation.set(p.pitch + Math.sin(t * 71) * vib * .3, 0, p.roll); rick.spin(p.v, dt, p.steer); if (RD.mats.brake) RD.mats.brake.emissiveIntensity = p.braking ? 3.2 : .3; { const on = game.time * 1.6 % 1 < .5, w = p.steer * 57.3 / RD.PHYSICS.rickshaw.steerLow; if (rick.lights) rick.lights(false, on && w > .45, on && w < -.45); } if (rick.lamp) rick.lamp.intensity = p.lights ? 120 : 0; if (RD.mats.head) RD.mats.head.emissiveIntensity = p.lights ? 1.6 : .25; }

  // ---- cameras ----
  // Chase view in a jam: rise above whatever is queued behind, and hide it only if the camera would be inside it.
  const TALL = { has: k => { const c = RD.VEHICLES[k]; return c.category === 'bus' || c.category === 'truck' || c.category === 'van' || ['bullcart', 'tonga', 'chingchi', 'ambulance'].includes(k); } }; let rise = 0;
  const behind = v => { const dx = v.x - p.x, dz = v.z - p.z, f = -(dx * Math.sin(p.h) + dz * Math.cos(p.h)); return f > 1 && f < 12 && Math.abs(dx * Math.cos(p.h) - dz * Math.sin(p.h)) < v.W / 2 + .7; };
  game.hides = v => { if (game.state !== 'play') return false; const c = camera.position, dx = c.x - v.x, dz = c.z - v.z, vx = Math.sin(v.h), vz = Math.cos(v.h); if (Math.abs(dx * vx + dz * vz) < v.L / 2 + 1 && Math.abs(dx * vz - dz * vx) < v.W / 2 + .6 && c.y < (TALL.has(v.m.kind) ? 6 : 2.3)) return true; return game.cam === 0 && TALL.has(v.m.kind) && behind(v); };
  const look = new T.Vector3(), want = new T.Vector3(), cine = { t: 0, pos: new T.Vector3() };
  function cameras(dt, t) {
    const sx = Math.sin(p.h), sz = Math.cos(p.h), sp = Math.abs(p.v), mode = game.state === 'menu' ? -1 : game.cam; let fov = game.fov; rick.body.visible = true;
    const clip = (tx, ty, tz) => { const dx = want.x - tx, dz = want.z - tz; for (let i = 3; i <= 10; i++) { const q = i / 10; if (RD.hitStatic(tx + dx * q, tz + dz * q, .3)) { const b = Math.max(.25, (i - 1) / 10); const o = hitBig(tx + dx * q, tz + dz * q); if (!o) continue; want.set(tx + dx * b, want.y + (1 - b) * .6, tz + dz * b); return; } } };
    const hitBig = (x, z) => !!RD.hitStatic(x, z, -.25);
    if (mode === -1) { const a = Math.PI + .1 + Math.sin(t * .12) * .4; camera.position.set(p.x + Math.sin(a) * -5.2, 1.5 + Math.sin(t * .17) * .4, p.z + Math.cos(a) * -5.2); const rt = 1.5; look.set(p.x + 0, 1.05, p.z); camera.lookAt(look); const right = new T.Vector3(1, 0, 0).applyQuaternion(camera.quaternion); camera.position.addScaledVector(right, -rt); look.addScaledVector(right, -rt); camera.lookAt(look); fov = 48; }
    else if (mode === 0) { const d = 8.6 + sp * .07; rise = RD.damp(rise, traffic.list.some(behind) ? 2.4 : 0, 2.5, dt); want.set(p.x - sx * d, p.y + 3.05 + rise, p.z - sz * d); clip(p.x, 1, p.z); const k = snap ? 1 : 1 - Math.exp(-5.5 * dt); if (snap) camera.position.copy(want); else { camera.position.x += Math.sin(p.h) * p.v * dt; camera.position.z += Math.cos(p.h) * p.v * dt; camera.position.lerp(want, k); } const l = new T.Vector3(p.x + sx * 6, p.y + 1.75, p.z + sz * 6); snap ? look.copy(l) : look.lerp(l, 1 - Math.exp(-12 * dt)); camera.lookAt(look); fov += sp * .35; }
    else if (mode === 1) { camera.position.set(p.x + sx * .12, p.y + 1.28 + rick.body.position.y * 2, p.z + sz * .12); camera.lookAt(p.x + sx * 10 + sz * p.steer * 4, p.y + 1.05 - p.pitch * 4, p.z + sz * 10 - sx * p.steer * 4); camera.rotateZ(-p.roll * .6); fov = Math.max(fov, 72); }
    else if (mode === 2) { cine.t -= dt; if (cine.t <= 0 || cine.pos.distanceTo(rick.group.position) > 45) { cine.t = 6; cine.n = ((cine.n || 0) + 1) % 3; const a = 14 + sp * 1.6, s = cine.n === 1 ? -1 : 1, o = cine.n === 2 ? 3.2 : 5.5; cine.pos.set(p.x + sx * a + sz * o * s, cine.n === 2 ? .7 : cine.n ? 2 : 5, p.z + sz * a - sx * o * s); const h = RD.hitStatic(cine.pos.x, cine.pos.z, 1); if (h) { cine.pos.x += h[0] * h[2]; cine.pos.z += h[1] * h[2]; } } camera.position.copy(cine.pos); camera.lookAt(p.x, p.y + 1, p.z); fov = 42; }
    else { const a = p.h + Math.PI + mouse.yaw, d = 7.5; want.set(p.x + Math.sin(a) * d * Math.cos(mouse.pitch), p.y + 1.2 + Math.sin(mouse.pitch) * d, p.z + Math.cos(a) * d * Math.cos(mouse.pitch)); clip(p.x, 1, p.z); camera.position.copy(want); camera.lookAt(p.x, p.y + 1.1, p.z); }
    snap = false; if (p.shake > 0) { p.shake = Math.max(0, p.shake - dt * 2.4); camera.position.y += Math.sin(t * 60) * .06 * p.shake; camera.rotateZ(Math.sin(t * 47) * .012 * p.shake); } if (Math.abs(camera.fov - fov) > .05) { camera.fov = RD.damp(camera.fov, fov, 5, dt); camera.updateProjectionMatrix(); }
  }

  let lastT = 0, fAcc = 0, fN = 0, slow = 0, mapT = 0, market = 0, clock = 0;
  function frame(now) {
    requestAnimationFrame(frame); const raw = (now - lastT) / 1000 || .016; lastT = now; const dt = Math.min(.05, raw); fAcc += raw; fN++;
    if (fAcc > 1) { game.fps = fN / fAcc; fAcc = fN = 0; if (game.state === 'play' && !document.hidden) { if (game.fps < 32) { if (++slow > 3 && scale > .6) { scale *= .85; slow = 0; resize(); } } else slow = 0; } }
    if (game.state === 'pause') return;
    step(dt, now / 1000); render();
  }
  function step(dt, t) {
    game.time += dt; clock += dt; hornT -= dt; if (game.state === 'play') { physics(dt); missions.update(dt, p); }
    else { p.v = 0; p.throttle = 0; p.rpm = RD.damp(p.rpm, 0, 3, dt); p.y = 0; pad(); }
    traffic.update(dt, p, peds.list, clock); peds.update(dt, p, traffic.list); RD.accidents.update(dt, p);
    const zn = RD.zoneAt(p.x, p.z); if (zn !== zone && game.state === 'play') { zone = zn; RD.ui.toast(zn === 'pindi' ? 'Rawalpindi mein khush aamdeed!' : 'Welcome to Islamabad'); }
    dusty = snap ? +(zn === 'pindi') : RD.damp(dusty, +(zn === 'pindi'), .6, dt); scene.fog.color.lerpColors(CLEAR, DUST, dusty); scene.fog.density = RD.lerp(.00042, .0021, dusty); poseRick(dt, t); smoke.update(dt); cameras(dt, t); RD.updateSignals(clock); if ((cullT -= dt) < 0) { cullT = .25; updateCull(); market = RD.damp(market, RD.frontages.some(f => Math.hypot(f.x - p.x, f.z - p.z) < 38) ? 1 : 0, 2, .25); } if (Math.hypot(p.x, p.z) < 250) RD.updateFlag(t);
    const o = Q[game.quality], tx = o.range * 2 / o.shadow, f = o.range * .55; let cx = p.x + Math.sin(p.h) * f, cz = p.z + Math.cos(p.h) * f; cx = Math.round(cx / tx) * tx; cz = Math.round(cz / tx) * tx; sun.target.position.set(cx, 0, cz); sun.position.set(cx, 0, cz).addScaledVector(sunDir, 180);
    RD.audio.update(dt, camera, p, traffic.list, market); if (game.state === 'play') { if ((mapT -= dt) < 0) { mapT = .05; RD.ui.map(p, traffic.list, missions); RD.ui.hud(p, missions, CAMS[game.cam]); } }
  }
  function render() { composer ? composer.render() : renderer.render(scene, camera); }
  game.step = step; game.render = render;
  load().catch(e => { console.error(e); $('error').hidden = false; $('error').textContent = 'Loading failed: ' + e.message; });
}
