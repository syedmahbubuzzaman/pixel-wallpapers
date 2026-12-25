// Colour-cycling pixel engine. A scene is painted ONCE as colour numbers; after that only
// the palette changes. Time u runs 0..1 over one loop and every rate is a whole number of
// cycles per loop, so each scene repeats without a seam.
(() => {
const W = 427, H = 278, LOOP = 24; // seconds
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const hex = h => Array.isArray(h) ? h : h.length < 7 ? hex('#' + [...h.slice(1)].map(c => c + c).join('')) : [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const hash = (x, y = 0) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const sm = t => t * t * (3 - 2 * t);
const noise = (x, y = 0) => { const a = Math.floor(x), b = Math.floor(y), u = sm(x - a), v = sm(y - b);
  return (hash(a, b) * (1 - u) + hash(a + 1, b) * u) * (1 - v) + (hash(a, b + 1) * (1 - u) + hash(a + 1, b + 1) * u) * v; };
const fbm = (x, y = 0) => noise(x, y) * .55 + noise(x * 2.1 + 7, y * 2.1) * .3 + noise(x * 4.3, y * 4.3 + 5) * .15;
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + .5) / 16;
// nearest jittered cell: [distance to edge, cell id, dx, dy]
const cell = (x, y, j = .7) => { const X = Math.floor(x), Y = Math.floor(y); let a = 9, b = 9, id = 0, dx = 0, dy = 0; for (let v = Y - 1; v <= Y + 1; v++) for (let u = X - 1; u <= X + 1; u++) { const px = u + .5 + (mod(v, 2) ? .25 : -.25) + (hash(u, v + 700) - .5) * j, py = v + .5 + (hash(u + 700, v) - .5) * j, d = Math.hypot(x - px, y - py); if (d < a) { b = a; a = d; id = hash(u, v + 40); dx = x - px; dy = y - py; } else if (d < b) b = d; } return [b - a, id, dx, dy]; };
const step = (a, b, v) => sm(clamp((v - a) / (b - a)));
const mod = (a, n) => ((a % n) + n) % n;

class Scene {
  constructor() {
    this.idx = new Uint32Array(W * H); this.pal = []; this.dyn = []; this.memo = new Map();
    // every painted pixel also remembers which way its surface faces, so lights can agree with each other
    this.nx = new Float32Array(W * H); this.ny = new Float32Array(W * H); this.nz = new Float32Array(W * H).fill(1); this.cn = [0, 0, 1]; this.em = new Set(); this.dark = new Float32Array(W * H); this.when = new Uint32Array(W * H); this.now = 0;
    this.add([0, 0, 0]);
  }
  // ---- palette
  add(c, f) { const i = this.pal.length; this.pal.push(f ? f(0) : hex(c)); if (f) this.dyn.push([i, f]); return i; }
  ramp(cols, n = cols.length) { const c = cols.map(hex), r = [];
    for (let i = 0; i < n; i++) { const p = n > 1 ? i / (n - 1) * (c.length - 1) : 0, k = Math.min(c.length - 2, p | 0); r.push(this.add(c.length > 1 ? mix(c[k], c[k + 1], p - k) : c[0])); } return r; }
  // k = cycles per loop; colours travel from low phase to high phase
  cyc(k, cols, n = cols.length) { const s = cols.map(hex), src = [];
    for (let i = 0; i < n; i++) { const p = i / n * s.length, a = p | 0; src.push(mix(s[a], s[(a + 1) % s.length], p - a)); }
    return src.map((_, i) => this.add(0, u => { const p = mod(i - u * k * n, n), a = p | 0; return mix(src[a], src[(a + 1) % n], p - a); })); }
  // a colour that blends a -> b by fn(u) 0..1
  blink(a, b, fn) { a = hex(a); b = hex(b); return this.add(0, u => mix(a, b, fn(u))); }
  // derive a new palette entry from an existing one, once per key
  der(i, key, fn, live) { const k = i + '|' + key; let r = this.memo.get(k); if (r !== undefined) return r; const lamp = this.em.has(i);
    const isDyn = live || this.isDyn(i), pal = this.pal;
    r = isDyn ? this.add(0, u => fn(pal[i], u)) : this.add(fn(pal[i], 0)); this.memo.set(k, r); if (lamp) this.em.add(r); return r; }
  isDyn(i) { if (!this.dynSet) this.dynSet = new Set(); while ((this.seen || 0) < this.dyn.length) this.dynSet.add(this.dyn[this.seen = (this.seen || 0)][0]), this.seen++; return this.dynSet.has(i); }
  // ---- pixels
  get(x, y) { x |= 0; y |= 0; return x < 0 || y < 0 || x >= W || y >= H ? 0 : this.idx[y * W + x]; }
  put(x, y, i) { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < W && y < H) { const k = y * W + x; this.idx[k] = i; this.when[k] = ++this.now; this.nx[k] = this.cn[0]; this.ny[k] = this.cn[1]; this.nz[k] = this.cn[2]; } }
  re(x, y, i) { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < W && y < H) this.idx[y * W + x] = i; }
  sh(x, y, r, v, d = 1) { x = Math.floor(x); y = Math.floor(y); this.put(x, y, r[clamp(Math.floor(v * (r.length - 1) + .5 + (bay(x, y) - .5) * d), 0, r.length - 1)]); }
  fl(x, y, c, p) { this.put(x, y, c[mod(Math.floor(p), c.length)]); }
  each(x0, y0, x1, y1, fn) { for (let y = Math.max(0, Math.floor(y0)); y < Math.min(H, y1); y++) for (let x = Math.max(0, Math.floor(x0)); x < Math.min(W, x1); x++) fn(x, y); }
  rect(x, y, w, h, i) { this.each(x, y, x + w, y + h, typeof i === 'function' ? i : (a, b) => this.put(a, b, i)); }
  ell(cx, cy, rx, ry, fn) { this.each(cx - rx - 1, cy - ry - 1, cx + rx + 2, cy + ry + 2, (x, y) => { const a = (x - cx) / rx, b = (y - cy) / ry, d = a * a + b * b; if (d <= 1) { this.cn = [a, b, Math.sqrt(1 - d)]; typeof fn === 'function' ? fn(x, y, a, b, Math.sqrt(d)) : this.put(x, y, fn); } }); this.cn = [0, 0, 1]; }
  poly(pts, fn) { let y0 = 1e9, y1 = -1e9; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(H - 1, y1); y++) { const xs = [], Y = y + .5;
      for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= Y) !== (b[1] <= Y)) xs.push(a[0] + (Y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) typeof fn === 'function' ? fn(x, y, (x - xs[k]) / Math.max(1, xs[k + 1] - xs[k])) : this.put(x, y, fn); } }
  line(x0, y0, x1, y1, i, th = 1) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n, c = typeof i === 'function' ? i(k / n) : i;
      if (th <= 1) this.put(Math.round(x), Math.round(y), c); else for (let a = 0; a < th; a++) for (let b = 0; b < th; b++) this.put(Math.round(x - (th - 1) / 2 + a), Math.round(y - (th - 1) / 2 + b), c); } }
  // hanging wire
  sag(x0, y0, x1, y1, s, i) { let p; for (let k = 0; k <= 40; k++) { const t = k / 40, q = [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + s * 4 * t * (1 - t)]; if (p) this.line(p[0], p[1], q[0], q[1], i); p = q; } }
  // sample a smooth curve through points [x,y,r?]
  curve(pts, n = 200) { const out = [], m = pts.length - 1; for (let k = 0; k <= n; k++) { const f = k / n * m, i = Math.min(m - 1, f | 0), t = f - i, g = j => pts[clamp(j, 0, m)];
    const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); out.push(b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); } return out; }
  // thick shaded tube: fn(x, y, across -1..1, along px)
  tube(pts, fn, n = 260) { const c = this.curve(pts, n); let s = 0;
    for (let k = 0; k < c.length; k++) { const [x, y, r] = c[k], q = c[Math.min(k + 1, c.length - 1)], p = c[Math.max(0, k - 1)], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1; if (k) s += Math.hypot(x - p[0], y - p[1]);
      this.each(x - r, y - r, x + r + 1, y + r + 1, (a, b) => { const ex = a - x, ey = b - y; if (ex * ex + ey * ey <= r * r) { const al = (ex * dx + ey * dy) / L; if (al < 1.6) { const q = clamp((ex * dy - ey * dx) / L / r, -1, 1); this.cn = [dy / L * q, -dx / L * q, Math.sqrt(1 - q * q)]; fn(a, b, q, s + al, k / n); } } }); } this.cn = [0, 0, 1]; }
  // text rows -> pixels
  spr(x, y, rows, map, flip) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = map[flip ? r[r.length - 1 - i] : r[i]]; if (c !== undefined) typeof c === 'function' ? c(x + i, y + j) : this.put(x + i, y + j, c); } }); }
  text(x, y, s, i, sc = 1) { for (const ch of s.toUpperCase()) { const g = FONT[ch] || FONT[' ']; g.forEach((r, j) => { for (let k = 0; k < r.length; k++) if (r[k] === '#') this.rect(x + k * sc, y + j * sc, sc, sc, i); }); x += (g[0].length + 1) * sc; } return x; }
  textW(s) { return [...s.toUpperCase()].reduce((n, c) => n + (FONT[c] || FONT[' '])[0].length + 1, -1); }
  vtext(x, y, s, i, sc = 1) { for (const ch of s.toUpperCase()) { const g = FONT[ch] || FONT[' ']; this.text(x + Math.floor((3 - g[0].length) / 2) * sc, y, ch, i, sc); y += 6 * sc; } }
  // ---- recolouring what is already painted
  tint(x, y, col, a, key) { const i = this.get(x, y), c = hex(col), q = Math.round(a * 16) / 16; if (q <= 0) return; this.re(x, y, this.der(i, 't' + c + q, b => mix(b, c, q))); }
  // light: dithered bands that brighten what they touch. fn(u) flickers it.
  light(cx, cy, rx, ry, col, str, o = {}) { const c = hex(col), n = o.n || 6, fn = o.fn, id = 'L' + (this.lid = (this.lid || 0) + 1), pw = o.pow || 1.5, air = o.air ?? 26;
    this.each(cx - rx, cy - ry, cx + rx + 1, cy + ry + 1, (x, y) => { const d = Math.hypot((x - cx) / rx, (y - cy) / ry); if (d >= 1) return; let v = Math.pow(1 - d, pw); if (o.mask) v *= +o.mask(x, y);
      const l = Math.floor(v * n + bay(x, y)); if (l > 0) this.lit(x, y, id, c, l / n * str, fn, air); }); }
  lit(x, y, id, c, a, fn, air = 26) { a = Math.round(a * 32) / 32; const i = this.get(x, y);
    this.re(x, y, this.der(i, id + a, (b, u) => { const k = a * (fn ? fn(u) : 1), L = (b[0] * .3 + b[1] * .5 + b[2] * .2) / 255; return b.map((v, j) => { const q = c[j] / 255 * k; return Math.min(255, v + (255 - v) * q * (air / 60) + v * q * .4 * (1 - v / 300)); }); }, !!fn)); }
  // wash a translucent moving pattern over existing pixels. phase in 0..1, k cycles/loop
  wash(x, y, id, col, ph, k, a, shape, n = 24) { const i = this.get(x, y); if (!i) return; const q = Math.floor(mod(ph, 1) * n), c = hex(col); a = Math.round(a * 10) / 10; if (a <= 0) return;
    this.re(x, y, this.der(i, id + q + '/' + a, (b, u) => mix(b, c, clamp(a * shape(mod(q / n - u * k, 1)))), true)); }
  // a small thing travelling along a path, lighting each pixel as it passes
  trail(pts, id, col, k, ph, a = 1, n = 48, per = 60, tail = .06, size = 1) { pts.forEach((p, s) => { for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) this.wash(p[0] + i, p[1] + j, id, col, s / per + ph, k, a, d => { d = d > .5 ? d - 1 : d; return d <= 0 ? clamp(1 + d / tail) : clamp(1 - d / .02); }, n); }); }
  snow(id, count, o = {}) { for (let i = 0; i < count; i++) { let x = hash(i, 71) * W, w = hash(i, 72) * TAU, big = hash(i, 73) > (o.big ?? .8), pts = []; const v = .8 + hash(i, 74) * .5;
    for (let y = o.y0 || 0; y < (o.y1 || H); y += 1) { x += Math.sin(y / 17 + w) * .35 + (o.wind || .12); const X = mod(x, W); if (!o.mask || o.mask(X, y)) pts.push([X, y]); else pts.push([-9, -9]); }
    this.trail(pts, id + (big ? 'b' : ''), o.col || '#f2f7ff', o.k || 6, hash(i, 75), big ? 1 : .7, 32, 64 * v | 0, .03, big ? 2 : 1); } }
  rain(id, o = {}) { const sl = o.slant ?? .22, P = o.per || 64; const col = o.col || '#bfe0ee'; const lanes = o.gap || 3;
    this.each(0, o.y0 || 0, W, o.y1 || H, (x, y) => { const c = Math.floor(x + y * sl), h = hash(c, 5); if (c % lanes || (o.mask && !o.mask(x, y))) return; this.wash(x, y, id, col, y / P / (.8 + h * .5) + h * 7, o.k || 26, (o.a || .5) * (.5 + hash(c, 9) * .5), d => d > .84 ? (d - .84) / .16 : 0, 32); }); }
  stars(count, y1, ok, o = {}) { for (let i = 0; i < count; i++) { const x = hash(i, 31) * W | 0, y = Math.pow(hash(i, 32), o.pow || 1.3) * y1 | 0; if (ok && !ok(x, y)) continue; const m = hash(i, 33), c = o.cols ? o.cols[i % o.cols.length] : m > .7 ? '#ffe9c9' : '#dff0ff', a = .35 + m * .65;
    const tw = d => .55 + .45 * Math.cos(d * TAU); this.wash(x, y, 'st' + c, c, hash(i, 34), 3 + (i % 3) * 2, a, tw, 8);
    if (m > .955) for (const [a1, b1] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) this.wash(x + a1, y + b1, 'st' + c, c, hash(i, 34), 3 + (i % 3) * 2, .4, tw, 8); } }
  // water that mirrors what is above row s
  mirror(s, y1, o) { const col = hex(o.col), src = this.idx.slice(), n = o.n || 12, k = o.k || 6, hi = o.hi && hex(o.hi);
    const S = typeof s === 'function' ? s : () => s; this.each(0, 0, W, y1, (x, y) => { const s = S(x); if (y < s || (o.mask && !o.mask(x, y))) return; const d = y - s, D = d / (y1 - s), wob = Math.round((noise(x / 26, y / 1.7 + 40) - .5) * (o.wob || 5) * (1 + D * 2));
      const sx = clamp(x + wob, 0, W - 1), sy = clamp(Math.floor(s - 1 - d * (o.sq || 1)), 0, H - 1), i = src[sy * W + sx]; if (o.only && !o.only(sx, sy)) return;
      const ph = Math.floor(mod(fbm(x / (30 + D * 40) + y * .02, (y + 30) / (1.5 + D * 4)) * 3.2 + Math.sqrt(d + 1) * .5, 1) * n), a = Math.round(clamp((o.a ?? .45) + D * (o.da ?? .25)) * 12) / 12;
      this.re(x, y, this.der(i, 'm' + (o.id || '') + ph + '/' + a, (b, u) => { const w = Math.cos((ph / n - u * k) * TAU); let r = mix(b, col, clamp(a - w * (o.amp ?? .14))); if (hi && w > .72) r = mix(r, hi, (w - .72) / .28 * (o.ha ?? .3)); return r; }, true)); }); }
  // ---- lighting: one pass over the finished paint
  snap() { return this.now; } // everything painted after this moment can be picked out with since()
  since(before) { const m = new Uint8Array(W * H); for (let i = 0; i < m.length; i++) m[i] = this.when[i] > before ? 1 : 0; return m; }
  glow(...a) { for (const i of a.flat(9)) this.em.add(i); }
  face(x0, y0, x1, y1, n, ok) { const L = Math.hypot(...n); this.each(x0, y0, x1, y1, (x, y) => { if (ok && !ok(x, y)) return; const k = y * W + x; this.nx[k] = n[0] / L; this.ny[k] = n[1] / L; this.nz[k] = n[2] / L; }); }
  // round off a painted shape so its edges turn away from the viewer
  form(m, R = 6, keep = .35) { const D = new Float32Array(W * H); for (let i = 0; i < D.length; i++) D[i] = m[i] ? 99 : 0; const rel = (i, j, c) => { if (D[j] + c < D[i]) D[i] = D[j] + c; };
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (D[i]) { rel(i, i - 1, 1); rel(i, i - W, 1); rel(i, i - W - 1, 1.4); rel(i, i - W + 1, 1.4); } }
    for (let y = H - 2; y; y--) for (let x = W - 2; x; x--) { const i = y * W + x; if (D[i]) { rel(i, i + 1, 1); rel(i, i + W, 1); rel(i, i + W + 1, 1.4); rel(i, i + W - 1, 1.4); } }
    const h = i => { const t = 1 - Math.min(D[i] || 0, R) / R; return Math.sqrt(1 - t * t) * R; };
    this.each(1, 1, W - 1, H - 1, (x, y) => { const i = y * W + x; if (!m[i]) return; let gx = h(i - 1) - h(i + 1), gy = h(i - W) - h(i + W); const e = clamp(1 - D[i] / R), a = gx * .6 * (1 - keep) + this.nx[i] * keep * 1.4, b = gy * .6 * (1 - keep) + this.ny[i] * keep * 1.4, c = .35 + (1 - e) * .8, L = Math.hypot(a, b, c); this.nx[i] = a / L; this.ny[i] = b / L; this.nz[i] = c / L; }); return m; }
  // a shape's shadow, thrown along the ground from its feet. Only the main light respects it
  cast(m, foot, kx, ky, a = 1, ok, len = 200) { const F = typeof foot === 'function' ? foot : () => foot; this.each(0, 0, W, H, (x, y) => { const f = F(x), h = (y - f) / ky; if (h < 0 || h > len) return; const X = Math.round(x - h * kx), Y = Math.round(f - h), k = y * W + x; if (X < 0 || Y < 0 || X >= W || Y >= H || !m[Y * W + X] || m[k] || (ok && !ok(x, y))) return; this.dark[k] = Math.max(this.dark[k], a * (1 - h / len * .6)); }); }
  relight(o) { const amb = o.amb, up = o.sky || amb, st = o.lights.filter(l => !l.fn), fl = o.lights.filter(l => l.fn), Q = o.q || .06, lift = o.lift ? hex(o.lift) : [0, 0, 0], ls = o.ls ?? .3, id = 'R' + (this.rid = (this.rid || 0) + 1), all = [...st, ...fl]; for (const l of all) l.C = hex(l.c).map(v => v / 255);
    const amount = (l, x, y, k) => { const n = [this.nx[k], this.ny[k], this.nz[k]], w = l.wrap ?? .3; let v, a = 1; if (l.field) { v = l.field(x, y, k, n) * l.s; return l.key ? v * (1 - this.dark[k]) : v; } if (l.dir) { const D = l.dir, L = Math.hypot(...D); v = (n[0] * D[0] + n[1] * D[1] + n[2] * D[2]) / L; } else { const dx = l.x - x, dy = l.y - y, d = Math.hypot(dx / l.r, dy / (l.ry || l.r)); if (d >= 1) return 0; a = Math.pow(1 - d, l.pow || 1.4); const z = typeof l.z === 'function' ? l.z(x, y) : l.z ?? 24, L = Math.hypot(dx, dy, z); v = (n[0] * dx + n[1] * dy + n[2] * z) / L; }
      v = clamp((v + w) / (1 + w)) * a * l.s; if (v <= 0) return 0; if (l.mask) v *= +l.mask(x, y); if (l.key) v *= 1 - this.dark[k]; if (v > .01 && l.occ && !l.occ[k]) { const dx = l.x - x, dy = l.y - y, L = Math.hypot(dx, dy); let h = 0; for (let t = 2; t < L - 2; t += 2) { const X = Math.round(x + dx / L * t), Y = Math.round(y + dy / L * t); if (X >= 0 && Y >= 0 && X < W && Y < H && l.occ[Y * W + X]) h++; } v *= 1 - Math.min(1, h / (l.soft || 5)) * (l.block ?? .85); } return v; };
    this.each(0, 0, W, H, (x, y) => { const k = y * W + x, i = this.idx[k]; if (!i || this.em.has(i) || (o.skip && o.skip(x, y))) return; const h = (1 - this.ny[k]) / 2, f = (o.focus ? o.focus(x, y) : 1) * (1 - this.dark[k] * (o.shade || 0)), M = [0, 1, 2].map(j => (amb[j] + (up[j] - amb[j]) * h) * f), B = bay(x, y);
      for (const l of st) { const v = amount(l, x, y, k); if (v) for (let j = 0; j < 3; j++) M[j] += l.C[j] * v; }
      const q = M.map(v => Math.floor(v / Q + B) * Q), F = fl.map(l => Math.floor(amount(l, x, y, k) * 10 + B)); const hz = o.haze ? Math.floor(clamp(o.haze(x, y)) * 12 + B) / 12 : 0, hc = o.hazeC && hex(o.hazeC);
      this.re(x, y, this.der(i, id + q.map(v => Math.round(v / Q)) + '/' + F + '/' + hz, (b, u) => { let m = q; if (fl.length) { m = [...q]; fl.forEach((l, n) => { if (F[n]) { const e = F[n] / 10 * l.fn(u); m[0] += l.C[0] * e; m[1] += l.C[1] * e; m[2] += l.C[2] * e; } }); }
        let out = [b[0] * m[0], b[1] * m[1], b[2] * m[2]]; const Y = clamp((out[0] * .3 + out[1] * .55 + out[2] * .15) / 255), s = (1 - Y) * (1 - Y) * ls; out = out.map((v, j) => { v += lift[j] * s; return v > 175 ? 175 + 80 * (1 - Math.exp((175 - v) / 80)) : v; }); if (out[2] < 0) out[2] = 0; return hz ? mix(out, hc, hz) : out; }, F.some(v => v))); }); }
  // a polygon as a mask, for light through windows and doors
  area(...ps) { const m = new Uint8Array(W * H); for (const p of ps) this.poly(p, (x, y) => { m[y * W + x] = 1; }); return m; }
  // light catching the edge of a shape that faces the source
  rim(m, dx, dy, col, a, o = {}) { const c = hex(col), w = o.w || 1, id = 'E' + (this.lid = (this.lid || 0) + 1); this.each(0, 0, W, H, (x, y) => { const k = y * W + x; if (!m[k] || (o.ok && !o.ok(x, y)) || this.em.has(this.idx[k])) return; for (let t = 1; t <= w; t++) { const X = Math.round(x + dx * t), Y = Math.round(y + dy * t); if (X < 0 || Y < 0 || X >= W || Y >= H) return; if (!m[Y * W + X]) { let v = a * (1 - (t - 1) / w * .6); if (o.fade) v *= clamp(o.fade(x, y)); v = Math.floor(v * 10 + bay(x, y) * .9) / 10; if (v > 0) this.re(x, y, this.der(this.idx[k], id + v, (b, u) => { const q = v * (o.fn ? o.fn(u) : 1); return b.map((z, j) => z + (c[j] - z) * q * (.35 + .65 * c[j] / 255)); }, !!o.fn)); return; } } }); }
  // ---- reusable shapes
  sky(cols, n, y1, fn) { const r = this.ramp(cols, n); this.each(0, 0, W, H, (x, y) => this.sh(x, y, r, clamp(y / y1 + (fn ? fn(x, y) : 0)))); return r; }
  cumulus(cx, by, w, h, r, seed, o = {}) { const balls = [], n = o.n || w / 3 | 0;
    for (let i = 0; i < n; i++) { const t = (i + hash(i, seed + 2)) / n * 2 - 1, hump = .45 + .55 * noise(t * 2.4 + 9, seed), e = Math.pow(1 - t * t, .55) * hump, lift = Math.pow(hash(i, seed + 1), .7), R = h * (.13 + hash(i, seed) * .15) * (1.35 - lift * .55); balls.push([cx + t * w / 2, by - lift * h * .8 * e - R * .3, R]); }
    const lx = o.lx ?? -.5, ly = o.ly ?? -.8;
    this.each(cx - w / 2 - h, by - h * 1.4, cx + w / 2 + h, by + h * .3, (x, y) => { let W1 = 0, nx = 0, ny = 0, m = 9, top = 0; for (const [bx, b, R] of balls) { const dx = (x - bx) / R, dy = (y - b) / R, d = dx * dx + dy * dy; if (d < 1) { const k = Math.pow(1 - d, 1.5) * (1 + (b - by) / h * -.2 + (y > b ? .25 : 0)); W1 += k; nx += dx * k; ny += dy * k; m = Math.min(m, d); } }
      if (!W1 || bay(x, y) < (y - by + h * .16) / (h * .4)) return; const q = (nx * lx + ny * ly) / W1; this.sh(x, y, r, clamp(.5 + q * .5 + (by - y) / h * .36 - .1 + (m > .72 ? q * .16 : 0) + (noise(x / 5, y / 4) - .5) * .1, .26), .8); }); }
  pine(x, y, h, r, o = {}) { for (let j = 0; j < h; j++) { const L = 7 + h / 18 | 0, w = (j % L) / L * h * .075 + j * (o.w || .2) + .5; for (let i = Math.ceil(-w); i <= w; i++) { if (hash(x + i, y + j) < .1 && Math.abs(i) > w - 2) continue; const e = i / (w + .1); let v = .35 + e * (o.lx ?? .35) - (j % L) / L * .25 + .12; this.sh(x + i, y - h + j, r, clamp(v), .7); if (o.snow && (j % L) < 2.2 - Math.abs(e) && hash(x + i, j) > .25) this.sh(x + i, y - h + j, o.snow, clamp(.6 + e * (o.lx ?? .35))); } } if (o.trunk) this.rect(x - 1, y, 2, 4, o.trunk); }
  palm(x, y, h, lean, r, sz = 16) { let tx = x, ty = y; for (let j = 0; j <= h; j++) { const t = j / h; tx = x + lean * t * t; ty = y - j; this.put(tx, ty, r[j % 4 ? 0 : 1]); if (h > 28) this.put(tx + 1, ty, r[1]); if (h > 60 && t < .6) this.put(tx - 1, ty, r[0]); }
    for (let f = 0; f < 9; f++) { const a = -Math.PI + f / 8 * Math.PI + (hash(f, x) - .5) * .25, L = sz * (.8 + hash(f, x + 1) * .35); for (let k = 0; k < L; k++) { const t = k / L, px = tx + Math.cos(a) * k, py = ty + Math.sin(a) * k * .75 + t * t * L * .75, dr = Math.sin(t * Math.PI) * sz * .22; for (let d = 0; d <= dr; d++) if ((k + d) % 3 || d < 2) this.put(px, py + d, r[d < 1 ? 1 : 0]); } } }
  // ---- output
  frame(u, out) { const p = this.pal; for (const [i, f] of this.dyn) p[i] = f(u); const id = this.idx; for (let i = 0, j = 0; i < id.length; i++, j += 4) { const c = p[id[i]]; out[j] = c[0]; out[j + 1] = c[1]; out[j + 2] = c[2]; out[j + 3] = 255; } return out; }
}
const FONT = {};
('A.#.,#.#,###,#.#,#.#|B##.,#.#,##.,#.#,##.|C.##,#..,#..,#..,.##|D##.,#.#,#.#,#.#,##.|E###,#..,##.,#..,###|F###,#..,##.,#..,#..|G.##,#..,#.#,#.#,.##|H#.#,#.#,###,#.#,#.#|I#,#,#,#,#|J..#,..#,..#,#.#,.#.|K#.#,#.#,##.,#.#,#.#|L#..,#..,#..,#..,###|M#...#,##.##,#.#.#,#...#,#...#|N#..#,##.#,#.##,#..#,#..#|O.#.,#.#,#.#,#.#,.#.|P##.,#.#,##.,#..,#..|Q.#.,#.#,#.#,.#.,..#|R##.,#.#,##.,#.#,#.#|S.##,#..,.#.,..#,##.|T###,.#.,.#.,.#.,.#.|U#.#,#.#,#.#,#.#,###|V#.#,#.#,#.#,#.#,.#.|W#...#,#...#,#.#.#,##.##,#...#|X#.#,#.#,.#.,#.#,#.#|Y#.#,#.#,.#.,.#.,.#.|Z###,..#,.#.,#..,###|0###,#.#,#.#,#.#,###|1.#,##,.#,.#,.#|2##.,..#,.#.,#..,###|3##.,..#,.#.,..#,##.|4#.#,#.#,###,..#,..#|5###,#..,##.,..#,##.|6.##,#..,##.,#.#,.#.|7###,..#,.#.,.#.,.#.|8###,#.#,###,#.#,###|9###,#.#,###,..#,##.|:.,#,.,#,.|..,.,.,.,#|!#,#,#,.,#|\'#,#,.,.,.|-...,...,##.,...,...| ..,..,..,..,..|/..#,..#,.#.,#..,#..|&.#.,#.#,.#.,#.#,.##|>#..,.#.,..#,.#.,#..').split('|').forEach(s => { FONT[s[0]] = s.slice(1).split(',').map(r => r); });
const scenes = [];
globalThis.PX = { W, H, LOOP, TAU, Scene, scenes, clamp, hex, mix, hash, noise, fbm, bay, step, mod, sm, cell,
  scene(meta, paint) { scenes.push({ ...meta, build() { const g = new Scene(); paint(g); return g; } }); } };
})();
