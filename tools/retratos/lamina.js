// node lam.js out.png id1 id2 …  → lámina a 2 columnas (4 procesos en paralelo)   ESC=1 para tamaño real; DEST=dir guarda webp
const { chromium } = require('playwright'), fs = require('fs'), { execFileSync } = require('child_process'); const D = __dirname + '/', S = (process.env.TRABAJO || '.') + '/';
const [out, ...ids] = process.argv.slice(2); const N = +(process.env.NP || 4);
(async () => { const b = await chromium.launch(), cola = [...ids], res = {}; const t0 = Date.now();
  const u = (f) => 'data:image/jpeg;base64,' + fs.readFileSync(S + 'base/' + f + '.jpg').toString('base64');
  await Promise.all(Array.from({ length: Math.min(N, ids.length) }, async () => { const cx = await b.newContext(), p = await cx.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => console.log(m.text())); await p.setContent('<body></body>'); for (const f of ['cabeza', 'motor', 'pelo', 'piezas', 'extras', 'elenco', 'bestiario']) await p.addScriptTag({ path: D + f + '.js' });
    while (cola.length) { const id = cola.shift(); try { const r = await p.evaluate(async ([id, src, own]) => { const i = new Image(); i.src = src; await i.decode(); const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 600; if (own) RETRATO(id, cv, { ['p_' + ELENCO[id].lugar]: i }); else ESTAMPA(i, cv); return cv.toDataURL('image/webp', .7); }, await (async () => { const lug = await p.evaluate((id) => ELENCO[id] && ELENCO[id].lugar, id); return [id, u(lug ? 'p_' + lug : 'c_' + id), !!lug]; })()); res[id] = Buffer.from(r.split(',')[1], 'base64'); } catch (e) { console.log('FALLO', id, e.message.slice(0, 300)); } } }));
  await b.close(); let tot = 0; const dir = process.env.DEST || S + 'webp/'; fs.mkdirSync(dir, { recursive: true }); for (const k in res) { fs.writeFileSync(dir + '/' + k + '.webp', res[k]); tot += res[k].length; } console.log(Object.keys(res).length, 'retratos', (tot / 1024 | 0) + ' KB', (Date.now() - t0) / 1000 + ' s');
  if (out !== '-') execFileSync('python3', ['-c', `
import sys
from PIL import Image
d,o,c,k=sys.argv[1],sys.argv[2],int(sys.argv[3]),float(sys.argv[4]);I=[Image.open(d+'/'+i+'.webp').convert('RGB') for i in sys.argv[5:]]
w,h=int(1080*k),int(600*k);b=Image.new('RGB',(w*c,h*((len(I)+c-1)//c)));[b.paste(i.resize((w,h),Image.LANCZOS),(n%c*w,n//c*h)) for n,i in enumerate(I)];b.save(o)`, dir, out, process.env.COL || '2', process.env.ESC || '1', ...ids.filter((i) => res[i])]);
})();
