PX.scene({ id: 'lighthouse', title: 'The keeper', genre: 'High fantasy, storm at sea',
  story: 'The old keeper died in the autumn. The dragon had watched him light the lamp every night for forty years, so it knew what to do.',
  look: 'The grave with the hat on it, the broken lamp glass, the one ship that made it.' }, g => {
  const { W, H, TAU, clamp, hash, noise, fbm, bay, mod, step } = PX;
  const HY = 186, TX = 300;
  // storm sky with one torn gap for the moon
  g.sky(['#060c1a', '#0e1f33', '#1b3a4c', '#33606a', '#6b9088'], 14, 200, (x, y) => (fbm(x / 70, y / 26) - .5) * .35);
  g.stars(160, 120); const MX = 96, MY = 52, moon = g.ramp(['#b9c7b8', '#f3f3d6', '#fffdf0'], 5); g.ell(MX, MY, 15, 15, (x, y, a, b) => g.sh(x, y, moon, .85 - (noise(x / 4, y / 4) > .58 ? .35 : 0) + a * -.15));
  g.light(MX, MY, 120, 80, '#9fc9c4', .7, { n: 8, air: 20, mask: (x, y) => Math.hypot(x - MX, y - MY) > 15 });
  const cld = g.cyc(1, ['#0a1628', '#0e1d31', '#14293d', '#1c394b', '#27505c', '#1c394b', '#14293d', '#0e1d31'], 24), edge = g.cyc(1, ['#27505c', '#3f706f', '#7aa396', '#c5d3b4', '#7aa396', '#3f706f'], 24);
  g.each(0, 0, W, HY, (x, y) => { const gap = Math.hypot((x - MX) / 74, (y - MY) / 32), d = fbm(x / 58 + 4, y / 17 + 2) - .5 + (gap < 1 ? -(1 - gap) * .5 : .05) - y / 900; if (d > 0) g.fl(x, y, d < .035 && gap < 1.7 ? edge : cld, x * .1 + fbm(x / 22, y / 9) * 26 + d * 30); });
  // rain curtains far off
  g.each(130, 70, W, HY, (x, y) => { const v = fbm((x + y * .5) / 26, 3) - .52; if (v > 0) g.wash(x, y, 'vr', '#6f98a0', (y + x * .3) / 40 + hash(Math.floor((x + y * .4)), 2), 8, v * .7, q => .6 + .4 * Math.cos(q * TAU), 12); });
  // ---- sea
  const sea = g.cyc(6, ['#0a2233', '#0d2a3b', '#123647', '#1a4857', '#276069', '#4c8a86', '#a3c8b4', '#1f5360', '#102f41', '#0b2536'], 24), sm2 = g.cyc(6, ['#0a2233', '#0f2e40', '#184454', '#23596a', '#3f7d80', '#9cc6b6', '#e9f3da', '#3f7d80'], 20);
  g.each(0, HY, W, H, (x, y) => { const d = y - HY, sw = Math.sin(x / (14 + d * .5) + d * .12) * (1 + d * .06), p = Math.log(d + 2) * 20 + fbm(x / (10 + d * .8), (y + sw * 2) / (1.6 + d * .07)) * 17 + sw; g.fl(x, y, Math.abs(x - MX) < 14 + d * .5 * noise(y / 2, 6) && bay(x, y) > .3 ? sm2 : sea, p); });
  const sea0 = g.snap();
  // ---- the ship riding the beam
  const sx = 70, sy = 196, hull = g.ramp(['#120c14', '#3a2126', '#7b4a34', '#c98a4e'], 6), sail = g.ramp(['#4e5a5e', '#a8a48a', '#f2e2b4', '#fff8da'], 8), rope = g.add('#1a1418');
  g.poly([[sx - 27, sy - 6], [sx - 20, sy + 7], [sx + 17, sy + 7], [sx + 26, sy - 9], [sx + 14, sy - 5], [sx - 14, sy - 4]], (x, y, t) => g.sh(x, y, hull, .3 + t * .6 - (y - sy) / 40)); g.line(sx - 26, sy - 6, sx + 25, sy - 9, hull[5]);
  g.line(sx - 8, sy - 5, sx - 6, sy - 46, rope, 1); g.line(sx + 9, sy - 5, sx + 11, sy - 40, rope, 1); g.line(sx + 25, sy - 9, sx + 38, sy - 16, rope);
  g.poly([[sx - 9, sy - 44], [sx - 25, sy - 11], [sx - 8, sy - 9]], (x, y, t) => g.sh(x, y, sail, .45 + t * .5)); g.poly([[sx - 4, sy - 43], [sx + 8, sy - 16], [sx + 6, sy - 9], [sx - 6, sy - 9]], (x, y, t) => g.sh(x, y, sail, .9 - t * .3)); g.poly([[sx + 12, sy - 38], [sx + 24, sy - 17], [sx + 22, sy - 11], [sx + 11, sy - 10]], (x, y, t) => g.sh(x, y, sail, .95 - t * .25)); g.poly([[sx + 13, sy - 35], [sx + 37, sy - 17], [sx + 26, sy - 13]], (x, y, t) => g.sh(x, y, sail, .8 + t * .2));
  g.poly([[sx - 6, sy - 47], [sx + 4, sy - 49], [sx - 6, sy - 44]], g.add('#d8483a')); g.rect(sx - 22, sy - 10, 2, 3, g.add('#ffd26a')); for (let i = -10; i < 16; i += 6) g.put(sx + i, sy, g.lampI || (g.lampI = g.add('#ffc45a')));
  const foam = g.cyc(12, ['#eaf4e2', '#c4dccb', '#86b3aa', '#4a807f', '#25565f', '#4a807f', '#86b3aa', '#c4dccb'], 16);
  for (let x = sx - 30; x < sx + 24; x++) for (let j = 0; j < 4; j++) if (noise(x / 4, j) > .3 + j * .12) g.fl(x, sy + 5 + j, foam, x * .4 + j * 2);
  const ship = g.since(sea0), isle0 = g.snap();
  // ---- the great wing behind the tower
  const D = g.ramp(['#140a1c', '#33122a', '#64203a', '#9c3340', '#d75a42', '#ffa05c'], 14), belly = g.ramp(['#4a2430', '#96523e', '#dc9a58', '#ffd890'], 8), mem = g.ramp(['#1a0b1e', '#3d1530', '#6c2540', '#a33f48'], 10);
  const sh0 = [334, 122], tips = [[352, 26], [396, 16], [424, 54], [430, 104], [404, 146]]; const elbow = [372, 44];
  const wing = []; wing.push(sh0, [348, 70], elbow, tips[1]); for (let i = 1; i < tips.length - 1; i++) { const a = tips[i], b = tips[i + 1]; for (let k = 1; k <= 8; k++) { const t = k / 8, s = Math.sin(t * Math.PI) * -13, nx = (a[0] + b[0]) / 2 - 360, ny = (a[1] + b[1]) / 2 - 90, L = Math.hypot(nx, ny); wing.push([a[0] + (b[0] - a[0]) * t + nx / L * s, a[1] + (b[1] - a[1]) * t + ny / L * s]); } }
  g.poly(wing, (x, y) => { const an = Math.atan2(y - elbow[1], x - elbow[0]); g.sh(x, y, mem, .5 + Math.sin(an * 9) * .16 - (x - 340) / 420 + (noise(x / 9, y / 9) - .5) * .25, .8); });
  for (const t of tips.slice(1)) g.tube([[...elbow, 3], [(elbow[0] + t[0]) / 2 + 3, (elbow[1] + t[1]) / 2 - 4, 2], [...t, 1]], (x, y, a) => g.sh(x, y, D, .6 - a * .3), 80); g.tube([[...sh0, 8], [346, 78, 5], [...elbow, 4]], (x, y, a, s) => g.sh(x, y, D, .5 - a * .35), 100); g.poly([[elbow[0] - 2, elbow[1]], [elbow[0] - 1, elbow[1] - 14], [elbow[0] + 4, elbow[1] - 2]], belly[6]);
  // ---- rock
  const rock = g.ramp(['#070f1a', '#122130', '#223848', '#3e5a62', '#738a80'], 12), top = x => 205 + Math.pow(Math.abs(x - 306) / (x < 306 ? 142 : 108), 2.2) * 34 + noise(x / 7, 2) * 7 + noise(x / 2.5, 5) * 2 - (x > 212 && x < 262 ? 4 : 0), wl = x => 251 + Math.sin((x - 190) / 40) * 5 + noise(x / 6, 7) * 6 - Math.pow(clamp((206 - x) / 34), 2) * 10;
  g.each(178, 180, W, H, (x, y) => { const t = top(x); if (y < t || y > wl(x)) return; const n = fbm(x / 9 + y / 14, y / 7), l = noise(x / 6, y / 5) - noise(x / 6 + .5, y / 5 + .5); g.sh(x, y, rock, .3 + n * .4 + l * .7 - (y - t) / 130 + (y - t < 2 ? .3 : 0), .7); });
  const grass = g.ramp(['#12241f', '#27483a', '#5a7a52'], 5); for (let x = 190; x < 420; x++) { const t = top(x); if (noise(x / 9, 14) > .36) for (let j = -2 - hash(x, 1) * 2; j < 3 + noise(x / 4, 3) * 4; j++) g.sh(x, t + j, grass, .7 - j * .09); }
  const scale = (x, y, a, s) => { const k = Math.floor(s / 4.2), f = mod(a * 4.2 + (k % 2) * .5, 1), q = mod(s / 4.2, 1); if (a > .42) return g.sh(x, y, belly, .72 - a * .35 - (mod(s / 5, 1) < .24 ? .35 : 0), .6); g.sh(x, y, D, .5 - Math.abs(a + .25) * .42 + (q < .25 ? -.13 : .05) + (f < .16 ? -.1 : 0), .7); };
  const back = (x, y, a, s) => { const k = mod(s / 4.2, 1); g.sh(x, y, D, .34 - Math.abs(a) * .25 + (k < .25 ? -.1 : .04), .7); };
  g.tube([[340, 200, 11], [337, 188, 11], [322, 179, 10], [TX, 176, 9.5], [278, 170, 10.5], [266, 174, 11.5], [270, 181, 11.5]], back); g.tube([[325, 164, 11.5], [332, 155, 11.5], [327, 145, 11], [TX, 138, 10], [278, 126, 10.5], [270, 131, 11], [275, 138, 11]], back);
  // ---- tower, front coils drawn later
  const wht = g.ramp(['#1c2a38', '#4d6470', '#98aba4', '#e2e4ce'], 11), band = g.ramp(['#2a1220', '#6e2632', '#b64a42', '#e8866a'], 9), hwT = y => 12.5 + (y - 80) * .066;
  g.each(270, 80, 332, 216, (x, y) => { const w = hwT(y), a = (x - TX) / w; if (Math.abs(a) > 1 || y > top(x) + 5) return; const b = Math.floor((y - 80) / 23) % 2, c = fbm(x / 5, y / 7); let v = .62 - a * .42 + (y % 6 === 0 ? -.1 : 0) + ((x + (Math.floor(y / 6) % 2) * 5) % 10 === 0 ? -.06 : 0) - (c > .66 ? .25 : 0); g.cn = [a, 0, Math.sqrt(1 - a * a)]; g.sh(x, y, b ? band : wht, v + a * .2, .5); g.cn = [0, 0, 1]; });
  const pane = g.add('#0b1420'), warm = g.blink('#ffb14e', '#ffd98a', u => .5 + .5 * Math.sin(TAU * 7 * u)); for (const [x, y] of [[296, 95], [303, 138], [295, 178]]) { g.rect(x - 1, y - 1, 7, 11, wht[2]); g.rect(x, y, 5, 9, y < 100 ? warm : pane); g.rect(x + 2, y, 1, 9, wht[1]); }
  // gallery and lamp room, one pane smashed
  g.rect(282, 76, 37, 5, (x, y) => g.sh(x, y, wht, .8 - (x - 282) / 60 - (y - 76) * .1)); g.poly([[285, 81], [316, 81], [312, 86], [289, 86]], (x, y) => g.sh(x, y, wht, .3)); for (let x = 282; x < 320; x += 4) g.line(x, 76, x, 69, rock[8]); g.line(282, 69, 319, 69, rock[10]);
  const fire = g.cyc(26, ['#fffbe0', '#fff0a0', '#ffd257', '#ffa833', '#f9742a', '#ffa833', '#ffd257', '#fff0a0'], 20);
  g.rect(289, 50, 24, 26, (x, y) => g.fl(x, y, fire, Math.hypot(x - 306, (y - 63) * 1.2) * .8 + fbm(x / 4, y / 4) * 12)); for (const x of [288, 296, 304]) g.rect(x, 49, 1, 27, rock[2]); g.rect(288, 62, 18, 1, rock[2]); g.rect(286, 47, 30, 3, (x, y) => g.sh(x, y, band, .6 - (x - 286) / 50)); g.poly([[287, 47], [315, 47], [308, 38], [294, 38]], (x, y, t) => g.sh(x, y, band, .7 - t * .55)); g.ell(301, 37, 3, 3, band[7]); g.line(301, 34, 301, 25, rock[7]); g.line(297, 28, 306, 28, rock[7]);
  // ---- dragon body: a helix up the tower
  const spikes = (pts, n, h, side) => { const c = g.curve(pts, n * 4); for (let i = 4; i < c.length - 4; i += 4) { const [x, y, r] = c[i], q = c[i + 1], p = c[i - 1], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy), nx = dy / L * side, ny = -dx / L * side, H1 = h * (.5 + r / 16); g.poly([[x + nx * (r - 1) - dx / L * 3, y + ny * (r - 1) - dy / L * 3], [x + nx * (r + H1) - dx / L * 2, y + ny * (r + H1) - dy / L * 2], [x + nx * (r - 1) + dx / L * 3, y + ny * (r - 1) + dy / L * 3]], (a, b, t) => g.sh(a, b, belly, .3 + t * .5)); } };
  const coil = (y0, y1, r0, r1, A) => [[TX - A, y0 - 3, r0], [TX - A * .72, y0 + 5, r0], [TX, y0 + 6, (r0 + r1) / 2 + 1], [TX + A * .74, (y0 + y1) / 2 + 2, r1], [TX + A, y1 - 3, r1], [TX + A - 4, y1 - 12, r1 - 1]];
  const tail = [[212, 250, 1], [208, 240, 2], [218, 230, 3.5], [240, 232, 5.5], [262, 234, 7.5], [296, 228, 9.5], [326, 214, 10.5], [340, 200, 11], [336, 188, 10.5]]; g.poly([[214, 247], [203, 258], [206, 246], [198, 243], [209, 240]], (x, y) => g.sh(x, y, D, .75));
  g.tube(tail, scale); spikes(tail, 22, 6, -1);
  const c1 = coil(178, 158, 11.5, 11.5, 32), c2 = coil(134, 116, 11, 11, 29); g.tube(c1, scale); spikes(c1, 9, 7, -1); g.tube(c2, scale); spikes(c2, 8, 7, -1);
  // claws gripping the stone
  const claw = (x, y, f) => { g.tube([[x + f * 16, y - 9, 5], [x + f * 7, y - 6, 4.5], [x, y, 4]], scale, 40); for (const k of [-3, 1, 5]) { g.line(x + k, y, x + k - f * 2, y + 7, D[9], 2); g.put(x + k - f * 2, y + 8, belly[7]); g.put(x + k - f * 2, y + 9, belly[7]); } }; 
  // neck and head
  const neck = [[329, 113, 11], [346, 104, 11], [361, 90, 10], [366, 72, 9], [360, 56, 8.5], [350, 52, 8]]; g.tube(neck, (x, y, a, s) => scale(x, y, -a, s)); spikes(neck, 9, 8, 1);
  const hx = 345, hy = 60, P = p => p.map(([a, b]) => [hx + a, hy + b]), skin = (x, y) => { const v = .62 - (y - hy) / 26 + (noise(x / 3, y / 3) - .5) * .3 - (x - hx) / 130; g.sh(x, y, D, v, .7); };
  g.tube([[hx + 9, hy - 8, 3.5], [hx + 22, hy - 19, 2.6], [hx + 38, hy - 21, 1]], (x, y, a, s) => g.sh(x, y, belly, .7 - a * .3 - (mod(s, 4) < 1 ? .25 : 0)), 60);
  g.poly(P([[10, 5], [-4, 8], [-17, 11], [-25, 9], [-26, 12], [-18, 16], [-2, 15], [13, 11]]), (x, y) => g.sh(x, y, D, .5 - (y - hy - 8) / 22)); g.each(hx - 28, hy, hx + 4, hy + 12, (x, y) => { const X = x - hx, Y = y - hy; if (Y > 1.5 && Y < 9 - (X + 8) * .12 && X > -27 && X < 2 - Y * .3) g.fl(x, y, fire, (X + 30) * -.8 + 30 + fbm(x / 3, y / 2) * 7); });
  g.poly(P([[17, 3], [15, -8], [5, -12], [-5, -11], [-12, -7], [-22, -7], [-29, -5], [-31, -1], [-28, 2], [-16, 2], [-4, 3], [6, 8], [15, 9]]), skin); for (const [a, h] of [[-27, 4], [-23, 3], [-18, 3], [-12, 3], [-7, 2]]) g.rect(hx + a, hy + 2, 1, h, belly[7]); for (const a of [-24, -19, -13]) g.rect(hx + a, hy + 7, 1, 3, belly[7]);
  g.tube([[hx + 8, hy - 9, 3.6], [hx + 20, hy - 16, 2.8], [hx + 30, hy - 27, 1]], (x, y, a, s) => g.sh(x, y, belly, .85 - a * .3 - (mod(s, 4) < 1 ? .3 : 0)), 60); for (const [a, b, c, d] of [[14, -2, 25, -5], [14, 3, 26, 3], [12, 8, 22, 12]]) g.poly(P([[a - 2, b - 2], [c, d], [a - 2, b + 3]]), (x, y, t) => g.sh(x, y, mem, .5 + t * .4));
  g.line(hx - 10, hy - 8, hx - 1, hy - 6, D[2], 2); g.rect(hx - 7, hy - 5, 5, 3, g.add('#ffe36a')); g.rect(hx - 5, hy - 5, 1, 3, pane); g.rect(hx - 28, hy - 4, 2, 1, D[1]); g.line(hx - 24, hy - 7, hx - 14, hy - 7, D[12]);
  g.tube([[336, 92, 6], [328, 82, 5.5], [319, 76, 4.5]], (x, y, a, s) => scale(x, y, -Math.abs(a) * .9, s), 40); for (const k of [0, 5, 10]) { g.line(319 - k, 73 + (k > 5), 316 - k, 80, D[10], 3); g.rect(315 - k, 81, 2, 3, belly[7]); }
  // ---- cottage, path, grave
  const cw = g.ramp(['#16202c', '#334854', '#6f8482'], 6), th = g.ramp(['#1a1620', '#3d3036', '#6e5a4c'], 6); g.rect(228, 192, 27, 18, (x, y) => g.sh(x, y, cw, .75 - (x - 228) / 40)); g.poly([[224, 193], [232, 181], [252, 181], [259, 193]], (x, y) => g.sh(x, y, th, .7 - (y - 181) / 24 + (hash(x, y >> 1) - .5) * .3)); g.rect(247, 175, 5, 8, cw[2]); g.rect(233, 197, 5, 5, pane); g.rect(244, 198, 6, 12, pane); g.rect(233, 197, 5, 1, cw[5]);
  const gx = 205, gy = Math.round(top(205)); g.ell(gx + 1, gy, 8, 3, (x, y) => g.sh(x, y, th, .6)); g.rect(gx, gy - 15, 3, 15, hull[4]); g.rect(gx - 4, gy - 11, 11, 3, hull[4]); g.rect(gx - 4, gy - 11, 11, 1, hull[5]); g.rect(gx - 3, gy - 17, 9, 2, g.add('#26405a')); g.rect(gx - 1, gy - 20, 6, 3, g.add('#33587a')); g.rect(gx - 1, gy - 18, 6, 1, g.add('#d9b45a')); // his cap
  g.rect(gx - 9, gy - 5, 4, 5, hull[1]); g.rect(gx - 8, gy - 4, 2, 3, warm); 
  const isle = g.since(isle0);
  // surf round the rock
  for (let x = 172; x < W; x++) { const w = wl(x); for (let j = -5; j < 9; j++) { const n = noise(x / 5, j / 2 + 20); if (n > .32 + Math.abs(j - 1) * .055) g.fl(x, w + j, foam, j * 1.6 + n * 14 + x * .12); } }
  for (const [cx, r] of [[186, 16], [268, 12], [352, 16], [404, 20]]) g.each(cx - r, 220, cx + r, 262, (x, y) => { const a = (x - cx) / r, h = (1 - a * a) * r * 1.5, t = (wl(cx) - y) / h; if (t > 0 && t < 1 && hash(x, y) > .25 + t * .68) g.fl(x, y, foam, 8 + t * 9 + hash(x, y) * 4); });
  // ---- light: the flame in the lamp room leads, the moon only traces edges
  const fl = u => .92 + .05 * Math.sin(TAU * 9 * u) + .03 * Math.sin(TAU * 23 * u), bx = 289, by = 63, ang = Math.atan2(sy - 16 - by, sx - bx), LX = 301, LY = 62;
  g.glow(fire, warm, moon); g.form(isle, 7, .8); g.form(ship, 5, .5); const wet = (x, y) => y > HY && !isle[y * W + x] && !ship[y * W + x];
  g.face(0, 0, W, H, [0, -.94, .34], wet);
  g.relight({ amb: [.29, .42, .58], sky: [.36, .54, .7], lift: '#0c2440', ls: .3, skip: (x, y) => !isle[y * W + x], lights: [
    { x: LX, y: LY, r: 205, ry: 200, c: '#ffab58', s: 3, pow: 1.7, wrap: .1, z: 14, fn: fl },
    { dir: [-.85, -.5, .3], c: '#a9dade', s: .8, wrap: -.1 }, { x: 206, y: 217, r: 34, c: '#ffb050', s: 1.1, z: 8 }] });
  g.rim(isle, -1, -.35, '#a4d8d8', .5, { w: 1, fade: (x, y) => (y - 96) / 40 });
  g.relight({ amb: [.5, .62, .72], sky: [.6, .74, .84], lift: '#0c2440', ls: .2, skip: (x, y) => !ship[y * W + x], lights: [{ dir: [.8, -.45, .35], c: '#ffd68c', s: 1.15, wrap: .15, fn: fl }, { dir: [.2, -.9, .2], c: '#a9dade', s: .3 }] });
  g.relight({ amb: [.7, .78, .88], sky: [.74, .82, .92], lift: '#081c34', ls: .2, focus: (x, y) => 1.08 - clamp(Math.hypot((x - 190) / 270, (y - 150) / 190) - .4) * .5, skip: (x, y) => isle[y * W + x] || ship[y * W + x], lights: [{ x: 262, y: 150, r: 170, ry: 120, c: '#ff9a4e', s: .7, pow: 1.5, z: 10, fn: fl, mask: wet }] });
  g.each(0, 0, bx + 1, H, (x, y) => { const dx = x - bx, dy = y - by, d = Math.hypot(dx, dy), a = Math.abs(PX.mod(Math.atan2(dy, dx) - ang + Math.PI, TAU) - Math.PI), w = .135; if (a > w || d < 2 || isle[y * W + x]) return; const e = 1 - a / w, v = Math.pow(e, .7) * (1 - d / 470) * clamp((HY + 14 + e * 14 - y) / 10), l = Math.floor(v * 12 + bay(x, y)); if (l > 0) g.lit(x, y, 'beam', [255, 200, 104], l / 12 * (ship[y * W + x] ? .25 : .8), fl, 40); });
  g.light(LX, LY, 96, 84, '#ff9440', .62, { fn: fl, n: 12, air: 46, mask: (x, y) => x > 288 && x < 313 && y > 49 && y < 76 ? 0 : isle[y * W + x] ? .25 : 1 }); g.light(sx, sy + 4, 78, 15, '#ffd08a', .42, { n: 8, fn: fl, air: 44, mask: wet });
  g.light(gx - 7, gy - 3, 22, 20, '#ffb050', .6, { n: 8, air: 44, fn: u => .85 + .15 * Math.sin(TAU * 7 * u) });
  // embers
  for (let i = 0; i < 26; i++) { const pts = []; let x = 292 + hash(i, 8) * 24, y = 50; for (let k = 0; k < 70; k++) { x += .5 * Math.sin(k / 7 + i) + .25 - hash(i, 9) * .9; y -= .7 + hash(i, 10) * .5; pts.push([x, y]); } g.trail(pts, 'em', '#ffb04a', 6, hash(i, 11), 1, 40, 70, .03); }
  g.rain('dr', { a: .22, k: 26, gap: 5, per: 90, slant: .5, col: '#a9ccca' });
});
