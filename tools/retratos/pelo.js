// Pelo, barbas y pieles: mechones simulados en 3D y dibujados de atrás adelante.
(function (G) {
  const { gauss, sm01 } = G.CAB;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
  // nacimiento del pelo: >0 si el punto (local) tiene pelo
  function linea(p) {
    const ent = p.entradas || 0, alto = p.alto || 0;
    return (v) => { const x = Math.abs(v[0]), y = v[1], z = v[2]; if (y < -1.0) return -1; const th = Math.atan2(x, z) ; // 0 = frente, π = nuca
      let h = th < .55 ? .66 + .012 * Math.sin(x * 30 + z * 9) + alto + ent * .55 * gauss(th - .5, .28) - .05 * gauss(th, .16) * (p.pico || 0)   : th < 1.05 ? lerp(.64 + alto + ent * .5, .30, (th - .55) / .5) : th < 1.42 ? lerp(.30, -.16, Math.min(1, (th - 1.05) / .12)) : th < 1.62 ? .16 : th < 2.1 ? lerp(.2, -.42, (th - 1.62) / .48) : -.5;
      if (p.calvo && y > .35 + .3 * p.calvo - .5 * sm01(1.6, 3, th) * 0 && th < 2.5) return y > (1 - p.calvo) * 1.2 + .3 ? -1 : y - h; return y - h; };
  }
  function dibuja(B, c, E) {
    const Mo = G.MOTOR, { trazo, noise, hex, mixc, css, INK } = Mo, { sc, R, s, cx, cy, Z, L } = B, { hd, toW, toL, f: f0, Mh } = sc, out = []; let f;
    const ap = Mo.ap, norm = Mo.norm;
    const tapa = E.gorros ? Math.min(...E.gorros.map((g) => g.tapa ?? ({ sombrero: .42, yelmo: .3, capucha: .25 }[g.t] ?? 9))) : 9, hood = E.gorros && E.gorros.some((g) => g.t === 'capucha'); f = E.gorros ? sc.fPelo : f0;
    const fw = (p) => { const d = f(p[0], p[1], p[2]); return d; };
    const grad = (p) => { const e = .01, a = f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]), b = f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]), q = f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e), l = Math.hypot(a, b, q) || 1; return [a / l, b / l, q / l]; };
    // hace crecer un mechón desde un punto del mundo
    const crece = (r, dir, o) => { const pts = [r.slice()], st = o.paso || .045, n = Math.max(3, Math.round(o.largo / st)); let p = r.slice(), d = dir.slice();
      for (let k = 1; k <= n; k++) { const u = k / n, g = o.peso * (.25 + .75 * u), fl = o.flujo ? o.flujo(p, u) : [0, 0, 0]; d = norm([d[0] * o.rigidez + fl[0], d[1] * o.rigidez - g + fl[1], d[2] * o.rigidez + fl[2]]); p = [p[0] + d[0] * st, p[1] + d[1] * st, p[2] + d[2] * st]; const q = fw(p), off = o.sep * (1 - .3 * u) + (o.capa || 0); if (q < off) { const gr = grad(p); p = [p[0] + gr[0] * (off - q), p[1] + gr[1] * (off - q), p[2] + gr[2] * (off - q)]; const dn = d[0] * gr[0] + d[1] * gr[1] + d[2] * gr[2]; if (dn < 0) d = norm([d[0] - gr[0] * dn, d[1] - gr[1] * dn, d[2] - gr[2] * dn]); } pts.push(p.slice()); }
      if (o.rizo) { const a0 = R() * 6.3, fr = o.rizoF || 9; let U = [1, 0, 0]; return pts.map((q, i) => { const u = i / n, r2 = o.rizo * Math.min(1, u * 2.4), t = i ? norm([q[0] - pts[i - 1][0], q[1] - pts[i - 1][1], q[2] - pts[i - 1][2]]) : d, V = norm(Mo.cross(t, U)), Wv = Mo.cross(V, t), an = a0 + u * n * st * fr; return [q[0] + (V[0] * Math.cos(an) + Wv[0] * Math.sin(an)) * r2, q[1] + (V[1] * Math.cos(an) + Wv[1] * Math.sin(an)) * r2, q[2] + (V[2] * Math.cos(an) + Wv[2] * Math.sin(an)) * r2 + r2 * .5]; }); }
      if (o.onda) { const a0 = R() * 6.3 * (o.ondaR ?? .3), fr = o.ondaF || 5; return pts.map((q, i) => { const u = i / n, A = o.onda * Math.min(1, u * 2); return [q[0] + Math.sin(a0 + u * n * st * fr) * A, q[1], q[2] + Math.cos(a0 + u * n * st * fr) * A * .6]; }); }
      return pts; };
    const mechon = (pts, w, col, o) => { let z = 0; for (const p of pts) z = Math.max(z, p[2]); let zm = 0; pts.forEach((p) => zm += p[2]); out.push({ pts, w, col, z: (o && o.z || 0) + zm / pts.length * .6 + pts[Math.min(pts.length - 1, 3)][2] * .4, o: o || {} }); };
    // raíces repartidas por el cráneo
    const raices = (n, ok) => { const l = []; for (let k = 0; k < n; k++) { const y = 1 - 2 * (k + .5) / n, r = Math.sqrt(1 - y * y), a = k * 2.39996 + R() * .12; let v = [Math.cos(a) * r, y, Math.sin(a) * r], t = 1.7, d = 1; for (let q = 0; q < 40; q++) { d = hd.d(v[0] * t, v[1] * t + .1, v[2] * t - .05); if (d < .004) break; t -= d * .8; } const p = [v[0] * t, v[1] * t + .1, v[2] * t - .05]; if (hd.mat === 1) continue; if (ok(p)) l.push(p); } return l; };
    const p = E.pelo;
    if (p && p.c) {
      const base = hex(p.c), can = p.canas ? hex(p.canasC || '#b9b2a6') : null, ln = linea(p), N = p.n || 1500, est = p.est || 'suelto', largo = p.largo ?? 1;
      const orejaZ = (v) => v[2] < .12 && v[2] > -.28 && v[1] < .1 && Math.abs(v[0]) > .6;
      for (const v of raices(N * 1.9, (q) => ln(q) > 0 && q[1] < tapa && !(hood && q[2] < .1) && !orejaZ(q) && !(p.sinCima && q[1] > p.sinCima) && !(p.est === 'fuego' && q[2] > -.02))) {
        const x = v[0], y = v[1], z = v[2], sd = Math.sign(x) || 1, th = Math.atan2(Math.abs(x), z), nw = norm(ap(Mh, [x, y - .1, z + .05])), col0 = can && R() < p.canas ? mixc(base, can, .75) : base, col = mixc(col0, R() < .5 ? [255, 244, 220] : [20, 12, 8], R() * .16);
        let dl, o;
        if (est === 'corto') { dl = [x * .5 + (p.lado || .25) * (z > .2 ? 1 : .3), .35 * (z > .3 ? 1 : 0) - .1, -.75 + (z > .5 ? -.25 : 0)]; if (th > 1.1) dl = [sd * .15, -.7, -.55]; o = { largo: (.3 + .2 * R()) * largo * (th > 1.2 ? .75 : 1), peso: .12, rigidez: 1, sep: .05 + .05 * R(), onda: p.onda ?? .012 }; }
        else if (est === 'revuelto') { dl = [x * .9 + (R() - .5) * .9, .35 + (R() - .5) * .5, z * .2 - .35 + (R() - .5) * .6]; if (th > 1.1) dl = [sd * .4 + (R() - .5) * .5, -.6, -.4 + (R() - .5) * .5]; if (z > .55 && y > .5) dl = [(R() - .5) * 1.1 + (p.lado || .2), .25, .35]; o = { largo: (.38 + .3 * R()) * largo, peso: .3, rigidez: 1, sep: .05 + .09 * R(), onda: .03 }; }
        else if (est === 'rizado') { dl = [x * .9 + (R() - .5) * .7, .3 + y * .4, z * .5 + (R() - .5) * .7]; if (z > .45 && y > .45) dl = [x + (R() - .5), .3, .8]; o = { largo: (.34 + .3 * R()) * largo, peso: .32, rigidez: 1, sep: .06 + .1 * R(), rizo: .045 * (p.rizo || 1), rizoF: 13, paso: .03 }; }
        else if (est === 'fuego') { dl = [x * .9 + (R() - .5) * .5, 1, z * .25 - .25 + (R() - .5) * .4]; o = { largo: (.35 + .75 * R() * R() + .25 * sm01(.2, 1, y)) * largo, peso: -.16, rigidez: 1, sep: .02 + .05 * R(), onda: .05, ondaF: 6, ondaR: 1 }; }
        else if (est === 'atras') { dl = [x * .15, .18, -1]; if (th > 1.1) dl = [sd * .05, -.35, -.9]; o = { largo: (p.recogido ? .9 : 1.3 + .9 * R()) * largo, peso: .16, rigidez: 1, sep: .035 + .04 * R(), onda: p.onda ?? .015, flujo: (q, u) => u > .45 ? [0, -.35, 0] : [0, 0, 0] }; }
        else { // suelto, con raya al medio o al lado
          const ry = p.raya || 0, lado = x > ry * .3 ? 1 : -1; dl = [lado * (.95 - .2 * (z < 0 ? 1 : 0)), .12 - .25 * Math.abs(x), z > .3 ? -.42 * (p.despeja ?? 1) : -.35]; if (th > 1.15) dl = [sd * .12, -1, z < -.3 ? -.25 : -.12 * (p.despeja ?? 1)];
          if (hd.P.oreja === 'elfo' && !p.tapaOrejas && th > .95 && th < 2 && y < .62) dl = [sd * .06, -.25, -1];
          const Lg = (z < -.1 || th > 1.5 ? 1.9 : 1.75) * largo * (.72 + .4 * R()); o = { largo: Lg, peso: .34, rigidez: 1, sep: .04 + .07 * R(), onda: p.onda ?? .02, ondaF: p.ondaF || 4, ondaR: p.ondaR, flujo: (q, u) => { const w = toL(q[0], q[1], q[2]); if (w[2] > .28 && w[1] < .35 && w[1] > -1.1) { const g = ap(Mh, [lado * .25, 0, -.5 * (p.despeja ?? 1)]); return g; } return [0, 0, 0]; } }; }
        const dw = norm(ap(Mh, dl)); const mp = crece([...toW(v)].map((q, i) => q + nw[i] * .012), dw, o); if ((est === 'suelto' || est === 'atras') && mp.some((q, i) => i > 4 && q[1] > -.75 && fw(q) > (est === 'atras' ? .3 : .26) + .1 * i / mp.length)) continue; mechon(mp, (p.grueso || 1) * (.034 + .02 * R()) * (est === 'rizado' ? 1.15 : 1), col, { cab: 1, u0: 1 });
      }
    }
    const b = E.barba && (E.barba.largo < .3 ? Object.assign({}, E.barba, { n: (E.barba.n || 1100) * 2.6 }) : E.barba);
    if (b && b.c) {
      const base = hex(b.c), can = b.canas ? hex(b.canasC || '#c9c2b4') : null, Lb = b.largo, N = b.n || 1100, bo = .235 * hd.P.boca;
      for (let k = 0; k < N; k++) {
        const x = (R() * 2 - 1) * .72, y = -.2 - R() * 1.02, ax = Math.abs(x); // zona de barba en el rostro
        const mej = b.alta ? -.3 - .28 * (1 - ax / .7) : -.38 - .4 * Math.max(0, 1 - ax / .62); if (y > mej && !(ax > .56 && y > -.3)) continue; if (y > -.79 && ax < bo + .06) continue; if (b.perilla && ax > .24) continue; if (b.sinMenton && ax < .2) continue;
        const v = B.U.lanza(x, y); if (v[2] < -.25 || y > mej && v[2] > .3) continue; const w = toW(v), nw = norm(ap(Mh, [x * .8, -.25, .6]));
        const fr = 1 - clamp(ax / .62, 0, 1), lg = Lb * (.35 + .65 * fr) * (.75 + .4 * R()), dir = norm(ap(Mh, [x * .5 * (b.abre ?? 1), -.8, .42 * fr + .1])), col0 = can && R() < b.canas ? mixc(base, can, .8) : base, col = mixc(col0, R() < .5 ? [255, 244, 220] : [20, 12, 8], R() * .16);
        mechon(crece([w[0] + nw[0] * .01, w[1] + nw[1] * .01, w[2] + nw[2] * .01], dir, { largo: Math.max(.09, lg), peso: .3, rigidez: 1, sep: .02 + .05 * R(), onda: (b.onda ?? .02) * Math.min(1, lg), ondaF: b.ondaF || 6, rizo: b.rizo ? b.rizo * .035 : 0, rizoF: 14, paso: lg < .3 ? .02 : .04, flujo: (q, u) => [-(q[0] - w[0] * .4) * .12 * u * (b.punta ?? 1), 0, 0] }), (.024 + .014 * R()) * clamp(lg / .32, .3, 1), col, { z: .12 + .1 * fr, barba: 1 });
      }
      if (b.bigote !== 0) { const nb = 170 * (b.bigote || 1); for (let k = 0; k < nb; k++) { const u = R(), sd = R() < .5 ? -1 : 1, x = sd * (.012 + u * (bo * .95)), y = -.53 - .05 * u - R() * .055, v = B.U.lanza(x, y), w = toW(v), lg = (b.bigL ?? .26) * (.55 + .5 * R()) + (b.bigL > .4 ? .2 * R() : 0), dir = norm(ap(Mh, [sd * (1.0 + .4 * u), -.42 + (b.bigSube || 0), .3])); mechon(crece([w[0], w[1], w[2] + .012], dir, { largo: lg, peso: b.bigSube ? .02 : .2 + .1 * (b.bigL > .4 ? 1 : 0), rigidez: 1, sep: .03 + .045 * R(), paso: .022, onda: .008 }), .021 + .01 * R(), mixc(base, R() < .5 ? [255, 244, 220] : [20, 12, 8], R() * .18), { z: .5, barba: 1 }); } }
    }
    if (E.piel) { // cuello de piel
      const base = hex(E.piel.c); for (let k = 0; k < (E.piel.n || 1500); k++) { const a = R() * 6.283, tb = R() * 6.283, rr = .74 * (E.piel.r || 1) + .2 * Math.cos(tb), q = [Math.sin(a) * rr * 1.25, -1.78 + .17 * Math.sin(tb) - .22 * Math.max(0, Math.cos(a)) - .12 * Math.abs(Math.sin(a)), Math.cos(a) * rr * .8 - .3], w = ap(sc.Mb, q); if (w[2] < -.6) continue; const nw = norm(ap(sc.Mb, [Math.sin(a) * Math.cos(tb), Math.sin(tb) - .45, Math.cos(a) * Math.cos(tb) + .3])); mechon(crece(w, norm([nw[0] + (R() - .5) * .7, nw[1] + (R() - .5) * .5, nw[2]]), { largo: .2 + .14 * R(), peso: .28, rigidez: 1, sep: .03, paso: .03, onda: .01 }), .026, mixc(base, R() < .5 ? [250, 238, 214] : [20, 12, 8], R() * .4), { z: .05 }); } }
    for (const q of E.pelaje || []) { const { M, NX, NY, NZ } = B, bw = Mo.BW, n = q.n; for (let k = 0, t = 0; k < n && t < n * 30; t++) { const i = R() * bw | 0, j = R() * Mo.BH | 0, o = j * bw + i; if (M[o] !== q.mat) continue; k++; const w = [((i + .5) / Mo.RB - cx) / s, (cy - (j + .5) / Mo.RB) / s, Z[o]], nn = [NX[o], NY[o], NZ[o]], d = q.dir(w, nn), u = q.esc ? q.esc(w) : 1; mechon(crece([0, 1, 2].map((a) => w[a] + nn[a] * .012), norm([0, 1, 2].map((a) => d[a] + nn[a] * (q.alza ?? .2) + (R() - .5) * (q.azar ?? .3))), { largo: q.largo * u * (.7 + .5 * R()), peso: q.peso ?? .1, rigidez: 1, sep: q.sep ?? .03, onda: q.onda ?? .006, paso: Math.max(.012, q.largo * u / 9) }), q.w * (.5 + .5 * u), mixc(hex(typeof q.c === 'function' ? q.c(w, R) : q.c), R() < .5 ? [255, 244, 220] : [20, 12, 8], R() * (q.var ?? .2)), { z: q.orden ? q.orden(w) : 0, pluma: q.pluma }); } }
    for (const q of E.penachos || []) for (let k = 0; k < (q.n || 160); k++) { const u = R(), a = [0, 1, 2].map((i) => lerp(q.a[i], q.b[i], u) + (R() - .5) * (q.g || .06)), w = toW(a), dir = norm(ap(Mh, q.dir.map((v) => v + (R() - .5) * .25))); mechon(crece(w, dir, { largo: q.largo * (.7 + .4 * R()), peso: q.peso ?? .22, rigidez: 1, sep: .05, onda: .02, paso: .04 }), q.w || .03, mixc(hex(q.c), R() < .5 ? [255, 244, 220] : [20, 12, 8], R() * .15), { z: q.z ?? .9 }); }
    for (const t of E.trenzas || []) trenza(t);
    function trenza(t) { // trenza: gajos alternos a lo largo de un camino
      const r0 = t.p.map((q) => q.length === 4 ? ap(sc.Mb, q) : toW(q)); const pts = []; for (let i = 0; i < r0.length - 1; i++) for (let k = 0; k < 14; k++) { const u = k / 14, a = r0[Math.max(0, i - 1)], b1 = r0[i], c1 = r0[i + 1], d = r0[Math.min(r0.length - 1, i + 2)]; pts.push([0, 1, 2].map((q) => .5 * (2 * b1[q] + (c1[q] - a[q]) * u + (2 * a[q] - 5 * b1[q] + 4 * c1[q] - d[q]) * u * u + (3 * b1[q] - a[q] - 3 * c1[q] + d[q]) * u * u * u))); }
      out.push({ trenza: pts, w: t.g || .08, col: hex(t.c || (E.pelo && E.pelo.c) || E.barba.c), z: 3 + (t.z || 0), aro: t.aro }); }
    out.sort((a, b) => a.z - b.z);
    const Hv = norm([L[0], L[1], L[2] + 1]);
    for (const m of out) {
      if (m.trenza) { pintaTrenza(m); continue; }
      // proyección, recorte por profundidad y luz
      const P2 = m.pts.map((q) => { const X = cx + q[0] * s, Y = cy - q[1] * s, i = X * Mo.RB | 0, j = Y * Mo.RB | 0, o = i < 0 || j < 0 || i >= Mo.BW || j >= Mo.BH ? -1 : j * Mo.BW + i; return [X, Y, q[2], o < 0 || Z[o] < q[2] + (m.o.barba ? .05 : .03)]; });
      let run = []; const n = P2.length; const fl = () => { if (run.length > 2) pinta(run, m, n); run = []; }; for (let i = 0; i < n; i++) if (P2[i][3]) run.push([P2[i][0], P2[i][1], i, m.pts[i]]); else fl(); fl();
    }
    function pinta(r, m, n) {
      const k = r.length, l = [], q2 = [], lu = []; const W0 = m.w * s; for (let i = 0; i < k; i++) { const a = r[Math.max(0, i - 1)], b1 = r[Math.min(k - 1, i + 1)], dx = b1[0] - a[0], dy = b1[1] - a[1], Ln = Math.hypot(dx, dy) || 1, u = r[i][2] / (n - 1), w = W0 * (m.o.pluma ? Math.min(1, .3 + u * 3) * Math.pow(Math.max(0, 1 - u ** 3), .6) : Math.min(1, .45 + u * 4) * Math.pow(Math.max(0, 1 - u), .55)) + .25; l.push([r[i][0] - dy / Ln * w, r[i][1] + dx / Ln * w]); q2.push([r[i][0] + dy / Ln * w, r[i][1] - dx / Ln * w]);
        const p3 = r[i][3], a3 = r[Math.max(0, i - 1)][3], b3 = r[Math.min(k - 1, i + 1)][3], t = norm([b3[0] - a3[0], b3[1] - a3[1], b3[2] - a3[2]]), th = t[0] * Hv[0] + t[1] * Hv[1] + t[2] * Hv[2]; const ce = p3[1] > -.7 ? norm([p3[0], (p3[1] - .1) * .9, p3[2] + .1]) : norm([p3[0] * .9, .15, p3[2] + .5]); lu.push(clamp((m.o.barba ? .24 : .3) + .5 * (ce[0] * L[0] + ce[1] * L[1] + ce[2] * L[2]) + .42 * Math.pow(Math.max(0, 1 - th * th), 7), 0, 1.1)); }
      let lm = 0; for (const v of lu) lm += v; lm /= k; const ink = mixc(m.col, INK, .74), body = mixc(mixc(m.col, INK, .5), mixc(m.col.map((v) => Math.min(255, v * 1.16 + 10)), [214, 196, 168], .16), clamp(lm, 0, 1));
      c.beginPath(); l.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); for (let i = k - 1; i >= 0; i--) c.lineTo(q2[i][0], q2[i][1]); c.closePath(); c.fillStyle = css(body, .97); c.fill();
      // borde de sombra y hebras interiores: se interrumpen donde brilla la luz
      const lin = (f0, w, al, umb) => { let run = []; const fin = () => { if (run.length > 2) trazo(c, run, w, ink, al, R); run = []; }; for (let i = 0; i < k; i++) { if (lu[i] < umb) run.push([lerp(l[i][0], q2[i][0], f0), lerp(l[i][1], q2[i][1], f0), clamp(1.05 - lu[i], .2, 1)]); else fin(); } fin(); };
      const sl = L[0] > 0 ? 1 : 0, ab = (l[k >> 1][0] - q2[k >> 1][0]) * (sl ? 1 : -1) > 0 ? 1 : 0; lin(ab ? 1 : 0, .72, .95, 2); lin(ab ? 0 : 1, .42, .85, 1.0); const nh = W0 > 5 ? 3 : 2; for (let h = 0; h < nh; h++) lin((h + .7 + R() * .6) / (nh + 1), .4, .85, .62 + R() * .42);
      if (lm > .62 && R() < .5) { let run = []; for (let i = 0; i < k; i++) if (lu[i] > .6) run.push([lerp(l[i][0], q2[i][0], .45), lerp(l[i][1], q2[i][1], .45), .5]); if (run.length > 3) trazo(c, run, .5, mixc(m.col, [255, 252, 240], .75), .75, R); }
    }
    function pintaTrenza(m) {
      const ps = m.trenza.map((q) => { const X = cx + q[0] * s, Y = cy - q[1] * s; return [X, Y, q[2]]; }), w = m.w * s; let acc = 0; const ink = mixc(m.col, INK, .75); let k = 0, last = ps[0];
      for (let i = 1; i < ps.length; i++) { acc += Math.hypot(ps[i][0] - ps[i - 1][0], ps[i][1] - ps[i - 1][1]); if (acc < w * .62) continue; acc = 0; k++; const p0 = ps[i], a = ps[Math.max(0, i - 2)], dx = p0[0] - a[0], dy = p0[1] - a[1], ang = Math.atan2(dy, dx), sd = k % 2 ? 1 : -1, sz = w * (1 - .45 * i / ps.length), o = B.Z[Mo.ix(B, clamp(p0[0], 0, 1079), clamp(p0[1], 0, 599))]; if (o > p0[2] + .12) continue;
        c.save(); c.translate(p0[0], p0[1]); c.rotate(ang); c.beginPath(); c.moveTo(-sz * .9, sd * sz * .15); c.bezierCurveTo(-sz * .3, sd * sz * 1.25, sz * .75, sd * sz * 1.05, sz * 1.15, -sd * sz * .15); c.bezierCurveTo(sz * .5, -sd * sz * .35, -sz * .3, -sd * sz * .35, -sz * .9, sd * sz * .15); c.closePath(); c.fillStyle = css(mixc(m.col, [255, 246, 224], sd * -Math.sign(L[0]) > 0 ? .02 : .24)); c.fill(); c.strokeStyle = css(ink, .95); c.lineWidth = 1.3; c.stroke(); c.lineWidth = .7; for (let h = 0; h < 4; h++) { const f0 = .2 + h * .22; c.beginPath(); c.moveTo(-sz * .75, sd * sz * (.15 + .1 * f0)); c.bezierCurveTo(-sz * .2, sd * sz * 1.15 * f0, sz * .6, sd * sz * .9 * f0, sz * 1.0, -sd * sz * .1); c.stroke(); } c.restore(); last = p0; }
      if (m.aro) { const p0 = ps[Math.floor(ps.length * .86)], a = ps[Math.floor(ps.length * .8)], ang = Math.atan2(p0[1] - a[1], p0[0] - a[0]); c.save(); c.translate(p0[0], p0[1]); c.rotate(ang); c.fillStyle = m.aro; c.strokeStyle = css(INK); c.lineWidth = 1.2; c.beginPath(); c.rect(-w * .4, -w * .62, w * .8, w * 1.24); c.fill(); c.stroke(); c.lineWidth = .7; for (let q = -2; q < 3; q++) { c.beginPath(); c.moveTo(-w * .4, q * w * .25); c.lineTo(w * .4, q * w * .25 + 2); c.stroke(); } c.restore(); }
    }
  }
  G.PELO = { linea, dibuja };
})(window);
