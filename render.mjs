// MacBook: node render.mjs wallpapers 6 --crop=2560x1664
// 16:9:    node render.mjs wallpapers/wide 6 --crop=2560x1440 --wide=1
// node render.mjs <out-dir> [scale=6] [scene ids...] [--t=0.3] [--crop=2560x1664]
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
await import('./engine.js'); await import('./wide.js');
for (const f of fs.readdirSync(path.join(here, 'scenes')).sort()) if (f.endsWith('.js')) await import('./scenes/' + f);
const { W, H, scenes, WIDE } = globalThis.PX;
const flags = Object.fromEntries(process.argv.filter(a => a.startsWith('--')).map(a => a.slice(2).split('=')));
const [out, scale = '6', ...ids] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const S = +scale, [cw, ch] = (flags.crop || `${W * S}x${H * S}`).split('x').map(Number);
const table = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
const crc = b => { let c = ~0; for (const v of b) c = table[(c ^ v) & 255] ^ c >>> 8; return ~c >>> 0; };
const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), r = Buffer.alloc(b.length + 8); r.writeUInt32BE(d.length); b.copy(r, 4); r.writeUInt32BE(crc(b), b.length + 4); return r; };
fs.mkdirSync(out, { recursive: true });
for (const s of scenes) {
  if (ids.length && !ids.includes(s.id)) continue;
  const t0 = performance.now(), g = s.build(), px = g.frame(+(flags.t ?? s.still ?? .3), new Uint8ClampedArray(W * H * 4));
  const ox = (W * S - cw) >> 1, oy = flags.wide ? 2 + (WIDE[s.id] ?? 112) : (H * S - ch) >> 1, raw = Buffer.alloc((cw * 3 + 1) * ch);
  for (let y = 0; y < ch; y++) for (let x = 0, r = y * (cw * 3 + 1) + 1, sy = ((y + oy) / S | 0) * W; x < cw; x++) { const j = (sy + ((x + ox) / S | 0)) * 4; raw[r++] = px[j]; raw[r++] = px[j + 1]; raw[r++] = px[j + 2]; }
  const hd = Buffer.alloc(13); hd.writeUInt32BE(cw, 0); hd.writeUInt32BE(ch, 4); hd[8] = 8; hd[9] = 2;
  const n = String(scenes.indexOf(s) + 1).padStart(2, '0'), file = path.join(out, `${n}-${s.id}.png`);
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
  console.log(file, `${cw}x${ch}`, g.pal.length + ' colours', g.dyn.length + ' cycling', Math.round(performance.now() - t0) + 'ms');
}
