# Recorta la cabeza de cada retrato y arma la hoja de medallones (img/caras.webp + js/caras.js)
# uso: python3 medallones.py cab.json RAIZ_WWW     cab.json: {id: [cx, cy, escala, esCriatura]}
import json, sys, os, glob
from PIL import Image
C = json.load(open(sys.argv[1])); W = sys.argv[2].rstrip('/') + '/'
M = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'recortes.json')))
T, N = 76, 12; ids = sorted(os.path.basename(f)[:-5] for f in glob.glob(W + 'img/retratos/*.webp'))
A = Image.new('RGB', (T * N, T * ((len(ids) + N - 1) // N)))
for n, i in enumerate(ids):
    cx, cy, s, cr = C.get(i, [540, 262, 168, 1])
    x, y, h = M.get(i, [cx, cy - .02 * s, 1.12 * s if not cr else 250])
    p = Image.open(W + 'img/retratos/' + i + '.webp').convert('RGB'); h = min(h, y, 600 - y) if i not in M else h
    A.paste(p.crop((round(x - h), round(y - h), round(x + h), round(y + h))).resize((T, T), Image.LANCZOS), (n % N * T, n // N * T))
A.save(W + 'img/caras.webp', quality=78, method=6)
open(W + 'js/caras.js', 'w').write("'use strict';\n// Generado por tools/retratos/medallones.py: orden de las cabezas en img/caras.webp\nconst CARAS = { t: %d, n: %d, ids: %s };\n" % (T, N, json.dumps(ids, separators=(',', ':'))))
print(A.size, os.path.getsize(W + 'img/caras.webp') // 1024, 'KB')
