PX.scene({ id: 'player-two', title: 'Player two', genre: 'Nostalgia, winter 1994',
  story: 'Dan left for college this morning. His bed is stripped, his posters are down, and the second controller is still plugged in, just in case.',
  still: .26, look: 'The second controller, the pale squares where his posters hung, the tyre tracks in the snow.' }, g => {
  const { W, H, TAU, clamp, hash, noise, fbm, bay } = PX;
  const wall = g.ramp(['#10142e', '#1a2148', '#263162', '#36447c'], 9), dark = g.ramp(['#0a0c1e', '#151934', '#232a50'], 5);
  g.each(0, 0, W, 204, (x, y) => { const s = x % 20 < 10 ? .09 : 0, m = (x % 20 === 4 || x % 20 === 14) && (y + (x % 40 < 20 ? 0 : 8)) % 16 === 6 ? .2 : 0; g.sh(x, y, wall, .34 + s + m - y / 900 + (noise(x / 60, y / 50) - .5) * .12, .5); });
  // pale squares left by posters
  for (const [x, y, w, h] of [[388, 40, 30, 42], [391, 92, 26, 34]]) { g.each(x, y, x + w, y + h, (a, b) => g.tint(a, b, '#5a6ba6', .3)); for (const [a, b] of [[x, y], [x + w - 2, y], [x, y + h - 2], [x + w - 2, y + h - 2]]) g.rect(a, b, 2, 2, g.add('#8f97b8')); }
  // glow-in-the-dark stars
  const gs = g.blink('#4b7d6b', '#8fd6a0', u => .5 + .5 * Math.sin(TAU * 2 * u));
  for (const [x, y] of [[20, 14], [48, 26], [84, 12], [118, 9], [196, 14], [228, 24], [240, 9], [396, 12], [412, 26]]) { g.put(x, y, gs); g.put(x - 1, y, gs); g.put(x + 1, y, gs); g.put(x, y - 1, gs); g.put(x, y + 1, gs); }
  // floor
  const carpet = g.ramp(['#0f1129', '#1a1b3e', '#2a2755', '#3a3266'], 8);
  g.each(0, 200, W, H, (x, y) => g.sh(x, y, carpet, .3 + (y - 200) / 200 + (hash(x, y) - .5) * .3, .5));
  g.rect(0, 194, W, 6, (x, y) => g.sh(x, y, wall, y === 194 ? 1 : .7 - (y - 194) * .08, 0));
  g.rect(0, 200, W, 2, dark[0]);
  const rug = g.ramp(['#3a1838', '#6b2546', '#a23f4c', '#c97a5a'], 7), cream = g.ramp(['#6d5a6b', '#a58a7e'], 3);
  g.ell(182, 246, 138, 29, (x, y, a, b, d) => { const k = Math.floor(d * 9); g.sh(x, y, k === 7 || k === 4 ? cream : rug, (k === 8 ? .15 : k % 2 ? .45 : .62) + (hash(x, y) - .5) * .22, .3); });
  g.face(0, 200, W, H, [0, -.82, .57]);
  // ---- window
  const wx = 262, wy = 30, ww = 106, wh = 104, sky = g.ramp(['#0b1a45', '#1c3a78', '#4469a6', '#7d97c4'], 12), snow = g.ramp(['#4c6296', '#8ba3cf', '#cfdcf2', '#f4f8ff'], 7), roof = g.ramp(['#141f44', '#22305c', '#33457a'], 4);
  g.each(wx, wy, wx + ww, wy + wh, (x, y) => g.sh(x, y, sky, (y - wy) / wh * 1.05));
  g.stars(130, 100, (x, y) => x > wx + 2 && x < wx + ww - 2 && y > wy + 2);
  const moon = g.ramp(['#cdd6ee', '#fffbe8'], 4); g.ell(338, 54, 10, 10, (x, y, a, b) => g.sh(x, y, moon, .8 - a * .3 - (noise(x / 3, y / 3) > .62 ? .5 : 0)));
  g.light(338, 54, 34, 34, '#a9c4ff', .8);
  const inW = (x, y) => x >= wx && x < wx + ww && y >= wy && y < wy + wh, lit = g.ramp(['#ffb347', '#ffe29a'], 2);
  g.each(wx, 92, wx + ww, wy + wh, (x, y) => { const h = 100 - fbm(x / 22, 3) * 14; if (y > h) g.sh(x, y, roof, .75 - (y - h) / 30); });
  for (const [x, y, w, h] of [[262, 112, 26, 20], [292, 107, 28, 22], [324, 111, 24, 18], [350, 105, 24, 24]]) {
    g.each(x, y, x + w, y + h, (a, b) => inW(a, b) && g.sh(a, b, roof, .3, .2));
    for (let j = 0; j < 9; j++) for (let i = -3 + j; i < w + 3 - j; i++) if (inW(x + i, y - j)) g.sh(x + i, y - j, snow, .75 - j * .02 + (i > w / 2 ? -.35 : 0), .5);
    for (let i = 4; i < w - 5; i += 8) if (hash(x + i, 4) > .45) g.rect(x + i, y + 5, 3, 4, lit[hash(x + i, 5) > .5 ? 0 : 1]); }
  g.each(wx, 124, wx + ww, wy + wh, (x, y) => { const a = x - (300 + (y - 124) * 2.4), t = Math.abs(a) < 1.2 || Math.abs(a - 7 - (y - 124) * .3) < 1.2; g.sh(x, y, snow, t ? .12 : .62 + noise(x / 7, y) * .2); });
  g.snow('ws', 420, { mask: (x, y) => inW(x, y), k: 5, y0: wy, y1: wy + wh, big: .7 });
  const outside = g.idx.slice();
  const fr = g.ramp(['#2b3563', '#4a588f', '#7887bb', '#a8b4da'], 6);
  const bar = (x, y, w, h) => g.rect(x, y, w, h, (a, b) => g.sh(a, b, fr, a === x || b === y ? .95 : a === x + w - 1 || b === y + h - 1 ? .15 : .55, 0));
  bar(wx - 5, wy - 5, ww + 10, 5); bar(wx - 5, wy, 5, wh); bar(wx + ww, wy, 5, wh); bar(wx + ww / 2 - 1, wy, 3, wh); bar(wx, wy + 50, ww, 3); bar(wx - 10, wy + wh, ww + 20, 6); g.rect(wx - 8, wy + wh + 6, ww + 16, 2, dark[0]);
  const cur = g.ramp(['#251638', '#472351', '#743663', '#a05470'], 8);
  for (const s of [-1, 1]) g.each(s < 0 ? wx - 24 : wx + ww - 6, wy - 12, s < 0 ? wx + 8 : wx + ww + 26, 168, (x, y) => { const c = s < 0 ? wx - 8 : wx + ww + 9, hw = 15 - Math.sin(clamp((y - 20) / 110) * Math.PI) * 5 + (y > 126 ? (y - 126) * .08 : 0); if (Math.abs(x - c) < hw) g.sh(x, y, cur, .42 + Math.sin((x - c) / hw * 8 + y / 50) * .33 + s * (c - x) / hw * .15, .5); });
  bar(wx - 30, wy - 15, ww + 60, 3);
  // cat on the sill, watching the road
  const cat = g.add('#0a0b18'), catR = g.add('#6f86c0'), tailA = g.blink('#0a0b18', '#1c2549', u => Math.sin(TAU * 6 * u) > 0 ? 0 : 1), tailB = g.blink('#1c2549', '#0a0b18', u => Math.sin(TAU * 6 * u) > 0 ? 0 : 1);
  g.spr(284, 108, ['....r.....r...', '....#r...r#...', '....##rrr##...', '....########..', '...#########..', '....#######...', '.....#####....', '....#######...', '...r########..', '..r#########..', '..r##########.', '.r###########.', '.r###########.', '.r############', '.r############', 'r#############', 'r#############', 'r#############', 'r#############', '.############.', '.############.', '..###..#####..', '..###..#####..', '..###..#####..', '..###.######..', '.####.######..'].map(s => s), { '#': cat, r: catR });
  g.line(297, 132, 302, 137, cat, 3); g.curve([[302, 136], [305, 146], [302, 156], [307, 162]], 40).forEach(p => g.rect(p[0], p[1], 2, 2, tailA)); g.curve([[302, 142], [300, 150], [303, 158], [299, 163]], 40).forEach(p => g.rect(p[0], p[1], 2, 2, tailB)); g.line(302, 136, 303, 144, cat, 3);
  // ---- shelf, dresser, lava lamp, boom box
  const wood = g.ramp(['#1a1026', '#33203a', '#573347', '#855247'], 8);
  const plank = (x, y, w, h, v = .5) => g.rect(x, y, w, h, (a, b) => g.sh(a, b, wood, b === y ? v + .4 : b === y + h - 1 ? .05 : v + (noise(a / 11, b * .9) - .5) * .3, .3));
  plank(8, 72, 98, 4, .5); g.rect(12, 76, 3, 6, wood[1]); g.rect(98, 76, 3, 6, wood[1]);
  const books = ['#7d2f45', '#2f6a78', '#b0813c', '#455a9a', '#7a4a86', '#3f7a58', '#a04a3a']; let bx = 12;
  for (let i = 0; i < 9; i++) { const w = 4 + (hash(i, 3) * 4 | 0), h = 18 + (hash(i, 8) * 10 | 0), c = g.ramp(['#141226', books[i % 7]], 5); g.rect(bx, 72 - h, w, h, (a, b) => g.sh(a, b, c, a === bx ? .9 : a === bx + w - 1 ? .25 : .62, 0)); g.rect(bx + 1, 72 - h + 4, w - 2, 1, c[4]); bx += w; }
  const gold = g.ramp(['#4a2f2a', '#a8742f', '#ffd873'], 5); // trophy
  g.ell(76, 54, 6, 6, (x, y, a, b) => y >= 52 && g.sh(x, y, gold, .6 - a * .5, .3)); g.rect(75, 60, 2, 6, gold[2]); g.rect(71, 66, 11, 6, gold[0]); g.rect(68, 52, 2, 5, gold[3]); g.rect(82, 52, 2, 5, gold[1]);
  const globe = g.ramp(['#12304a', '#2a6a86', '#66b0b8'], 5), land = g.ramp(['#1f4a38', '#5d9a5a'], 3); g.ell(94, 57, 9, 9, (x, y, a, b) => g.sh(x, y, noise(x / 4, y / 4 + 9) > .52 ? land : globe, .6 - a * .3 - b * .4, .4)); g.rect(91, 68, 7, 4, wood[5]);
  // rocket poster
  const pa = g.ramp(['#17264f', '#2c4a80'], 4), orange = g.ramp(['#8c3a2e', '#e07a3c', '#ffc46b'], 5);
  g.rect(122, 26, 46, 58, (x, y) => g.sh(x, y, pa, (y - 26) / 58 + .1)); for (let i = 0; i < 16; i++) g.put(124 + hash(i, 1) * 42, 28 + hash(i, 2) * 36, fr[4]);
  g.ell(145, 86, 26, 14, (x, y) => y < 84 && g.sh(x, y, orange, .55 + (84 - y) / 30)); g.poly([[145, 32], [152, 46], [152, 64], [138, 64], [138, 46]], (x, y, t) => g.sh(x, y, fr, 1 - t * .7)); g.poly([[138, 54], [132, 68], [138, 65]], orange[2]); g.poly([[152, 54], [158, 68], [152, 65]], orange[1]); g.ell(145, 47, 3, 3, pa[0]); g.rect(143, 65, 5, 7, orange[4]);
  g.rect(122, 26, 46, 1, fr[2]); g.rect(122, 83, 46, 1, dark[0]);
  // dresser
  g.rect(0, 134, 88, 70, (x, y) => g.sh(x, y, wood, y < 138 ? .85 : .42 + (noise(x / 14, y * .8) - .5) * .3 - (x > 84 ? .3 : 0), .3));
  for (const y of [142, 163, 184]) { g.rect(4, y, 78, 17, (a, b) => g.sh(a, b, wood, b === y ? .75 : b === y + 16 || a === 81 ? .05 : .5 + (noise(a / 14, b * .8) - .5) * .3, .3)); g.rect(20, y + 7, 6, 2, gold[3]); g.rect(60, y + 7, 6, 2, gold[3]); }
  g.rect(64, 180, 14, 8, g.add('#5b6b9c')); g.rect(66, 186, 9, 9, g.add('#46557f')); // sock in a drawer
  const lava = g.cyc(3, ['#ff5d8a', '#ff7d6a', '#ffb05c', '#ffd98a', '#ffb05c', '#ff7d6a', '#ff5d8a', '#d23c86', '#8d2a86', '#6a2280', '#8d2a86', '#d23c86'], 24);
  g.poly([[16, 96], [26, 96], [31, 120], [11, 120]], (x, y) => g.fl(x, y, lava, (120 - y) * .55 + fbm(x / 6, y / 9) * 24)); g.poly([[11, 120], [31, 120], [27, 128], [31, 134], [11, 134], [15, 128]], (x, y, t) => g.sh(x, y, gold, .6 - t * .5)); g.poly([[18, 90], [24, 90], [26, 96], [16, 96]], (x, y, t) => g.sh(x, y, gold, .7 - t * .5));
  g.rect(38, 112, 42, 22, (x, y) => g.sh(x, y, dark, y === 112 ? 1 : .6, 0)); g.rect(44, 108, 30, 2, dark[4]); g.rect(44, 108, 2, 5, dark[4]); g.rect(72, 108, 2, 5, dark[4]);
  for (const c of [47, 71]) g.ell(c, 124, 7, 7, (x, y, a, b, d) => g.put(x, y, d > .85 ? fr[3] : (x + y) % 2 ? dark[0] : dark[3])); g.rect(55, 118, 8, 6, fr[1]); g.rect(55, 127, 8, 2, fr[2]);
  const red = g.add('#ff4b3e'), colon = g.blink('#4a1420', '#ff4b3e', u => (u * 24) % 1 < .5 ? 1 : 0); g.rect(54, 101, 27, 11, dark[0]); g.rect(54, 101, 27, 1, dark[4]); g.text(57, 104, '3', red); g.put(62, 105, colon); g.put(62, 107, colon); g.text(64, 104, '07', red);
  // ---- bare bed and the box
  const mat = g.ramp(['#3a426e', '#7480ab', '#b3bcd8', '#dfe4f2'], 7), card = g.ramp(['#3f2a33', '#7a5342', '#b98a5c', '#d9b27c'], 7);
  plank(414, 128, 13, 118, .45); plank(286, 158, 8, 84, .5); g.rect(286, 155, 8, 4, wood[7]);
  g.rect(294, 184, 120, 17, (x, y) => g.sh(x, y, mat, (y < 187 ? .85 : .5 - (y - 187) * .015) + (x % 9 === 0 ? -.25 : 0) + ((x + 4) % 18 === 0 && y === 192 ? .3 : 0), .3));
  plank(294, 201, 120, 11, .5); g.rect(294, 212, 120, 26, dark[0]);
  g.rect(340, 150, 50, 34, (x, y) => g.sh(x, y, card, (x < 376 ? .55 : .3) + (noise(x / 9, y / 3) - .5) * .12, .3)); g.poly([[340, 150], [376, 150], [370, 141], [332, 142]], (x, y) => g.sh(x, y, card, .78, .3)); g.poly([[376, 150], [390, 150], [398, 144], [382, 142]], (x, y) => g.sh(x, y, card, .5, .3)); g.text(347, 164, "DAN'S", card[0]); g.rect(347, 171, 20, 1, card[1]);
  g.line(362, 149, 372, 126, fr[2], 2); g.ell(374, 124, 6, 8, (x, y, a, b, d) => g.put(x, y, d > .75 ? fr[4] : fr[1])); // racket
  g.rect(302, 172, 30, 12, (x, y) => g.sh(x, y, cur, y % 4 === 0 ? .25 : .72 - (x - 302) / 80, .3)); g.rect(304, 166, 26, 7, (x, y) => g.sh(x, y, mat, .85 - (y - 166) * .07, .3));
  // ---- TV
  const tv = g.ramp(['#0c0d1c', '#1b1d33', '#2f3150', '#4b4c70'], 7);
  plank(104, 172, 136, 30, .4); g.rect(110, 178, 124, 20, dark[0]); for (let i = 0; i < 12; i++) { const h = 12 + hash(i, 6) * 6 | 0; g.rect(114 + i * 5, 198 - h, 4, h, tv[2 + i % 4]); g.rect(115 + i * 5, 201 - h, 2, 3, i % 3 ? cream[1] : rug[4]); }
  g.rect(186, 184, 42, 14, (x, y) => g.sh(x, y, tv, y === 184 ? 1 : .55, 0)); g.rect(192, 189, 18, 3, dark[0]); g.rect(216, 189, 8, 3, g.add('#3fd07a')); // VCR
  g.rect(116, 88, 114, 84, (x, y) => { const e = Math.min(x - 116, 229 - x, y - 88, 171 - y); g.sh(x, y, tv, y < 90 ? 1 : e < 2 ? .3 : .55 - (y - 88) / 260, .3); });
  g.line(172, 88, 150, 62, tv[6]); g.line(174, 88, 200, 60, tv[6]); g.rect(166, 84, 16, 4, tv[4]);
  const sx = 124, sy = 96, sw = 80, sh = 64; g.rect(sx - 3, sy - 3, sw + 6, sh + 6, dark[0]);
  for (const y of [102, 116]) g.ell(217, y, 5, 5, (x, yy, a, b, d) => g.sh(x, yy, tv, .9 - d * .4 - (Math.abs(x - 217) < 1 ? .5 : 0), 0)); for (let y = 128; y < 160; y += 3) g.rect(210, y, 15, 1, dark[0]); g.rect(224, 166, 2, 2, red);
  // the game on screen
  const gsky = g.ramp(['#2b2f8f', '#5b56c9', '#c57ad6', '#ffb7a8'], 6), gk = g.ramp(['#1d1b52', '#3a3580'], 2), gg = g.ramp(['#1f7a4a', '#58c456', '#c8f07a'], 3), gr = g.ramp(['#5a3a3a', '#a8684a', '#e0a066'], 3);
  g.each(sx, sy, sx + sw, sy + sh, (x, y) => g.sh(x, y, gsky, (y - sy) / 46, .8)); g.ell(sx + 62, sy + 14, 7, 7, moon[3]);
  for (const [x, y, w] of [[8, 26, 8], [22, 18, 9], [36, 24, 8]]) { g.rect(sx + x, sy + y, w, 26, gk[1]); g.rect(sx + x, sy + y, 2, 26, gk[0]); for (let i = 0; i < w; i += 3) g.rect(sx + x + i, sy + y - 2, 2, 2, gk[1]); g.rect(sx + x + 3, sy + y + 5, 2, 3, lit[1]); } g.rect(sx + 12, sy + 34, 30, 14, gk[1]);
  const gf = g.cyc(16, ['#e8fbff', '#9fe0ff', '#5fb0f0', '#3f86d8', '#5fb0f0', '#9fe0ff']); g.rect(sx + 56, sy + 46, 9, 18, (x, y) => g.fl(x, y, gf, y * .8 + hash(x, 2) * 6));
  g.each(sx, sy + 46, sx + sw, sy + sh, (x, y) => { if (x >= sx + 56 && x < sx + 65) return; g.put(x, y, y < sy + 48 ? gg[2] : y < sy + 51 ? gg[1 - (hash(x, y) > .7)] : gr[(x + (y >> 2 & 1) * 4) % 8 === 0 || y % 4 === 3 ? 0 : hash(x, y) > .8 ? 2 : 1]); });
  g.spr(sx + 18, sy + 37, ['..rr..', '.bbbb.', '.bff..', 'bbbbs.', 'wbb.s.', '.bbbs.', '.b.b..', '.b.b..', '.k.k..'], { r: red, b: g.add('#e8f0ff'), f: g.add('#ffc9a0'), s: g.add('#ffe27a'), w: g.add('#8aa0e0'), k: gk[0] });
  const p2 = g.blink('#8a6ad0', '#fff3a8', u => (u * 16) % 1 < .55 ? 1 : 0); g.spr(sx + 30, sy + 37, ['..pp..', '.p..p.', '.p..p.', 'p..pp.', 'p..p..', '.p.p..', '.p.p..', '.p.p..', '.p.p..'], { p: p2 });
  const p2t = g.blink('#5b56c9', '#fff3a8', u => (u * 16) % 1 < .55 ? 1 : 0); g.text(sx + 43, sy + 26, 'P2', p2t); g.text(sx + 31, sy + 5, 'PRESS START', p2t); for (let i = 0; i < 3; i++) g.spr(sx + 3 + i * 7, sy + 3, ['r.r', 'rrr', '.r.'], { r: red });
  g.each(sx, sy, sx + sw, sy + sh, (x, y) => { if (y % 2) g.tint(x, y, '#0a0a2a', .18); const e = Math.min(x - sx, sx + sw - 1 - x) + Math.min(y - sy, sy + sh - 1 - y); if (e < 3) g.put(x, y, dark[0]); });
  g.poly([[sx + 4, sy + 3], [sx + 22, sy + 3], [sx + 8, sy + 26], [sx + 3, sy + 26]], (x, y) => g.tint(x, y, '#ffffff', .1));
  // console, cables, cushion with the spare controller
  const grey = g.ramp(['#3a3c58', '#7c7e9c', '#c2c3d6'], 5);
  g.poly([[196, 208], [236, 208], [240, 216], [192, 216]], (x, y) => g.sh(x, y, grey, .85, .2)); g.rect(192, 216, 48, 6, (x, y) => g.sh(x, y, grey, .3, .2)); g.rect(206, 210, 20, 3, grey[0]); g.rect(232, 218, 2, 1, red); for (const x of [200, 210]) g.rect(x, 218, 6, 2, dark[0]);
  g.curve([[202, 221], [196, 232], [178, 226], [160, 238]], 60).forEach(p => g.put(p[0], p[1], dark[0])); g.curve([[212, 221], [218, 232], [238, 226], [240, 240]], 60).forEach(p => g.put(p[0], p[1], dark[0]));
  g.ell(243, 254, 29, 11, (x, y, a, b) => g.sh(x, y, cur, .62 - b * .5 + a * .05 - (Math.abs(a) > .9 ? .2 : 0), .5)); g.ell(243, 250, 20, 5, (x, y, a, b) => g.sh(x, y, cur, .5 + b * .3, .5));
  g.poly([[230, 244], [256, 244], [259, 254], [252, 255], [249, 251], [237, 251], [234, 255], [227, 254]], (x, y) => g.sh(x, y, grey, y < 246 ? 1 : .68, .2)); g.rect(233, 247, 5, 1, dark[0]); g.rect(235, 246, 1, 3, dark[0]); g.put(249, 248, red); g.put(252, 246, red); g.rect(241, 248, 5, 1, grey[1]);
  // ---- the kid, wrapped in a blanket
  const body = new Set(), hair = g.ramp(['#0d0a18', '#241626', '#4a2b33'], 5), bl = g.ramp(['#151a3a', '#2a3a72', '#3f5fa0'], 6), st = g.ramp(['#3a2238', '#8a4350'], 4);
  g.poly([[128, 214], [136, 207], [148, 206], [158, 211], [168, 226], [177, 248], [180, 266], [104, 266], [108, 246], [118, 226]], (x, y, t) => { body.add(y * W + x); const q = Math.floor(x + Math.sin(y / 14) * 3) % 14 < 3 || Math.floor(y - Math.sin(x / 16) * 3) % 14 < 3; g.sh(x, y, q ? st : bl, .3 + Math.sin(t * 9 + y / 30) * .14 + 0 - (y > 260 ? .2 : 0), .6); });
  g.ell(143, 196, 12, 13, (x, y, a, b) => { body.add(y * W + x); g.sh(x, y, hair, .3 + Math.sin(x * 1.3 + y * .4) * .2 + 0, .6); }); for (const [x, y, u, v] of [[134, 187, 132, 184], [140, 184, 139, 181], [147, 184, 149, 181], [152, 188, 155, 186]]) g.line(x, y, u, v, hair[3], 2);
  g.rect(130, 197, 2, 5, hair[3]); g.rect(155, 197, 2, 6, g.add('#a86a5a'));
  g.ell(143, 268, 42, 4, (x, y) => !body.has(y * W + x) && g.tint(x, y, '#05060f', .5));
  // cocoa, comic, sock on the rug
  g.rect(84, 240, 9, 9, (x, y) => g.sh(x, y, grey, 1 - (x - 84) / 12, .2)); g.rect(93, 242, 2, 4, grey[2]); g.rect(85, 240, 7, 1, wood[2]); g.poly([[76, 256], [96, 254], [100, 262], [80, 265]], (x, y, t) => g.put(x, y, t < .5 ? orange[3] : pa[3])); g.line(87, 255, 90, 263, dark[0]);
  // ---- light. The television leads; the moon and the lava lamp only answer it
  const m = new Uint8Array(W * H); for (const k of body) m[k] = 1; g.form(m, 9, .5);
  const fl = u => .9 + .07 * Math.sin(TAU * 11 * u) + .03 * Math.sin(TAU * 29 * u + 1), lf = u => .88 + .12 * Math.sin(TAU * 3 * u), inS = (x, y) => x >= sx && x < sx + sw && y >= sy && y < sy + sh, glass = (x, y) => x >= wx && x < wx + ww && y >= wy && y < wy + wh && g.idx[y * W + x] === outside[y * W + x];
  g.glow(lava, red, colon, gs); const patch = g.area(...[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => { const p = (u, v) => [264 + u * 74 - v * 40, 214 + v * 54]; return [p(a * .5 + .02, b * .5 + .02), p(a * .5 + .46, b * .5 + .02), p(a * .5 + .46, b * .5 + .46), p(a * .5 + .02, b * .5 + .46)]; }));
  g.relight({ amb: [.27, .31, .5], sky: [.3, .36, .6], lift: '#1a1f56', ls: .3, skip: (x, y) => inS(x, y) || glass(x, y), focus: (x, y) => 1.05 - clamp(Math.hypot((x - 190) / 250, (y - 165) / 170) - .35) * .55, lights: [
    { x: 164, y: 132, r: 240, ry: 195, c: '#b2bcff', s: 3.5, pow: 1.3, wrap: .12, z: (x, y) => y > 203 || m[y * W + x] ? -16 : 34, fn: fl, occ: m, soft: 9, block: .8 },
    { x: 21, y: 108, r: 92, ry: 84, c: '#ff6a78', s: 1.5, pow: 1.5, z: 26, fn: lf },
    { x: 318, y: 84, r: 170, ry: 165, c: '#8fb0ff', s: 1.15, pow: 1.1, wrap: .55, z: (x, y) => y > 136 ? 6 : -30, mask: (x, y) => x > 250 ? 1 : clamp((x - 200) / 50) },
    { dir: [.1, -.8, .5], c: '#a9c0ff', s: .85, wrap: .5, mask: (x, y) => patch[y * W + x] && !(x > 286 && y < 240) }] });
  g.rim(m, .35, -.95, '#b4d6ff', .95, { w: 3, fn: fl, fade: (x, y) => (250 - y) / 44 }); g.rim(m, 1, -.3, '#8fbcff', .7, { w: 2, fn: fl, fade: (x, y) => (258 - y) / 40 });
  g.light(164, 128, 112, 86, '#5f8cff', .34, { fn: fl, n: 8, air: 40, mask: (x, y) => inS(x, y) || m[y * W + x] ? 0 : 1 }); g.light(21, 110, 44, 46, '#ff5a86', .5, { fn: lf, n: 7, air: 40 });
});
