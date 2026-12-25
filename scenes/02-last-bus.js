PX.scene({ id: 'last-bus', title: 'The last bus', genre: 'Cyberpunk, lo-fi rain',
  story: 'The last bus left hours ago. The delivery robot was meant to be on it, but the kitten in the box had no umbrella.',
  look: 'The timetable, the dent in the robot, who is actually getting wet.' }, g => {
  const { W, H, TAU, clamp, hash, noise, fbm, bay, mod } = PX;
  const VX = 196, VY = 172, F = 200, HW = 9, CAM = 1.65;
  const sky = g.sky(['#070b20', '#121538', '#2b1f55', '#6a2d68', '#c04f74', '#f08a72'], 16, 178, (x, y) => (fbm(x / 60, y / 14) - .5) * .22 - Math.abs(x - VX) / 900);
  // distant towers, hazier the farther they are
  for (const [n, cols, lo, hi, win] of [[0, ['#5b3266', '#8c4170'], 60, 112, '#ffb48a'], [1, ['#33275a', '#553063'], 80, 130, '#ffd08a'], [2, ['#1b1e48', '#2c2653'], 104, 146, '#8ff0ee']]) {
    const r = g.ramp(cols, 4), w1 = g.add(win), w2 = g.blink(win, cols[0], u => Math.sin(TAU * (2 * u + n * .3)) > .3 ? 1 : 0); let x = 90 - n * 9;
    while (x < 310) { const w = 9 + hash(x, n) * 15 | 0, top = lo + hash(x, n + 9) * (hi - lo) | 0; g.rect(x, top, w, VY - top, (a, b) => { const on = (a - x) % 3 === 1 && (b - top) % 4 === 2 && hash(a, b) > .55; on ? g.put(a, b, hash(a, b + 1) > .93 ? w2 : w1) : g.sh(a, b, r, (a - x) / w * .6 + (b - top) / 90, .5); }); if (hash(x, 4) > .5) { g.line(x + w / 2, top, x + w / 2, top - 9, r[0]); g.put(x + w / 2, top - 10, g.blink('#ff4a55', cols[0], u => Math.sin(TAU * 12 * u) > 0 ? 0 : 1)); } x += w - 1; } }
  // ---- the canyon: both facades in true perspective
  const br = [['#0c1029', '#1a2146', '#2c3a66'], ['#130f2a', '#2a1c48', '#4a2d62'], ['#0b1828', '#15323f', '#235059']].map(c => g.ramp(c, 6));
  const wl = ['#ffc873', '#ffe6ab', '#7fe6e8', '#ff8f8a'].map(c => g.add(c)), wdim = g.ramp(['#141a38', '#28345e'], 3), flick = g.blink('#ffe6ab', '#28345e', u => hash(Math.floor(mod(u, 1) * 48), 3) > .72 ? 1 : 0);
  const um0 = g.ramp(['#2a0f1e', '#7a1e2e', '#d8493c', '#ff9a5c'], 7);
  const shop = [g.ramp(['#ff9a4f', '#ffe2a0'], 3), g.ramp(['#3fc7cf', '#d8fff5'], 3), g.ramp(['#e0527a', '#ffc4b0'], 3)];
  g.each(0, 0, W, H, (x, y) => { const s = x < VX ? 0 : 1, dx = Math.abs(x + .5 - VX); if (dx < 14) return; const z = HW * F / dx, Y = -(y - VY) * z / F + CAM; if (Y < 0) return; // ground
    const len = 11, b = Math.floor(z / len) + s * 20, q = z / len - Math.floor(z / len), top = 24 + hash(b, 1) * 42 - (b % 20 === 1 ? 8 : 0); if (Y > top) return;
    const r = br[b % 3], fade = clamp((z - 12) / 110), cw = 2.1, fh = 3.3, cu = z / cw, cf = Y / fh, iu = Math.floor(cu), jf = Math.floor(cf), fu = cu - iu, ff = cf - jf;
    if (Y < 4.2 && z < 15) { if (s) { g.sh(x, y, r, Y > 3.4 ? .75 : (mod(Y, .22) < .07 ? .12 : .42) + (noise(z * 3, Y * 2) - .5) * .2, .4); return; } // shuttered shop on the right, noodle bar on the left
      const hot = shop[0], dk = br[1]; if (Y > 3.5) g.sh(x, y, um0, .5 + (hash(Math.floor(z * 1.6), 3) - .5) * .3); else if (z > 14.4 || Y < .95) g.sh(x, y, um0, Y > .85 ? .9 : .2 + (mod(z, .5) < .08 ? -.2 : .1)); else if (Y > 2.65 && mod(z, .62) > .07) g.sh(x, y, um0, .8 - (Y - 2.65) * .3 - mod(z, .62) * .3);
      else { const p = q => Math.hypot((z - q) / .34, (Y - 1.95) / .24) < 1 || (Math.abs(z - q) < .55 - (Y - 1.2) * .25 && Y < 1.75); p(10.6) || p(12.6) ? g.put(x, y, dk[0]) : g.sh(x, y, hot, .55 + (Y - 1) / 3 + (mod(Y, .5) < .08 ? -.4 : 0) + (hash(Math.floor(z * 4), Math.floor(Y * 4)) - .5) * .35); } return; }
    if (Y < 4.2) { const S = shop[Math.floor(z / 5.5 + s * 3) % 3], k = z / 5.5 - Math.floor(z / 5.5), open = hash(Math.floor(z / 5.5), s + 4) > .3; if (Y > 3.3) g.sh(x, y, open ? S : r, .1 + hash(Math.floor(z * 2), 6) * .3); else if (k > .12 && k < .9 && open && Y > .5) g.sh(x, y, S, .35 + Y / 7 + (hash(Math.floor(z * 3), Math.floor(Y * 2)) - .5) * .5); else g.sh(x, y, r, .2); return; }
    if (q < .03) return g.put(x, y, r[0]);
    if (fu > .22 && fu < .8 && ff > .28 && ff < .8) { const h = hash(iu * 7 + s * 1000, jf); g.put(x, y, h > .986 ? flick : h > .74 ? wl[Math.floor(hash(iu, jf + 50) * 3.4)] : wdim[ff > .62 ? 2 : h > .4 ? 1 : 0]); }
    else g.sh(x, y, r, .32 + fade * .5 + (ff < .1 ? .25 : 0) - (ff > .9 ? .15 : 0) - Y / 200 + (1 - clamp(Y / 18)) * .35, .5); });
  // air conditioners, pipes on the nearest walls
  for (let i = 0; i < 9; i++) { const x = hash(i, 61) * 60 | 0, y = 20 + hash(i, 62) * 105 | 0; g.rect(x, y, 11, 8, (a, b) => g.sh(a, b, br[0], b === y ? 1 : .55)); g.rect(x + 2, y + 2, 6, 4, (a, b) => g.put(a, b, br[0][(a + b) % 2])); }
  g.rect(70, 0, 2, 205, br[1][4]); g.rect(72, 0, 1, 205, br[1][0]);
  // ---- signs hang over the street, far to near
  const neon = (z, side, X, yM, txt, col, o = {}) => { const s = F / z, cx = VX + side * X * s, cy = VY - (yM - CAM) * s, sc = o.sc || 1, vert = !o.flat, w = vert ? 3 * sc + 6 : g.textW(txt) * sc + 6, h = vert ? txt.length * 6 * sc + 5 : 5 * sc + 6, x = Math.round(cx - (side > 0 ? 0 : w)), y = Math.round(cy);
    const back = g.add(PX.mix(PX.hex(col), [10, 10, 34], .84)), on = PX.hex(col), off = PX.mix(on, [20, 14, 40], .7), fn = o.fn || (() => 0), tube = g.blink(PX.mix(on, [255, 255, 255], .55), off, fn), edge = g.blink(on, off, fn); g.glow(tube, edge);
    g.rect(x, y, w, h, back); g.rect(x, y, w, 1, edge); g.rect(x, y + h - 1, w, 1, edge); g.rect(x, y, 1, h, edge); g.rect(x + w - 1, y, 1, h, edge); vert ? g.vtext(x + 3, y + 3, txt, tube, sc) : g.text(x + 3, y + 3, txt, tube, sc);
    if (vert) { g.rect(side > 0 ? x + w : x - 4, y + 3, 4, 1, back); g.rect(side > 0 ? x + w : x - 4, y + h - 5, 4, 1, back); }
    g.light(x + w / 2, y + h / 2, w * 1.4 + 20, h * .7 + 22, col, o.st || .95, { fn: u => 1 - fn(u) * .85, n: 5, air: 18 }); };
  const buzz = u => hash(Math.floor(mod(u, 1) * 70), 8) > .82 ? .8 : 0;
  neon(48, -1, 8, 27, 'BAR', '#ff5f9a'); neon(44, 1, 8, 28, 'TEA', '#5ef0c8'); neon(33, 1, 8.6, 22, 'KARAOKE', '#ff6ab0', { fn: u => Math.sin(TAU * 6 * u) > .93 ? 1 : 0 });
  neon(30, -1, 8.4, 19, 'HOTEL', '#6ad8ff'); neon(20, -1, 8.4, 14.5, 'NOODLES', '#ffb347', { sc: 1 }); neon(18.5, 1, 7.6, 15, 'ARCADE', '#7f8bff', { sc: 2, fn: buzz }); neon(13, -1, 8.6, 11.2, 'OPEN', '#ff5470', { sc: 2 });
  // elevated train crossing the street: only its windows travel
  const steel = g.ramp(['#0a0d22', '#1b2247', '#35406c'], 5), ty = 116; g.rect(96, ty, 200, 11, (x, y) => g.sh(x, y, steel, y === ty ? 1 : .45)); g.rect(96, ty + 11, 200, 4, (x, y) => g.sh(x, y, steel, (x % 8 < 2 ? .7 : .1), 0));
  const tr = g.cyc(4, [...Array(5)].flatMap(() => ['#ffe9b0', '#ffe9b0', '#ffe9b0', '#1b2247']).concat(Array(44).fill('#141a38'))); g.rect(96, ty + 2, 200, 5, (x, y) => { const k = Math.floor(x / 2); const bay2 = x % 4; g.fl(x, y, tr, x / 2.2); });
  for (let x = 96; x < 296; x += 14) g.line(x, ty, x, ty - 5, steel[2]); g.line(96, ty - 5, 296, ty - 5, steel[3]);
  // redraw nearer facades over the ends of the bridge
  // wires and lanterns across the street
  const wire = g.add('#080a1c'); g.sag(0, 38, 120, 88, 14, wire); g.sag(60, 60, 330, 44, 26, wire); g.sag(300, 74, W, 20, 12, wire); g.sag(20, 84, 200, 100, 16, wire);
  const lan = g.ramp(['#8a1f35', '#e8463f', '#ff9a5a', '#ffe0a0'], 5); g.glow(lan); for (const t of [.06, .245, .42, .56, .66, .9]) { const x = 60 + 270 * t | 0, y = 60 - 16 * t + 26 * 4 * t * (1 - t) + 2 | 0; g.ell(x, y + 5, 4, 5, (a, b, u, v, d) => g.sh(a, b, lan, 1 - d * .8)); g.put(x, y - 1, wire); g.rect(x - 1, y + 10, 3, 2, gold()); g.light(x, y + 5, 20, 20, '#ff6a3c', .9, { n: 4 }); }
  function gold() { return g.goldI || (g.goldI = g.add('#d99a3a')); }
  // ---- wet street
  const gy = x => VY + Math.max(1, Math.abs(x + .5 - VX) * CAM / HW);
  g.mirror(gy, H, { col: '#0a0f28', a: .3, da: .2, wob: 4, k: 8, amp: .16, hi: '#e8c8f0', ha: .16 });
  const dash = g.add('#c9b98e'); g.each(0, VY + 6, W, H, (x, y) => { const z = CAM * F / (y - VY), X = (x - VX) * z / F; if (Math.abs(X + 4.6) < .12 && mod(z, 4) < 2) g.tint(x, y, '#d9c79a', .38);  });
  // raised pavement on the right
  const pave = g.ramp(['#0c1230', '#1a2348', '#2d3a66', '#4c5a86'], 9); const near = new Uint8Array(W * H);
  g.each(150, VY + 3, W, H, (x, y) => { const z = CAM * F / (y - VY), X = (x - VX) * z / F; if (X < -.75 || X > 8.9) return; near[y * W + x] = 1; const j = y > VY + 14 && (mod(X, 1.15) < .035 * z / 5 || mod(z, 1.15) < .02 * z / 2), k = X < -.55; g.tint(x, y, k ? '#8fa0cc' : '#33427a', k ? .45 : j ? 0 : .26 + (noise(Math.floor(X / 1.15) * 3, Math.floor(z / 1.15) * 3) - .5) * .22); if (j && !k) g.tint(x, y, '#070b1e', .4); });
  g.each(100, VY + 6, 220, H, (x, y) => { const X = (x - VX) * CAM / (y - VY); if (X < -.75 && X > -.95) g.tint(x, y, '#05081a', .6); });
  // ---- light the street first: haze gathers in the distance, the noodle bar and the machine spill onto wet ground
  g.face(0, VY, W, H, [0, -.9, .43], (x, y) => y > gy(x)); g.glow(shop, wl, flick, tr);
  const bar = { x: 34, y: 158, r: 250, ry: 170, c: '#ff9550', z: 22 }, mach = { x: 391, y: 170, r: 190, ry: 130, c: '#9df2ff', z: 14 };
  g.relight({ q: .09, amb: [.66, .64, .84], sky: [.74, .62, .9], lift: '#1a1346', ls: .26, focus: (x, y) => 1.08 - clamp(Math.hypot((x - 215) / 260, (y - 170) / 190) - .5) * .5, hazeC: '#6a3a78', haze: (x, y) => y > VY + 26 ? 0 : .34 * Math.exp(-Math.pow((x - VX) / 58, 2)) * clamp((y + 30) / 120),
    lights: [{ ...bar, s: 1.1, pow: 1.5, mask: (x, y) => x > 74 || y > gy(x) ? 1 : .1 }, { ...mach, s: 1.2, pow: 1.6 }] });
  g.light(150, 236, 150, 34, '#ff8a48', .2, { n: 6, air: 40, mask: (x, y) => y > gy(x) }); g.light(388, 246, 120, 30, '#6fe6f2', .3, { n: 6, air: 40, mask: (x, y) => y > gy(x) });
  const before = g.idx.slice(), stop0 = g.snap();
  // ---- vending machine
  const vm = g.ramp(['#7a1f38', '#c93a48', '#f0705c'], 5), glass = g.ramp(['#8fe8f0', '#e9fffb'], 3), X0 = 374; g.rect(X0, 134, 46, 98, (x, y) => g.sh(x, y, vm, x < X0 + 2 ? 1 : x > X0 + 42 ? .1 : .6 - (y - 134) / 260)); g.rect(X0 + 4, 140, 30, 54, (x, y) => g.sh(x, y, glass, .9 - (y - 140) / 90));
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const k = ['#ef5350', '#4f7bd9', '#f5b83d', '#49a86c', '#f2f2f2', '#8a5bd0'][(r * 5 + c * 2 + r * c) % 6], q = g.ramp(['#30304a', k, k], 3); g.rect(X0 + 6 + c * 4 + (c > 2 ? 1 : 0), 143 + r * 13, 3, 8, (x, y) => g.put(x, y, q[y % 13 === 0 ? 0 : 1])); g.rect(X0 + 5, 152 + r * 13, 28, 1, g.add('#3f8e98')); }
  g.rect(X0 + 37, 146, 5, 12, wire); g.rect(X0 + 38, 148, 3, 2, g.blink('#5cff9a', '#134030', u => Math.sin(TAU * 12 * u) > 0 ? 1 : 0)); g.rect(X0 + 37, 164, 5, 7, pave[7]); g.rect(X0 + 6, 204, 26, 10, wire); g.rect(X0 + 6, 204, 26, 1, vm[0]); g.text(X0 + 9, 197, 'COLD', g.add('#fff')); g.rect(X0 + 2, 232, 42, 3, wire);
  // bench
  const wd = g.ramp(['#1e1428', '#4b2f3c', '#8a5a4c', '#c48a62'], 6); for (const y of [186, 193]) g.rect(306, y, 58, 5, (x, b) => g.sh(x, b, wd, b === y ? 1 : .55 + (noise(x / 9, b) - .5) * .3)); g.rect(302, 206, 66, 5, (x, y) => g.sh(x, y, wd, y === 206 ? 1 : .5)); for (const x of [308, 358]) { g.rect(x, 184, 3, 50, steel[2]); g.rect(x, 184, 1, 50, steel[4]); }
  g.rect(338, 196, 16, 11, (x, y) => g.sh(x, y, wd, x < 341 ? .9 : .7)); g.rect(338, 196, 16, 1, wd[5]); g.rect(345, 196, 2, 11, g.add('#e8d0a0')); g.text(340, 200, '', wire); // the undelivered parcel
  // bus stop post
  g.rect(296, 118, 3, 118, (x) => g.put(x, 0, 0)); g.rect(296, 118, 3, 118, (x, y) => g.sh(x, y, steel, x === 296 ? 1 : .5, 0)); g.ell(297, 112, 12, 12, (x, y, a, b, d) => g.put(x, y, d > .84 ? g.whiteI || (g.whiteI = g.add('#e9f0ff')) : g.busI || (g.busI = g.add('#2b62c8')))); g.text(292, 110, 'BUS', g.whiteI);
  g.rect(288, 128, 25, 32, g.add('#dfe6f2')); g.rect(288, 128, 25, 7, g.busI); g.text(291, 129, 'LAST', g.whiteI); const ink = g.add('#24305a'); g.text(291, 137, '23:40', ink); for (let y = 145; y < 158; y += 3) g.rect(291, y, 12 + hash(y, 2) * 7 | 0, 1, g.add('#8a96b8')); g.rect(292, 234, 11, 3, steel[1]);
  const kit0 = g.snap();
  // ---- the robot
  const bot = g.ramp(['#1a2140', '#3b4a6e', '#7188a0', '#b4c8c8', '#eef6e8'], 9), org = g.ramp(['#6e2a2a', '#d06a32', '#ffb055'], 5), rx = 254, um = g.ramp(['#5c1230', '#a81d3a', '#e53d43', '#ff8468'], 7);
  const limb = (p, r) => g.tube(p, (x, y, a) => g.sh(x, y, bot, .5 - a * .4, .6), 60);
  for (const s of [-1, 1]) { limb([[rx + s * 6, 212, 2.6], [rx + s * 6.5, 226, 2.4], [rx + s * 6, 238, 2.6]]); g.rect(rx + s * 6 - 5, 238, 11, 5, (x, y) => g.sh(x, y, bot, y < 240 ? .8 : .3)); }
  g.rect(rx - 13, 184, 27, 30, (x, y) => { const e = (x === rx - 13 || x === rx + 13) && (y === 184 || y === 213); if (!e) g.sh(x, y, bot, .82 - (x - rx + 13) / 40 - (y - 184) / 90 + (y === 184 ? .2 : 0)); });
  g.rect(rx - 9, 189, 19, 12, (x, y) => g.sh(x, y, org, .8 - (x - rx + 9) / 28)); g.rect(rx - 7, 191, 9, 1, bot[8]); g.rect(rx - 7, 193, 6, 1, bot[8]); g.poly([[rx + 4, 205], [rx + 11, 203], [rx + 10, 210], [rx + 5, 210]], bot[1]); for (let i = 0; i < 3; i++) g.rect(rx - 9 + i * 4, 206, 2, 5, bot[2]); g.put(rx + 9, 197, bot[1]);
  g.rect(rx - 3, 179, 7, 5, bot[2]); g.rect(rx - 14, 158, 29, 21, (x, y) => { const c = (x < rx - 12 || x > rx + 12) && (y < 160 || y > 176); if (!c) g.sh(x, y, bot, .92 - (x - rx + 14) / 45 - (y - 158) / 60); }); g.rect(rx - 11, 162, 23, 12, wire); g.rect(rx - 17, 164, 3, 8, bot[4]); g.rect(rx + 15, 164, 3, 8, bot[2]);
  const eye = g.blink('#7ff5ff', '#0b1a2c', u => mod(u * 6, 1) > .94 ? 1 : 0); for (const x of [rx - 8, rx + 1]) { g.rect(x, 166, 4, 5, eye); g.put(x, 166, wire); g.put(x + 3, 166, wire); g.put(x, 170, g.eyeW || (g.eyeW = g.blink('#eaffff', '#0b1a2c', u => mod(u * 6, 1) > .94 ? 1 : 0))); }
  g.line(rx + 6, 158, rx + 9, 151, bot[3]); g.ell(rx + 9, 149, 2, 2, g.blink('#ff5a5a', '#5a1a2a', u => .5 + .5 * Math.sin(TAU * 8 * u)));
  // umbrella tipped over the kitten: dome, ribs, handle
  const ux = 226, uy = 162; 
  g.each(ux - 44, uy - 36, ux + 44, uy + 8, (x, y) => { const c = Math.cos(-.13), n = Math.sin(-.13), X = (x - ux) * c + (y - uy) * n, Y = -(x - ux) * n + (y - uy) * c, a = X / 40; if (Math.abs(a) >= 1) return; const top = -31 * Math.sqrt(1 - a * a), seg = mod((a + 1) * 2.5, 1), rim = -1 - Math.sin(seg * Math.PI) * 3.6, low = 5 * Math.sqrt(1 - a * a) - 1;
    if (Y >= top && Y <= rim) { const wr = Math.abs(X) / (Math.sqrt(Math.max(.02, 1 - (Y / 31) ** 2)) * 40), rib = [.2, .6].some(q => Math.abs(wr - q) < .025); g.sh(x, y, um, .74 - a * .34 - (Y - top) / 75 - (rib ? .22 : 0) + (Y - top < 2 ? .25 : 0), .6); } else if (Y > rim && Y < low) g.sh(x, y, um, .16 - a * .1 + (seg < .06 ? .2 : 0), .5); });
  g.line(ux + 1, uy - 3, rx - 15, 193, bot[6]); g.line(ux + 2, uy - 3, rx - 14, 193, bot[2]);
  g.line(ux, uy - 35, ux, uy - 31, bot[6]); limb([[rx - 13, 189, 2.4], [rx - 19, 197, 2.3], [rx - 15, 191, 2.2], [rx - 14, 190, 2.4]]); limb([[rx - 12, 188, 2.6], [rx - 20, 196, 2.4], [rx - 18, 189, 2.2]]); limb([[rx + 14, 188, 2.6], [rx + 18, 199, 2.3], [rx + 16, 210, 2.3]]); g.rect(rx + 14, 210, 5, 5, bot[3]);
  const robo = g.since(kit0), box0 = g.snap();
  // ---- kitten in a box
  const bx = 206, card = g.ramp(['#3b2430', '#7d5240', '#bd8a5a', '#e3bd84'], 7), fur = g.ramp(['#3a2630', '#d98a4a', '#ffd29a'], 5), cr = g.add('#fff3dc');
  g.rect(bx + 2, 218, 30, 4, card[0]);
  g.spr(bx + 8, 204, ['.o.......o...', '.oo.....oo...', '.opo...opo...', '.ooooooooo...', 'oosooosoooo..', 'ooooooooooo..', 'oekoooekooo..', 'oekowoekooo..', 'oowwpwwoooo..', '.owwwwwooo...', '..wwwwwooo.oo', '..wwwoooooo.o', '..wwwoooooo.o', '..wwwooooooo.', '..wwwoooooo..', '..wwwoooooo..'], { o: fur[2], s: fur[1], p: g.add('#ff9a9a'), w: cr, e: g.add('#7ff5c8'), k: wire });
  g.rect(bx, 220, 34, 22, (x, y) => g.sh(x, y, card, (x > bx + 26 ? .35 : .7) - (y - 220) / 90 + (noise(x / 8, y / 3) - .5) * .12)); g.poly([[bx, 220], [bx + 27, 220], [bx + 23, 226], [bx - 6, 226]], (x, y) => g.sh(x, y, card, .88)); g.poly([[bx + 27, 220], [bx + 34, 220], [bx + 41, 225], [bx + 33, 226]], (x, y) => g.sh(x, y, card, .5)); g.text(bx + 3, 231, 'FREE', card[0]);
  // ---- everyone at the stop stands between the two: warm from the left, cold from the right
  { const fg = g.since(stop0), cat = g.since(box0), all = g.form(fg, 5, .55); g.glow(eye, g.eyeW); const screen = (x, y) => x >= X0 + 4 && x < X0 + 34 && y >= 140 && y < 194;
    g.relight({ q: .09, amb: [.44, .43, .66], sky: [.58, .46, .76], lift: '#1c1650', ls: .24, skip: (x, y) => !fg[y * W + x] || screen(x, y), lights: [{ ...bar, s: 2.7, pow: 1.05, wrap: .1 }, { ...mach, s: 1.7, pow: 1.15, wrap: .1, z: (x, y) => x > X0 ? 60 : 12 }, { x: 251, y: 172, r: 80, c: '#b8f8ff', s: 1.5, z: 20 }, { dir: [0, -1, .1], c: '#d06ab8', s: .34, wrap: 0 }] });
    g.rim(robo, -1, 0, '#ffa763', .75, { w: 2 }); g.rim(robo, 1, -.1, '#a6f6ff', .55, { w: 2 }); g.rim(cat, -1, -.2, '#ffa763', .6); g.rim(cat, 1, -.2, '#a6f6ff', .4); }
  const ch = g.idx, diff = (x, y) => ch[y * W + x] !== before[y * W + x] && (x > 200) && ((x > X0 - 1) || (x > 200 && y > 150));
  // puddle on the pavement mirrors robot and machine
  const obj = new Uint8Array(W * H); g.each(200, 118, W, 243, (x, y) => { const X = (x > X0 - 1 && x < X0 + 46 && y < 235) || (x > 286 && x < 370 && y < 237 && y > 120) || (x > 198 && x < 276 && y > 128); if (X && before[y * W + x] !== ch[y * W + x]) obj[y * W + x] = 1; });
  g.mirror(x => x > X0 - 4 ? 236 : 243, H, { id: 'p', col: '#101a3c', a: .5, da: .2, wob: 3, k: 6, amp: .12, hi: '#bfefff', ha: .25, mask: (x, y) => near[y * W + x] && noise(x / 24, y / 7 + 3) > .3, only: (x, y) => obj[y * W + x] });
  // rain everywhere except under the umbrella
  const dry = (x, y) => !(y > uy - 34 + Math.pow(Math.abs(x - ux) / 40, 2) * 26 && x > ux - 39 + (y - 170) * -.12 && x < ux + 18 && y < 243);
  g.rain('r1', { mask: dry, a: .42, k: 30, gap: 3, per: 70 }); g.rain('r2', { mask: (x, y) => dry(x, y) && y > 40, a: .5, k: 40, gap: 7, per: 110, col: '#e6f6ff', slant: .26 });
  // splashes
  for (let i = 0; i < 90; i++) { const x = hash(i, 41) * W, y = 214 + hash(i, 42) * 62; if (!dry(x, y)) continue; const p = hash(i, 43); for (const [a, b, d] of [[0, 0, 0], [-1, -1, .1], [1, -1, .1], [-2, -1, .2], [2, -1, .2]]) g.wash(x + a, y + b, 'sp', '#d8f0ff', p + d, 22, .6, q => q > .82 ? 1 : 0, 12); }
  // steam from a grate
  g.each(66, 120, 116, 222, (x, y) => { const c = 90 + Math.sin(y / 15) * 7, w = 6 + (222 - y) * .16, d = Math.abs(x - c) / w; if (d < 1) g.wash(x, y, 'sm', '#c9b6d8', fbm(x / 9, y / 16) * 2 + (222 - y) / 60, 5, (1 - d) * .4 * clamp((y - 118) / 40), q => .5 + .5 * Math.cos(q * TAU), 16); });
});
