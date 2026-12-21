# Une los sellos (PNG con transparencia + info.json) en un atlas webp y escribe el manifiesto js/sellos.js
# uso: python3 empaqueta.py DIR_PNG RAIZ_WWW
import json, sys
import numpy as np
from PIL import Image
D, W = sys.argv[1].rstrip('/') + '/', sys.argv[2].rstrip('/') + '/'
I = json.load(open(D + 'info.json'))
HERO = set('minastirith baraddur orthanc minasmorgul argonath edoras hornburg imladris carasgaladhon bagend esgaroth dolamroth mithlond morannon cirithungol amonsul moria gondolin armenelos osgiliath umbar orodruin erebor thangorodrim caradhras'.split())
def ancho(i, r):
    if i in ('orodruin', 'erebor', 'thangorodrim'): return 400
    if i in HERO: return 350
    if i.startswith('monte'): return 236
    if i.startswith('colina'): return 190
    if i.startswith(('arbol', 'oscuro_a', 'mallorn', 'pino', 'seco', 'sauce', 'palmera')): return round(118 * r['w'] / r['h'])
    if i.startswith(('mata', 'roca')): return 64
    if i in ('caminante', 'troll', 'faro'): return round(150 * r['w'] / r['h'])
    if i.startswith(('caballo', 'jinete', 'nazgul', 'ciervo', 'lobo', 'oveja', 'aguila')): return 160
    if i.startswith(('nave', 'corsario', 'serpiente', 'ballena', 'kraken')): return 270
    return 250
L = []
for i, r in I.items():
    p = Image.open(D + i + '.png').convert('RGBA'); w = min(p.width, ancho(i, r)); h = max(1, round(p.height * w / p.width))
    a = np.asarray(p, np.float32); a = np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3]])  # premultiplicado al reducir
    ch = [np.asarray(Image.fromarray(a[..., k]).resize((w, h), Image.LANCZOS)) for k in range(4)]; al = np.clip(ch[3], 0, 255)
    rgb = np.dstack(ch[:3]) * 255 / np.maximum(al, 1)[..., None]
    g = rgb @ np.array([.3, .59, .11], np.float32); sep = np.dstack([g * 1.10 + 8, g * .98 + 3, g * .78])   # pátina sepia
    rgb = np.clip(rgb * .80 + sep * .20, 0, 255)
    if i.startswith('colina'): rgb = rgb * np.array([.60, .60, .60]) + np.array([200, 184, 140]) * .36
    L.append((i, Image.fromarray(np.dstack([rgb, al]).astype(np.uint8), 'RGBA'), r['ax'] / r['w'], r['ay'] / r['h']))
L.sort(key=lambda q: -q[1].height); AW = 2048; x = y = fila = 0; M = {}; P = []
# estantes con relleno: coloca cada sello en el primer estante donde quepa
S = []
for i, p, ax, ay in L:
    for s in S:
        if s[1] + p.width + 3 <= AW and p.height <= s[2]: break
    else:
        s = [y, 0, p.height]; S.append(s); y += p.height + 3
    P.append((p, s[1], s[0])); M[i] = [s[1], s[0], p.width, p.height, round(ax, 3), round(ay, 3)]; s[1] += p.width + 3
A = Image.new('RGBA', (AW, y)); [A.paste(p, (a, b)) for p, a, b in P]
A.save(W + 'img/sellos.webp', quality=70, alpha_quality=70, method=6)
open(W + 'js/sellos.js', 'w').write("'use strict';\n// Generado por tools/sellos/empaqueta.py: recorte [x, y, ancho, alto, ancla x, ancla y] de cada sello en img/sellos.webp\nconst SELLOS_M = " + json.dumps(M, separators=(',', ':')) + ';\n')
import os; print(A.size, os.path.getsize(W + 'img/sellos.webp') // 1024, 'KB', len(M))
