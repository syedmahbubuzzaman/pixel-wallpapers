PX.scene({ id: 'someone-answered', title: 'Someone answered', genre: 'Retro science fiction, 1970s paperback',
  story: 'Day 412. She switches the beacon on out of habit now. Tonight, for the first time, something blinks back.',
  look: 'The small light on the far mesa, the tally on the hull, the one plant she kept alive.', still: .02875 }, g => {
  const { W, H, TAU, clamp, hash, noise, fbm, bay, mod, mix } = PX;
  const HY = 178, PXx = 142, PY = 84, PR = 66;
  g.sky(['#0b1030', '#1a1c4a', '#43265c', '#8c3557', '#d9583f', '#f79a4c', '#ffd48a'], 22, 184, (x, y) => (fbm(x / 90, y / 20) - .5) * .12);
  g.stars(320, 150, null, { pow: 1.5 });
  // milky band
  const neb = g.cyc(1, ['#2a3a7a', '#2f5a8c', '#3f8f9a', '#6fc4aa', '#3f8f9a', '#2f5a8c', '#3a3a7e', '#4a2f72'], 24);
  g.each(0, 0, W, 130, (x, y) => { const c = 78 - (x - 300) * .34, d = Math.abs(y - c + (fbm(x / 40, 2) - .5) * 40) / (24 + noise(x / 30, 9) * 14), v = (1 - d) * fbm(x / 20, y / 14) * 1.5 - .28; if (v > bay(x, y) * .55) g.fl(x, y, neb, x * .09 + y * .16 + fbm(x / 26, y / 18) * 22); });
  for (let i = 0; i < 160; i++) { const x = hash(i, 131) * W, c = 78 - (x - 300) * .34 + (hash(i, 132) + hash(i, 133) - 1) * 34; if (c > 2 && c < 140) g.wash(x, c, 'nb', '#e8fff2', hash(i, 134), 4, .4 + hash(i, 135) * .6, d => .6 + .4 * Math.cos(d * TAU), 8); }
  // ringed giant
  const pl = g.ramp(['#1a1640', '#5b2a58', '#b34a50', '#ee8a55', '#ffd193', '#fff2cc'], 18), ring = g.ramp(['#7a3f5e', '#d98a6a', '#ffe0ac', '#fff6dc'], 9), RT = -.32;
  const rg = front => g.each(PXx - 140, PY - 70, PXx + 140, PY + 70, (x, y) => { const c = Math.cos(RT), s = Math.sin(RT), u = (x - PXx) * c + (y - PY) * s, v = (-(x - PXx) * s + (y - PY) * c) / .2, d = Math.hypot(u, v); if (d < 82 || d > 128 || (v > 0) !== front) return; const b = noise(d / 2.6, 3); if (b < .3 || (d > 107 && d < 111)) return; const shd = !front && Math.abs(u + 20) < 52; if (bay(x, y) < .3 + b * .8) g.sh(x, y, ring, shd ? .05 : .3 + b * .7); });
  rg(false); g.ell(PXx, PY, PR, PR, (x, y, a, b, d) => { const c = Math.cos(RT), s = Math.sin(RT), v = -a * s + b * c, u = a * c + b * s, band = noise(v * 9 + fbm(u * 3, v * 9) * 1.1, 4), li = clamp((-a * .62 - b * .45 + Math.sqrt(1 - d * d) * .55)); const st = Math.hypot((u - .25) / .2, (v - .32) / .085); g.sh(x, y, pl, clamp(li * (.62 + band * .5) + (st < 1 ? (1 - st) * .28 : 0) + .02), .9); }); rg(true);
  const mn = g.ramp(['#2a2350', '#a86a72', '#ffe6c0'], 7); for (const [x, y, r] of [[318, 44, 11], [262, 26, 4]]) g.ell(x, y, r, r, (a, b, u, v) => g.sh(a, b, mn, .45 - u * .5 - v * .3 - (noise(a / 3, b / 3) > .66 ? .2 : 0)));
  // shooting star, once a loop
  { const pts = []; for (let k = 0; k < 90; k++) pts.push([420 - k * 1.5, 20 + k * .62]); g.trail(pts, 'mt', '#fff8e0', 1, .1, 1, 160, 900, .035); }
  // ---- mesas with haze between them
  const mesa = (cols, base, hmax, seed, sc, o = {}) => { const r = g.ramp(cols, 8); g.each(0, 60, W, H, (x, y) => { const n = noise(x / sc, seed), pl2 = clamp((n - .42) * 7), h = pl2 * hmax * (.7 + Math.floor(noise(x / sc / 2, seed + 4) * 3) * .2) + noise(x / 9, seed + 1) * 5 + clamp((n - .25) * 2) * 9, t = base - h; if (y < t || y > base + 30) return; const k = noise(x / 3.5, seed + 9) * .35 + noise(y / 3, seed) * .3; g.sh(x, y, r, .2 + k + (y - t < 2 ? .35 : 0) + (noise((x + 1) / sc, seed) > n ? .16 : -.06) + clamp((y - base + 14) / 24) * .35, .8); }); };
  mesa(['#8a3a52', '#d2614e', '#f0905a'], 178, 34, 12, 44); mesa(['#5e2748', '#a83f4a', '#de6d4c'], 186, 48, 5, 58);
  // the answer: a lone light in the notch of the far mesa, a beat after hers
  const ask = u => { const t = mod(u * 8, 1); return t < .1 || (t > .16 && t < .26) ? 1 : 0; }, ans = u => { const t = mod(u * 8 - .2, 1); return t < .1 || (t > .16 && t < .26) ? 1 : 0; };
  const AX = 306, AY = 129; const an = g.blink('#5e2748', '#eafff4', ans), an2 = g.blink('#6e2f4c', '#7dffd8', ans); g.rect(AX, AY, 2, 2, an); for (const [a, b] of [[-1, 0], [-1, 1], [2, 0], [2, 1], [0, -1], [1, -1], [0, 2], [1, 2]]) g.put(AX + a, AY + b, an2); g.light(AX + 1, AY + 1, 26, 20, '#6dffd0', 1.5, { fn: ans, n: 6, air: 40 }); for (let k = 3; k < 13; k++) { g.lit(AX, AY - k, 'af', [125, 255, 216], (13 - k) / 10, ans, 90); g.lit(AX + 1, AY + 1 + k, 'af', [125, 255, 216], (13 - k) / 10, ans, 90); g.lit(AX - k, AY, 'af', [125, 255, 216], (13 - k) / 10, ans, 90); g.lit(AX + 1 + k, AY + 1, 'af', [125, 255, 216], (13 - k) / 10, ans, 90); }
  // ---- dunes
  const dune = g.ramp(['#2a1236', '#5a1f42', '#94333f', '#cf5a3e', '#f28e4e', '#ffc67e'], 16), dn = [x => 190 + Math.sin(x / 46 + 1) * 5 + noise(x / 30, 3) * 6, x => 208 + Math.sin(x / 60 + 3) * 9 + noise(x / 40, 6) * 6, x => 236 + Math.sin(x / 74 + 5.4) * 10 + noise(x / 30, 8) * 5];
  dn.forEach((f, n) => g.each(0, 170, W, H, (x, y) => { const t = f(x); if (y < t) return; const sl = f(x + 3) - f(x - 3), rip = Math.sin((y - t) * (1.5 - n * .25) + x / (9 + n * 3) + noise(x / 16, y / 8) * 7) * .07; g.sh(x, y, dune, .62 - n * .12 - sl * .05 - (y - t) / (70 + n * 40) + rip + (y - t < 2 ? .18 : 0) + (hash(x, y) > .96 ? .12 : 0), .7); }));
  // wind-blown sand
  g.each(0, 184, W, H, (x, y) => { const n = noise(x / 40 + y / 9, y / 2.4 + 90); if (n > .63) g.wash(x, y, 'dust', '#ffcf94', x / 90 + fbm(x / 20, y / 3) * 2 + y * .13, 10, (n - .63) * 1.5, q => q > .5 ? Math.sin((q - .5) * TAU) : 0, 16); });
  const ship0 = g.snap();
  // ---- the ship, nose-down in the dune
  const hl = g.ramp(['#1f1a3c', '#4e4668', '#8f8796', '#d6c7b8', '#fff3d8'], 14), or = g.ramp(['#5a1c34', '#b83f3a', '#f58044', '#ffc078'], 8), dk = g.add('#120d28');
  g.poly([[34, 178], [70, 144], [82, 146], [66, 186]], (x, y, t) => g.sh(x, y, or, .7 - t * .5)); // tail fin
  const hullTop = [[30, 206, 14], [52, 196, 21], [84, 192, 25], [118, 200, 23], [148, 214, 15], [166, 226, 7]]; g.tube(hullTop, (x, y, a, s) => { const st = s > 34 && s < 43, sm1 = mod(s, 22) < 1; let v = .62 + a * .5 * 1; g.sh(x, y, st ? or : hl, clamp(v) - (sm1 ? .16 : 0) - (fbm(x / 5, y / 4) > .68 ? .2 : 0) + (a > .82 ? .05 : 0), .7); }, 300);
  g.poly([[66, 206], [44, 238], [62, 240], [98, 214]], (x, y, t) => g.sh(x, y, or, .55 - t * .3)); 
  // cockpit glass, hatch, name, tally marks
  const gls = g.ramp(['#14284a', '#2f6a86', '#9fe0d8'], 5); g.poly([[126, 193], [146, 203], [152, 213], [136, 209], [122, 202]], (x, y, t) => g.sh(x, y, gls, .85 - t * .6)); g.line(136, 198, 134, 209, hl[3]);
  const warm = g.blink('#ffb85c', '#ffd890', u => .5 + .5 * Math.sin(TAU * 5 * u)); g.ell(92, 192, 5, 5, (x, y, a, b, d) => g.put(x, y, d > .8 ? hl[12] : warm)); g.ell(74, 190, 4, 4, (x, y, a, b, d) => g.put(x, y, d > .78 ? hl[12] : warm)); g.text(56, 201, 'WREN 3', dk); { let n = 0; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const X = 85 + c * 11 + r * 2, Y = 202 + r * 6 + c * 1.6 | 0; if (r === 2 && c > 2) continue; for (let k = 0; k < 4; k++) g.rect(X + k * 2, Y, 1, 4, dk); g.line(X - 1, Y + 3, X + 7, Y, dk); } }
  const hullM = g.since(ship0);
  // dune swallows the nose
  g.each(0, 200, 190, 250, (x, y) => { const t = 224 + Math.sin(x / 22) * 4 + noise(x / 7, 33) * 3 - (x > 140 ? (x - 140) * .16 : 0) + (x < 50 ? (50 - x) * -.12 : 0); if (y > t && bay(x, y) > (y - t - 10) / 14 + clamp((x - 168) / 22)) g.sh(x, y, dune, .52 - (y - t) / 60 + (y - t < 2 ? .22 : 0) + Math.sin((y - t) * 1.1 + x / 12) * .06, .7); });
  const mast0 = g.snap();
  // mast and beacon
  g.line(104, 172, 112, 116, hl[4], 2); g.line(105, 172, 113, 116, hl[11]); g.line(108, 146, 96, 174, hl[5]); g.line(108, 146, 122, 178, hl[5]); g.line(107, 150, 117, 151, hl[8]); g.ell(119, 146, 7, 8, (x, y, a, b) => g.sh(x, y, hl, .75 - a * .4 - b * .2)); g.line(119, 146, 128, 141, hl[12]); const bk = g.blink('#6e2030', '#fff0d8', ask), bk2 = g.blink('#5a1c34', '#ff6a4a', ask); g.ell(113, 112, 4, 4, bk2); g.rect(112, 110, 3, 4, bk);
  const duneSet = new Set(dune), mastM = g.since(mast0), crash = hullM.map((v, i) => mastM[i] || (v && g.when[i] <= mast0 && !duneSet.has(g.idx[i])) ? 1 : 0), green0 = g.snap();
  // little greenhouse
  const gx = 206, gy = 236; g.ell(gx + 2, gy + 1, 25, 5, (x, y) => g.tint(x, y, '#1a0c2a', .5)); g.rect(gx - 20, gy - 5, 41, 7, (x, y) => g.sh(x, y, hl, .8 - (x - gx + 20) / 60)); g.ell(gx, gy - 5, 19, 21, (x, y, a, b, d) => { if (y > gy - 5) return; g.tint(x, y, '#9fffd8', d > .9 ? .75 : .2); });
  const lf = g.ramp(['#1f5a48', '#3fa860', '#b6f07a'], 5); g.rect(gx - 6, gy - 10, 12, 6, or[4]); g.rect(gx - 7, gy - 11, 14, 2, or[6]); g.line(gx, gy - 11, gx + 1, gy - 19, lf[2]); for (const [a, b, c, d] of [[1, -14, -7, -19], [1, -15, 9, -19], [1, -18, -4, -23]]) g.tube([[gx + a, gy + b, 1], [gx + (a + c) / 2, gy + (b + d) / 2 - 1, 2], [gx + c, gy + d, .8]], (x, y, e) => g.sh(x, y, lf, .7 - e * .3), 20); g.ell(gx + 3, gy - 22, 2, 2, g.add('#ffe56a')); g.line(gx - 11, gy - 17, gx - 14, gy - 10, hl[13]); 
  const dome = g.since(green0), suit0 = g.snap();
  // ---- the astronaut, who has just stood up
  const ax = 272, ay = 246, su = g.ramp(['#3a2a4e', '#9a7f8c', '#e8d2bc', '#fff6e2'], 10); g.ell(ax - 16, ay + 2, 32, 4, (x, y, a, b, d) => g.tint(x, y, '#1a0c2a', .6 * (1 - d * .5)));
  const lb = p => g.tube(p, (x, y, a) => g.sh(x, y, su, .58 - a * .42, .7), 60); lb([[ax - 5, ay - 20, 4.6], [ax - 7, ay - 9, 4.2], [ax - 6, ay, 4]]); lb([[ax + 5, ay - 20, 4.6], [ax + 6, ay - 9, 4.2], [ax + 7, ay, 4]]); g.rect(ax - 12, ay, 11, 4, (x, y) => g.sh(x, y, or, .7 - (y - ay) * .15)); g.rect(ax + 2, ay, 11, 4, (x, y) => g.sh(x, y, or, .5 - (y - ay) * .15));
  g.poly([[ax - 10, ay - 40], [ax + 9, ay - 40], [ax + 11, ay - 18], [ax - 11, ay - 18]], (x, y, t) => g.sh(x, y, su, .85 - t * .5)); g.rect(ax - 11, ay - 23, 22, 3, or[4]); g.rect(ax - 8, ay - 42, 17, 21, (x, y) => g.sh(x, y, hl, .72 - (x - ax + 8) / 36 - (y - ay + 42) / 70 + (y === ay - 42 ? .2 : 0))); g.rect(ax - 5, ay - 38, 5, 7, or[5]); g.rect(ax + 3, ay - 38, 3, 2, warm); g.rect(ax + 3, ay - 34, 3, 1, dk); g.line(ax - 8, ay - 27, ax + 8, ay - 27, hl[4]);
  g.ell(ax + 1, ay - 50, 10, 10, (x, y, a, b, d) => g.sh(x, y, su, .74 - a * .34 - b * .22 - (d > .9 ? .15 : 0))); g.each(ax + 4, ay - 56, ax + 12, ay - 43, (x, y) => { const d = Math.hypot((x - ax - 1) / 10, (y - ay + 50) / 9); if (d < .95 && x > ax + 5) g.sh(x, y, or, .95 - (y - ay + 56) / 20); }); g.line(ax + 7, ay - 53, ax + 7, ay - 50, su[9]);
  lb([[ax + 9, ay - 37, 4], [ax + 17, ay - 42, 3.6], [ax + 22, ay - 51, 3.2]]); g.ell(ax + 22, ay - 53, 3.4, 3.4, or[5]); lb([[ax - 9, ay - 37, 4], [ax - 15, ay - 29, 3.6], [ax - 15, ay - 20, 3.2]]); g.ell(ax - 15, ay - 18, 3, 3, or[4]); g.rect(ax - 14, ay - 34, 5, 2, or[5]);
  const suit = g.since(suit0), crate0 = g.snap();
  // her crate, still-warm mug, tracks from the ship
  g.rect(ax - 44, ay - 9, 18, 12, (x, y) => g.sh(x, y, hl, y === ay - 9 ? .95 : .6 - (x - ax + 44) / 50)); g.rect(ax - 44, ay - 4, 18, 1, dk); g.rect(ax - 39, ay - 13, 5, 4, or[5]); g.put(ax - 34, ay - 12, or[5]); g.each(ax - 41, ay - 30, ax - 31, ay - 13, (x, y) => { const c = ax - 37 + Math.sin(y / 3) * 1.6; if (Math.abs(x - c) < 1.4) g.wash(x, y, 'mg', '#ffe6c8', -y / 14, 14, .5 * clamp((y - ay + 31) / 12), q => .5 + .5 * Math.cos(q * TAU), 12); });
  for (let i = 0; i < 15; i++) { const x = 156 + i * 7, y = 246 + Math.sin(i / 3) * 3 + (i % 2) * 4; g.rect(x, y, 3, 2, dune[2]); g.rect(x, y + 2, 3, 1, dune[10]); }
  const crate = g.since(crate0), rock0 = g.snap();
  // rocks up front, rim-lit
  const rk = g.ramp(['#160a26', '#3d1738', '#8a2f3e', '#ef7a48'], 10); for (const [cx, by, w, h, s] of [[402, 280, 64, 44, 1], [350, 284, 40, 22, 2], [16, 284, 52, 34, 3], [70, 286, 34, 14, 4]]) g.each(cx - w, by - h - 6, cx + w, H, (x, y) => { const a = (x - cx) / w, t = by - h * Math.pow(Math.max(0, 1 - a * a), .6) * (.7 + noise(x / 7, s) * .5); if (y < t) return; g.sh(x, y, rk, .3 - a * .22 + (noise(x / 5 + y / 7, y / 5 + s) - .5) * .5 + (y - t < 2 ? .5 : 0) - (y - t) / 120); });
  // ---- light: a sun just under the left horizon. It skims everything from that side and throws shadows right
  const rocks = g.since(rock0), any = new Uint8Array(W * H); for (let i = 0; i < any.length; i++) any[i] = crash[i] || dome[i] || suit[i] || crate[i] || rocks[i]; g.form(crash, 6, .85); g.form(suit, 5, .7); g.form(dome, 6, .5); g.form(rocks, 9, .4); g.glow(warm, bk, bk2, an, an2);
  const land = (x, y) => y > 181, S = [-.92, -.34, .2]; g.face(0, 178, W, H, [-.12, -.86, .5], (x, y) => !any[y * W + x]);
  g.cast(suit, 248, 2, .16, 1, land, 70); g.cast(crash, x => 226 - Math.max(0, x - 140) * .16, 1.9, .22, .9, land, 80); g.cast(dome, 237, 2, .2, .8, land, 40); g.cast(crate, 248, 2, .2, .8, land, 20);
  g.relight({ shade: 0.5, amb: [.74, .7, .82], sky: [.76, .7, .82], lift: '#2a1046', ls: .14, focus: (x, y) => 1.02 - clamp(Math.hypot((x - 220) / 270, (y - 170) / 180) - .45) * .45 + .3 * clamp(1 - (y - 181) / 40), skip: (x, y) => y <= 181 || any[y * W + x], lights: [{ dir: [-.7, -.5, .5], c: '#ff9c5a', s: .62, wrap: .1, key: 1, mask: (x, y) => clamp((y - 181) / 34) * (1.25 - (y - 180) / 120) }, { x: 113, y: 190, r: 120, ry: 60, c: '#ff4a34', s: .8, z: 10, fn: ask }] });
  g.relight({ shade: 0.5, amb: [.44, .35, .6], sky: [.58, .44, .72], lift: '#24104a', ls: .3, skip: (x, y) => !any[y * W + x], lights: [{ dir: S, c: '#ffc080', s: 1.5, wrap: -.05, key: 1 }, { dir: [.75, -.3, .3], c: '#7d6ad0', s: .3, wrap: 0 }, { x: 113, y: 113, r: 118, ry: 110, c: '#ff5236', s: 1.4, z: 24, fn: ask, mask: (x, y) => crash[y * W + x] }, { x: gx, y: gy - 14, r: 34, c: '#8dffb4', s: 1.1, z: 12 }] });
  g.rim(suit, -1, -.2, '#ffdca4', .8, { w: 1 }); g.rim(crash, -.5, -.9, '#ffe0ac', .6, { w: 1 }); g.rim(rocks, -.5, -.9, '#ff9a5c', .5, { w: 1 });
  g.light(113, 112, 26, 24, '#ff5a3a', .75, { fn: ask, n: 10, air: 44 }); g.light(gx, gy - 14, 36, 26, '#7dffb0', .3, { n: 8, air: 40 });
});
