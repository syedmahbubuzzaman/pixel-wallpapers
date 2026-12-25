// node build.mjs: fills the gallery's scene list and writes one self-contained moving page per scene to live/
import fs from 'node:fs';
const files = fs.readdirSync('scenes').filter(f => f.endsWith('.js')).sort(), engine = fs.readFileSync('engine.js', 'utf8');
fs.writeFileSync('gallery.html', fs.readFileSync('gallery.html', 'utf8').replace(/<!--scenes-->(\n<script src="scenes.*)*/, '<!--scenes-->\n' + files.map(f => `<script src="scenes/${f}"></script>`).join('\n')));
fs.mkdirSync('live', { recursive: true });
for (const f of files) fs.writeFileSync('live/' + f.replace('.js', '.html'), `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${f.slice(3, -3)}</title><style>html,body{margin:0;height:100%;background:#000;overflow:hidden}canvas{display:block;width:100vw;height:100vh;object-fit:cover;image-rendering:pixelated}</style></head><body><canvas width="427" height="278"></canvas><script>
${engine}
${fs.readFileSync('scenes/' + f, 'utf8')}
{ const { W, H, LOOP } = PX, c = document.querySelector('canvas').getContext('2d'), im = c.createImageData(W, H), g = PX.scenes[0].build(); let last = -99;
const tick = n => { if (n - last > 40) { last = n; g.frame(n / 1000 / LOOP % 1, im.data); c.putImageData(im, 0, 0); } requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
</script></body></html>`);
console.log(files.length, 'scenes');
