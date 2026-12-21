// Dibuja a pluma una escena esculpida: tramas que siguen la forma, contornos trazados y pelo mechón a mechón.
(function (G) {
  const { cabeza, smin, smax, len, ell, cap, gauss, sm01 } = G.CAB;
  const W = 1080, H = 600, RB = G.RB || .6667, BW = Math.round(W * RB), BH = Math.round(H * RB);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
  const rng = (s) => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const h3 = (a, b, c) => { let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 2147483647 - 57); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const noise = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let a = x - X, b = y - Y, c = z - Z; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c); const L = lerp; return L(L(L(h3(X, Y, Z), h3(X + 1, Y, Z), a), L(h3(X, Y + 1, Z), h3(X + 1, Y + 1, Z), a), b), L(L(h3(X, Y, Z + 1), h3(X + 1, Y, Z + 1), a), L(h3(X, Y + 1, Z + 1), h3(X + 1, Y + 1, Z + 1), a), b), c); };
  const hex = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const mixc = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const css = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a ?? 1})`;
  const lumc = (c) => (.3 * c[0] + .59 * c[1] + .11 * c[2]) / 255;
  const INK = [38, 26, 17], PAPER = [243, 234, 212];
  const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // rotación: guiñada, cabeceo y alabeo; matriz local→mundo
  const rot = (y, p, r) => { const cy = Math.cos(y), sy = Math.sin(y), cp = Math.cos(p), sp = Math.sin(p), cr = Math.cos(r), sr = Math.sin(r);
    const Ry = [cy, 0, sy, 0, 1, 0, -sy, 0, cy], Rx = [1, 0, 0, 0, cp, sp, 0, -sp, cp], Rz = [cr, -sr, 0, sr, cr, 0, 0, 0, 1];
    const mul = (a, b) => { const o = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]); return o; };
    return mul(Rz, mul(Ry, Rx)); };
  const ap = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  const apT = (M, v) => [M[0] * v[0] + M[3] * v[1] + M[6] * v[2], M[1] * v[0] + M[4] * v[1] + M[7] * v[2], M[2] * v[0] + M[5] * v[1] + M[8] * v[2]];
  const MAT = { PIEL: 0, OJO: 1, MANTO: 2, TUNICA: 3, METAL: 4, GORRO: 5, METAL2: 6, ITEM: 7, ITEM2: 8, FORRO: 9 };
  const PIV = [0, -.78, -.18];

  function escena(E) {
    if (E.mundo) { const I = [1, 0, 0, 0, 1, 0, 0, 0, 1], id = (v) => v, w = E.mundo(rng(E.seed || 1)), f = (x, y, z) => { const d = w.d(x, y, z); f.m = w.m; return d; }; return { E, R: rng(E.seed || 1), hd: { P: { boca: 1, sonrisa: 0, edad: 0 }, d: f }, Mh: I, Mb: I, toL: (x, y, z) => [x, y, z], toW: id, f, fPelo: f, gorros: [], items: [], yaw: E.yaw || .5 }; }
    const R = rng(E.seed || 1), hd = cabeza(E.cara || {}), po = E.pose || {}, yaw = po.y ?? .55, Mh = rot(yaw, po.p || 0, po.r || 0), Mb = rot(yaw * (po.cuerpo ?? .45), 0, 0);
    const toL = (x, y, z) => { const v = apT(Mh, [x - PIV[0], y - PIV[1], z - PIV[2]]); v[0] += PIV[0]; v[1] += PIV[1]; v[2] += PIV[2]; return v; };
    const toW = (v) => { const q = ap(Mh, [v[0] - PIV[0], v[1] - PIV[1], v[2] - PIV[2]]); return [q[0] + PIV[0], q[1] + PIV[1], q[2] + PIV[2]]; };
    const ropa = E.ropa || {}, an = (ropa.ancho || 1), nk = (E.cara && E.cara.cuello || 1), nA = toW([0, -.72, -.2]), nB = ap(Mb, [0, -1.95, -.36]);
    const gorros = E.gorros ? E.gorros.map((g) => G.PIEZAS.gorro[g.t](g, hd)) : [], sg = yaw >= 0 ? -1 : 1, items = (E.items || []).flatMap((g) => G.PIEZAS.item[g.t](Object.assign({ s: sg }, g, { x: g.x ?? sg * (g.dx || 1.9) })));
    const cloak = ropa.manto !== 0, open = ropa.abre ?? .34, fold = ropa.pliegue ?? 1;
    let mat = 0;
    const torso = (x, y, z) => { const ax = Math.abs(x); let d = cap(ax, y, z, 0, -2.0, -.28, 1.0 * an, -2.08, -.28, .42, .37); d = smin(d, ell(x, y + 3.0, z + .1, 1.02 * an, 1.15, .62), .35); d = smin(d, cap(ax, y, z, .12, -1.3, -.42, .72 * an, -1.8, -.32, .24, .24), .3); if (ropa.pecho) d = smin(d, ell(ax - .36, y + 2.75, z - .36, .34, .36, .3), .2); return d; };
    const cuerpo = (x, y, z) => {
      const b = apT(Mb, [x, y, z]), bx = b[0], by = b[1], bz = b[2]; if (by > -.9) return 9;
      const t = torso(bx, by, bz); if (t > .9) return t - .4;
      let d = t, m = MAT.TUNICA; if (E.desnudo) { mat = 0; return (E.corteza ? .05 * E.corteza * (.45 - Math.abs(Math.sin(bx * 15 + by * 2 + 6 * noise(bx * 2, by * 1.3, bz * 2)))) : 0) + smin(t, cap(Math.abs(bx), by, bz, .1, -1.72, .1, .62 * an, -1.62, -.02, .05, .05), .06); } const ang = Math.atan2(bx, bz + .55);
      // túnica con pliegues suaves y escote
      d = t - .03 - .022 * fold * Math.sin(ang * 13 + 3 * noise(bx * 1.6, by * .8, 7)) * sm01(-1.7, -2.6, by);
      const nr = Math.hypot(bx, (bz + .33)) , esc = -1.62 - (ropa.escote ?? .1) * sm01(-.1, .5, bz) + .1 * Math.abs(bx); d = smax(d, by - esc, .04);
      if (ropa.cuello === 'alto') { const ring = Math.max(Math.abs(nr - .47 * nk - .02 * Math.sin(ang * 5)) - .03, Math.abs(by + 1.52 + .12 * sm01(0, .5, bz)) - .2); if (ring < d) d = ring; }
      if (ropa.cuello === 'camisa') { const cz = by + 1.60 + .16 * sm01(0, .5, bz) + .12 * Math.abs(bx), q = nr - .5 * nk - .16 * (1.62 + by + .15 * bz), ring = smax(Math.abs(q) - .028, Math.abs(cz) - .13, .02), gap = .045 - Math.abs(bx) + .3 * (by + 1.72); const c2 = Math.max(ring, bz > 0 ? Math.min(.2, gap) : -1); if (c2 < d) { d = c2; m = MAT.FORRO; } }
      if (ropa.armadura) { // gola y hombreras de láminas
        const g = Math.max(Math.abs(nr - .5 * nk - .1 * sm01(-1.45, -1.8, by)) - .035, Math.abs(by + 1.58 + .13 * sm01(0, .5, bz)) - .17); if (g < d) { d = g; m = MAT.METAL; }
        const pt = t - .06 - .05 * gauss(bx, .05) * sm01(-1.9, -2.2, by); const pe = smax(pt, by + 1.86 + .1 * Math.cos(bx * 3), .03); if (pe < d) { d = pe; m = MAT.METAL; }
        const ax = Math.abs(bx) - 1.13 * an, py = by + 1.93; for (let q = 2; q >= 0; q--) { const e = smax(ell(ax - .07 * q, py + .2 * q, bz + .28, .50 - .03 * q, .38, .52), -(py + .2 * q + .02 - .12 * ax), .02); if (e < d) { d = e; m = q % 2 && ropa.armadura === 2 ? MAT.METAL2 : MAT.METAL; } }
      }
      if (cloak) {
        const w = noise(bx * 1.3, by * .5, 3), rad = Math.hypot(bx * .9, bz - .2), fd = Math.sin(ang * 9 * (1 + .25 * w) + 5 * w + by * .6) * .055 + Math.sin(ang * 21 + 6 * w) * .022;
        let c = t - .13 - fold * fd * sm01(-1.55, -2.3, by - .1 * Math.abs(bx)); c = smax(c, by + 1.66 - .12 * Math.abs(bx), .06);
        const op = open + .33 * Math.max(0, -1.75 - by) - .06 * w; c = smax(c, bz > -.3 ? (op - Math.abs(bx + .02)) * .8 : -1, .05); // abertura
        if (c < d) { d = c; m = ropa.ribete && bz > -.3 && Math.abs(bx + .02) - op < .115 && by < -1.88 ? (Math.abs(Math.abs(bx + .02) - op - .06) < .016 ? MAT.MANTO : MAT.METAL2) : MAT.MANTO; }
        // capucha caída o cuello vuelto alrededor de la nuca
        if (ropa.capucha !== 0) { const rr = .62 + .05 * Math.sin(ang * 4 + 1) + .1 * Math.abs(bx), yy = by + 1.58 + .42 * sm01(-.35, .75, bz) + .03 * Math.sin(ang * 7), tub = .15 + .05 * sm01(.2, -.8, bz) + .022 * Math.sin(ang * 11 + by * 9); let c2 = (Math.hypot(nr - rr, yy) - tub) * .85; c2 = smax(c2, bz > 0 ? .12 - Math.abs(bx) : -1, .05); if (c2 < d + .03) { d = smin(c2, d, .05); m = MAT.MANTO; } }
      }
      if (ropa.broche) { const z0 = .46, e = ell(bx - .0, by + 1.83, bz - .33, .13, .1, .09); if (e < d) { d = e; m = MAT.METAL2; } }
      if (G.PIEZAS.ropaExtra && ropa.extra) { const r = G.PIEZAS.ropaExtra(ropa, bx, by, bz, t, d, m); d = r[0]; m = r[1]; }
      mat = m; return d;
    };
    const f = (x, y, z) => {
      const v = toL(x, y, z); let d = hd.d(v[0], v[1], v[2]), m = hd.mat; const nd = cap(x, y, z, nA[0], nA[1], nA[2], nB[0], nB[1], nB[2], .355 * nk, .42 * nk);
      if (nd < .5) { let q = nd; if (!E.fem) q = smin(q, ell(v[0], v[1] + 1.28, v[2] - .12, .06, .1, .09), .1); // nuez y esternocleidomastoideo
        const b = apT(Mb, [x, y, z]); q = smin(q, cap(Math.abs(b[0]), b[1], b[2], .42, -.85, -.25, .1, -1.72, .06, .07, .05) , .12); if (m === 0 || q < d) { d = smin(d, q, .14); if (q < d + .001 && m === 1) m = 0; } }
      for (const g of gorros) { const e = g.d(v[0], v[1], v[2]); if (e < d) { d = e; m = g.mat; } }
      if (E.corteza && m === 0 && d < .3) { const a = Math.atan2(v[0], v[2] + .2), q = noise(v[0] * 3, v[1] * 1.4, v[2] * 3), k = Math.sin(a * 26 + 7 * q + v[1] * 1.5); d += .05 * E.corteza * (.45 - Math.abs(k)) * (gauss(Math.abs(v[0]) - .31, .2) * gauss(v[1], .17) > .4 && v[2] > .4 ? .15 : 1) + .03 * E.corteza * Math.max(0, Math.sin(v[1] * 9 + 6 * q)); }
      const c = cuerpo(x, y, z); if (c < d) { d = c; m = mat; }
      for (const g of items) { const e = g.d(x, y, z); if (e < d) { d = e; m = g.mat; } }
      f.m = m; return d;
    };
    // sin tocados: para que el pelo cuelgue por debajo de sombreros y yelmos
    const fPelo = (x, y, z) => { const v = toL(x, y, z); return Math.min(hd.d(v[0], v[1], v[2]), cap(x, y, z, nA[0], nA[1], nA[2], nB[0], nB[1], nB[2], .355 * nk, .42 * nk), cuerpo(x, y, z)); };
    return { fPelo, E, R, hd, Mh, Mb, toL, toW, f, gorros, items, yaw };
  }

  function dibuja(E, cv) {
    const t0 = performance.now(), sc = escena(E), { hd, toL, toW, f, Mh, Mb } = sc, R = sc.R;
    const s = (E.escala || 1) * 168, cx = E.cx ?? 540, cy = E.cy ?? 262; // px por unidad y centro
    const PX = (v) => [cx + v[0] * s, cy - v[1] * s], n = BW * BH;
    const Z = new Float32Array(n).fill(-9), M = new Int8Array(n).fill(-1), NX = new Float32Array(n), NY = new Float32Array(n), NZ = new Float32Array(n), T = new Float32Array(n), COL = new Float32Array(n * 3);
    const lado = E.luz ?? (sc.yaw >= 0 ? 1 : -1), L = norm([.62 * lado, .66, .62]);
    // 1) trazado de rayos: profundidad, material y normal
    for (let j = 0; j < BH; j++) { let zs = 2.6;
      for (let i = 0; i < BW; i++) {
        const X = ((i + .5) / RB - cx) / s, Y = (cy - (j + .5) / RB) / s; let z = 2.4, d = 1, k = 0;
        for (; k < (E.pasos || 90) && z > -2.2; k++) { d = f(X, Y, z); if (d < .0025) break; z -= d * .72; }
        if (d < .012 && z > -2.2) { const o = j * BW + i; Z[o] = z; f(X, Y, z); M[o] = f.m; const e = .004, a = f(X + e, Y, z) - f(X - e, Y, z), b = f(X, Y + e, z) - f(X, Y - e, z), c = f(X, Y, z + e) - f(X, Y, z - e), l = Math.hypot(a, b, c) || 1; NX[o] = a / l; NY[o] = b / l; NZ[o] = c / l; }
      } }
    // 2) color local, luz, sombra arrojada y oclusión
    const pal = E.pal, skin = hex(pal.piel), mejilla = mixc(skin, [196, 92, 70], .2), labio = mixc(skin, E.fem ? [178, 70, 62] : [150, 84, 66], E.fem ? .5 : .3), pelo = E.pelo && E.pelo.c ? hex(E.pelo.c) : null, P = hd.P;
    const suave = E.suave ?? (E.fem ? .78 : .92), cols = { 1: [236, 230, 216], 2: hex(pal.manto || '#6a5a44'), 3: hex(pal.tunica || '#8a7a5c'), 4: hex(pal.metal || '#a9acb0'), 5: hex(pal.gorro || '#7d828c'), 6: hex(pal.metal2 || '#c9a24a'), 7: hex(pal.item || '#7a5a38'), 8: hex(pal.item2 || '#b9bec4'), 9: hex(pal.forro || '#e6dcc4'), 11: hex(pal.anillo || '#d8a93c') }; for (const k in E.cols || {}) cols[k] = hex(E.cols[k]);
    const gorraS = (E.gorros || []).some((g) => g.t === 'sombrero' || g.t === 'capucha');
    const linea = E.pelo ? G.PELO.linea(E.pelo) : null;
    for (let o = 0; o < n; o++) if (M[o] >= 0) {
      const i = o % BW, j = o / BW | 0, X = ((i + .5) / RB - cx) / s, Y = (cy - (j + .5) / RB) / s, z = Z[o], nx = NX[o], ny = NY[o], nz = NZ[o]; let ao = 0;
      for (let q = 1; q < 5; q++) { const t = q * .055; ao += Math.max(0, t - f(X + nx * t, Y + ny * t, z + nz * t)) / (1 << q) * 7; }
      const nl = nx * L[0] + ny * L[1] + nz * L[2]; let sh = 1;
      if (nl > 0) { let t = .05; for (let q = 0; q < 26 && t < 1.8; q++) { const d = f(X + nx * .02 + L[0] * t, Y + ny * .02 + L[1] * t, z + nz * .02 + L[2] * t); sh = Math.min(sh, 9 * d / t); if (sh < .02) break; t += clamp(d * .8, .02, .16); } sh = clamp(sh, M[o] === 0 && gorraS ? .42 : 0, 1); }
      let c = cols[M[o]] || skin, al = 1; const lit = clamp(1 - ao, .1, 1) * (.3 + .1 * ny + .12 * nz) + .74 * Math.max(0, nl) * sh * clamp(1.15 - ao * .7, .3, 1);
      if (M[o] === 0 && !E.mundo) { const v = toL(X, Y, z), ax = Math.abs(v[0]); c = skin;
        if (v[2] > .2) { c = mixc(skin, mejilla, clamp(gauss(ax - .42, .2) * gauss(v[1] + .34, .2) + .7 * gauss(ax, .13) * gauss(v[1] + .38, .12) * (v[2] > .8 ? 1 : 0), 0, 1) * (pal.rubor ?? 1));
          const ly = v[1] + .675 - P.sonrisa * .9 * v[0] * v[0], lx = ax / (.25 * P.boca); if (lx < 1 && v[2] > .62) c = mixc(c, labio, clamp((1 - lx * lx * lx) * (1 - sm01(.055, .095, Math.abs(ly + .008))), 0, 1)); }
        if (linea && pelo) { const q = linea(v); if (q > -.02) { c = mixc(c, mixc(pelo, [30, 22, 16], .35), sm01(-.02, .07, q)); if (q > .05) M[o] = 10; } }
      }
      if (E.tinte) c = E.tinte(X, Y, z, M[o], nx, ny, nz) || c;
      const l0 = lumc(c); COL[o * 3] = c[0]; COL[o * 3 + 1] = c[1]; COL[o * 3 + 2] = c[2];
      T[o] = clamp(1 - lit, 0, 1); T[o] = clamp(T[o] * (M[o] === 0 ? 1 : 1) + (1 - l0) * (M[o] === 0 ? .1 : .4), 0, 1); if (M[o] === 0) T[o] *= suave; else if (M[o] !== 1) T[o] = clamp(T[o] * 1.05 + .07, 0, 1); if (M[o] === 1) T[o] *= .75;
    }
    const t1 = performance.now();
    const B = { W, H, BW, BH, RB, s, cx, cy, Z, M, NX, NY, NZ, T, COL, L, lado, PX, sc, R, INK, PAPER };
    // 3) color: aguada plana y tenue
    const c = cv.getContext('2d'); c.save(); c.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); c.lineCap = c.lineJoin = 'round'; B.c = c;
    if (E.fondo) E.fondo(B, c);
    const lay = document.createElement('canvas'); lay.width = BW; lay.height = BH; const lx = lay.getContext('2d'), im = lx.createImageData(BW, BH);
    for (let o = 0; o < n; o++) if (M[o] >= 0) { const t = T[o], k = (M[o] === 0 ? 1.0 : 1.05) - .42 * t * t - .1 * t, g = M[o] === 0 ? .92 : .86, w = .97 + .05 * noise((o % BW) / 40, (o / BW | 0) / 40, 2); for (let q = 0; q < 3; q++) { const v = COL[o * 3 + q]; im.data[o * 4 + q] = clamp(lerp(PAPER[q], v, g) * k * w + (q === 0 ? 4 * t : 0), 0, 255); } im.data[o * 4 + 3] = 255; }
    lx.putImageData(im, 0, 0);
    // halo de papel alrededor de la figura, como en los grabados
    if (E.halo !== 0) { c.save(); c.filter = 'blur(9px)'; c.globalAlpha = E.halo ?? .9; const hal = document.createElement('canvas'); hal.width = BW; hal.height = BH; const hx = hal.getContext('2d'); hx.drawImage(lay, 0, 0); hx.globalCompositeOperation = 'source-in'; hx.fillStyle = css(PAPER); hx.fillRect(0, 0, BW, BH); c.drawImage(hal, -4, -4, W + 8, H + 8); c.restore(); }
    c.imageSmoothingQuality = 'high'; c.drawImage(lay, 0, 0, W, H);
    B.mask = lay;
    // 4) tramas, contornos, rasgos y pelo
    trama(B, c); contornos(B, c); if (!E.sinCara) rasgos(B, c, E); if (E.patron) E.patron(B, c);
    G.PELO.dibuja(B, c, E);
    if (E.encima) E.encima(B, c);
    c.restore(); return { ms: [t1 - t0, performance.now() - t1], B };
  }
  // índice de búfer para un punto del lienzo
  const ix = (B, x, y) => { const i = x * RB | 0, j = y * RB | 0; return i < 0 || j < 0 || i >= BW || j >= BH ? -1 : j * BW + i; };

  // ---- tramas: líneas de corriente equiespaciadas según el tono
  function trama(B, c, O = {}) {
    const { M, T, NX, NY, NZ, Z, R, sc } = B, n = BW * BH;
    const ejeH = (v) => sc.Mh ? ap(sc.Mh, norm(v)) : v, ejeB = (v) => sc.Mb ? ap(sc.Mb, norm(v)) : v;
    const ejes = { piel: [ejeH([.2, 1, .5]), ejeH([.34, 1, .25]), ejeH([-.75, .72, .3]), ejeH([1, .1, .3])], tela: [ejeB([1, .1, .1]), ejeB([1, .16, .1]), ejeB([.5, 1, .2]), ejeB([-.8, .7, .1])], metal: [ejeB([.1, 1, .1]), ejeB([.2, 1, .1]), ejeB([1, .4, .1]), ejeB([-.8, .8, .1])] };
    const fam = (m) => m === 0 || m === 1 ? 'piel' : m === 4 || m === 6 || m === 8 || m === 11 || m > 19 ? 'metal' : 'tela';
    const capas = [{ u: .1, a: 8.5, b: 5.2, w: .3, L: 70 }, { u: .27, a: 6.6, b: 3.1, w: .5, L: 95 }, { u: .47, a: 7, b: 3.4, w: .5, L: 60 }, { u: .7, a: 6, b: 3.3, w: .58, L: 42 }];
    if (O.capas) capas.splice(0, 9, ...O.capas);
    const KE = B.sc.E && B.sc.E.K || 1; if (KE !== 1) capas.forEach((q) => { q.a *= KE; q.b *= KE; q.w *= KE; }); const lad = B.sc.E && B.sc.E.ladera;
    const step = 2;
    capas.forEach((C, li) => {
      const DX = new Float32Array(n), DY = new Float32Array(n);
      if (O.campo) O.campo(li, DX, DY); else for (let o = 0; o < n; o++) if (M[o] >= 0 && M[o] !== 10) { const N3 = [NX[o], NY[o], NZ[o]]; let A = ejes[fam(M[o])][li]; if (lad && (lad === 1 || lad.includes(M[o]))) { A = norm(cross([0, .85, .5], N3)); if (li > 1) { const e = cross(N3, A), k = li === 2 ? .7 : -.6; A = norm([A[0] + e[0] * k, A[1] + e[1] * k, A[2] + e[2] * k]); } } const d = cross(N3, A), l = Math.hypot(d[0], d[1]); if (l > .02) { const wob = (noise((o % BW) / 46, (o / BW | 0) / 46, 5 + li) - .5) * .35, a = Math.atan2(-d[1], d[0]) + wob; DX[o] = Math.cos(a); DY[o] = Math.sin(a); } }
      const G0 = 4, gw = Math.ceil(W / G0), gh = Math.ceil(H / G0), grid = new Array(gw * gh);
      const cerca = (x, y, r, id) => { const g = Math.ceil(r / G0), a = x / G0 | 0, b = y / G0 | 0, r2 = r * r; for (let q = Math.max(0, b - g); q <= Math.min(gh - 1, b + g); q++) for (let p = Math.max(0, a - g); p <= Math.min(gw - 1, a + g); p++) { const l = grid[q * gw + p]; if (l) for (let k = 0; k < l.length; k += 3) if (l[k + 2] !== id && (l[k] - x) ** 2 + (l[k + 1] - y) ** 2 < r2) return true; } return false; };
      const pon = (x, y, id) => { const g = (y / G0 | 0) * gw + (x / G0 | 0); (grid[g] || (grid[g] = [])).push(x, y, id); };
      const seeds = []; for (let y = 1; y < H; y += 3) for (let x = 1; x < W; x += 3) seeds.push(x + R() * 2.5, y + R() * 2.5);
      const ord = Array.from({ length: seeds.length / 2 }, (_, i) => i); for (let i = ord.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; const t = ord[i]; ord[i] = ord[j]; ord[j] = t; }
      const sep = (t) => lerp(C.a, C.b, clamp((t - C.u) / (.95 - C.u), 0, 1)); let id = 0; const lista = [];
      for (const q of ord) {
        const x0 = seeds[q * 2], y0 = seeds[q * 2 + 1], o0 = ix(B, x0, y0); if (o0 < 0 || M[o0] < 0 || M[o0] === 10 || !DX[o0] && !DY[o0]) continue;
        const t0 = T[o0]; if (t0 < C.u + R() * .06 || cerca(x0, y0, sep(t0), -1)) continue;
        id++; const pts = [[x0, y0, t0]], m0 = M[o0];
        for (const dir of [1, -1]) { let x = x0, y = y0, px = DX[o0] * dir, py = DY[o0] * dir, z = Z[o0], L = 0; const Lm = C.L * (.35 + R() * .8);
          while (L < Lm) { const o = ix(B, x, y); let dx = DX[o], dy = DY[o]; if (dx * px + dy * py < 0) { dx = -dx; dy = -dy; } if (dx * px + dy * py < .55) break; x += dx * step; y += dy * step; const p = ix(B, x, y); if (p < 0 || M[p] !== m0 || Math.abs(Z[p] - z) > .09 || T[p] < C.u - .03 || cerca(x, y, sep(T[p]) * .62, id)) break; z = Z[p]; px = dx; py = dy; L += step; if (dir > 0) pts.push([x, y, T[p]]); else pts.unshift([x, y, T[p]]); } }
        if (pts.length < 4) continue; for (const p of pts) pon(p[0], p[1], id); lista.push([pts, m0]);
      }
      for (const [pts, m] of lista) if (O.col) trazo(c, pts, C.w, O.col, O.a, R); else trazo(c, pts, C.w, m === 0 ? [74, 42, 26] : INK, m === 0 ? .86 : .82, R);
    });
  }
  // trazo de pluma: grosor según el tono, afinado en los extremos
  function trazo(c, pts, w, col, a, R) {
    const n = pts.length, l = [], r = []; for (let i = 0; i < n; i++) { const p = pts[i], q = pts[Math.min(n - 1, i + 1)], o = pts[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], L = Math.hypot(dx, dy) || 1, u = i / (n - 1), tp = Math.min(1, Math.min(u, 1 - u) * n * .28 + .12), k = w * (.55 + 1.0 * p[2]) * tp; l.push([p[0] - dy / L * k, p[1] + dx / L * k]); r.push([p[0] + dy / L * k, p[1] - dx / L * k]); }
    c.beginPath(); l.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); for (let i = n - 1; i >= 0; i--) c.lineTo(r[i][0], r[i][1]); c.closePath(); c.fillStyle = css(col, a); c.fill();
  }

  // ---- contornos: saltos de profundidad y aristas, adelgazados y trazados como línea de pluma
  function contornos(B, c) {
    const { M, T, NX, NY, NZ, Z, R } = B, n = BW * BH, E = new Uint8Array(n), F = new Float32Array(n);
    for (let j = 1; j < BH - 1; j++) for (let i = 1; i < BW - 1; i++) { const o = j * BW + i; if (M[o] < 0) continue; let e = 0;
      for (const q of [o + 1, o - 1, o + BW, o - BW]) { const dz = Z[o] - Z[q], ex = .026 + .05 * (1 / Math.max(.15, NZ[o]) - 1); if (dz > ex) e = Math.max(e, M[q] < 0 ? 1.25 : 1); else if (M[q] !== M[o] && M[q] >= 0 && !(M[o] === 10 || M[q] === 10) && Math.abs(dz) <= ex && M[o] > M[q]) e = Math.max(e, .7); else if (Math.abs(dz) < ex && NX[o] * NX[q] + NY[o] * NY[q] + NZ[o] * NZ[q] < (M[o] === 0 ? (B.sc.E.mundo ? .78 : .6) : M[o] >= 20 && M[o] === M[q] ? (B.sc.E.facetas ? .975 : .8) : .8)) e = Math.max(e, .55); }
      if (e) { E[o] = 1; F[o] = e; } }
    // adelgazamiento de Zhang-Suen
    for (let it = 0, ch = true; ch && it < 12; it++) { ch = false; for (const st of [0, 1]) { const del = []; for (let j = 1; j < BH - 1; j++) for (let i = 1; i < BW - 1; i++) { const o = j * BW + i; if (!E[o]) continue; const p = [E[o - BW], E[o - BW + 1], E[o + 1], E[o + BW + 1], E[o + BW], E[o + BW - 1], E[o - 1], E[o - BW - 1]]; let b = 0, a = 0; for (let q = 0; q < 8; q++) { b += p[q]; if (!p[q] && p[(q + 1) % 8]) a++; } if (b < 2 || b > 6 || a !== 1) continue; if (st ? (p[0] * p[2] * p[6] || p[0] * p[4] * p[6]) : (p[0] * p[2] * p[4] || p[2] * p[4] * p[6])) continue; del.push(o); } if (del.length) { ch = true; for (const o of del) E[o] = 0; } } }
    const dirs = [1, BW, -1, -BW, BW + 1, BW - 1, -BW + 1, -BW - 1], lines = [];
    const vec = (o) => { let k = 0; for (const d of dirs) k += E[o + d]; return k; };
    const sigue = (o) => { const l = []; let cur = o, pd = 0; while (cur >= 0) { l.push(cur); E[cur] = 0; let nx = -1, bs = -9; for (const d of dirs) if (E[cur + d]) { const sc = pd ? (Math.sign(d % BW) === Math.sign(pd % BW) ? 1 : 0) + (d === pd ? 2 : 0) : 1; if (sc > bs) { bs = sc; nx = cur + d; } } if (nx >= 0) pd = nx - cur; cur = nx; } return l; };
    for (let ps = 0; ps < 2; ps++) for (let o = BW; o < n - BW; o++) if (E[o] && (ps || vec(o) === 1)) lines.push(sigue(o));
    for (const l of lines) { if (l.length < 6) continue; let pts = l.map((o) => [((o % BW) + .5) / RB, ((o / BW | 0) + .5) / RB, F[o] || .8]);
      for (let k = 0; k < 3; k++) pts = pts.map((p, i) => i && i < pts.length - 1 ? [(pts[i - 1][0] + p[0] * 2 + pts[i + 1][0]) / 4, (pts[i - 1][1] + p[1] * 2 + pts[i + 1][1]) / 4, (pts[i - 1][2] + p[2] * 2 + pts[i + 1][2]) / 4] : p);
      const s0 = R() * 99; pts.forEach((p, i) => { p[2] = p[2] * (.55 + .75 * noise(i / 26 + s0, 1, 1)); }); trazo(c, pts, 1.05 * (B.sc.E.K || 1), INK, .95, R); }
  }

  // ---- rasgos dibujados sobre la superficie: ojos, cejas, boca, arrugas
  function util(B) {
    const { sc, s, cx, cy, Z } = B, { hd, toW } = sc;
    const lanza = (x, y) => { let z = 1.6; for (let k = 0; k < 80 && z > -.5; k++) { const d = hd.d(x, y, z); if (d < .003) break; z -= d * .75; } return [x, y, z]; };
    const pr = (v) => { const w = toW(v); return [cx + w[0] * s, cy - w[1] * s, w[2]]; };
    const ve = (p, e) => { const o = ix(B, p[0], p[1]); return o < 0 || Z[o] < p[2] + (e ?? .07); };
    const linea = (c, pts, w, col, a) => { let run = []; const fl = () => { if (run.length > 2) trazo(c, run, w, col || INK, a ?? .92, B.R); run = []; }; for (const p of pts) { const q = pr(p); if (ve(q)) run.push([q[0], q[1], p[3] ?? .6]); else fl(); } fl(); };
    return { lanza, pr, ve, linea };
  }
  function rasgos(B, c, E) {
    const { sc, R, s, M } = B, { hd } = sc, P = hd.P, U = util(B), { lanza, pr, ve, linea } = U; B.U = U;
    const [ex, ey, ez] = hd.ojoC, er = hd.er, gz = E.mira || [0, 0], iris = hex(E.pal.ojos || '#5a4632');
    // iris recortado por los párpados
    const cap2 = document.createElement('canvas'); cap2.width = W; cap2.height = H; const g = cap2.getContext('2d');
    for (const sd of [1, -1]) {
      if (E.parche === sd || E.sinOjos) continue;
      const dir = norm([gz[0] - sd * .05, gz[1], 1]), fr = [dir[0] * er + sd * ex, dir[1] * er + ey, dir[2] * er + ez], ce = pr(fr), n3 = ap(sc.Mh, dir); if (n3[2] < .12) continue;
      const r = er * .47 * s * (E.iris || 1), rot2 = Math.atan2(-n3[1], n3[0]), fl = Math.max(.25, n3[2]);
      g.save(); g.translate(ce[0], ce[1]); g.rotate(rot2); g.scale(fl, 1); g.rotate(-rot2);
      g.beginPath(); g.arc(0, 0, r, 0, 6.3); g.fillStyle = css(mixc(iris, [255, 255, 255], .12)); g.fill();
      const gr = g.createLinearGradient(0, -r, 0, r); gr.addColorStop(0, 'rgba(20,12,8,.6)'); gr.addColorStop(.55, 'rgba(20,12,8,.05)'); gr.addColorStop(1, 'rgba(255,250,235,.28)'); g.fillStyle = gr; g.fill();
      g.strokeStyle = css(mixc(iris, INK, .75), .9); g.lineWidth = .8; for (let k = 0; k < 26; k++) { const a = k / 26 * 6.283 + R() * .1; g.beginPath(); g.moveTo(Math.cos(a) * r * .95, Math.sin(a) * r * .95); g.lineTo(Math.cos(a) * r * (.5 + R() * .2), Math.sin(a) * r * (.5 + R() * .2)); g.stroke(); }
      g.beginPath(); g.arc(0, 0, r, 0, 6.3); g.lineWidth = 1.9; g.strokeStyle = css(INK, .95); g.stroke();
      g.beginPath(); E.pupila === 'raja' ? g.ellipse(0, 0, r * .16, r * .8, 0, 0, 6.3) : g.arc(0, 0, r * .43, 0, 6.3); g.fillStyle = css(INK); g.fill();
      g.beginPath(); g.arc(r * .36 * B.lado, -r * .38, r * .22, 0, 6.3); g.fillStyle = '#fffdf4'; g.fill(); g.beginPath(); g.arc(-r * .35 * B.lado, r * .4, r * .09, 0, 6.3); g.fillStyle = 'rgba(255,253,244,.7)'; g.fill(); g.restore();
    }
    const mk = document.createElement('canvas'); mk.width = BW; mk.height = BH; const mx = mk.getContext('2d'), mi = mx.createImageData(BW, BH); for (let o = 0; o < BW * BH; o++) if (M[o] === 1) mi.data[o * 4 + 3] = 255; mx.putImageData(mi, 0, 0);
    g.globalCompositeOperation = 'destination-in'; g.imageSmoothingQuality = 'high'; g.drawImage(mk, 0, 0, W, H); c.drawImage(cap2, 0, 0);
    const lid = (sd, a, el, k) => { const ce = Math.cos(el); return [sd * (ex + Math.sin(a) * ce * er * k), ey + Math.sin(el) * er * k, ez + Math.cos(a) * ce * er * k]; };
    const pc = E.cejas || {}, cj = hex(pc.c || (E.pelo && E.pelo.c) || '#3a2a1a'), cjo = mixc(cj, INK, lumc(cj) > .5 ? .3 : .5);
    for (const sd of [1, -1]) {
      const up = [], lo = [], cr = []; for (let k = 0; k <= 26; k++) { const a = -.98 + k / 26 * 2.02, pp = hd.parp(a), u = k / 26; up.push([...lid(sd, a, pp[0] + .02, 1.18), .75 + .7 * u]); lo.push([...lid(sd, a, pp[1] - .02, 1.17), .2 + .45 * u]); cr.push([...lid(sd, a * 1.04, pp[0] + .3 + .05 * u, 1.24), .35]); }
      if (E.parche !== sd && !E.sinOjos) { linea(c, up, E.fem ? 1.95 : 1.55); linea(c, lo.slice(5), .62, [74, 42, 26], .85); linea(c, cr.slice(3, 24), .55, [74, 42, 26], .8);
        // pestañas
        for (let k = 0; k < (E.fem ? 15 : 8); k++) { const u = E.fem ? .3 + k / 15 * .72 : .45 + k / 8 * .5, a = -.98 + u * 2.02, p = lid(sd, a, hd.parp(a)[0], 1.18), l = (E.fem ? .075 : .035) * (.5 + u * .7), q = [p[0] + sd * l * (u - .35) * 1.2, p[1] + l * .55, p[2] + l * .8]; linea(c, [[...p, 1], [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - .006, (p[2] + q[2]) / 2 + .008, .6], [...q, .2]], .55); }
      }
      // cejas pelo a pelo
      const g1 = pc.g ?? (E.fem ? .55 : 1), nb = Math.round(150 * (pc.d ?? 1)), arc = pc.arco ?? (E.fem ? .075 : .045), inc = pc.inc ?? 0;
      for (let k = 0; k < nb; k++) { const u = R(), x = .1 + u * .40, yb = .175 + arc * Math.sin(Math.min(1, u * 1.25) * Math.PI * .8) - inc * (1 - u) * .1 - .05 * Math.max(0, u - .7), th = .052 * g1 * (1 - .65 * u) * (u < .08 ? .7 : 1), y = yb + (R() - .5) * th * 2, l = (.055 + .05 * R()) * (pc.l ?? 1), an = (.95 - 1.0 * u + (R() - .5) * .5); const a = lanza(sd * x, y), b = lanza(sd * (x + Math.cos(an) * l), y + Math.sin(an) * l * .75); const lf = pc.l > 1.2 ? .05 : .012; linea(c, [[a[0], a[1], a[2] + .004, 1], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + .006, (a[2] + b[2]) / 2 + lf * .7, .8], [b[0], b[1], b[2] + lf, .15]], .66 * (.7 + .4 * g1), cjo, .95); }
    }
    // boca, aletas y ventanas de la nariz
    { const far = -Math.sign(sc.yaw || 1), nw = P.narizAncha, ty = -.37 - .1 * (P.nariz - 1) + .05 * P.punta, l = []; for (let k = 0; k <= 16; k++) { const u = k / 16, v = lanza(far * (.05 + .035 * u * u) * nw, lerp(-.02, ty + .02, u)); l.push([v[0], v[1], v[2] + .004, .25 + .5 * u]); } if (Math.abs(sc.yaw) > .15) linea(c, l, .62, [74, 42, 26], .8);
      for (const sd of [1, -1]) { const n1 = []; for (let k = 0; k <= 6; k++) { const u = k / 6, v = lanza(sd * lerp(.028, .1, u) * nw, ty - .088 + .02 * Math.sin(u * 3.1)); n1.push([v[0], v[1], v[2] + .006, 1.1 * Math.sin((.15 + .75 * u) * Math.PI)]); } linea(c, n1, 1.25); const al = []; for (let k = 0; k <= 10; k++) { const a = -.75 + k / 10 * 1.7, v = lanza(sd * (.118 * nw + .066 * Math.cos(a)), ty - .035 + .062 * Math.sin(a)); al.push([v[0], v[1], v[2] + .005, .65 * Math.sin((.1 + .8 * k / 10) * Math.PI)]); } linea(c, al, .75, [74, 42, 26], .85); } }
    const mw = .235 * P.boca, so = P.sonrisa, my = -.665, boca = []; for (let k = 0; k <= 30; k++) { const u = k / 30 * 2 - 1, x = u * mw * 1.04, y = my + so * .9 * x * x - .008 * Math.cos(u * 9) * (1 - u * u) + (E.mueca || 0) * u * .03; const v = lanza(x, y - .002); boca.push([v[0], v[1], v[2] + .01, .55 + .55 * Math.abs(u) ** 3 + .25 * gauss(u, .25)]); }
    if (!E.sinBoca) { linea(c, boca, 1.15);
      for (let k = 0; k < 17; k++) { const u = -.8 + k / 16 * 1.6, x = u * mw, y0 = my + so * .9 * x * x - .03, a = lanza(x, y0), b = lanza(x * .97, y0 - .038 * (1 - u * u) - .008); linea(c, [[...a, .5], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.max(a[2], b[2]) + .004, .5], [...b, .1]], .42, [110, 50, 40], .7); } }
    if (P.edad > .45) { // arrugas finas
      const e = P.edad; for (const sd of [1, -1]) for (let k = 0; k < 4; k++) { const l = []; for (let q = 0; q <= 8; q++) { const u = q / 8, v = lanza(sd * (.49 + u * .13 * e), .03 - k * .045 + (k - 1.5) * -.05 * u); l.push([v[0], v[1], v[2] + .004, .5 * (1 - u)]); } linea(c, l, .5 * e + .15, [74, 42, 26], .8); }
      for (let k = 0; k < 4; k++) { const l = [], y0 = .36 + k * .085, o1 = -.3 + R() * .12, o2 = .3 - R() * .12; for (let q = 0; q <= 22; q++) { const u = q / 22, x = lerp(o1, o2, u), v = lanza(x, y0 + .02 * Math.cos(x * 9) + .008 * Math.sin(u * 13 + k)); l.push([v[0], v[1], v[2] + .004, .55 * Math.sin(u * Math.PI)]); } linea(c, l, .6 * e, [74, 42, 26], .75); }
      for (const x0 of [-.06, .045]) { const l = []; for (let q = 0; q <= 8; q++) { const u = q / 8, v = lanza(x0 * (1 - .3 * u), .12 + u * .14); l.push([v[0], v[1], v[2] + .004, .7 * Math.sin((.15 + .8 * u) * Math.PI)]); } linea(c, l, .7, [74, 42, 26], .85); } }
    if (E.pecas) for (let k = 0; k < 60; k++) { const v = lanza((R() + R() - 1) * .5, -.2 - R() * .22), q = pr(v); if (ve(q)) { c.beginPath(); c.arc(q[0], q[1], .7 + R() * .8, 0, 6.3); c.fillStyle = 'rgba(142,78,44,.5)'; c.fill(); } }
    for (const ci of E.cicatrices || []) { const l = []; for (let q = 0; q <= 14; q++) { const u = q / 14, v = lanza(lerp(ci[0], ci[2], u) + .012 * Math.sin(u * 9), lerp(ci[1], ci[3], u)); l.push([v[0], v[1], v[2] + .006, .9 * Math.sin((.1 + .85 * u) * Math.PI)]); } linea(c, l, 2.6, [196, 122, 104], .75); linea(c, l, .7); for (let q = 2; q < 13; q += 2) { const p = l[q], d = norm([ci[3] - ci[1], ci[0] - ci[2], 0]); linea(c, [-1, 0, 1].map((k) => { const v = lanza(p[0] + d[0] * .022 * k, p[1] + d[1] * .022 * k); return [v[0], v[1], v[2] + .006, .5]; }), .5); } }
    if (E.barbaCorta) { const bc = mixc(hex(E.barbaCorta), INK, .4), n = 900; for (let k = 0; k < n; k++) { const x = (R() * 2 - 1) * .62, y = -.34 - R() * .78, ax = Math.abs(x); if (y > -.5 && ax < .33 || y > -.78 && y < -.56 && ax < .25 || y > -.5 - (.62 - ax) * .75 && ax > .3 && ax < .5 || Math.abs(y + .62) < .16 && ax < .3 && y < -.58) continue; const v = lanza(x, y), l = .03 + R() * .025, b = lanza(x + (R() - .5) * .02 + x * .02, y - l); linea(c, [[...v, 1], [(v[0] + b[0]) / 2, (v[1] + b[1]) / 2, (v[2] + b[2]) / 2 + .012, .7], [b[0], b[1], b[2] + .016, .2]], .5, bc, .85); } }
  }
  // ---- pasa una imagen (fondo, criatura u objeto) a plumilla: tono y dirección salen de la propia imagen
  const caja = (A, r) => { const w = BW, h = BH, t = new Float32Array(A.length), o = new Float32Array(A.length), n = 2 * r + 1; for (let y = 0; y < h; y++) { let v = 0; for (let x = -r; x <= r; x++) v += A[y * w + clamp(x, 0, w - 1)]; for (let x = 0; x < w; x++) { t[y * w + x] = v / n; v += A[y * w + Math.min(w - 1, x + r + 1)] - A[y * w + Math.max(0, x - r)]; } } for (let x = 0; x < w; x++) { let v = 0; for (let y = -r; y <= r; y++) v += t[clamp(y, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { o[y * w + x] = v / n; v += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; } } return o; };
  function plumilla(c, img, O) { // O: { tinte, a, col, gris, capas, vin, R, contraste }
    const cv = document.createElement('canvas'); cv.width = BW; cv.height = BH; const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, BW, BH); const D = x.getImageData(0, 0, BW, BH), d = D.data, n = BW * BH; let Lm = new Float32Array(n);
    for (let o = 0; o < n; o++) Lm[o] = (.3 * d[o * 4] + .59 * d[o * 4 + 1] + .11 * d[o * 4 + 2]) / 255; const B1 = caja(Lm, 1), B2 = caja(caja(Lm, 3), 3), T = new Float32Array(n), M = new Int8Array(n), V = new Float32Array(n), Z = new Float32Array(n), ct = O.contraste ?? 1.5;
    const J1 = new Float32Array(n), J2 = new Float32Array(n), J3 = new Float32Array(n);
    for (let j = 1; j < BH - 1; j++) for (let i = 1; i < BW - 1; i++) { const o = j * BW + i, gx = B2[o + 1] - B2[o - 1], gy = B2[o + BW] - B2[o - BW]; J1[o] = gx * gx; J2[o] = gx * gy; J3[o] = gy * gy + (O.llano ?? 1.1e-4); }
    const S1 = caja(J1, 6), S2 = caja(J2, 6), S3 = caja(J3, 6);
    for (let o = 0; o < n; o++) { const i = o % BW / BW, j = (o / BW | 0) / BH, e = Math.min(i, 1 - i) * 1.8, g = Math.min(j * 1.3 + .02, (1 - j) * 1.6 + (O.suelo ?? .12)), v = O.vin === 0 ? 1 : sm01(.02, O.vin || .2, Math.min(e, g) + (noise(i * 14, j * 9, 4) - .5) * .12); V[o] = v; T[o] = clamp((.93 - B1[o]) * ct + (B2[o] - B1[o]) * 1.5, 0, 1) * v; }
    const gris = O.gris ?? .45; for (let o = 0; o < n; o++) { const l = Lm[o] * 255; for (let q = 0; q < 3; q++) d[o * 4 + q] = lerp(PAPER[q], lerp(d[o * 4 + q], l * [1.02, .97, .86][q], gris), (O.tinte ?? .34) * V[o]); d[o * 4 + 3] = 255; } x.putImageData(D, 0, 0); c.imageSmoothingQuality = 'high'; c.globalCompositeOperation = O.modo || 'multiply'; c.drawImage(cv, 0, 0, W, H); c.globalCompositeOperation = 'source-over';
    const campo = (li, DX, DY) => { for (let o = 0; o < n; o++) { const a = S1[o], b = S2[o], e = S3[o], coh = Math.hypot(a - e, 2 * b); let th = coh > (O.coh ?? 2e-6) ? .5 * Math.atan2(2 * b, a - e) + Math.PI / 2 : (O.base ?? .04); if (Math.cos(th) < 0) th += Math.PI; th += [0, .85, -.8, 0][li] + (noise((o % BW) / 60, (o / BW | 0) / 60, li) - .5) * .3; DX[o] = Math.cos(th); DY[o] = Math.sin(th); } };
    trama({ M, T, NX: Z, NY: Z, NZ: Z, Z, R: O.R || rng(7), sc: {} }, c, { campo, col: O.col || [104, 78, 52], a: O.a ?? .5, capas: O.capas || [{ u: .2, a: 8.5, b: 4, w: .42, L: 80 }, { u: .46, a: 8, b: 4.2, w: .42, L: 55 }, { u: .7, a: 7, b: 4, w: .46, L: 40 }] });
  }
  G.MOTOR = { plumilla, dibuja, trazo, noise, rng, hex, mixc, css, lumc, norm, cross, ap, apT, lerp, clamp, INK, PAPER, W, H, MAT, ix, RB, BW, BH };
})(window);
