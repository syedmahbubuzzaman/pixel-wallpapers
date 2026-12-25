PX.scene({ id: 'runaways', title: 'Runaways', genre: 'Synthwave, summer 1986',
  story: 'She made it halfway down the aisle. Her best friend already had the engine running.',
  look: 'The number plate, the bouquet, the veil that will not be needing her any more.' }, g => {
  const { W, H, TAU, clamp, hash, noise, fbm, bay, mod, mix } = PX;
  const HY = 150, SX = 262, SY = 112, SR = 58;
  const sky = g.sky(['#140f3d', '#2f1a63', '#6a2482', '#b93484', '#f0596f', '#ff935a', '#ffcf73'], 22, 152, (x, y) => -Math.abs(x - SX) / 1500 + (fbm(x / 80, y / 9) - .5) * .1);
  g.stars(130, 78);
  // slatted sun
  const sun = g.ramp(['#fff3b0', '#ffd166', '#ff9248', '#ff5470', '#e23a8a'], 14);
  g.ell(SX, SY, SR, SR, (x, y) => { if (y >= HY) return; const t = (y - (SY - SR)) / (SR * 2), k = y - SY; if (k > -8) { const p = mod(k + 8, 9), gap = 1 + (k + 8) / 11; if (p < gap) return; } g.sh(x, y, sun, t * 1.25, .8); });
  g.light(SX, SY, 170, 120, '#ff7a8a', .5, { n: 8, air: 14, pow: 1.8, mask: (x, y) => y < HY && Math.hypot(x - SX, y - SY) > SR });
  // long clouds lit from beneath
  const cl = g.ramp(['#5a2a7e', '#a03c88', '#f06a7c', '#ffb37a'], 7), clc = g.cyc(1, ['#6b2c80', '#8c3586', '#b84486', '#e25c80', '#ff8a78', '#ffb07a', '#ff8a78', '#e25c80', '#b84486', '#8c3586'], 20);
  g.each(0, 40, W, 146, (x, y) => { const d = fbm(x / 70 + 11, y / 5.5) - .6 - Math.abs(y - 92) / 420; if (d > bay(x, y) * .05) g.fl(x, y, clc, x * .16 + fbm(x / 24, y / 4) * 14 + y * .3); });
  // sea with the sun's road on it
  const sea = g.cyc(7, ['#3a1f6e', '#472476', '#5a2a80', '#7a3389', '#a5418c', '#d85a86', '#7a3389', '#472476', '#331b66', '#2c185e'], 20), gl = g.cyc(7, ['#ff7a78', '#ffab6b', '#ffe19a', '#ffab6b', '#e85a80', '#a5418c', '#7a3389', '#c74c88'], 16);
  g.each(0, HY, W, H, (x, y) => { const d = y - HY, p = Math.log(d + 2) * 17 + fbm(x / (9 + d * .9), y / (1.2 + d * .05)) * 13; const w = 16 + d * .8 + noise(y / 1.7, 4) * 18; g.fl(x, y, Math.abs(x - SX + 6) < w * (.55 + bay(x, y) * .6) ? gl : sea, p); });
  g.rect(0, HY, W, 1, g.add('#ffb67a'));
  // headlands: far one left, coast hills right
  const hill = g.ramp(['#1c1148', '#3b1b62', '#74307a', '#c24f7e'], 9);
  const ridge = (x0, x1, f, b, v) => g.each(x0, 90, x1, HY + 2, (x, y) => { const t = f(x); if (y >= t && y <= b(x)) g.sh(x, y, hill, v + (y - t < 2 ? .28 : 0) + (noise(x / 5 + y / 6, y / 4) - .5) * .25 - (y - t) / 120); });
  ridge(0, 92, x => 143 - 18 * Math.sin(clamp((92 - x) / 110) * Math.PI * .6) - noise(x / 9) * 5, () => HY, .42);
  // a far town switched on for the evening
  for (let i = 0; i < 46; i++) { const x = hash(i, 3) * 74 | 0, y = 137 + hash(i, 4) * 12 | 0; if (g.get(x, y) !== 0 && y > 146 - x * -.0) g.wash(x, y, 'tw', '#ffe6a0', hash(i, 5), 4, .9, d => .6 + .4 * Math.cos(d * TAU), 8); }
  ridge(300, W, x => 146 - Math.pow((x - 300) / 127, .8) * 58 - noise(x / 13, 2) * 12, () => HY + 2, .3);
  // ---- road, in perspective, sweeping in from the right
  const VP = 292, D = 128, cen = y => { const t = (y - HY) / D; return VP - 96 * Math.pow(t, .75); }, hw = y => (y - HY) * 1.18 + 1.5, zed = y => 620 / (y - HY + 1.2);
  const tar = g.ramp(['#1a1240', '#2a1a54', '#3f2468', '#5d2f78'], 8), sand = g.ramp(['#4a1f5e', '#83366f', '#c5587a', '#f08a78'], 9), K = 14;
  const lane = g.cyc(K * 2, [...Array(9).fill('#ffe3b0'), ...Array(11).fill('#33205e')]), kerbC = g.cyc(K * 2, [...Array(8).fill('#ff5f7e'), ...Array(8).fill('#ffe3c9')].map(c => c)), streak = g.cyc(K, ['#7a3270', '#8d3b74', '#a84a78', '#c5587a', '#a84a78', '#8d3b74', '#6d2c6c', '#5f2768', '#82356f', '#96406f'], 20), ts = g.cyc(K, ['#2a1a54', '#2d1c57', '#35205e', '#3f2468', '#35205e', '#2a1a54', '#241750', '#27184f'], 16);
  // phase falls as z grows, so colours run toward the viewer
  g.each(0, HY + 1, W, H, (x, y) => { const c = cen(y), h = hw(y), X = (x - c) / h, z = zed(y); if (X < -1.12) return;
    if (X > 1.06) { const n = noise(X * 7, z * .4); if (n > .5) g.fl(x, y, streak, -z * 1.6 + n * 14); else g.sh(x, y, sand, .34 + n * .5 + (1 - clamp((X - 1) / 3)) * .12); return; }
    if (Math.abs(X) > .93 && X < 0 || X > .97) return g.fl(x, y, kerbC, -z * 1.6);
    if (Math.abs(X + .02) < .028 + .3 / h) return g.fl(x, y, lane, -z * 1.6); if (Math.abs(X - .88) < .016 + .2 / h || Math.abs(X + .86) < .016 + .2 / h) return g.sh(x, y, sand, .95);
    const n = noise(X * 22, z * .3); n > .62 ? g.fl(x, y, ts, -z * 1.6 + n * 20) : g.sh(x, y, tar, .3 + n * .2 + Math.max(0, .35 - (y - HY) / 90)); });
  // guard rail on the sea side: a fixed ribbon, with posts running along it
  const post = g.cyc(K * 2, [...Array(3).fill('#f7c6b0'), ...Array(17).fill('#000000')]); const postIdx = post.map((p, i) => i);
  g.each(0, HY + 2, 300, H, (x, y) => { const c = cen(y); });
  for (let y = HY + 3; y < H + 60; y += .25) { const x = cen(y) - hw(y) * 1.16, h = (y - HY) * .27, z = zed(y); for (let j = 0; j < h; j++) { const v = j / h, yy = y - h + j; if (v < .3) g.sh(x, yy, sand, v < .07 ? 1 : v > .13 && v < .18 ? .3 : .8 - v * 1.5, .4); else { const i = g.get(x, yy); if (yy < H && x >= 0 && !g.isDyn(i) || (x >= 0 && yy < H)) g.wash(x, yy, 'ps', '#e59aa0', -z * 1.6 / 20 + 0, K * 2, 1, d => d < .02 ? 1 : 0, 100); } } }
  // palms on the headland, small and far
  const pr = g.ramp(['#160d3c', '#4a1f62'], 2); for (const [x, y, h, l, s] of [[318, 148, 26, 3, 9], [331, 147, 36, -4, 11], [346, 145, 30, 5, 10], [372, 138, 48, -6, 15], [396, 134, 64, 6, 19], [418, 132, 58, -5, 18]]) g.palm(x, y, h, l, pr, s);
  // billboard already behind them, facing town
  const road = g.snap();
  // ---- the car, seen from behind
  const cx = 214, cy = 240, red = g.ramp(['#4a0f3c', '#9c1f4e', '#e8405a', '#ff7d6e', '#ffd0a8'], 11), chr = g.ramp(['#3a2a5e', '#8b7aa8', '#e8d6e0', '#fffaf0'], 7), blk = g.ramp(['#0d0826', '#1f1440', '#38235a'], 4), seat = g.ramp(['#6e2a4a', '#d9a08a', '#ffe0c0'], 5);
  g.ell(cx, cy + 9, 66, 6, (x, y, a, b, d) => g.tint(x, y, '#0a0626', d < .8 ? .75 : .4));
  for (const s of [-1, 1]) { g.rect(cx + s * 45 - 7, cy - 12, 15, 22, (x, y) => g.sh(x, y, blk, .3 + (y % 3 === 0 ? .4 : 0))); }
  // windscreen frame and seats behind the passengers
  g.poly([[cx - 38, cy - 44], [cx - 32, cy - 64], [cx + 32, cy - 64], [cx + 38, cy - 44]], (x, y) => g.tint(x, y, '#ffd9c0', .28)); g.line(cx - 39, cy - 43, cx - 32, cy - 64, chr[5], 2); g.line(cx + 39, cy - 43, cx + 32, cy - 64, chr[4], 2); g.line(cx - 32, cy - 65, cx + 32, cy - 65, chr[6], 2); g.rect(cx - 5, cy - 62, 11, 4, blk[2]);
  // driver, left: denim jacket, big hair
  const skin = g.ramp(['#7a3a4e', '#c9785e', '#ffc198'], 5), hairD = g.ramp(['#1d0f36', '#4a1f52', '#a84a62'], 5), jean = g.ramp(['#2a2a6e', '#4f5fae', '#a5a8dc'], 5), white = g.ramp(['#a56a9a', '#e8b8c8', '#fff4ea'], 7);
  g.poly([[cx - 31, cy - 36], [cx - 27, cy - 47], [cx - 13, cy - 47], [cx - 8, cy - 36]], (x, y, t) => g.sh(x, y, jean, .25 + t * .7)); g.ell(cx - 19, cy - 56, 10, 11, (x, y, a, b) => g.sh(x, y, hairD, .35 + a * .35 - b * .15 + Math.sin(x * 1.4) * .15)); for (let i = 0; i < 9; i++) { const a = Math.PI * (i / 8); g.ell(cx - 19 - Math.cos(a) * 9, cy - 57 - Math.sin(a) * 8, 3, 3, (x, y, u) => g.sh(x, y, hairD, .4 + (x - cx + 19) / 26 + u * .15)); }
  // bride, right: standing on the seat, both arms up
  const bxr = cx + 17; g.poly([[bxr - 12, cy - 36], [bxr - 7, cy - 60], [bxr - 9, cy - 66], [bxr + 9, cy - 66], [bxr + 7, cy - 60], [bxr + 13, cy - 36]], (x, y, t) => g.sh(x, y, white, .35 + t * .65 + Math.sin(x * .9) * .1)); g.poly([[bxr - 8, cy - 66], [bxr - 6, cy - 70], [bxr + 6, cy - 70], [bxr + 8, cy - 66]], (x, y, t) => g.sh(x, y, skin, .5 + t * .5));
  const arm = p => g.tube(p, (x, y, a) => g.sh(x, y, skin, .6 - a * .45), 40); arm([[bxr - 7, cy - 67, 2.2], [bxr - 15, cy - 78, 2], [bxr - 13, cy - 92, 1.8]]); arm([[bxr + 7, cy - 67, 2.2], [bxr + 16, cy - 77, 2], [bxr + 19, cy - 91, 1.8]]); g.ell(bxr - 13, cy - 94, 2, 2, skin[3]); g.ell(bxr + 19, cy - 93, 2, 2, skin[4]);
  g.rect(bxr - 2, cy - 73, 4, 4, skin[2]); g.ell(bxr, cy - 79, 6, 7, (x, y, a, b) => g.sh(x, y, hairD, .5 + a * .4)); g.ell(bxr - 1, cy - 86, 3.5, 3, (x, y, a) => g.sh(x, y, hairD, .55 + a * .4)); for (let i = -4; i <= 4; i += 2) g.put(bxr + i, cy - 85 + Math.abs(i) / 2, white[6]);
  // the veil streams back over the boot
  const veil = g.cyc(18, ['#fff7ee', '#ffe0dc', '#f3b3c4', '#d98ab4', '#f3b3c4', '#ffe0dc'], 18);
  g.tube([[bxr + 2, cy - 82, 2.5], [bxr + 17, cy - 80, 5], [bxr + 34, cy - 68, 8], [bxr + 52, cy - 72, 10], [bxr + 72, cy - 58, 11], [bxr + 92, cy - 64, 9], [bxr + 108, cy - 55, 5]], (x, y, a, s) => { if (Math.abs(a) > .92 + Math.sin(s / 5) * .1) return; const p = s * .32 + a * 4; bay(x, y) < .74 - s / 330 + (Math.abs(a) > .7 ? .25 : 0) ? g.fl(x, y, veil, p) : g.tint(x, y, '#ffd9e0', .25); });
  // bodywork
  g.poly([[cx - 58, cy - 30], [cx - 47, cy - 39], [cx + 47, cy - 39], [cx + 58, cy - 30], [cx + 60, cy - 8], [cx + 56, cy + 1], [cx - 56, cy + 1], [cx - 60, cy - 8]], (x, y, t) => { const q = (y - (cy - 39)) / 40; g.sh(x, y, red, (q < .28 ? .72 - q * .5 : q < .34 ? .95 : .5 - (q - .34) * .45) + Math.sin(t * Math.PI) * .12, .7); });
  g.poly([[cx - 40, cy - 39], [cx - 36, cy - 44], [cx + 36, cy - 44], [cx + 40, cy - 39]], (x, y) => g.sh(x, y, seat, .75 - (y - cy + 44) / 9)); g.rect(cx - 40, cy - 39, 80, 1, chr[6]);
  for (const s of [-1, 1]) { g.poly([[cx + s * 60, cy - 8], [cx + s * 64, cy - 38], [cx + s * 53, cy - 32], [cx + s * 49, cy - 10]].map(p => p), (x, y) => g.sh(x, y, red, .6 + (s > 0 ? .2 : 0) - (y - cy + 38) / 80)); g.line(cx + s * 64, cy - 38, cx + s * 53, cy - 32, chr[6]);
    for (const k of [0, 1]) { const ty = cy - 25 + k * 9; g.ell(cx + s * 55, ty, 4, 5, (x, y, a, b, d) => g.put(x, y, d > .8 ? chr[4] : tail())); } }
  function tail() { return g.tl || (g.tl = g.blink('#ff2a4a', '#ff8a7a', u => .5 + .5 * Math.sin(TAU * 12 * u))); }
  g.rect(cx - 58, cy - 6, 117, 6, (x, y) => g.sh(x, y, chr, y === cy - 6 ? 1 : .75 - (y - cy + 6) * .13 + (x % 23 < 2 ? .2 : 0))); g.rect(cx - 46, cy - 19, 92, 1, chr[5]);
  g.rect(cx - 15, cy - 17, 31, 10, g.add('#f7ecd6')); g.rect(cx - 15, cy - 17, 31, 1, chr[3]); g.text(cx - 12, cy - 14, "I DON'T", g.add('#3a1a6e'));
  g.text(cx - 13, cy - 31, '', chr[6]); // open suitcase jammed in the boot
  g.rect(cx - 11, cy - 48, 21, 9, (x, y) => g.sh(x, y, seat, .3 + (y === cy - 48 ? .5 : 0))); g.rect(cx - 11, cy - 44, 21, 1, chr[5]); g.rect(cx - 4, cy - 50, 6, 2, blk[2]); g.poly([[cx - 12, cy - 40], [cx - 6, cy - 40], [cx - 3, cy - 33], [cx - 11, cy - 32]], (x, y) => g.sh(x, y, jean, .8));
  // cans on strings, bouncing
  const can = g.ramp(['#5a4a7e', '#c4b4d0', '#fff'], 4); for (const [i, x, y] of [[0, cx - 34, cy + 22], [1, cx - 12, cy + 27], [2, cx + 12, cy + 24], [3, cx + 33, cy + 20]]) { g.line(cx - 24 + i * 16, cy, x + 3, y, g.sIdx || (g.sIdx = g.add('#e8b8c8'))); g.rect(x, y, 7, 5, (a, b) => g.sh(a, b, can, 1 - (b - y) / 5)); g.rect(x, y + 1, 1, 3, blk[2]); g.tint(x + 2, y + 6, '#0a0626', .6); g.tint(x + 4, y + 6, '#0a0626', .6); }
  // ---- light: everything faces away from the sun, so it sits in violet shade with a burning edge
  const car = g.since(road), low = (x, y) => y > HY; g.form(car, 7, .4); g.glow(veil, tail()); g.face(0, HY + 1, W, H, [0, -1, .2], (x, y) => !car[y * W + x]); g.cast(car, cy + 8, -.35, .3, 1, low, 190);
  g.relight({ shade: 0.3, amb: [.74, .6, .84], sky: [.74, .6, .84], lift: '#2a1258', ls: .2, skip: (x, y) => y <= HY || car[y * W + x], lights: [{ x: SX, y: HY - 26, r: 330, ry: 175, c: '#ff9c6c', s: .72, pow: 1.5, z: 0, key: 1 }] });
  g.relight({ shade: 0.3, amb: [.58, .43, .68], sky: [.9, .6, .68], lift: '#34145e', ls: .28, skip: (x, y) => !car[y * W + x], lights: [{ x: SX, y: SY, r: 420, c: '#ffbe72', s: 1.7, pow: .8, z: -46, wrap: 0 }] });
  g.rim(car, .12, -1, '#ffdc9a', .95, { w: 2 }); g.rim(car, .95, -.4, '#ffb070', .6, { w: 1, fade: (x, y) => (cy - 6 - y) / 40 });
  g.light(cx - 55, cy - 20, 30, 26, '#ff2a4a', .75, { n: 7, air: 34 }); g.light(cx + 55, cy - 20, 30, 26, '#ff2a4a', .75, { n: 7, air: 34 }); g.light(cx, cy + 14, 84, 16, '#ff3050', .3, { n: 5, air: 40 });
  const air = g.snap();
  // bouquet in mid-air, shedding petals toward us
  const bq = [92, 172], leaf = g.ramp(['#2a3a5e', '#4f9a7a'], 3); g.poly([[bq[0] + 3, bq[1] + 4], [bq[0] + 9, bq[1] + 1], [bq[0] + 17, bq[1] + 16], [bq[0] + 14, bq[1] + 18]], (x, y) => g.sh(x, y, leaf, .6)); g.line(bq[0] + 7, bq[1] + 9, bq[0] + 13, bq[1] + 7, white[6], 2);
  for (const [a, b, c] of [[0, 0, 0], [6, -3, 1], [3, 4, 2], [9, 2, 0], [-3, 5, 1], [-4, -3, 2], [2, -6, 0]]) { const f = [['#a8325e', '#ff6f8a', '#ffd0c8'], ['#c99a8a', '#fff1e2', '#ffffff'], ['#b8542e', '#ffb35c', '#fff0b0']][c], q = g.memo['f' + c] || (g.memo['f' + c] = g.ramp(f, 4)); g.ell(bq[0] + a, bq[1] + b, 3.4, 3.4, (x, y, u, v, d) => g.sh(x, y, q, .9 - d * .5 + u * .25)); }
  { const b = g.form(g.since(air), 4, .8); g.relight({ shade: 0.3, amb: [.62, .44, .66], sky: [.9, .6, .7], skip: (x, y) => !b[y * W + x], lights: [{ x: SX, y: SY, r: 460, c: '#ffc27a', s: 1.2, pow: .6, z: -20, wrap: .2 }] }); g.rim(b, .9, -.5, '#ffe0a8', .8); }
  for (let i = 0; i < 16; i++) { const a = hash(i, 91), pts = []; for (let k = 0; k < 90; k++) pts.push([bq[0] - k * (.6 + a * .5) + Math.sin(k / 6 + i) * 4, bq[1] + 4 + k * (.25 + hash(i, 92) * .9) + Math.sin(k / 9 + i * 2) * 3]); g.trail(pts, 'pt' + i % 3, ['#ff8a9a', '#fff1e2', '#ffc07a'][i % 3], 5, hash(i, 93), 1, 48, 90, .02, 2); }
  // gulls keeping pace
  const gull = g.add('#fff0e0'), gd = g.add('#5a2a7e'); for (const [x, y, s] of [[120, 66, 5], [146, 54, 4], [98, 82, 3], [168, 74, 3]]) for (let i = -s; i <= s; i++) { const yy = y - Math.abs(Math.sin(i / s * Math.PI)) * s * .55; g.put(x + i, yy, i > 0 ? gull : gd); g.put(x + i, yy + 1, i > 0 ? gd : gd); }
});
