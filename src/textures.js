// Canvas-painted textures (signs, truck art, shop interiors, leaves) and all materials.
'use strict';
{
  const { T } = RD;
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const tex = (c, o = {}) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (o.repeat) t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  const UR = '"Noto Nastaliq Urdu","Geeza Pro",serif', EN = '"Avenir Next","Trebuchet MS",Arial,sans-serif';
  const fit = (g, s, x, y, w, font, size, weight = '') => { do { g.font = `${weight} ${size}px ${font}`; size -= 2; } while (size > 10 && g.measureText(s).width > w); g.fillText(s, x, y); };

  RD.SHOPS = [
    ['Tehzeeb Bakers', 'تہذیب بیکرز', '#7a1020', '#ffe9b0', 'food'], ['Naan Wala', 'نان والا', '#b3541e', '#fff3d6', 'food'],
    ['Quetta Chai Hotel', 'کوئٹہ چائے ہوٹل', '#14532d', '#ffe680', 'food'], ['Peshawari Chapli Kebab', 'پشاوری چپلی کباب', '#8c1c13', '#ffd94a', 'food'],
    ['General Store', 'جنرل اسٹور', '#0b4f8a', '#ffffff', 'store'], ['Shaheen Medical Store', 'میڈیکل اسٹور', '#f2f5f3', '#c01622', 'store'],
    ['Mobile Repair Center', 'موبائل رپیئرنگ سینٹر', '#16213e', '#4fd1ff', 'store'], ['Honda Workshop', 'ہنڈا ورکشاپ', '#c21f1f', '#ffffff', 'work'],
    ['Suzuki Workshop', 'سوزوکی ورکشاپ', '#20408f', '#ffffff', 'work'], ['Sabzi Mandi', 'سبزی منڈی', '#1f7a33', '#fffbe0', 'fruit'],
    ['Hamam & Barber', 'حجام', '#222222', '#f3c64b', 'store'], ['Shinwari Restaurant', 'شنواری ریسٹورنٹ', '#5c3310', '#ffe3a6', 'food'],
    ['Al-Madina Sweets', 'المدینہ سویٹس', '#0f6b50', '#fff0b3', 'food'], ['Darzi Master Tailors', 'درزی ماسٹر', '#49306b', '#ffffff', 'cloth'],
    ['Islamabad Book House', 'اسلام آباد بک ہاؤس', '#f3ead2', '#5a2a0c', 'store'], ['Peshawari Chappal', 'پشاوری چپل', '#31180b', '#f5cf87', 'cloth'],
    ['Madina Cloth House', 'مدینہ کلاتھ ہاؤس', '#8a1558', '#fff', 'cloth'], ['Khan Karahi', 'خان کڑاہی', '#a3120c', '#ffef9e', 'food'],
    ['Fresh Juice Corner', 'جوس کارنر', '#e2730a', '#fff', 'fruit'], ['Pak Electronics', 'پاک الیکٹرونکس', '#0c2d57', '#ffdf57', 'store'],
    ['Margalla Property', 'مارگلہ پراپرٹی', '#e9eef0', '#0d5c3c', 'store'], ['Gulab Jewellers', 'گلاب جیولرز', '#2d0b2e', '#f0c866', 'store'],
    ['Dhaba 24 Hours', 'ڈھابہ', '#175e5a', '#fff2a8', 'food'], ['Pindi Nihari House', 'پنڈی نہاری ہاؤس', '#6b1515', '#fff', 'food'],
  ];
  RD.BOARDS = [
    ['Islamabad', 'خوش آمدید اسلام آباد', '#0b5d3b', '#fff'], ['F-10 Markaz  ←', 'ایف ٹین مرکز', '#0b5d3b', '#fff'], ['F-7 Markaz  →', 'ایف سیون مرکز', '#0b5d3b', '#fff'],
    ['Blue Area', 'بلیو ایریا', '#0b5d3b', '#fff'], ['Faisal Mosque  ↑', 'فیصل مسجد', '#0b5d3b', '#fff'], ['Margalla Road', 'مارگلہ روڈ', '#0b5d3b', '#fff'],
    ['Peshawar  ←', 'پشاور', '#0b5d3b', '#fff'], ['Margalla Petroleum', 'مارگلہ پٹرولیم', '#0a7a4b', '#ffe14d'], ['Metro Bus Stop', 'بس اسٹاپ', '#b01e28', '#fff'],
    ['Road Closed', 'سڑک بند ہے', '#d97706', '#111'], ['F-8 Markaz', 'ایف ایٹ مرکز', '#0b5d3b', '#fff'], ['Zero Point  ↓', 'زیرو پوائنٹ', '#0b5d3b', '#fff'],
    ['Rawalpindi  ↓', 'راولپنڈی', '#0b5d3b', '#fff'], ['Raja Bazaar', 'راجہ بازار', '#7a1020', '#ffe9b0'], ['Saddar  ↓', 'صدر', '#0b5d3b', '#fff'], ['Murree Road', 'مری روڈ', '#0b5d3b', '#fff'],
    ['AMBULANCE 1122', 'ایمبولینس', '#c8101c', '#fff'], ['Moti Bazaar', 'موتی بازار', '#13439b', '#ffd84a'], ['Pindi - Saddar W-11', 'پنڈی صدر', '#f2c200', '#7a1020'], ['Grand Sale 50% off', 'سستا بازار', '#b1121f', '#ffe14d'],
    ['Pindi - Murree', 'پنڈی مری', '#f2c200', '#7a1020'], ['Islamabad - Peshawar', 'اسلام آباد پشاور', '#f2c200', '#0b3d7a'], ['Raja Bazaar - Faizabad', 'راجہ بازار فیض آباد', '#f2c200', '#7a1020'], ['Saddar', 'صدر', '#0b5d3b', '#ffe14d'],
  ];

  function signAtlas() {
    const [c, g] = canvas(2048, 204 * Math.ceil((RD.SHOPS.length + RD.BOARDS.length) / 2)), W = 1024, H = 204; g.textBaseline = 'middle';
    const all = [...RD.SHOPS, ...RD.BOARDS];
    all.forEach((s, i) => {
      const x = (i % 2) * W, y = (i >> 1) * H; const shop = i < RD.SHOPS.length;
      g.save(); g.beginPath(); g.rect(x, y, W, H); g.clip(); g.translate(x, y);
      g.fillStyle = s[2]; g.fillRect(0, 0, W, H);
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,255,255,.16)'); gr.addColorStop(1, 'rgba(0,0,0,.22)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.strokeStyle = s[3]; g.lineWidth = shop ? 5 : 7; g.strokeRect(9, 9, W - 18, H - 18);
      g.fillStyle = s[3]; g.textAlign = 'center';
      if (shop) {
        g.direction = 'rtl'; fit(g, s[1], W * .70, H * .44, 530, UR, 82, 'bold');
        g.direction = 'ltr'; fit(g, s[0], W * .24, H * .42, 420, EN, 66, '800');
        g.globalAlpha = .85; fit(g, 'Ph: 051-22' + (10000 + i * 3571) % 100000, W * .24, H * .76, 380, EN, 27, '600');
      } else {
        g.direction = 'ltr'; fit(g, s[0], W * .27, H * .52, 480, EN, 74, '700');
        g.direction = 'rtl'; fit(g, s[1], W * .74, H * .44, 450, UR, 72, 'bold');
      }
      g.restore();
    });
    const cell = i => [(i % 2) / 2, 1 - ((i >> 1) + 1) * H / c.height, .5, H / c.height];
    RD.signCell = cell; RD.boardCell = i => cell(RD.SHOPS.length + i);
    return tex(c);
  }

  // 4x2 atlas of shop fronts seen from outside
  function shopAtlas() {
    const [c, g] = canvas(2048, 1024), R = RD.rng(7), S = 512; const kinds = ['food', 'store', 'cloth', 'fruit', 'work', 'shutter', 'glass', 'store'];
    kinds.forEach((k, i) => {
      g.save(); g.translate((i % 4) * S, (i >> 2) * S); g.beginPath(); g.rect(0, 0, S, S); g.clip();
      const wall = { food: '#6b4a2c', store: '#5a5346', cloth: '#4a3a44', fruit: '#4d4a33', work: '#3c3d3f', shutter: '#777', glass: '#2b3a40' }[k];
      const bg = g.createLinearGradient(0, 0, 0, S); bg.addColorStop(0, wall); bg.addColorStop(1, '#1c1712'); g.fillStyle = bg; g.fillRect(0, 0, S, S);
      if (k === 'shutter') { for (let y = 0; y < S; y += 14) { const l = g.createLinearGradient(0, y, 0, y + 14); l.addColorStop(0, '#9aa09c'); l.addColorStop(.6, '#6a706d'); l.addColorStop(1, '#3f4442'); g.fillStyle = l; g.fillRect(0, y, S, 14); } g.fillStyle = 'rgba(80,50,20,.25)'; for (let j = 0; j < 40; j++) g.fillRect(R() * S, R() * S, 6 + R() * 30, 2 + R() * 30); g.fillStyle = '#333'; g.fillRect(S / 2 - 30, S - 40, 60, 10); }
      else {
        g.fillStyle = 'rgba(255,240,200,.9)'; g.fillRect(90, 26, 120, 8); g.fillRect(300, 26, 120, 8);
        const gl = g.createRadialGradient(S / 2, 30, 10, S / 2, 60, 360); gl.addColorStop(0, 'rgba(255,232,180,.55)'); gl.addColorStop(1, 'rgba(255,232,180,0)'); g.fillStyle = gl; g.fillRect(0, 0, S, S);
        if (k === 'cloth') for (let x = 14; x < S - 20; x += 34) { g.fillStyle = `hsl(${R() * 360},55%,${32 + R() * 26}%)`; g.fillRect(x, 90, 28, 200 + R() * 60); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + 20, 90, 8, 250); g.fillStyle = `hsl(${R() * 360},50%,45%)`; g.fillRect(x, 390, 30, 60); }
        else for (let sh = 0; sh < 4; sh++) {
          const y = 120 + sh * 66; g.fillStyle = '#2a2018'; g.fillRect(14, y, S - 28, 6);
          for (let x = 20; x < S - 30;) { const w = 10 + R() * 18, h = 22 + R() * 28; g.fillStyle = k === 'fruit' ? `hsl(${[8, 28, 48, 100, 120][R() * 5 | 0]},70%,${35 + R() * 18}%)` : k === 'work' ? `hsl(${R() * 60},${R() * 30}%,${18 + R() * 30}%)` : `hsl(${R() * 360},${45 + R() * 30}%,${32 + R() * 30}%)`; if (k === 'fruit') { g.beginPath(); g.arc(x + w / 2, y - w / 2, w / 2, 0, 7); g.fill(); } else { g.fillRect(x, y - h, w, h); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 2, y - h * .6, w - 4, 4); } x += w + 2; }
        }
        g.fillStyle = k === 'food' ? '#b9b4a8' : '#54402c'; g.fillRect(30, 392, S - 60, 120); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(30, 392, S - 60, 8);
        if (k === 'food') { for (let x = 60; x < 450; x += 62) { g.fillStyle = `hsl(${20 + R() * 30},70%,${40 + R() * 20}%)`; g.beginPath(); g.ellipse(x, 388, 26, 10, 0, 0, 7); g.fill(); } }
        if (k === 'glass') { g.fillStyle = 'rgba(160,200,210,.22)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(220, 0); g.lineTo(60, S); g.lineTo(0, S); g.fill(); g.strokeStyle = '#b8bcbc'; g.lineWidth = 10; g.strokeRect(5, 5, S - 10, S - 10); g.beginPath(); g.moveTo(S / 2, 0); g.lineTo(S / 2, S); g.stroke(); }
      }
      g.restore();
    });
    RD.shopCell = i => [(i % 4) / 4, i < 4 ? .5 : 0, .25, .5];
    return tex(c);
  }

  // Pakistani truck-art panel painter
  function flower(g, x, y, r, a, b, n = 8) { g.fillStyle = a; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; g.beginPath(); g.ellipse(x + Math.cos(t) * r * .6, y + Math.sin(t) * r * .6, r * .42, r * .22, t, 0, 7); g.fill(); } g.fillStyle = b; g.beginPath(); g.arc(x, y, r * .3, 0, 7); g.fill(); g.fillStyle = '#7a1020'; g.beginPath(); g.arc(x, y, r * .13, 0, 7); g.fill(); }
  function leaf(g, x, y, r, t, c) { g.save(); g.translate(x, y); g.rotate(t); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * .5, -r * .5, r, 0); g.quadraticCurveTo(r * .5, r * .5, 0, 0); g.fill(); g.restore(); }
  function border(g, x, y, w, h, s) { const cs = ['#f5c518', '#c8102e', '#ffffff', '#0a7d4b', '#1560bd']; const dia = (cx, cy, i) => { g.fillStyle = cs[i % 5]; g.beginPath(); g.moveTo(cx, cy - s / 2); g.lineTo(cx + s / 2, cy); g.lineTo(cx, cy + s / 2); g.lineTo(cx - s / 2, cy); g.fill(); }; g.fillStyle = '#3a0712'; g.fillRect(x, y, w, s); g.fillRect(x, y + h - s, w, s); g.fillRect(x, y, s, h); g.fillRect(x + w - s, y, s, h); let i = 0; for (let a = x + s / 2; a < x + w; a += s) { dia(a, y + s / 2, i); dia(a, y + h - s / 2, i++); } for (let b = y + s * 1.5; b < y + h - s; b += s) { dia(x + s / 2, b, i); dia(x + w - s / 2, b, i++); } }
  function peacock(g, x, y, s) {
    for (let i = 0; i < 11; i++) { const t = -Math.PI * .95 + i / 10 * Math.PI * .9; const ex = x + Math.cos(t) * s, ey = y + Math.sin(t) * s; g.strokeStyle = '#0d7a52'; g.lineWidth = s * .09; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke(); for (const [r, c] of [[.13, '#0f9d63'], [.09, '#f5c518'], [.055, '#1242a6']]) { g.fillStyle = c; g.beginPath(); g.arc(ex, ey, s * r, 0, 7); g.fill(); } }
    g.fillStyle = '#1350b8'; g.beginPath(); g.ellipse(x, y + s * .12, s * .2, s * .32, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, y - s * .25, s * .09, s * .26, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x, y - s * .5, s * .11, 0, 7); g.fill();
    g.fillStyle = '#f5c518'; g.beginPath(); g.moveTo(x + s * .1, y - s * .5); g.lineTo(x + s * .22, y - s * .46); g.lineTo(x + s * .08, y - s * .43); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + s * .04, y - s * .53, s * .028, 0, 7); g.fill();
  }
  function artPanel(g, w, h, base, kind, text) {
    g.fillStyle = base; g.fillRect(0, 0, w, h); const s = Math.min(w, h) * .085; border(g, 0, 0, w, h, s); g.strokeStyle = '#f5c518'; g.lineWidth = s * .15; g.strokeRect(s * 1.35, s * 1.35, w - s * 2.7, h - s * 2.7);
    const cx = w / 2, cy = h / 2;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = cx + sx * (w / 2 - s * 2.9), y = cy + sy * (h / 2 - s * 2.9); for (let i = 0; i < 5; i++) leaf(g, x, y, s * 2, Math.atan2(-sy, -sx) + (i - 2) * .55, i % 2 ? '#12894f' : '#7bc043'); flower(g, x, y, s * 1.15, ['#ff5fa2', '#ffffff', '#ff8c1a', '#ffd84a'][(sx + 1) / 2 + sy + 1], '#f5c518'); }
    if (kind === 'peacock') for (const q of w > h * 1.4 ? [-.22, .22] : [0]) peacock(g, cx + q * w, cy + h * .14, Math.min(w, h) * .25);
    if (kind === 'text') { g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = '#fff6cf'; g.strokeStyle = '#3a0712'; g.lineWidth = 10; let size = h * .34; do { g.font = `bold ${size}px ${UR}`; size -= 3; } while (g.measureText(text).width > w - s * 8 && size > 12); g.strokeText(text, cx, cy - h * .03); g.fillText(text, cx, cy - h * .03); }
    if (kind === 'flowers') for (let i = -2; i <= 2; i++) { flower(g, cx + i * w * .13, cy, s * (i ? 1.2 : 1.9), ['#ff5fa2', '#fff', '#ff8c1a', '#fff', '#ff5fa2'][i + 2], '#f5c518', i ? 8 : 12); leaf(g, cx + i * w * .13 + s, cy + s, s * 1.5, .6, '#12894f'); }
  }
  function artAtlas() { // 4 panels in a 2x2 grid: text, peacock, flowers, plate/mixed
    const [c, g] = canvas(2048, 2048);
    const cells = [['#0c6b3f', 'text', 'ماں کی دعا، جنت کی ہوا'], ['#b1121f', 'peacock'], ['#0b6e42', 'flowers'], ['#13439b', 'peacock']];
    cells.forEach((p, i) => { g.save(); g.translate((i % 2) * 1024, (i >> 1) * 1024); g.beginPath(); g.rect(0, 0, 1024, 1024); g.clip(); g.scale(1, i < 1 || i === 2 ? 2 : 1); artPanel(g, 1024, i < 1 || i === 2 ? 512 : 1024, ...p); g.restore(); });
    RD.artCell = i => [(i % 2) / 2, i < 2 ? .5 : 0, .5, .5];
    return tex(c);
  }
  const PLATES = RD.PLATES = [['PSW 786', 'PESHAWAR'], ['ADF 417', 'ICT ISLAMABAD'], ['BKR 052', 'ICT ISLAMABAD'], ['RIP 3391', 'PUNJAB'], ['RLC 8846', 'RAWALPINDI'], ['LEB 2207', 'PUNJAB'], ['JG 1947', 'KARACHI'], ['GP 1122', 'ICT ISLAMABAD'],
    ['AAV-918', 'SINDH', 1], ['BJX-204', 'SINDH', 1], ['LEA 5512', 'PUNJAB'], ['RIZ 1290', 'PUNJAB'], ['BTC 088', 'ICT ISLAMABAD'], ['AUP 640', 'ICT ISLAMABAD'], ['C 7711', 'PESHAWAR'], ['RIK 4471', 'PUNJAB']];
  RD.plateCell = i => [(i % 2) / 2, 1 - ((i >> 1) + 1) / 8, .5, .125];
  // vehicle name badges, white on transparent
  const BADGES = ['SUZUKI', 'HONDA', 'TOYOTA', 'MEHRAN VXR', 'CULTUS', 'COROLLA GLi', 'CIVIC', 'BOLAN', 'HIACE', 'ALTO VXL', 'WAGON R', 'CITY', 'PRADO', 'REVO', 'RAVI', 'CD 70', 'CG 125', 'GS 150', 'POLICE', 'AMBULANCE', 'TAXI', 'W-11', 'NO FEAR', 'MAA KI DUA', 'BEDFORD', 'ماشاءاللہ', 'پینے کا پانی', 'YAMAHA', 'ROAD PRINCE', 'REGAL', 'RAPTOR', 'US 70', 'RP 70', 'PRIDOR', 'CB 125F', 'CB 150F', 'YBR 125'];
  for (const v of Object.values(RD.VEHICLES)) for (const s of [v.make, v.badge]) if (s && !BADGES.includes(s)) BADGES.push(s);
  const BROWS = Math.ceil(BADGES.length / 4);
  RD.badgeCell = s => { const i = Math.max(0, BADGES.indexOf(s)); return [(i % 4) / 4, 1 - ((i >> 2) + 1) / BROWS, .25, 1 / BROWS]; };
  function badges() { const [c, g] = canvas(2048, BROWS * 96); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; BADGES.forEach((s, i) => { const ur = s.charCodeAt(0) > 1500; fit(g, s, (i % 4) * 512 + 256, (i >> 2) * 96 + (ur ? 40 : 50), 480, ur ? UR : EN, ur ? 54 : 80, ur ? 'bold' : '800'); }); return tex(c); }
  function plate() { const [sheet, sg] = canvas(1024, 1024); PLATES.forEach((p, i) => sg.drawImage(onePlate(...p), (i % 2) * 512, (i >> 1) * 128, 512, 128)); return tex(sheet); }
  function onePlate(num, city, yellow) { const [c, g] = canvas(512, 256); g.fillStyle = yellow ? '#f3c51c' : '#f7f7f2'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#111'; g.lineWidth = 10; g.strokeRect(8, 8, 496, 240); if (yellow) { g.fillStyle = '#111'; g.textAlign = 'center'; fit(g, num, 256, 170, 460, EN, 112, '800'); fit(g, city, 256, 62, 300, EN, 46, '700'); return c; } g.fillStyle = '#0b6b3f'; g.fillRect(14, 14, 80, 228); g.fillStyle = '#111'; g.textAlign = 'center'; g.font = `800 92px ${EN}`; fit(g, num, 300, 130, 380, EN, 92, '800'); fit(g, city, 300, 205, 380, EN, 46, '700'); g.fillStyle = '#fff'; g.beginPath(); g.arc(54, 125, 26, 0, 7); g.fill(); g.fillStyle = '#0b6b3f'; g.beginPath(); g.arc(62, 119, 22, 0, 7); g.fill(); return c; }
  function flag() { const [c, g] = canvas(384, 256); g.fillStyle = '#fff'; g.fillRect(0, 0, 96, 256); g.fillStyle = '#01411c'; g.fillRect(96, 0, 288, 256); g.fillStyle = '#fff'; g.beginPath(); g.arc(236, 132, 66, 0, 7); g.fill(); g.fillStyle = '#01411c'; g.beginPath(); g.arc(256, 116, 60, 0, 7); g.fill(); g.fillStyle = '#fff'; g.save(); g.translate(280, 92); g.rotate(-.3); g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 10 : 26, a = i / 10 * Math.PI * 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.restore(); return tex(c); }
  function leaves(h0, h1, l0, seed) { const [c, g] = canvas(512, 512), R = RD.rng(seed); for (let i = 0; i < 620; i++) { const a = R() * 6.28, d = Math.sqrt(R()) * 225, x = 256 + Math.cos(a) * d, y = 256 + Math.sin(a) * d; leaf(g, x, y, 22 + R() * 24, R() * 6.28, `hsl(${h0 + R() * (h1 - h0)},${34 + R() * 22}%,${l0 + R() * 20}%)`); } const t = tex(c); return t; }
  function puff() { const [c, g] = canvas(64, 64); const r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return tex(c); }

  RD.makeMaterials = async report => {
    const font = RD.bytes('fonts/NotoNastaliqUrdu.ttf');
    if (font) try { const f = new FontFace('Noto Nastaliq Urdu', font, { weight: '400 700' }); await f.load(); document.fonts.add(f); } catch (e) { RD.warnings.push('font: ' + e.message); }
    const L = async (n, o) => { report(n); return RD.loadTex('textures/' + n, o); };
    const S = (o) => new T.MeshStandardMaterial({ vertexColors: true, roughness: .85, ...o });
    const asphalt = await L('asphalt_02_diff.jpg'), asphaltN = await L('asphalt_02_nor_gl.jpg', { srgb: false }), plaster = await L('white_plaster_02_diff.jpg'), plasterN = await L('white_plaster_02_nor_gl.jpg', { srgb: false });
    const grass = await L('leafy_grass_diff.jpg'), dirt = await L('sparse_grass_diff.jpg'), paving = await L('pavement_02_diff.jpg'), brick = await L('red_brick_03_diff.jpg'), bark = await L('bark_brown_02_diff.jpg'), hill = await L('aerial_grass_rock_diff.jpg');
    report('Urdu signboards'); const sign = signAtlas(), shop = shopAtlas(); report('truck art'); const art = artAtlas();
    const leafMat = (m, c) => { const q = new T.MeshStandardMaterial({ map: m, alphaTest: .45, side: T.DoubleSide, roughness: .9, color: c, vertexColors: true }); q.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);'); }; return q; };
    RD.tex = { flag: flag(), puff: puff(), leafA: leaves(75, 105, 20, 3) };
    const off = { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 };
    RD.mats = {
      asphalt: S({ map: asphalt, normalMap: asphaltN, roughness: .93, color: 0xffffff }), mark: S({ roughness: .7, ...off }), kerb: S({ roughness: .9 }),
      paving: S({ map: paving, color: 0xe6e2da }), grass: S({ map: grass, roughness: 1, color: new T.Color(.78, 1.12, .62) }), dirt: S({ map: dirt, roughness: 1 }), hill: S({ map: hill, roughness: 1 }),
      wall: S({ map: plaster, normalMap: plasterN, color: new T.Color(2.3, 2.3, 2.3) }), brick: S({ map: brick, color: new T.Color(1.5, 1.45, 1.4) }), concrete: S({ roughness: .92 }), matte: S({}), rough: S({ roughness: 1 }),
      metal: S({ metalness: .75, roughness: .38 }), chrome: S({ metalness: 1, roughness: .13 }), paint: S({ metalness: .25, roughness: .33 }), vinyl: S({ roughness: .55 }),
      glass: S({ metalness: .8, roughness: .07, color: 0xd5e2e8 }), sign: S({ map: sign, roughness: .5, emissive: 0xffffff, emissiveMap: sign, emissiveIntensity: .13 }),
      shop: S({ map: shop, roughness: .6, emissive: 0xffffff, emissiveMap: shop, emissiveIntensity: .4 }), art: S({ map: art, roughness: .42 }), art2: S({ map: RD.paintTruckArt(), roughness: .42 }), plate: S({ map: plate(), roughness: .5 }), bark: S({ map: bark }),
      head: S({ emissive: 0xfff2d0, emissiveIntensity: .25, roughness: .2 }), tail: S({ emissive: 0xff1200, emissiveIntensity: .25, roughness: .3 }), amber: S({ emissive: 0xff8800, emissiveIntensity: .2, roughness: .3 }),
      tailOn: S({ emissive: 0xff1200, emissiveIntensity: 3, roughness: .3 }), amberOn: S({ emissive: 0xff8800, emissiveIntensity: 3.2, roughness: .3 }), lampOn: S({ emissive: 0xfff2d0, emissiveIntensity: 1.6, roughness: .2 }),
      tint: S({ metalness: .5, roughness: .06, color: 0x9fb0b6, transparent: true, opacity: .62, depthWrite: false, side: T.DoubleSide }),
      screen: new T.MeshPhysicalMaterial({ color: 0xcfe4ea, transparent: true, opacity: .05, roughness: .05, metalness: 0, depthWrite: false, side: T.DoubleSide, vertexColors: true }),
      leafA: leafMat(RD.tex.leafA, 0xffffff), leafB: leafMat(leaves(88, 125, 17, 5), 0xffffff), leafC: leafMat(leaves(62, 88, 25, 9), 0xffffff),
      skin: S({ roughness: .75 }), lod: S({ metalness: .15, roughness: .55 }),
      badge: S({ map: badges(), transparent: true, depthWrite: false, roughness: .3, polygonOffset: true, polygonOffsetFactor: -2 }),
      stain: S({ map: RD.tex.puff, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }),
      sirR: S({ emissive: 0xff1010, emissiveIntensity: .4 }), sirB: S({ emissive: 0x1040ff, emissiveIntensity: .4 }),
    };
    RD.mats.amberL = RD.mats.amberR = RD.mats.amber; RD.mats.art2.side = T.DoubleSide; RD.mats.shop.side = T.DoubleSide; RD.mats.art.side = T.DoubleSide; RD.mats.vinyl.side = T.DoubleSide; RD.mats.mark.side = T.DoubleSide;
  };
}
