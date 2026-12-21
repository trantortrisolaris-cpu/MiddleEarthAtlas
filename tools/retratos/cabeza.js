// Escultura procedural de una cabeza humana (campo de distancias) con rasgos ajustables.
// Unidades: la cabeza mide ~2,27 de barbilla a coronilla; ojos en y = 0; +z hacia la cara.
(function (G) {
  const S = Math.sqrt, abs = Math.abs, max = Math.max, min = Math.min;
  const smin = (a, b, k) => { const h = k - abs(a - b); return h > 0 ? min(a, b) - h * h / (4 * k) : min(a, b); };
  const smax = (a, b, k) => { const h = k - abs(a - b); return h > 0 ? max(a, b) + h * h / (4 * k) : max(a, b); };
  const len = (x, y, z) => S(x * x + y * y + z * z);
  const ell = (x, y, z, a, b, c) => { const k0 = len(x / a, y / b, z / c), k1 = len(x / (a * a), y / (b * b), z / (c * c)); return k1 < 1e-9 ? -min(a, b, c) : k0 * (k0 - 1) / k1; };
  // cápsula de radio variable
  const cap = (x, y, z, ax, ay, az, bx, by, bz, ra, rb) => { const ux = bx - ax, uy = by - ay, uz = bz - az, px = x - ax, py = y - ay, pz = z - az; let t = (px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz); t = t < 0 ? 0 : t > 1 ? 1 : t; return len(px - ux * t, py - uy * t, pz - uz * t) - ra - (rb - ra) * t; };
  const gauss = (d, w) => Math.exp(-d * d / (w * w));
  const sm01 = (a, b, v) => { const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a); return t * t * (3 - 2 * t); };
  const DEF = {
    cara: 1, mandibula: 1, angulo: 1, menton: 1, mentonAncho: 1, mentonLargo: 0, pomulo: 1, flaco: .25, gordo: 0,
    nariz: 1, narizAncha: 1, giba: .25, punta: 0, ceno: 1, ojo: 1, abre: 1, rasgado: 0, hundido: .3, labio: 1, boca: 1, sonrisa: 0,
    edad: .15, frente: 1, oreja: 'h', bolsas: 0, cuello: 1, hoyuelo: 0, surcoFrente: 0,
  };
  // devuelve { d(x,y,z), mat, punto característico… }; mat: 0 piel, 1 ojo
  function cabeza(P0) {
    const P = Object.assign({}, DEF, P0), o = { mat: 0, P };
    const fw = .58 * P.cara, jw = .425 * P.mandibula * P.cara, ey = 0, ex = .31, er = .15 * P.ojo, ez = .655 - .05 * P.hundido - .15 * (P.ojo - 1);
    const nl = P.nariz, nw = P.narizAncha, tipz = .975 + .13 * nl, tipy = -.37 - .05 * (nl - 1) * 2 + .05 * P.punta;
    const chy = -1.0 - P.mentonLargo * .12, mw = .235 * P.boca, sonr = P.sonrisa, age = P.edad;
    const up = .5 * P.abre, lo = .37 * P.abre * (sonr > 0 ? 1 - .25 * sonr : 1);
    o.ojoC = [ex, ey, ez]; o.er = er;
    // elevación del borde de los párpados para un azimut dado (a>0 hacia la sien)
    const HW = 1.02;
    o.parp = (a) => { const u = min(1, abs(a - .04) / HW), w = 1 - u * u, t = P.rasgado * .16 * a; return [up * Math.pow(w, .62) * (1 - .1 * a) + t - .02, -lo * Math.pow(w, .8) + t - .02]; };
    const ear = (x, y, z) => {
      // sistema local de la oreja: u hacia fuera, v arriba, w atrás
      const dx = x - .685 * (.4 + .6 * P.cara), dy = y + .07, dz = z + .04; if (dx * dx + dy * dy + dz * dz > .8) return 1;
      const c = .93, s = .37; // girada hacia fuera
      const uu = dx * c - dz * s, ww = -(dx * s + dz * c) + .12, vv = dy - ww * .18;
      let d;
      if (P.oreja === 'elfo' || P.oreja === 'hobbit' || P.oreja === 'orco') {
        const h = P.oreja === 'elfo' ? .56 : P.oreja === 'orco' ? .62 : .36, bk = P.oreja === 'orco' ? .42 : .16;
        d = ell(uu - .02, vv + .02, ww - .02, .05, .235, .135);
        const e = cap(uu, vv, ww, .02, .08, .02, .06, h, bk, .1, .012); d = smin(d, max(e, abs(uu - .02 - max(0, vv) * .08) - .032), .07);
        d = smax(d, -ell(uu - .075, vv - .05, ww + .015, .05, P.oreja === 'hobbit' ? .19 : .24, .075), .03);
      } else {
        d = ell(uu - .02, vv - .0, ww - .02, .05, .265, .155);
        d = smax(d, -ell(uu - .075, vv - .03, ww + .01, .05, .19, .092), .03);
        d = smin(d, cap(uu, vv, ww, .05, .13, .06, .05, -.08, .055, .018, .018), .03);
      }
      d = smax(d, -ell(uu - .06, vv + .045, ww + .045, .06, .07, .05), .03);
      d = smin(d, ell(uu - .045, vv + .05, ww + .115, .03, .05, .03), .03);
      d = smin(d, ell(uu - .02, vv + .235, ww + .03, .032, .06, .055), .05);
      return d;
    };
    o.d = (X, y, z) => {
      const x = abs(X) , bound = len(X, (y - .02) * .82, z) - 1.35; o.mat = 0; if (bound > .4) return bound;
      // cráneo y macizo facial
      let d = ell(x, y - .27, z + .07, .735 * (.5 + .5 * P.cara), .86 * (.6 + .4 * P.frente), .95);
      d = smin(d, ell(x, y + .33, z - .2, fw, .78, .64), .22);
      d = smax(d, -(len(x - .98, y - .22, z - .46) - .29), .25); // sien
      // mandíbula y mentón
      d = smin(d, cap(x, y, z, jw + .02, -.56, .06, .13 * P.mentonAncho, chy + .02, .60 + .06 * P.menton, .13 * P.angulo, .135), .2);
      d = smin(d, ell(x, y - chy, z - .64 - .1 * P.menton, .17 * P.mentonAncho, .13, .14), .14);
      if (P.hoyuelo) d += .02 * P.hoyuelo * gauss(x, .035) * gauss(y - chy, .1) * (z > .5 ? 1 : 0);
      // pómulos, mejillas
      d = smin(d, ell(x - .42 * P.cara, y + .27, z - .47, .16, .13 * (.6 + .4 * P.pomulo), .2 + .02 * (P.pomulo - 1)), .2);
      if (P.gordo > 0) { d = smin(d, ell(x - .34, y + .52, z - .42, .27 * (.7 + .5 * P.gordo), .27, .32), .16); d = smin(d, ell(x, y + 1.0, z - .28, .42 * P.gordo + .1, .2, .42), .2); }
      if (P.flaco > 0) d = smax(d, -ell(x - .62 * P.cara, y + .56, z - .62, .17, .3, .24), .28 * (1.1 - min(1, P.flaco)) + .08);
      if (sonr > 0) d = smin(d, ell(x - .34, y + .28, z - .60, .13, .1, .11), .1) ;
      // hocico (dientes)
      d = smin(d, ell(x, y + .66, z - .50, .29, .27, .355), .2);
      // cuencas
      d = smax(d, -ell(x - .30, y - .03, z - .90, .17, .13, .14 + .06 * P.hundido), .18);
      // arco superciliar
      const by = .2 - .02 * P.ceno;
      d = smin(d, cap(x, y, z, .11, by - .03, .80, .42, by + .035, .60, .062 + .03 * P.ceno, .05 + .012 * P.ceno), .14);
      d += (.012 + .012 * P.ceno) * gauss(x, .035) * gauss(y - .17, .09) * (z > .6 ? 1 : 0) * (P.ceno > 1.1 ? 1.6 : .6);
      // nariz
      let n = cap(x, y, z, 0, .10, .80, 0, tipy + .05, tipz - .12, .062 * (.6 + .4 * nw), .092 * (.5 + .5 * nw));
      if (P.giba > 0) n = smin(n, ell(x, y + .08, z - .87 - .02 * nl, .055, .14, .055 + .06 * P.giba), .08);
      n = smin(n, ell(x, y - tipy, z - tipz + .105, .1 * (.5 + .5 * nw), .09, .1), .07);
      n = smin(n, ell(x - .118 * nw, y - tipy + .035, z - tipz + .235, .062, .068, .095), .06);
      d = smin(d, n, .085);
      d = smax(d, -ell(x - .058 * nw, y - tipy + .105, z - tipz + .175, .032 * nw, .05, .062), .025); // ventanas
      d += .012 * gauss(x - .2 * nw, .022) * gauss(y - tipy + .02, .07) * (z > .5 ? 1 : 0); // surco del ala
      d += .012 * gauss(x, .028) * gauss(y + .545, .055) * (z > .6 ? 1 : 0); // filtro
      // labios
      const my = -.665 + sonr * .22 * x * x / .06 * .25, lx = min(x, mw), L = P.labio, arc = .765 + .105 * S(max(0, 1 - (lx / (mw * 1.35)) ** 2)) * 1.05, u = lx / mw;
      const du = len(x - lx, (y - my - .034 * (1 - .55 * u) - .008 * gauss(x - .06, .045)) * 1.05, z - arc + .022) - .043 * (1 - .72 * u * u) * (.6 + .4 * L);
      const dl = len(x - lx, (y - my + .048 * (1 - .5 * u)), z - arc + .03) - .056 * (1 - .75 * u * u) * (.55 + .45 * L);
      d = smin(d, du, .035); d = smin(d, dl, .035);
      d = smax(d, -(len(x - lx, (y - my) * 2.2, z - arc - .045) - .036), .022);
      d += .014 * gauss(x - mw - .015, .03) * gauss(y - my, .04) * (z > .4 ? 1 : 0);
      d += .02 * gauss(y + .81, .045) * gauss(x, .17) * (z > .6 ? 1 : 0); // surco mentolabial
      // surcos nasogenianos y edad
      if (z > .3) {
        const t = (-.40 - y) / .36, tc = max(0, min(1, t)), nx = .185 + .15 * Math.pow(tc, .75) + sonr * .04; // línea del surco
        if (t > -.2 && t < 1.2) { const q = x - nx, wv = sm01(-.1, .25, t) * (1 - sm01(.55, 1.12, t)); d += (.004 + .021 * age + .016 * sonr) * wv * (gauss(q + .008, .026 + .02 * tc) - .9 * gauss(q - .055, .05)); }
        if (age > .35) { const a = age - .35; // bolsas, patas de gallo, arrugas de la frente, comisuras
          { const yb = y + .25 - 1.6 * (x - .3) * (x - .3); d -= .028 * a * gauss(x - .3, .12) * gauss(yb - .055, .035); d += .026 * a * gauss(x - .3, .11) * gauss(yb, .02); d += .02 * a * gauss(x - .47, .07) * (gauss(yb - .11, .012) + gauss(y + .02 + (x - .47) * .3, .012) + gauss(y - .06 - (x - .47) * .7, .012)); }
          d += .02 * a * gauss(x - .3, .035) * gauss(y + .84, .1);
        }
        const sf = max(P.surcoFrente, age * 1.1 - .4); if (sf > 0 && y > .28) d += .011 * sf * (.5 + .5 * Math.sin((y + .05 * Math.cos(x * 5)) * 62)) * gauss(x, .4) * sm01(.28, .36, y) * (1 - sm01(.6, .72, y));
      }
      if (P.extra) d = P.extra(X, y, z, d, { smin, smax, ell, cap, gauss });
      // párpados y globo ocular
      const qx = x - ex, qy = y - ey, qz = z - ez, ql = len(qx, qy, qz);
      if (ql < .5) {
        const az = Math.atan2(qx, qz), el = Math.asin(max(-1, min(1, qy / (ql + 1e-9)))), pp = o.parp(az), op = max(el - pp[0], pp[1] - el) * er;
        let lid = ql - er * 1.17; const opw = max(op, (abs(az - .04) - HW) * er);
        d = smin(d, lid, .05);
        d += .012 * gauss(el - pp[0] - .3, .09) * (abs(az) < 1.1 && qz > 0 ? 1 : 0); // pliegue del párpado
        d = smax(d, -max(opw, ql - er * 1.6, -qz + .0), .014);
        const e = min(ql - er, len(qx - .0, qy, qz - er * .35) - er * .72); if (e < d) { d = e; o.mat = 1; }
      }
      const de = ear(x, y, z); if (de < .25) d = smin(d, de, .035);
      return d;
    };
    return o;
  }
  G.CAB = { cabeza, smin, smax, len, ell, cap, gauss, sm01 };
})(typeof window !== 'undefined' ? window : globalThis);
