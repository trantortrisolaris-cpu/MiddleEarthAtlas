/* Crónica de la Tierra Media — motor del mapa (canvas por teselas con niveles de detalle). */
(() => {
'use strict';
const C = { sea: '#cfc199', land: '#f3e8c8', ink: '#2a1f14', red: '#9b2a1b', river: '#54686a', road: '#8a4f2a', soft: '#5a4630', gold: '#a87d12', water: '#38504f' };
const DPR = Math.min(2, window.devicePixelRatio || 1);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, v) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const A = (o) => o.a === undefined ? -INF : o.a;
const B = (o) => o.b === undefined ? INF : o.b;
const liveAt = (o, t) => t >= A(o) && t < B(o);
const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ================= utilidades geométricas =================
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function hash(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function hash3(a, b, c) { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2246822519); h = Math.imul(h ^ h >>> 13, 1274126177); return (h ^ h >>> 16) >>> 0; }
function roughen(pts, closed, amp, iters, seed) {
  const rnd = mulberry32(seed);
  let a = pts.map((p) => p.slice());
  for (let it = 0; it < iters; it++) {
    const out = [];
    const n = closed ? a.length : a.length - 1;
    for (let i = 0; i < n; i++) {
      const p = a[i], q = a[(i + 1) % a.length];
      out.push(p);
      const dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy) || 1;
      const off = (rnd() * 2 - 1) * Math.min(len * amp, 30);
      out.push([(p[0] + q[0]) / 2 - dy / len * off, (p[1] + q[1]) / 2 + dx / len * off]);
    }
    if (!closed) out.push(a[a.length - 1]);
    a = out;
  }
  return a;
}
function bbox(pts) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of pts) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return { x0, y0, x1, y1 };
}
function pointInPoly(x, y, pts, bb) {
  if (bb && (x < bb.x0 || x > bb.x1 || y < bb.y0 || y > bb.y1)) return false;
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
    if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
  }
  return inside;
}
function samplePolyline(pts, step) {
  const out = [];
  let carry = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
    const len = Math.hypot(x2 - x1, y2 - y1);
    if (!len) continue;
    let d = carry;
    while (d <= len) {
      const k = d / len;
      out.push({ x: x1 + (x2 - x1) * k, y: y1 + (y2 - y1) * k, nx: -(y2 - y1) / len, ny: (x2 - x1) / len });
      d += step;
    }
    carry = d - len;
  }
  return out;
}
function distSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
  const k = l2 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
  return Math.hypot(px - ax - dx * k, py - ay - dy * k);
}
function addPoly(p, pts, closed) {
  p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]);
  if (closed) p.closePath();
}
function addSmooth(p, pts, closed) {
  const n = pts.length;
  if (n < 3) return addPoly(p, pts, closed);
  if (closed) {
    p.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; p.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
    p.closePath();
  } else {
    p.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n - 1; i++) { const a = pts[i], b = pts[i + 1]; p.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
    p.lineTo(pts[n - 1][0], pts[n - 1][1]);
  }
}
function mk(pts, closed, amp, iters, seed, sm) {
  const rp = amp ? roughen(pts, closed, amp, iters, seed) : pts.map((p) => p.slice());
  const path = new Path2D();
  (sm ? addSmooth : addPoly)(path, rp, closed);
  return { pts: rp, path, bb: bbox(rp) };
}
const hit = (bb, t, m = 0) => !(bb.x1 < t.x0 - m || bb.x0 > t.x1 + m || bb.y1 < t.y0 - m || bb.y0 > t.y1 + m);

// ================= preparación de la geografía =================
const LANDS = [
  { id: 'first', b: SINK, g: mk(LAND.first, true, .17, 6, 11) },
  { id: 'later', a: SINK, g: mk(LAND.later, true, .17, 6, 11) },
  ...ISLANDS.map((is, i) => ({ id: is.id, a: is.a, b: is.b, g: mk(is.pts, true, .2, is.small ? 3 : 5, 100 + i) })),
  { id: 'numenor', a: RAISE_NUMENOR, b: SINK_NUMENOR, g: mk(NUMENOR, true, .12, 5, 77) },
];
const GHOSTS = [{ a: SINK, g: LANDS[0].g }, { a: SINK_NUMENOR, g: LANDS[LANDS.length - 1].g }];
LAKES.forEach((lk, i) => { lk.g = mk(lk.pts, true, .15, 4, 300 + i, true); });
RIVERS.forEach((r, i) => {
  r.g = mk(r.pts, false, .13, 5, 500 + i);
  const n = r.g.pts.length, parts = 4;
  r.parts = [];
  for (let k = 0; k < parts; k++) {
    const s = Math.floor(n * k / parts), e = Math.min(n, Math.floor(n * (k + 1) / parts) + 1);
    const pts = r.g.pts.slice(s, e), p = new Path2D();
    addSmooth(p, pts, false);
    r.parts.push({ path: p, bb: bbox(pts), f: .45 + .55 * (k + 1) / parts });
  }
});
FORESTS.forEach((f, i) => { f.g = mk(f.pts, true, .21, 5, 1800 + i, true); });
MARSHES.forEach((m, i) => { m.id = 'marsh' + i; m.g = mk(m.pts, true, .24, 4, 2100 + i, true); });
ROADS.forEach((r, i) => { r.g = mk(r.pts, false, .05, 3, 2300 + i, true); });
BORDERS.forEach((b, i) => { b.g = mk(b.pts, !!b.closed, .04, 3, 2400 + i, true); });
WASTES.forEach((w, i) => { w.g = mk(w.pts, true, .1, 4, 2600 + i, true); });
// puentes: cruces de caminos y ríos
const BRIDGES = [];
(() => {
  const X = (p1, p2, p3, p4) => {
    const d = (p2[0] - p1[0]) * (p4[1] - p3[1]) - (p2[1] - p1[1]) * (p4[0] - p3[0]);
    if (!d) return null;
    const ua = ((p3[0] - p1[0]) * (p4[1] - p3[1]) - (p3[1] - p1[1]) * (p4[0] - p3[0])) / d;
    const ub = ((p3[0] - p1[0]) * (p2[1] - p1[1]) - (p3[1] - p1[1]) * (p2[0] - p1[0])) / d;
    return ua >= 0 && ua <= 1 && ub >= 0 && ub <= 1 ? [p1[0] + ua * (p2[0] - p1[0]), p1[1] + ua * (p2[1] - p1[1])] : null;
  };
  for (const rd of ROADS) for (const rv of RIVERS) {
    const a = Math.max(A(rd), A(rv)), b = Math.min(B(rd), B(rv));
    if (a >= b) continue;
    const P = rd.g.pts, Q = rv.g.pts;
    for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < Q.length - 1; j++) {
      const x = X(P[i], P[i + 1], Q[j], Q[j + 1]);
      if (!x || BRIDGES.some((o) => Math.hypot(o.x - x[0], o.y - x[1]) < 8)) continue;
      const f = .45 + .55 * Math.min(4, Math.floor(j / (Q.length / 4)) + 1) / 4;
      BRIDGES.push({ x: x[0], y: x[1], ang: Math.atan2(Q[j + 1][1] - Q[j][1], Q[j + 1][0] - Q[j][0]), w: rv.w * f, a, b });
    }
  }
})();
RANGES.forEach((r) => {
  if (['ephel', 'lithui', 'morgai', 'angmar'].includes(r.id)) r.dark = 1;
  r.bb = r.ring ? { x0: r.ring[0] - r.ring[2] - 20, x1: r.ring[0] + r.ring[2] + 20, y0: r.ring[1] - r.ring[2] - 30, y1: r.ring[1] + r.ring[2] + 20 }
    : (() => { const b = bbox(r.pts), m = (r.wd || 12) / 2 + 20; return { x0: b.x0 - m, x1: b.x1 + m, y0: b.y0 - m - 15, y1: b.y1 + m }; })();
});
HILLS.forEach((h, i) => { h.id = 'hill' + i; const b = bbox(h.pts); h.bb = { x0: b.x0 - 25, x1: b.x1 + 25, y0: b.y0 - 25, y1: b.y1 + 20 }; });
const landsAt = (t) => LANDS.filter((l) => liveAt(l, t));
function isLand(x, y, lands) {
  for (const l of lands) if (pointInPoly(x, y, l.g.pts, l.g.bb)) {
    for (const lk of LAKES) if (pointInPoly(x, y, lk.g.pts, lk.g.bb)) return false;
    return true;
  }
  return false;
}
// zonas de cultivo (setos y campos al acercarse)
const FIELDS = [
  { id: 'comarca', a: TA(1601), pts: BORDERS.find((b) => b.id === 'comarca').pts },
  { id: 'gamos', a: TA(2340), pts: BORDERS.find((b) => b.id === 'gamos').pts },
  { id: 'bree', a: SA(3320), circle: [1208, 530, 9] },
  { id: 'pelennor', a: SA(3320), circle: [1682, 1068, 14] },
  { id: 'edoras', a: TA(2569), circle: [1530, 1018, 9] },
  { id: 'lossarnach', a: SA(3320), circle: [1675, 1100, 10] },
  { id: 'lebennin', a: SA(3320), circle: [1640, 1176, 16] },
  { id: 'dale', a: TA(1999), circle: [1808, 345, 8] },
  { id: 'esgaroth', a: TA(1980), circle: [1862, 398, 8] },
  { id: 'armenelos', a: SA(32), b: SINK_NUMENOR, circle: [362, 1056, 18] },
  { id: 'annuminas', a: SA(3320), b: TA(1974), circle: [1088, 426, 8] },
  { id: 'ostinedhil', a: SA(750), b: SA(1697), circle: [1372, 662, 10] },
];
FIELDS.forEach((f) => {
  if (f.circle) { const [x, y, r] = f.circle, pts = []; for (let a = 0; a < 24; a++) pts.push([x + Math.cos(a / 24 * Math.PI * 2) * r, y + Math.sin(a / 24 * Math.PI * 2) * r * .85]); f.pts = pts; }
  f.g = mk(f.pts, true, .08, 2, hash(f.id), true);
});
const SHIRE_POLY = FIELDS[0].g, BUCK_POLY = FIELDS[1].g;

// ---------- tributarios generados ----------
const TRIBS = [];
(() => {
  RIVERS.forEach((r, ri) => {
    if (r.w < .8) return;
    const rnd = mulberry32(4000 + ri);
    const lands = [r.b === SINK ? LANDS[0] : LANDS[1]];
    const s = samplePolyline(r.g.pts, 13 + 6 / r.w);
    s.forEach((p, i) => {
      if (i < 2 || i > s.length - 2 || rnd() < .25) return;
      const side = rnd() < .5 ? -1 : 1;
      const tx = p.ny, ty = -p.nx;
      const ang = (.55 + rnd() * .5);
      let dx = side * p.nx * Math.sin(ang) - tx * Math.cos(ang) * .8, dy = side * p.ny * Math.sin(ang) - ty * Math.cos(ang) * .8;
      const dl = Math.hypot(dx, dy); dx /= dl; dy /= dl;
      const len = (9 + rnd() * 18) * (.7 + r.w * .25);
      const pts = [[p.x, p.y]];
      let x = p.x, y = p.y;
      for (let k = 1; k <= 3; k++) {
        const bend = (rnd() - .5) * .9;
        const cx = dx * Math.cos(bend) - dy * Math.sin(bend), cy = dx * Math.sin(bend) + dy * Math.cos(bend);
        x += cx * len / 3; y += cy * len / 3; pts.push([x, y]);
      }
      if (!isLand(x, y, lands) || !isLand(pts[2][0], pts[2][1], lands)) return;
      const g = mk(pts, false, .18, 3, 6000 + ri * 97 + i, true);
      TRIBS.push({ a: r.a, b: r.b, g, small: false });
      if (rnd() < .7) {
        const m = g.pts[Math.floor(g.pts.length * (.35 + rnd() * .3))];
        const s2 = rnd() < .5 ? -1 : 1, l2 = 4 + rnd() * 6;
        const ex = m[0] + (-dy * s2 * .8 + dx * .6) * l2, ey = m[1] + (dx * s2 * .8 + dy * .6) * l2;
        if (isLand(ex, ey, lands)) TRIBS.push({ a: r.a, b: r.b, small: true, g: mk([m, [(m[0] + ex) / 2 + (rnd() - .5) * 2, (m[1] + ey) / 2 + (rnd() - .5) * 2], [ex, ey]], false, .2, 2, 7000 + TRIBS.length, true) });
      }
    });
  });
})();

// ---------- glifos con niveles de detalle ----------
const LVF = [1.6, 1, .5, .25];
const MLV = [2.8, 1.95, 1.2];
const mtnLevel = (sz) => sz < .6 ? 0 : sz < 1.2 ? 1 : 2;
const treeLevel = (sz) => sz < .5 ? 0 : sz < 2.2 ? 1 : sz < 4.5 ? 2 : 3;
function mglyph(x, y, sc, rnd, dark) { return { x, y, w: 8 * sc * (.8 + rnd() * .4), h: 13 * sc * (.8 + rnd() * .45), px: x + (rnd() - .5) * 3 * sc, dark }; }
function rangeGlyphs(r, li) {
  r._g = r._g || [];
  if (r._g[li]) return r._g[li];
  const f = MLV[li], rnd = mulberry32(900 + hash(r.id) + li * 7919), out = [];
  if (r.ring) {
    const [cx, cy, rad] = r.ring, rows = 1;
    for (let row = 0; row < rows; row++) {
      const rr = rad + row * 7 * f, step = 10.5 * r.s * f / rr;
      for (let a = row * step / 2; a < Math.PI * 2; a += step) out.push(mglyph(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * .8 + 6, r.s * f * (.85 + rnd() * .3), rnd, r.dark));
    }
  } else {
    const step = 10.5 * r.s * f, wd = r.wd || 12;
    const rows = Math.max(1, Math.round(wd / (step * .95)));
    const samples = samplePolyline(r.pts, step), n = samples.length;
    samples.forEach((p, i) => {
      const endk = Math.min(1, (Math.min(i, n - 1 - i) + 1) / Math.max(1, rows * .6));
      for (let k = 0; k < rows; k++) {
        const o = rows === 1 ? (rnd() - .5) * step * .4 : (-wd / 2 + (k + .5) * wd / rows) * (.55 + .45 * endk) + (rnd() - .5) * step * .5;
        const edge = rows === 1 ? 0 : Math.abs(o) / (wd / 2);
        if (edge > .7 && rnd() < .35) continue;
        const sc = r.s * f * (1 - .38 * Math.min(1, edge)) * (.8 + rnd() * .45) * (.7 + .3 * endk);
        out.push(mglyph(p.x + p.nx * o + (rnd() - .5) * step * .35, p.y + p.ny * o + (rnd() - .5) * step * .35, sc, rnd, r.dark));
      }
    });
  }
  out.sort((a, b) => a.y - b.y || a.x - b.x);
  if (r.snow) out.forEach((g) => { g.snow = 1; });
  return (r._g[li] = out);
}
function peakGlyphs(p, li) {
  p._g = p._g || [];
  if (p._g[li]) return p._g[li];
  const rnd = mulberry32(1300 + hash(p.id)), f = [2, 1.5, 1.1][li], out = [];
  if (p.triple) {
    out.push(mglyph(p.x - 16 * f, p.y + 4 * f, p.s * f * .8, rnd, 2), mglyph(p.x + 16 * f, p.y + 4 * f, p.s * f * .8, rnd, 2), mglyph(p.x, p.y + 8 * f, p.s * f, rnd, 2));
  } else out.push(mglyph(p.x, p.y, p.s * f, rnd, 0));
  out.forEach((g) => { g.peak = p; g.snow = p.snow; });
  return (p._g[li] = out);
}
function forestTrees(f, li) {
  f._t = f._t || [];
  if (f._t[li]) return f._t[li];
  const fct = LVF[li], sp = 8.5 * fct * (f.light ? 1.8 : 1), rnd = mulberry32(1700 + hash(f.id) + li * 31);
  const { x0, y0, x1, y1 } = f.g.bb, rows = [];
  for (let y = y0 + sp * .5, row = 0; y <= y1 + sp; y += sp * .78, row++) {
    const xs = [], ys = [], rs = [];
    for (let x = x0 + (row % 2) * sp / 2; x <= x1; x += sp) {
      const tx = x + (rnd() - .5) * sp * .35, ty = y + (rnd() - .5) * sp * .3;
      if (!pointInPoly(tx, ty, f.g.pts, f.g.bb)) continue;
      let lake = false;
      for (const lk of LAKES) if (pointInPoly(tx, ty, lk.g.pts, lk.g.bb)) { lake = true; break; }
      if (lake) continue;
      xs.push(tx); ys.push(ty); rs.push((3.3 + rnd() * 1.1) * fct * (f.light ? .85 : 1));
    }
    if (xs.length) rows.push({ y, xs, ys, rs, x0: Math.min(...xs) - 6 * fct, x1: Math.max(...xs) + 6 * fct, r: 4.4 * fct });
  }
  return (f._t[li] = rows);
}
function hillGlyphs(h, li) {
  h._g = h._g || [];
  if (h._g[li]) return h._g[li];
  const f = LVF[li], rnd = mulberry32(1500 + hash(h.id) + li * 13), out = [];
  const rows = (h.w || 1) * [1, 1, 2, 3][li];
  samplePolyline(h.pts, 9 * f).forEach((p) => {
    for (let k = 0; k < rows; k++) {
      const o = rows === 1 ? 0 : (k - (rows - 1) / 2) * 7 * f;
      out.push({ x: p.x + p.nx * o + (rnd() - .5) * 4 * f, y: p.y + p.ny * o + (rnd() - .5) * 4 * f, w: (6 + rnd() * 2) * f, h: 8 * f * (.8 + rnd() * .4) });
    }
  });
  out.sort((a, b) => a.y - b.y);
  return (h._g[li] = out);
}
function marshGlyphs(m, li) {
  m._g = m._g || [];
  if (m._g[li]) return m._g[li];
  const f = LVF[li], sp = 7 * f, rnd = mulberry32(2200 + hash(m.id) + li), out = [];
  const { x0, y0, x1, y1 } = m.g.bb;
  for (let y = y0 + sp / 2, row = 0; y < y1; y += sp * .8, row++) {
    for (let x = x0 + (row % 2) * sp / 2; x < x1; x += sp) {
      const tx = x + (rnd() - .5) * sp * .5, ty = y + (rnd() - .5) * sp * .4;
      if (pointInPoly(tx, ty, m.g.pts, m.g.bb)) out.push({ x: tx, y: ty, s: f * (.8 + rnd() * .4) });
    }
  }
  return (m._g[li] = out);
}

// ================= estado temporal =================
let TNOW = -1600;
const SEL = { ok: false, lv: [] };
const LAYERS = { chars: true, events: true, roads: true, borders: true, minor: true };
const placeState = (p, t) => { const a = A(p), b = B(p), z = p.z === undefined ? b : p.z; return t >= a && t < b ? 1 : (t >= b && t < z ? 2 : 0); };
function placeName(p, t) {
  if (typeof p.n === 'string') return p.n;
  let nm = p.n[0][1];
  for (const [from, n] of p.n) if (t >= from) nm = n;
  return nm;
}
const allNames = (p) => typeof p.n === 'string' ? [p.n] : p.n.map((x) => x[1]);
const isengardState = (t) => t < SA(3320) ? 0 : t < TA(2990) ? 1 : t < TA(3019, 3, 3) ? 2 : 3;
const TOWN_K = new Set(['city', 'haven', 'fort', 'village', 'inn']);
const TOWN_SPECIAL = new Set(['baraddur', 'baraddur2', 'minastirith', 'imladris', 'carasgaladhon', 'minasmorgul', 'argonath', 'erebor', 'bagend', 'menegroth', 'nargothrond', 'gondolin']);
function signature(t) {
  let s = '';
  const add = (o) => { s += liveAt(o, t) ? '1' : '0'; };
  LANDS.forEach(add); LAKES.forEach(add); RIVERS.forEach(add); RANGES.forEach(add); PEAKS.forEach(add);
  HILLS.forEach(add); FORESTS.forEach(add); MARSHES.forEach(add); FIELDS.forEach(add); WASTES.forEach(add);
  s += '|' + (t >= SA(1000) ? 1 : 0);
  if (LAYERS.roads) ROADS.forEach(add); else s += 'r';
  if (LAYERS.borders) BORDERS.forEach(add); else s += 'b';
  s += '|';
  PLACES.forEach((p) => { if (SEL.ok || TOWN_K.has(p.k) || TOWN_SPECIAL.has(p.id)) s += placeState(p, t); });
  if (SEL.ok) s += 'S' + ageOf(t) + [SA(2250), TA(1), TA(1601), TA(2475), TA(2510)].filter((q) => t >= q).length;
  s += isengardState(t) + (t >= TA(2002) ? 'm' : '') + (t >= TA(2954) ? 'r' : '');
  return s;
}

// ================= vista =================
const wrap = $('#map-wrap'), baseC = $('#base'), overC = $('#over');
const bctx = baseC.getContext('2d'), octx = overC.getContext('2d');
let W = 1, H = 1;
const view = { cx: 1200, cy: 720, s: .5 };
const S_MAX = 22;
const sMin = () => Math.min(W / 2700, H / 1700) * .92;
function clampView() {
  view.s = clamp(view.s, sMin(), S_MAX);
  view.cx = clamp(view.cx, -150, 2550);
  view.cy = clamp(view.cy, -100, 1600);
}
const toScreen = (x, y) => [(x - view.cx) * view.s + W / 2, (y - view.cy) * view.s + H / 2];
const toMap = (sx, sy) => [(sx - W / 2) / view.s + view.cx, (sy - H / 2) / view.s + view.cy];
let needBase = true, needOver = true;
function resize() {
  W = wrap.clientWidth || 1; H = wrap.clientHeight || 1;
  const hb = document.getElementById('header').getBoundingClientRect();
  document.documentElement.style.setProperty('--hdr-h', Math.round(hb.bottom + 8) + 'px');
  for (const c of [baseC, overC]) { c.width = Math.round(W * DPR); c.height = Math.round(H * DPR); }
  clampView(); needBase = true; needOver = true;
}

// ================= teselas =================
const TS = 256, TDPR = DPR, S0 = .125, LMAX = 15;
const levelScale = (L) => S0 * Math.pow(2, L / 2);
const levelFor = (s) => clamp(Math.round(2 * Math.log2(s / S0)), 0, LMAX);
const tiles = new Map(), latest = new Map();
const MAX_TILES = Math.max(60, Math.min(220, Math.floor(95e6 / ((TS * TDPR) ** 2 * 4))));
let SIG = '', useCounter = 0;
function getTile(L, i, j, sig) { const t = tiles.get(L + '/' + i + '/' + j + '/' + sig); if (t) t.used = ++useCounter; return t; }
function anyTile(L, i, j) { const k = latest.get(L + '/' + i + '/' + j); const t = k && tiles.get(k); if (t) t.used = ++useCounter; return t; }
function storeTile(L, i, j, sig, canvas) {
  const key = L + '/' + i + '/' + j + '/' + sig;
  tiles.set(key, { canvas, used: ++useCounter, L, i, j });
  latest.set(L + '/' + i + '/' + j, key);
  if (tiles.size > MAX_TILES) {
    const arr = [...tiles.entries()].sort((a, b) => a[1].used - b[1].used);
    for (let k = 0; k < arr.length - MAX_TILES + 10; k++) {
      tiles.delete(arr[k][0]);
      const lk = arr[k][1].L + '/' + arr[k][1].i + '/' + arr[k][1].j;
      if (latest.get(lk) === arr[k][0]) latest.delete(lk);
    }
  }
}

// ================= relieve pintado: una imagen por era con sombreado, biomas y mar con profundidad =================
const RELIEF = { key: null, c: null, F: null };
function vnoise(seed) {
  const r = mulberry32(seed), p = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  const P = new Uint8Array(512); for (let i = 0; i < 512; i++) P[i] = p[i & 255];
  const V = new Float32Array(256); for (let i = 0; i < 256; i++) V[i] = r();
  return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), X = xi & 255, Y = yi & 255, X1 = (xi + 1) & 255, Y1 = (yi + 1) & 255;
    const a = V[P[X + P[Y]]], b = V[P[X1 + P[Y]]], c = V[P[X + P[Y1]]], d = V[P[X1 + P[Y1]]]; return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
}
const NZ = [vnoise(11), vnoise(23), vnoise(37), vnoise(51), vnoise(77)];
const fbm = (n, x, y, o) => { let s = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { s += a * n(x, y); t += a; const X = (x * .8 - y * .6) * 2.03 + 17.3, Y = (x * .6 + y * .8) * 2.03 + 5.1; x = X; y = Y; a *= .5; } return s / t; };
const ridged = (n, x, y, o) => { let s = 0, a = .5, w = 1, t = 0; x = x * .8 - y * .6; y = x * .75 + y; for (let i = 0; i < o; i++) { let v = 1 - Math.abs(n(x, y) * 2 - 1); v *= v * w; w = Math.min(1, v * 1.8); s += v * a; t += a; const X = (x * .8 - y * .6) * 2.1 + 7.7, Y = (x * .6 + y * .8) * 2.1 + 3.3; x = X; y = Y; a *= .5; } return s / t; };
const hexRGB = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const PAL = {
  sea: hexRGB('#dccda3'), deep: hexRGB('#a5b5a8'), shallow: hexRGB('#8fada6'), foam: hexRGB('#e6dbb6'),
  low1: hexRGB('#efdfb4'), low2: hexRGB('#f8ecca'), low3: hexRGB('#d9d09d'), north: hexRGB('#e6dec5'), south: hexRGB('#efd29a'), vale: hexRGB('#bdbd84'),
  forest: hexRGB('#a3a267'), forest2: hexRGB('#898b52'), gold: hexRGB('#dcb65a'), rock: hexRGB('#d2bb92'), rock2: hexRGB('#b0966f'), snow: hexRGB('#fbf5e2'),
  desert: hexRGB('#ebcb8a'), desert2: hexRGB('#dcb371'), ash: hexRGB('#806a55'), ash2: hexRGB('#a89072'), stone: hexRGB('#c3ad86'), ice: hexRGB('#f4f0e2'), heath: hexRGB('#c2a185'), marsh: hexRGB('#a3ab84'), beach: hexRGB('#f3e6c2'),
  shade: hexRGB('#5d3f22'), lite: hexRGB('#fff8e0'),
};
function reliefKey(t) { let s = ''; const add = (o) => { s += liveAt(o, t) ? '1' : '0'; }; LANDS.forEach(add); LAKES.forEach(add); RANGES.forEach(add); PEAKS.forEach(add); HILLS.forEach(add); FORESTS.forEach(add); MARSHES.forEach(add); WASTES.forEach(add); return s; }
function getRelief(t) { const key = reliefKey(t); if (RELIEF.key !== key) { try { buildRelief(t, key); } catch (e) { console.warn('relieve', e); RELIEF.key = key; RELIEF.c = null; RELIEF.F = null; } } return RELIEF; }
// campos globales de baja resolución (en coma flotante, interpolados bilinealmente en cada tesela)
function buildRelief(t, key) {
  const k = .3;
  let bx0 = Infinity, by0 = Infinity, bx1 = -Infinity, by1 = -Infinity;
  for (const l of LANDS) { const b = l.g.bb; bx0 = Math.min(bx0, b.x0); by0 = Math.min(by0, b.y0); bx1 = Math.max(bx1, b.x1); by1 = Math.max(by1, b.y1); }
  bx0 -= 300; by0 -= 300; bx1 += 300; by1 += 300;
  const w = Math.ceil((bx1 - bx0) * k), h = Math.ceil((by1 - by0) * k);
  const mkc = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.setTransform(k, 0, 0, k, -bx0 * k, -by0 * k); x.lineCap = 'round'; x.lineJoin = 'round'; return [c, x]; };
  const blurred = (src, px) => { const [c, x] = mkc(); x.setTransform(1, 0, 0, 1, 0, 0); x.filter = `blur(${px}px)`; x.drawImage(src, 0, 0); return c; };
  const chan = (c, ch) => { const d = c.getContext('2d').getImageData(0, 0, w, h).data, o = new Float32Array(w * h); for (let i = 0; i < w * h; i++) o[i] = d[i * 4 + ch] * d[i * 4 + 3] / 65025; return o; };
  const box = (F, n) => { const T = new Float32Array(w * h); for (let p = 0; p < n; p++) { for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) T[i] = (F[i] * 2 + F[i - 1] + F[i + 1]) / 4; for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) F[i] = (T[i] * 2 + T[i - w] + T[i + w]) / 4; } return F; };
  const poly = (x, pts) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]); };
  const [lc, lx] = mkc(); lx.fillStyle = '#fff'; for (const l of LANDS) if (liveAt(l, t)) lx.fill(l.g.path);
  const C1 = box(chan(blurred(lc, 2), 0), 2), C2 = box(chan(blurred(lc, 12), 0), 2);
  // montañas: R masa, G nieve; B colinas
  const [mc, mx] = mkc();
  mx.globalCompositeOperation = 'lighter';
  for (const r of RANGES) if (liveAt(r, t)) {
    const s = r.s || 1, rp = r.pts || (r.ring ? Array.from({ length: 25 }, (_, q) => [r.ring[0] + Math.cos(q / 24 * Math.PI * 2) * r.ring[2], r.ring[1] + Math.sin(q / 24 * Math.PI * 2) * r.ring[2]]) : null); if (!rp) continue; const sp = samplePolyline(rp, 8), rn = mulberry32(hash(r.id || 'r') || 7);
    for (let q = 0; q < sp.length - 1; q++) { const a = sp[q], b = sp[q + 1], wv = (r.wd || 18) * s * (.75 + .55 * NZ[3](q * .21, rn() * 3)); for (let L = 1; L <= 8; L++) { mx.globalAlpha = .125; mx.strokeStyle = r.snow ? '#ffff00' : '#ff0000'; mx.lineWidth = wv * (1.9 - L * .17); mx.beginPath(); mx.moveTo(a.x, a.y); mx.lineTo(b.x, b.y); mx.stroke(); } }
  }
  for (const p of PEAKS) if (liveAt(p, t)) for (let L = 1; L <= 8; L++) { mx.globalAlpha = .125; mx.fillStyle = p.triple ? '#ff0000' : p.snow ? '#00ff00' : '#000000'; mx.beginPath(); mx.arc(p.x, p.y, 15 * (p.s || 1) * (1.35 - L * .13), 0, Math.PI * 2); mx.fill(); }
  for (const hl of HILLS) if (liveAt(hl, t)) for (let L = 1; L <= 6; L++) { mx.globalAlpha = .15; mx.strokeStyle = '#0000ff'; mx.lineWidth = 16 * (hl.w || 1) * (1.6 - L * .22); poly(mx, hl.pts); mx.stroke(); }
  mx.globalAlpha = 1;
  const mb = blurred(mc, 5), M = box(chan(mb, 0), 3), SN = box(chan(mb, 1), 1), HL = box(chan(mb, 2), 4);
  for (let i = 0; i < M.length; i++) { M[i] = Math.min(1, M[i] * 2.3); SN[i] = Math.min(1, SN[i] * 2.3); }
  const [fc, fx] = mkc();
  for (const f of FORESTS) if (liveAt(f, t)) { fx.fillStyle = f.golden ? '#00ff00' : f.light ? '#990000' : '#ff0000'; fx.fill(f.g.path); }
  fx.globalCompositeOperation = 'lighter'; fx.fillStyle = '#0000ff'; for (const m of MARSHES) if (liveAt(m, t)) fx.fill(m.g.path);
  const fb = blurred(fc, 1.2), FR = box(chan(fb, 0), 1), FG = box(chan(fb, 1), 1), MR = box(chan(fb, 2), 1);
  const [rc, rx] = mkc(); rx.strokeStyle = '#fff'; for (const r of RIVERS) if (liveAt(r, t)) for (const p of r.parts) { rx.lineWidth = 7 + 5 * r.w * p.f; rx.stroke(p.path); }
  const RV = box(chan(blurred(rc, 2.2), 0), 2);
  const [wc, wx] = mkc(), [wc2, wx2] = mkc(); wx.globalCompositeOperation = wx2.globalCompositeOperation = 'lighter';
  const WK = { desert: [wx, '#ff0000'], ash: [wx, '#00ff00'], rock: [wx, '#0000ff'], ice: [wx2, '#ff0000'], heath: [wx2, '#00ff00'] };
  for (const ws of WASTES) if (liveAt(ws, t) && WK[ws.k]) { const [x, col] = WK[ws.k]; x.fillStyle = col; x.fill(ws.g.path); }
  const wb = blurred(wc, 5), wb2 = blurred(wc2, 5);
  const F = { w, h, k, bx0, by0, C1, C2, M, SN, HL, FR, FG, MR, RV, PK: PEAKS.filter((p) => liveAt(p, t) && !p.triple).map((p) => ({ x: p.x, y: p.y, R: (p.snow ? 14 : 19) * (p.s || 1), sn: p.snow, fire: p.fire && t >= p.fire[0] && t < p.fire[1] })), WD: box(chan(wb, 0), 1), WA: box(chan(wb, 1), 1), WR: box(chan(wb, 2), 1), WI: box(chan(wb2, 0), 1), WH: box(chan(wb2, 1), 1) };
  for (const A of [F.WD, F.WA, F.WR, F.WI, F.WH]) for (let i = 0; i < A.length; i++) A[i] = Math.min(1, A[i] * 1.7);
  // rejilla gruesa: ¿hay algún yermo cerca? (el contorno se deforma hasta 34 unidades)
  { const gw = Math.ceil(w / 12) + 1, gh = Math.ceil(h / 12) + 1, Z = new Uint8Array(gw * gh); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (F.WD[i] + F.WA[i] + F.WR[i] + F.WI[i] + F.WH[i] > .01) { const a = x / 12 | 0, b = y / 12 | 0; for (let q = -1; q < 2; q++) for (let z = -1; z < 2; z++) if (a + q >= 0 && a + q < gw && b + z >= 0 && b + z < gh) Z[(b + z) * gw + a + q] = 1; } } F.wst = (X, Y) => Z[clamp((Y - by0) * k / 12 | 0, 0, gh - 1) * gw + clamp((X - bx0) * k / 12 | 0, 0, gw - 1)]; }
  Object.assign(RELIEF, { key, c: true, F });
}
// muestreador bilineal de los campos y altura del terreno en cualquier punto
function fieldAt(F) {
  const fw = F.w, fh = F.h, fk = F.k; let ax = 0, ay = 0, i00 = 0;
  const at = (X, Y) => { const fx = clamp((X - F.bx0) * fk - .5, 0, fw - 1.001), fy = clamp((Y - F.by0) * fk - .5, 0, fh - 1.001), sx = fx | 0, sy = fy | 0; ax = fx - sx; ay = fy - sy; i00 = sy * fw + sx; };
  const S = (A) => { const a = A[i00], b = A[i00 + 1], c = A[i00 + fw], d = A[i00 + fw + 1]; return a + (b - a) * ax + (c - a) * ay + (a - b - c + d) * ax * ay; };
  return { at, S };
}
// conos de los picos con nombre que tocan la zona
const peaksNear = (F, tb) => F.PK.filter((p) => hit({ x0: p.x - p.R, y0: p.y - p.R, x1: p.x + p.R, y1: p.y + p.R }, tb));
function terrain(F, pw, mk = 1, pks = []) {
  const { at, S } = fieldAt(F), [n0, n1, n2, n3, n4] = NZ, oct = clamp(Math.round(Math.log2(19 / pw)), 2, 6), o4 = Math.min(oct, 4), o5 = Math.min(oct, 5);
  const T = { core: 0, h(X, Y) {
    at(X, Y);
    const m = S(F.M), hl = S(F.HL), rv = S(F.RV);
    let hv = .035 * fbm(n1, X / 110, Y / 110, 2) + .085 * (1 - rv) * fbm(n4, X / 31, Y / 31, o4);
    T.core = 0;
    if (hl > .005) { const hs = smooth(0, .3, hl); hv += hs * (.03 + .2 * fbm(n4, X / 13, Y / 13, o5)); }
    if (m > .002) {
      const e = m * 1.15 + .55 * (fbm(n2, X / 34, Y / 34, 3) - .5) * smooth(0, .35, m), core = smooth(.08, .9, e);
      hv += smooth(0, .45, e) * .1 * fbm(n4, X / 13, Y / 13, o4);
      if (core > 0) {
        const wx = X + 22 * (n3(X / 55, Y / 55) - .5), wy = Y + 22 * (n1(X / 55 + 9, Y / 55) - .5);
        hv += mk * core * (.18 + .95 * ridged(n0, wx / 24, wy / 24, oct) * (.35 + .65 * core));
      }
      T.core = core;
    }
    for (const p of pks) {
      const dx = X - p.x + 5 * (n3(X / 9, Y / 9) - .5), dy = (Y - p.y + 5 * (n4(X / 9, Y / 9) - .5)) * 1.12, d = Math.hypot(dx, dy); if (d >= p.R) continue;
      const q = 1 - d / p.R, ca = dx / (d + .01), sa = dy / (d + .01), gul = ridged(n2, ca * 2.6 + 7 + d / 40, sa * 2.6 + 7, Math.min(oct, 4));
      let c = Math.pow(q, 1.25) * 1.25 * (1 - (p.sn ? .16 : .3) * gul * Math.min(1, d / 5)); if (p.fire && d < 3.4) c -= (3.4 - d) * .12;
      hv = Math.max(hv, hv * (1 - q) * .75 + mk * c); T.core = Math.max(T.core, smooth(0, .3, q));
    }
    return hv - .05 * rv;
  } };
  return T;
}
const LX = -.6, LY = -.65, LZ = .47, LN = Math.hypot(LX, LY, LZ), HS = 22;
// aguada de una tesela: pergamino teñido, relieve en sepia y mar lavado.
// El color base y las llanuras se calculan a media resolución; la montaña y el sombreado, píxel a píxel.
function paintRelief(F, x0, y0, tu, N, lands, sz) {
  const pw = tu / N, W = N + 2, { at, S } = fieldAt(F), TR = terrain(F, pw, SEL.ok ? .24 - .19 * smooth(1.6, 5, sz) : .3 + .7 * smooth(.9, 2.3, sz), peaksNear(F, { x0, y0, x1: x0 + tu, y1: y0 + tu }));
  const [, n1, n2, n3, n4] = NZ, st = Math.min(tu / 6, 3), LND = new Uint8Array(W * W);
  // ¿toda tierra, toda mar o costa? solo la costa necesita la máscara nítida
  let lo = 1, hi = 0; for (let y = y0 - pw; y <= y0 + tu + pw + st; y += st) for (let x = x0 - pw; x <= x0 + tu + pw + st; x += st) { at(x, y); const v = S(F.C1); if (v < lo) lo = v; if (v > hi) hi = v; }
  if (lo > .995) LND.fill(1); else if (hi > .004) {
    const mcv = document.createElement('canvas'); mcv.width = mcv.height = W; const mxx = mcv.getContext('2d', { willReadFrequently: true });
    mxx.setTransform(1 / pw, 0, 0, 1 / pw, -(x0 - pw) / pw, -(y0 - pw) / pw); mxx.fillStyle = '#fff'; for (const l of lands) mxx.fill(l.g.path);
    const d = mxx.getImageData(0, 0, W, W).data; for (let i = 0; i < W * W; i++) LND[i] = d[i * 4] > 127 ? 1 : 0;
  }
  const anyL = hi > .004, anyS = lo <= .995, G = (W >> 1) + 2, GG = G * G, HG = new Float32Array(GG), PL = new Uint8Array(GG), LC = new Float32Array(GG * 3), SC = new Float32Array(GG * 3);
  let r0 = 0, g0 = 0, b0 = 0;
  const mix = (b, f) => { if (f <= 0) return; if (f > 1) f = 1; r0 += (b[0] - r0) * f; g0 += (b[1] - g0) * f; b0 += (b[2] - b0) * f; };
  const set = (b) => { r0 = b[0]; g0 = b[1]; b0 = b[2]; };
  for (let gy = 0, i = 0; gy < G; gy++) for (let gx = 0; gx < G; gx++, i++) {
    const X = x0 + (gx * 2 - .5) * pw, Y = y0 + (gy * 2 - .5) * pw, blot = n4(X / 70, Y / 70), pig = n3(X / 9, Y / 9); at(X, Y);
    const c1 = S(F.C1);
    if (anyS && c1 < .97) { // aguada azul verdosa, más cargada junto a la costa, que deja ver el pergamino mar adentro
      const c2 = S(F.C2), v = fbm(n2, X / 150, Y / 110, 3), g = .985 + .05 * (blot - .5);
      set(PAL.sea); mix(PAL.deep, .42 + (v - .5) * .75 + .06 * pig); mix(PAL.shallow, c2 * 1.35); mix(PAL.foam, (c1 - .3) * .7);
      SC[i * 3] = r0 * g; SC[i * 3 + 1] = g0 * g; SC[i * 3 + 2] = b0 * g;
    }
    if (!anyL || c1 < .03) continue;
    PL[i] = S(F.M) <= .002 && S(F.HL) <= .005 ? 1 : 0; HG[i] = TR.h(X, Y); if (TR.core > 0) PL[i] = 0; at(X, Y);
    const v = fbm(n1, X / 150, Y / 150, 3), lat = clamp((Y - 200) / 1300, 0, 1);
    set(PAL.low1); if (v > .5) mix(PAL.low2, (v - .5) * 2.8); else mix(PAL.low3, (.5 - v) * 3.2);
    mix(PAL.low3, (n2(X / 26, Y / 26) - .62) * .9); mix(PAL.north, (1 - lat) * .4); mix(PAL.south, lat * lat * .42); mix(PAL.vale, S(F.RV) * (.55 - .3 * lat));
    if (c1 < .98) mix(PAL.beach, (1 - c1) * 1.1);
    const fr = S(F.FR), fg = S(F.FG), mr = S(F.MR);
    if (fr > .02) mix(pig > .5 ? PAL.forest2 : PAL.forest, fr * (.6 + pig * .3));
    if (fg > .02) mix(PAL.gold, fg * (.55 + pig * .3));
    if (mr > .02) mix(PAL.marsh, mr * (.5 + .35 * n2(X / 5, Y / 3)));
    if (F.wst(X, Y)) {
      at(X + 44 * (n1(X / 40, Y / 40 + 5) - .5) + 24 * (n4(X / 14, Y / 14) - .5), Y + 44 * (n2(X / 40 + 5, Y / 40) - .5) + 24 * (n3(X / 14 + 4, Y / 14) - .5));
      const wd = S(F.WD), wa = S(F.WA), wr = S(F.WR), wi = S(F.WI), wh = S(F.WH);
      if (wd > .02) { const d = fbm(n2, X / 30, Y / 13, 3); mix(PAL.desert, wd * .8); mix(PAL.desert2, wd * smooth(.35, .75, d) * .7); }
      if (wa > .02) { const d = fbm(n4, X / 20, Y / 20, 3); mix(PAL.ash2, wa * .75); mix(PAL.ash, wa * smooth(.3, .7, d) * .85); }
      if (wr > .02) mix(PAL.stone, wr * (.6 + .3 * pig));
      if (wi > .02) mix(PAL.ice, wi * .85);
      if (wh > .02) mix(PAL.heath, wh * (.4 + .35 * pig));
    }
    const g = .985 + .06 * (blot - .5) + .03 * (pig - .5); LC[i * 3] = r0 * g; LC[i * 3 + 1] = g0 * g; LC[i * 3 + 2] = b0 * g;
  }
  const HT = new Float32Array(W * W), MM = new Float32Array(W * W);
  if (anyL) for (let y = 0, i = 0; y < W; y++) for (let x = 0; x < W; x++, i++) {
    if (!LND[i]) continue;
    const q = (y >> 1) * G + (x >> 1);
    if (PL[q] && PL[q + 1] && PL[q + G] && PL[q + G + 1]) { const ox = x & 1, oy = y & 1; HT[i] = ox ? (oy ? (HG[q] + HG[q + 1] + HG[q + G] + HG[q + G + 1]) / 4 : (HG[q] + HG[q + 1]) / 2) : oy ? (HG[q] + HG[q + G]) / 2 : HG[q]; }
    else { HT[i] = TR.h(x0 + (x - .5) * pw, y0 + (y - .5) * pw); MM[i] = TR.core; }
  }
  // orilla: la altura del mar toma la de la tierra vecina para no dibujar un acantilado
  if (anyL && anyS) for (let i = W; i < W * W - W; i++) if (!LND[i]) HT[i] = LND[i - 1] ? HT[i - 1] : LND[i + 1] ? HT[i + 1] : LND[i - W] ? HT[i - W] : LND[i + W] ? HT[i + W] : 0;
  const img = new ImageData(N, N), O = img.data, inv = HS / (2 * pw), base = LZ / LN;
  for (let y = 1; y < W - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x, o = ((y - 1) * N + (x - 1)) * 4, q = ((y >> 1) * G + (x >> 1)) * 3, L = LND[i], A = L ? LC : SC;
    let e = q, f = q, h = q; if (x & 1) { e = q + 3; if (y & 1) { f = q + G * 3; h = f + 3; } else { h = e; } } else if (y & 1) { f = q + G * 3; h = f; }
    // los nudos vacíos (del otro lado de la orilla) no cuentan
    let aq = A[q] ? q : A[e] ? e : A[f] ? f : h; const ae = A[e] ? e : aq, af = A[f] ? f : aq, ah = A[h] ? h : aq;
    r0 = (A[aq] + A[ae] + A[af] + A[ah]) * .25; g0 = (A[aq + 1] + A[ae + 1] + A[af + 1] + A[ah + 1]) * .25; b0 = (A[aq + 2] + A[ae + 2] + A[af + 2] + A[ah + 2]) * .25;
    if (L) {
      const hv = HT[i], mm = MM[i];
      if (mm > 0) {
        mix(PAL.rock, Math.min(1, (hv - .1) * 2.2) * Math.min(1, mm * 2)); mix(PAL.rock2, smooth(.4, .75, hv) * .7 * mm);
        if (hv > .55) { at(x0 + (x - .5) * pw, y0 + (y - .5) * pw); const sn = S(F.SN); if (sn > .08) mix(PAL.snow, smooth(.55, .8, hv) * Math.min(1, sn * 2.5)); }
      }
      // sombreado: aguada sepia en la umbría, pergamino limpio en la solana
      const dx = (HT[i + 1] - HT[i - 1]) * inv, dy = (HT[i + W] - HT[i - W]) * inv, d = (-dx * LX - dy * LY + LZ) / (Math.sqrt(dx * dx + dy * dy + 1) * LN) - base;
      if (d < 0) mix(PAL.shade, Math.min(.58, -d * .95)); else mix(PAL.lite, Math.min(.6, d * 1.05));
    }
    O[o] = r0; O[o + 1] = g0; O[o + 2] = b0; O[o + 3] = 255;
  }
  const c = document.createElement('canvas'); c.width = c.height = N; c.getContext('2d').putImageData(img, 0, 0);
  return c;
}
// plumeado a tinta siguiendo la pendiente (visible al acercarse)
function drawHachures(ctx, F, tb, u, sz, lands) {
  const st = 5.2 * u, TR = terrain(F, 1.6 * u, 1, peaksNear(F, tb)), e = 1.2 * u, m = 14 * u, thin = new Path2D(), bold = new Path2D(), { at, S } = fieldAt(F);
  at((tb.x0 + tb.x1) / 2, (tb.y0 + tb.y1) / 2);
  for (let ix = Math.floor((tb.x0 - m) / st); ix * st < tb.x1 + m; ix++) for (let iy = Math.floor((tb.y0 - m) / st); iy * st < tb.y1 + m; iy++) {
    const h = hash3(ix, iy, 77), x = (ix + (h & 255) / 255) * st, y = (iy + (h >> 8 & 255) / 255) * st;
    at(x, y); if (S(F.M) < .06 && S(F.HL) < .04 && !F.PK.some((p) => Math.abs(p.x - x) < p.R && Math.abs(p.y - y) < p.R)) continue;
    const a = TR.h(x, y), gx = (TR.h(x + e, y) - a) / e * HS, gy = (TR.h(x, y + e) - a) / e * HS, sl = Math.hypot(gx, gy); if (sl < .3) continue;
    const sh = (-gx * LX - gy * LY + LZ) / (Math.sqrt(sl * sl + 1) * LN) - LZ / LN; if (sh > -.1 && (h >> 16 & 7) > 0) continue;
    at(x, y); if (S(F.C1) < .7) continue;
    const len = Math.min(10, 3 + sl * 4) * u, dx = -gx / sl * len, dy = -gy / sl * len, P = sh < -.42 ? bold : thin;
    P.moveTo(x, y); P.quadraticCurveTo(x + dx * .5 + dy * .08, y + dy * .5 - dx * .08, x + dx, y + dy);
  }
  ctx.strokeStyle = 'rgba(62,40,20,.42)'; ctx.lineWidth = .55 * u; ctx.stroke(thin); ctx.strokeStyle = 'rgba(50,31,15,.5)'; ctx.lineWidth = .8 * u; ctx.stroke(bold);
}
// ================= pergamino: textura, hoja, marco y adornos =================
const SHEET = { in: [-90, -40, 2490, 1545], out: [-236, -186, 2636, 1691] };
// textura periódica (fibras, poros y aguas) que se multiplica sobre cada tesela, anclada al mapa
const PARCH = (() => {
  const n = 512, c = document.createElement('canvas'); c.width = c.height = n;
  const x = c.getContext('2d'), d = x.createImageData(n, n), r = mulberry32(99);
  const lay = (g) => { const a = new Float32Array(g * g); for (let i = 0; i < a.length; i++) a[i] = r(); return (px, py) => { const fx = px * g / n, fy = py * g / n, ix = fx | 0, iy = fy | 0; let u = fx - ix, v = fy - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const X = (ix + 1) % g, Y = (iy + 1) % g, p = a[iy * g + ix], q = a[iy * g + X], s = a[Y * g + ix], t = a[Y * g + X]; return p + (q - p) * u + (s - p) * v + (p - q - s + t) * u * v; }; };
  const l1 = lay(10), l2 = lay(34), l3 = lay(128);
  for (let i = 0, y = 0; y < n; y++) for (let q = 0; q < n; q++, i += 4) {
    const v = 1.045 - .04 * l1(q, y) - .045 * l2(q, y) - .06 * l3(q, y) - .045 * r();
    d.data[i] = 255 * Math.min(1, v + .035); d.data[i + 1] = 255 * Math.min(1, v + .022); d.data[i + 2] = 255 * v; d.data[i + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  // fibras: se repiten en los bordes para que la trama no tenga costuras
  x.lineCap = 'round';
  for (let i = 0; i < 420; i++) {
    const px = r() * n, py = r() * n, a = r() * 6.3, l = 5 + r() * 16, b = (r() - .5) * 8;
    x.strokeStyle = r() < .6 ? `rgba(120,82,38,${.05 + r() * .09})` : `rgba(255,250,232,${.12 + r() * .18})`; x.lineWidth = .5 + r() * .7;
    for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) { const X = px + ox, Y = py + oy; if (X < -30 || X > n + 30 || Y < -30 || Y > n + 30) continue; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + Math.cos(a) * l / 2 - Math.sin(a) * b, Y + Math.sin(a) * l / 2 + Math.cos(a) * b, X + Math.cos(a) * l, Y + Math.sin(a) * l); x.stroke(); }
  }
  return c;
})();
function parchGrain(ctx, x0, y0, tu, u) {
  const p = ctx.createPattern(PARCH, 'repeat'); p.setTransform(new DOMMatrix().scale(u * .75));
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = p; ctx.fillRect(x0, y0, tu, tu); ctx.restore();
}
// rayado horizontal de grabado para las orillas
const HATCH = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 32; const x = c.getContext('2d'); x.strokeStyle = 'rgba(56,66,62,.85)'; x.lineWidth = 1.5; for (let i = 0; i < 4; i++) { x.beginPath(); for (let q = 0; q <= 64; q += 8) x[q ? 'lineTo' : 'moveTo'](q, 4 + i * 8 + Math.sin(q / 64 * Math.PI * 2 + i * 1.7) * .9); x.stroke(); } return c; })();
// manchas de humedad, óxido y pliegues de la hoja
const STAINS = (() => {
  const r = mulberry32(4242), o = [];
  for (let i = 0; i < 9; i++) o.push({ x: -150 + r() * 2700, y: -100 + r() * 1700, r: 70 + r() * 170, k: r() < .2 ? 'ring' : 'blot', a: .06 + r() * .09, e: .7 + r() * .5, t: r() * 3 });
  for (let i = 0; i < 230; i++) o.push({ x: -200 + r() * 2800, y: -160 + r() * 1830, r: 1.2 + r() * r() * 6, k: 'fox', a: .12 + r() * .22, e: 1, t: 0 });
  return o;
})();
const FOLD_X = [555, 1200, 1845], FOLD_Y = [752];
function drawAging(ctx, tb, u) {
  ctx.save(); ctx.globalCompositeOperation = 'multiply';
  for (const s of STAINS) {
    const R = s.r * 1.3;
    if (s.x + R < tb.x0 || s.x - R > tb.x1 || s.y + R < tb.y0 || s.y - R > tb.y1) continue;
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.t); ctx.scale(1, s.e);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, s.r), c = (a) => `rgba(150,98,42,${a.toFixed(3)})`;
    if (s.k === 'ring') { g.addColorStop(0, c(s.a * .45)); g.addColorStop(.86, c(s.a * .6)); g.addColorStop(.955, c(s.a * 1.35)); g.addColorStop(1, c(0)); }
    else if (s.k === 'blot') { g.addColorStop(0, c(s.a * 1.2)); g.addColorStop(.6, c(s.a * .7)); g.addColorStop(1, c(0)); }
    else { g.addColorStop(0, c(s.a)); g.addColorStop(.5, c(s.a * .6)); g.addColorStop(1, c(0)); }
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, s.r, 0, 6.3); ctx.fill(); ctx.restore();
  }
  ctx.restore();
  // pliegues: valle oscuro, arista clara y tinta gastada
  const wd = Math.min(15, 46 * u), ln = Math.min(1.1, 1.3 * u);
  const fk = 1 - .72 * smooth(1.2, 4, 1 / u), fold = (v, vert) => {
    const lo = vert ? tb.x0 : tb.y0, hi = vert ? tb.x1 : tb.y1; if (v + wd < lo || v - wd > hi) return;
    const g = vert ? ctx.createLinearGradient(v - wd, 0, v + wd, 0) : ctx.createLinearGradient(0, v - wd, 0, v + wd);
    g.addColorStop(0, 'rgba(96,60,24,0)'); g.addColorStop(.47, 'rgba(96,60,24,.17)'); g.addColorStop(.5, 'rgba(96,60,24,.24)'); g.addColorStop(.505, 'rgba(255,248,224,.36)'); g.addColorStop(.62, 'rgba(255,248,224,.13)'); g.addColorStop(1, 'rgba(255,248,224,0)');
    ctx.save(); ctx.globalAlpha = fk; ctx.fillStyle = g; if (vert) ctx.fillRect(v - wd, tb.y0, wd * 2, tb.y1 - tb.y0); else ctx.fillRect(tb.x0, v - wd, tb.x1 - tb.x0, wd * 2);
    // desgaste irregular sobre la arista
    const st = 7 * u, a0 = Math.floor((vert ? tb.y0 : tb.x0) / st) - 1, a1 = Math.ceil((vert ? tb.y1 : tb.x1) / st) + 1;
    ctx.beginPath(); for (let i = a0; i <= a1; i++) { const h = hash3(i, v, 5) % 1000 / 1000; if (h > .62) continue; const p = i * st, q = p + st * (.4 + h), of = (h - .3) * 1.6 * u; if (vert) { ctx.moveTo(v + of, p); ctx.lineTo(v + of * .4, q); } else { ctx.moveTo(p, v + of); ctx.lineTo(q, v + of * .4); } }
    ctx.strokeStyle = 'rgba(255,247,222,.42)'; ctx.lineWidth = ln; ctx.stroke(); ctx.restore();
  };
  for (const v of FOLD_X) fold(v, true); for (const v of FOLD_Y) fold(v, false);
}
// borde roto de la hoja
const TORN = (() => {
  const [x0, y0, x1, y1] = SHEET.out, p = new Path2D(), r = mulberry32(717), n1 = vnoise(301), n2 = vnoise(302), pts = [];
  const side = (ax, ay, bx, by, nx, ny, k) => { const L = Math.hypot(bx - ax, by - ay), n = Math.round(L / 5); for (let i = 0; i < n; i++) { const f = i / n, s = f * L; let d = (n1(s / 90, k) - .5) * 26 + (n2(s / 15, k + 3) - .5) * 9 + (r() - .5) * 2.4; const e = Math.min(f, 1 - f) * L; if (e < 12) continue; if (e < 26) d -= (26 - e) * .55; pts.push([ax + (bx - ax) * f + nx * d, ay + (by - ay) * f + ny * d]); } };
  side(x0, y0, x1, y0, 0, -1, 1); side(x1, y0, x1, y1, 1, 0, 2); side(x1, y1, x0, y1, 0, 1, 3); side(x0, y1, x0, y0, -1, 0, 4);
  // dos desgarros
  for (const [px, py, dx, dy] of [[1845, y0 - 8, 0, 62], [x1 + 8, 752, -54, 0], [555, y1 + 8, 0, -44]]) { let b = 0, bd = 1e9; pts.forEach((q, i) => { const d = Math.hypot(q[0] - px, q[1] - py); if (d < bd) { bd = d; b = i; } }); const o = dx ? [0, 6] : [6, 0]; const s = (py < 0 || px > 2000) ? 1 : -1; pts.splice(b, 1, [px - o[0] * s, py - o[1] * s], [px + dx * .5 - o[0] * .2, py + dy * .5 + o[1] * .3], [px + dx, py + dy], [px + dx * .45 + o[0] * .6 * s, py + dy * .45 + o[1] * .6 * s], [px + o[0] * s, py + o[1] * s]); }
  pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); return p;
})();
function drawSheet(ctx, tb, u) {
  const [ix0, iy0, ix1, iy1] = SHEET.in, w = tb.x1 - tb.x0, h = tb.y1 - tb.y0;
  if (tb.x0 >= ix0 && tb.x1 <= ix1 && tb.y0 >= iy0 && tb.y1 <= iy1) return;
  const ring = (a, b) => { ctx.beginPath(); ctx.rect(ix0 - b, iy0 - b, ix1 - ix0 + 2 * b, iy1 - iy0 + 2 * b); ctx.rect(ix0 - a, iy0 - a, ix1 - ix0 + 2 * a, iy1 - iy0 + 2 * a); };
  const box = (d, lw, col) => { ctx.strokeStyle = col || C.ink; ctx.lineWidth = Math.max(lw, .7 * u); ctx.strokeRect(ix0 - d, iy0 - d, ix1 - ix0 + 2 * d, iy1 - iy0 + 2 * d); };
  // margen de pergamino
  ctx.save(); ctx.beginPath(); ctx.rect(tb.x0, tb.y0, w, h); ctx.rect(ix0, iy0, ix1 - ix0, iy1 - iy0); ctx.clip('evenodd');
  ctx.fillStyle = '#e6d3a3'; ctx.fillRect(tb.x0, tb.y0, w, h); parchGrain(ctx, tb.x0, tb.y0, w, u); drawAging(ctx, tb, u);
  ctx.restore();
  // orla: filete, escala graduada, trenza y doble línea
  ring(9, 21); ctx.fillStyle = 'rgba(243,229,190,.75)'; ctx.fill('evenodd');
  ctx.fillStyle = '#4a3420'; const st = 43;
  for (let x = ix0, i = 0; x < ix1; x += st, i++) if (i % 2 === 0 && x < tb.x1 && x + st > tb.x0) { const ww = Math.min(st, ix1 - x); ctx.fillRect(x, iy0 - 18.5, ww, 7); ctx.fillRect(x, iy1 + 11.5, ww, 7); }
  for (let y = iy0, i = 0; y < iy1; y += st, i++) if (i % 2 === 0 && y < tb.y1 && y + st > tb.y0) { const hh = Math.min(st, iy1 - y); ctx.fillRect(ix0 - 18.5, y, 7, hh); ctx.fillRect(ix1 + 11.5, y, 7, hh); }
  box(0, 1.6); box(4, .6); box(11.5, .7); box(18.5, .7);
  ring(26, 47); ctx.fillStyle = 'rgba(155,64,38,.2)'; ctx.fill('evenodd');
  // trenza
  const per = 26, am = 7, cx = 36.5;
  const braid = (ph) => { ctx.beginPath(); const run = (a, b, f) => { let on = false; for (let s = a; s <= b; s += per / 10) { const p = f(s, Math.sin((s - a) / per * Math.PI * 2 + ph) * am); if (p[0] < tb.x0 - 40 || p[0] > tb.x1 + 40 || p[1] < tb.y0 - 40 || p[1] > tb.y1 + 40) { on = false; continue; } ctx[on ? 'lineTo' : 'moveTo'](p[0], p[1]); on = true; } }; run(ix0 - 18, ix1 + 18, (s, d) => [s, iy0 - cx + d]); run(ix0 - 18, ix1 + 18, (s, d) => [s, iy1 + cx + d]); run(iy0 - 18, iy1 + 18, (s, d) => [ix0 - cx + d, s]); run(iy0 - 18, iy1 + 18, (s, d) => [ix1 + cx + d, s]); };
  for (const ph of [0, Math.PI]) { braid(ph); ctx.strokeStyle = '#4a3420'; ctx.lineWidth = Math.max(4.6, 1.1 * u); ctx.stroke(); ctx.strokeStyle = ph ? '#d9b062' : '#efdfb4'; ctx.lineWidth = Math.max(2.9, .5 * u); ctx.stroke(); }
  box(26, 1.1); box(47, 1.1); box(51, .5); box(55, 2.2);
  // esquinas
  for (const [x, y] of [[ix0, iy0], [ix1, iy0], [ix0, iy1], [ix1, iy1]]) {
    const X = x + (x < 0 ? -1 : 1) * 36.5, Y = y + (y < 0 ? -1 : 1) * 36.5;
    if (X + 40 < tb.x0 || X - 40 > tb.x1 || Y + 40 < tb.y0 || Y - 40 > tb.y1) continue;
    ctx.save(); ctx.translate(X, Y); ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(1, .7 * u);
    ctx.beginPath(); ctx.rect(-20, -20, 40, 40); ctx.fillStyle = '#ecd9a8'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); for (let q = 0; q < 16; q++) { const a = q * Math.PI / 8, rr = q % 2 ? 6.5 : q % 4 ? 13 : 17.5; ctx[q ? 'lineTo' : 'moveTo'](Math.sin(a) * rr, -Math.cos(a) * rr); } ctx.closePath(); ctx.fillStyle = '#9b4026'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 4.6, 0, 6.3); ctx.fillStyle = '#e0b860'; ctx.fill(); ctx.stroke(); ctx.restore();
  }
  // canto tostado y mesa
  const [ox0, oy0, ox1, oy1] = SHEET.out;
  if (tb.x0 < ox0 + 80 || tb.x1 > ox1 - 80 || tb.y0 < oy0 + 80 || tb.y1 > oy1 - 80) {
    ctx.save(); ctx.clip(TORN); ctx.lineJoin = 'round';
    for (const [lw, a] of [[86, .05], [60, .06], [38, .08], [22, .11], [11, .16], [4.5, .26]]) { ctx.strokeStyle = `rgba(104,58,16,${a})`; ctx.lineWidth = lw; ctx.stroke(TORN); }
    ctx.restore();
    ctx.save(); const out = new Path2D(); out.rect(tb.x0 - 1, tb.y0 - 1, w + 2, h + 2); out.addPath(TORN); ctx.clip(out, 'evenodd');
    ctx.fillStyle = '#33220f'; ctx.fillRect(tb.x0, tb.y0, w, h);
    // vetas de la mesa
    ctx.beginPath(); const gs = 13; for (let q = Math.floor(tb.y0 / gs) - 1; q * gs < tb.y1 + gs; q++) { const hh = hash3(q, 3, 9) % 100 / 100; for (let x = Math.floor(tb.x0 / 60) * 60; x <= tb.x1 + 60; x += 60) { const y = (q + hh * .7) * gs + Math.sin(x / 310 + q * .23) * 7; ctx[x === Math.floor(tb.x0 / 60) * 60 ? 'moveTo' : 'lineTo'](x, y); } }
    ctx.strokeStyle = 'rgba(14,7,2,.42)'; ctx.lineWidth = Math.max(1.7, .5 * u); ctx.stroke();
    parchGrain(ctx, tb.x0, tb.y0, w, u);
    ctx.save(); ctx.translate(7, 10); for (const [lw, a] of [[56, .1], [36, .14], [18, .2]]) { ctx.strokeStyle = `rgba(0,0,0,${a})`; ctx.lineWidth = lw; ctx.stroke(TORN); } ctx.restore();
    ctx.restore(); ctx.strokeStyle = 'rgba(70,38,10,.75)'; ctx.lineWidth = Math.max(1, .8 * u); ctx.stroke(TORN);
  }
}
// adornos del mar: líneas de rumbo, naves y criaturas
const SEA_ART = [{ k: 'ship', x: 610, y: 955 }, { k: 'ship', x: 66, y: 880, f: -1 }, { k: 'serpent', x: 640, y: 1330 }, { k: 'whale', x: 80, y: 215 }, { k: 'whale', x: 930, y: 1420, f: -1 }];
// 1: todo tierra; 0: todo mar; .5: hay costa a menos de m
function coastNear(F, tb, m) {
  const { at, S } = fieldAt(F), st = Math.min((tb.x1 - tb.x0) / 6, 3); let l = 0, s = 0;
  for (let y = tb.y0 - m; y <= tb.y1 + m + st; y += st) for (let x = tb.x0 - m; x <= tb.x1 + m + st; x += st) { at(x, y); const v = S(F.C1); if (v > .004) l = 1; if (v < .995) s = 1; if (l && s) return .5; }
  return l;
}
function drawRhumbs(ctx, tb, u) {
  ctx.beginPath(); for (const [cx, cy, r0, n] of [[150, 1340, 78, 32], [900, 1420, 0, 16]]) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * 2600, cy + Math.sin(a) * 2600); }
  ctx.strokeStyle = 'rgba(96,62,30,.17)'; ctx.lineWidth = .8 * u; ctx.stroke();
}
function drawSeaArt(ctx, tb, u, lands) {
  for (const a of SEA_ART) {
    const S = Math.min(27, 74 * u);
    if (a.x + S * 2.2 < tb.x0 || a.x - S * 2.2 > tb.x1 || a.y + S * 2 < tb.y0 || a.y - S * 2.4 > tb.y1) continue;
    let ok = true; for (const [dx, dy] of [[0, 0], [-60, 0], [60, 0], [0, -60], [0, 40]]) if (isLand(a.x + dx, a.y + dy, lands)) { ok = false; break; } if (!ok) continue;
    ctx.save(); ctx.translate(a.x, a.y); ctx.scale(S / 20 * (a.f || 1), S / 20); ctx.strokeStyle = 'rgba(56,38,22,.85)'; ctx.lineWidth = Math.max(.75, .8 * u * 20 / S); ctx.lineJoin = ctx.lineCap = 'round';
    const wv = (y, x0, x1) => { ctx.beginPath(); for (let x = x0; x < x1; x += 5) { ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 2.5, y - 2.2, x + 5, y); } ctx.save(); ctx.strokeStyle = 'rgba(56,66,62,.6)'; ctx.stroke(); ctx.restore(); };
    if (a.k === 'ship') {
      ctx.beginPath(); ctx.moveTo(-17, -3); ctx.quadraticCurveTo(-20, -9, -18, -15); ctx.quadraticCurveTo(-15, -8, -9, -4.5); ctx.lineTo(10, -4.5); ctx.quadraticCurveTo(16, -7, 20, -16); ctx.quadraticCurveTo(21, -4, 12, 4); ctx.quadraticCurveTo(0, 7, -11, 4); ctx.closePath(); ctx.fillStyle = '#a97a4a'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-15, -.5); ctx.quadraticCurveTo(0, 2.5, 15.5, -1); ctx.moveTo(-1, -4.5); ctx.lineTo(-1, -34); ctx.moveTo(-1, -33); ctx.lineTo(-17, -12); ctx.moveTo(-1, -33); ctx.lineTo(18, -13); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-12, -29); ctx.lineTo(10, -29); ctx.quadraticCurveTo(17, -19, 11, -9); ctx.quadraticCurveTo(0, -12, -11, -9); ctx.quadraticCurveTo(-5, -19, -12, -29); ctx.closePath(); ctx.fillStyle = '#f0e2bb'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); for (const q of [-5, 1, 7]) { ctx.moveTo(q - 1, -29); ctx.quadraticCurveTo(q + 6, -19, q, -11); } ctx.save(); ctx.strokeStyle = 'rgba(120,70,36,.45)'; ctx.stroke(); ctx.restore();
      ctx.beginPath(); ctx.moveTo(-1, -34); ctx.quadraticCurveTo(-6, -38, -12, -35); ctx.quadraticCurveTo(-7, -34, -1, -32); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ctx.stroke();
      wv(7, -22, 20); wv(10.5, -14, 24);
    } else if (a.k === 'whale') {
      ctx.beginPath(); ctx.moveTo(-20, 2); ctx.bezierCurveTo(-19, -11, 2, -14, 13, -3); ctx.quadraticCurveTo(17, -1, 19, -9); ctx.quadraticCurveTo(13, -12, 13, -16); ctx.quadraticCurveTo(19, -15, 20.5, -11); ctx.quadraticCurveTo(24, -15, 28, -14); ctx.quadraticCurveTo(26, -8, 21, -8); ctx.quadraticCurveTo(21, 1, 14, 3); ctx.closePath(); ctx.fillStyle = '#a89a78'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-14.5, -3, .8, 0, 6.3); ctx.fillStyle = C.ink; ctx.fill(); ctx.beginPath(); ctx.moveTo(-19.6, 0); ctx.quadraticCurveTo(-14, 1.6, -10, -.5); for (const q of [-4, 0, 4, 8]) { ctx.moveTo(q, -7.5); ctx.lineTo(q + 2.4, -2); } ctx.moveTo(-10, -9.5); ctx.quadraticCurveTo(-11, -16, -16, -16); ctx.moveTo(-10, -9.5); ctx.quadraticCurveTo(-9, -17, -4, -17); ctx.stroke(); wv(3, -25, 20); wv(6.5, -16, 26);
    } else {
      const seg = (x, r) => { ctx.beginPath(); ctx.arc(x, 3, r, Math.PI, 0); ctx.arc(x, 3, r * .48, 0, Math.PI, true); ctx.closePath(); ctx.fillStyle = '#9aa07a'; ctx.fill(); ctx.stroke(); ctx.beginPath(); for (let q = 1; q < 6; q++) { const A = Math.PI + q * Math.PI / 6; ctx.moveTo(x + Math.cos(A) * r, 3 + Math.sin(A) * r); ctx.lineTo(x + Math.cos(A) * r * 1.22, 3 + Math.sin(A) * r * 1.22); } ctx.stroke(); };
      seg(12, 6.5); seg(-1.5, 8);
      ctx.beginPath(); ctx.moveTo(-11, 3); ctx.bezierCurveTo(-10, -9, -13, -12, -17, -13); ctx.quadraticCurveTo(-23, -13, -27, -9.5); ctx.lineTo(-22, -9.8); ctx.lineTo(-25, -7); ctx.quadraticCurveTo(-19, -7, -17.5, -4); ctx.quadraticCurveTo(-17, 0, -17, 3); ctx.closePath(); ctx.fillStyle = '#9aa07a'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-19.5, -11, .8, 0, 6.3); ctx.fillStyle = C.ink; ctx.fill(); ctx.beginPath(); ctx.moveTo(21, 3); ctx.quadraticCurveTo(24, -6, 29, -6); ctx.quadraticCurveTo(26, -3, 28, 0); ctx.stroke(); wv(4, -24, 28); wv(7.5, -16, 22);
    }
    ctx.restore();
  }
}

function renderTile(L, i, j) {
  const sz = levelScale(L), tu = TS / sz, u = 1 / sz;
  const x0 = i * tu, y0 = j * tu;
  const tb = { x0, y0, x1: x0 + tu, y1: y0 + tu };
  const c = document.createElement('canvas');
  c.width = c.height = Math.round(TS * TDPR);
  const ctx = c.getContext('2d');
  const k = TDPR * sz;
  ctx.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const t = TNOW, lands = landsAt(t);
  const m = 40 * u + 2;

  ctx.fillStyle = C.sea; ctx.fillRect(x0, y0, tu, tu);
  if (tb.x1 < SHEET.in[0] || tb.x0 > SHEET.in[2] || tb.y1 < SHEET.in[1] || tb.y0 > SHEET.in[3]) { drawSheet(ctx, tb, u); return c; }
  const RL = getRelief(TNOW);
  if (RL.c) { const rp = paintRelief(RL.F, x0, y0, tu, Math.round(TS * Math.min(TDPR, 1.25)), lands.filter((l) => hit(l.g.bb, tb, 8 * u)), sz); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(rp, x0, y0, tu, tu); }
  // ---- mar: olas
  if (sz >= .3) {
    const cell = 95 * u;
    ctx.beginPath();
    for (let ix = Math.floor(x0 / cell); ix * cell < tb.x1; ix++) for (let iy = Math.floor(y0 / cell); iy * cell < tb.y1; iy++) {
      const r = mulberry32(hash3(ix, iy, L * 17 + 3));
      if (r() < .45) continue;
      const x = (ix + r()) * cell, y = (iy + r()) * cell, d = 34 * u;
      if (isLand(x, y, lands) || isLand(x + d, y, lands) || isLand(x - d, y, lands) || isLand(x, y + d, lands) || isLand(x, y - d, lands)) continue;
      const w = 6 * u;
      ctx.moveTo(x - w * 2, y); ctx.quadraticCurveTo(x - w * 1.5, y - w * .7, x - w, y); ctx.quadraticCurveTo(x - w * .5, y + w * .7, x, y);
      ctx.quadraticCurveTo(x + w * .5, y - w * .7, x + w, y);
    }
    ctx.strokeStyle = 'rgba(70,62,44,.4)'; ctx.lineWidth = .8 * u; ctx.stroke();
  }
  // ---- fantasmas de las tierras hundidas
  ctx.setLineDash([5 * u, 6 * u]);
  for (const gh of GHOSTS) if (t >= gh.a && hit(gh.g.bb, tb, m)) { ctx.strokeStyle = 'rgba(42,31,20,.38)'; ctx.lineWidth = 1.2 * u; ctx.stroke(gh.g.path); }
  ctx.setLineDash([]);
  // ---- tierras: anillos de costa, relleno
  const vis = lands.filter((l) => hit(l.g.bb, tb, 60 * u));
  const rings = sz >= 2 ? 4 : 3, step = 6.2 * u;
  if (RL.c) {
    const near = coastNear(RL.F, tb, 28 * u); if (near === 0) drawRhumbs(ctx, tb, u);
    if (near === .5) {
    const rc = document.createElement('canvas'); rc.width = rc.height = c.width; const rx = rc.getContext('2d'); rx.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); rx.lineJoin = 'round';
    for (let r = rings; r >= 1; r--) for (const l of vis) {
      rx.globalCompositeOperation = 'source-over'; rx.lineWidth = r * 2 * step + .8 * u; rx.strokeStyle = `rgba(58,66,58,${(1 - r * .19) * .62})`; rx.stroke(l.g.path);
      rx.globalCompositeOperation = 'destination-out'; rx.lineWidth = r * 2 * step - .8 * u; rx.strokeStyle = '#000'; rx.stroke(l.g.path);
    }
    rx.globalCompositeOperation = 'destination-over'; drawRhumbs(rx, tb, u);
    rx.globalCompositeOperation = 'source-over'; const hp = rx.createPattern(HATCH, 'repeat'); hp.setTransform(new DOMMatrix().scale(u * .5));
    rx.globalAlpha = .55; rx.strokeStyle = hp; for (const l of vis) { rx.lineWidth = 9 * u; rx.stroke(l.g.path); } rx.globalAlpha = 1;
    rx.globalCompositeOperation = 'destination-out'; rx.fillStyle = '#000'; for (const l of vis) rx.fill(l.g.path);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(rc, 0, 0); ctx.restore();
    }
    // grano de papel
  } else {
    for (let r = rings; r >= 1; r--) {
      for (const l of vis) {
        ctx.lineWidth = r * 2 * step + 1.2 * u; ctx.strokeStyle = `rgba(42,31,20,${(1 - r * .19) * .55})`; ctx.stroke(l.g.path);
        ctx.lineWidth = r * 2 * step - 1.2 * u; ctx.strokeStyle = C.sea; ctx.stroke(l.g.path);
      }
    }
    ctx.fillStyle = C.land;
    for (const l of vis) ctx.fill(l.g.path);
  }
  // ---- campos y setos
  if (sz >= 2.8) for (const f of FIELDS) if (liveAt(f, t) && hit(f.g.bb, tb, 4)) drawFields(ctx, f, u, tb);
  // ---- hierba en las llanuras
  if (RL.c && !SEL.ok && sz >= 1.4) drawHachures(ctx, RL.F, tb, u, sz, lands);
  if (hit({ x0: 70, y0: 1250, x1: 230, y1: 1420 }, tb)) drawCompass(ctx, u);
  const SO = SEL.ok && RL.c;
  if (SO) { if (hit({ x0: 350, y0: 1320, x1: 790, y1: 1475 }, tb)) cartela(ctx, u, t); } else drawSeaArt(ctx, tb, u, lands);
  if (!SO && sz >= 1.3) drawGrass(ctx, L, sz, u, tb, lands, t, RL.F);
  // ---- tinte de bosques
  if (!RL.c) for (const f of FORESTS) if (liveAt(f, t) && hit(f.g.bb, tb, m)) {
    ctx.fillStyle = f.golden ? 'rgba(214,170,50,.2)' : f.light ? 'rgba(110,130,50,.08)' : 'rgba(96,112,44,.13)'; ctx.fill(f.g.path);
  }
  // ---- desiertos, cenizas, pedregales, brezales y hielos
  for (const w of WASTES) if (liveAt(w, t) && hit(w.g.bb, tb, m)) drawWaste(ctx, w, L, sz, u, tb, lands);
  // ---- costa
  ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6 * u;
  for (const l of vis) ctx.stroke(l.g.path);
  // ---- lagos
  for (const lk of LAKES) if (liveAt(lk, t) && hit(lk.g.bb, tb, m)) {
    ctx.fillStyle = '#b3b79f'; ctx.fill(lk.g.path);
    ctx.save(); ctx.clip(lk.g.path);
    for (const [lw, al] of [[26, .16], [15, .2], [7, .24]]) { ctx.strokeStyle = `rgba(96,126,122,${al})`; ctx.lineWidth = lw * u; ctx.stroke(lk.g.path); }
    { const hp = ctx.createPattern(HATCH, 'repeat'); hp.setTransform(new DOMMatrix().scale(u * .5)); ctx.globalAlpha = .55; ctx.strokeStyle = hp; ctx.lineWidth = 13 * u; ctx.stroke(lk.g.path); ctx.globalAlpha = 1; }
    ctx.restore();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2 * u; ctx.stroke(lk.g.path);
  }
  // ---- marismas
  const ml = treeLevel(sz);
  for (const mr of MARSHES) if (liveAt(mr, t) && hit(mr.g.bb, tb, m)) {
    ctx.fillStyle = 'rgba(80,110,90,.1)'; ctx.fill(mr.g.path);
    ctx.beginPath();
    for (const g of marshGlyphs(mr, ml)) {
      if (g.x < tb.x0 - 6 || g.x > tb.x1 + 6 || g.y < tb.y0 - 6 || g.y > tb.y1 + 6) continue;
      const w = 2.6 * g.s;
      ctx.moveTo(g.x - w, g.y); ctx.lineTo(g.x + w, g.y);
      ctx.moveTo(g.x - w * .45, g.y); ctx.lineTo(g.x - w * .6, g.y - w * .8);
      ctx.moveTo(g.x, g.y); ctx.lineTo(g.x, g.y - w);
      ctx.moveTo(g.x + w * .45, g.y); ctx.lineTo(g.x + w * .6, g.y - w * .8);
    }
    ctx.strokeStyle = 'rgba(74,82,52,.85)'; ctx.lineWidth = .75 * u; ctx.stroke();
  }
  // ---- ríos y arroyos
  const rk = .7 + .5 * Math.log2(1 + sz);
  if (sz >= 1.35) {
    ctx.strokeStyle = C.river; ctx.globalAlpha = smooth(1.35, 2, sz) * .85;
    ctx.beginPath();
    for (const tr of TRIBS) if ((!tr.small || sz >= 4) && liveAt(tr, t) && hit(tr.g.bb, tb, 2)) addSmooth(ctx, tr.g.pts, false);
    ctx.lineWidth = (sz >= 4 ? .95 : .75) * u; ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.strokeStyle = C.river;
  const rv = []; for (const r of RIVERS) if (liveAt(r, t)) for (const p of r.parts) if (hit(p.bb, tb, m)) rv.push([p.path, Math.max(.7, r.w * rk * p.f)]);
  for (const [p, w] of rv) { ctx.strokeStyle = w > 2.1 ? '#4d4a3a' : C.river; ctx.lineWidth = (w > 2.1 ? w + .9 : w) * u; ctx.stroke(p); }
  ctx.strokeStyle = '#8fa39a'; for (const [p, w] of rv) if (w > 2.1) { ctx.lineWidth = (w - .7) * u; ctx.stroke(p); }
  // ---- colinas
  const hl = treeLevel(sz);
  if (!SO) for (const h of HILLS) if (liveAt(h, t) && hit(h.bb, tb)) for (const g of hillGlyphs(h, hl)) {
    if (g.x + g.w < tb.x0 || g.x - g.w > tb.x1 || g.y < tb.y0 || g.y - g.h > tb.y1 || !isLand(g.x, g.y, lands)) continue;
    drawHill(ctx, g, u, sz);
  }
  // ---- caminos y fronteras
  if (LAYERS.roads) {
    ctx.setLineDash([5 * u, 3.5 * u]); ctx.strokeStyle = 'rgba(138,79,42,.8)'; ctx.lineWidth = Math.max(1.1, .75 * rk) * u;
    for (const r of ROADS) if (liveAt(r, t) && hit(r.g.bb, tb, m)) ctx.stroke(r.g.path);
    ctx.setLineDash([]);
  }
  if (LAYERS.borders) for (const b of BORDERS) if (liveAt(b, t) && hit(b.g.bb, tb, m)) {
    ctx.setLineDash(b.gold ? [6 * u, 3 * u] : [8 * u, 3 * u, 1.5 * u, 3 * u]);
    ctx.strokeStyle = b.gold ? 'rgba(168,125,18,.85)' : 'rgba(155,42,27,.55)'; ctx.lineWidth = (b.gold ? 2 : 1.4) * u;
    ctx.stroke(b.g.path);
    ctx.setLineDash([]);
  }
  // ---- puentes y muros
  if (LAYERS.roads && sz >= 2.4) for (const br of BRIDGES) if (liveAt(br, t) && br.x > tb.x0 - 8 && br.x < tb.x1 + 8 && br.y > tb.y0 - 8 && br.y < tb.y1 + 8) drawBridge(ctx, br, u, rk);
  if (sz >= 1.4 && t >= TA(2954) && hit(RAMMAS.bb, tb, 4)) drawRammas(ctx, u, sz);
  // ---- bosques, montes, hitos y vida: sellos grabados, de atrás hacia delante
  if (SO) sellosTesela(ctx, L, sz, u, tb, t, lands, RL.F); else {
  const tl = treeLevel(sz);
  for (const f of FORESTS) if (liveAt(f, t) && hit(f.g.bb, tb, m)) {
    drawForest(ctx, f, forestTrees(f, tl), tb, u, sz);
  }
  // ---- montañas
  const ll = mtnLevel(sz), gl = [];
  for (const r of RANGES) if (liveAt(r, t) && hit(r.bb, tb)) for (const g of rangeGlyphs(r, ll)) if (!(g.x + g.w < tb.x0 || g.x - g.w > tb.x1 || g.y < tb.y0 || g.y - g.h > tb.y1)) gl.push(g);
  for (const p of PEAKS) if (liveAt(p, t)) for (const g of peakGlyphs(p, ll)) if (!(g.x + Math.max(g.w * 1.6, p.fire ? 45 : 0) < tb.x0 || g.x - Math.max(g.w * 1.6, p.fire ? 28 : 0) > tb.x1 || (p.fire ? g.y + 28 : g.y) < tb.y0 || g.y - Math.max(g.h * 3, p.fire ? 36 : 0) > tb.y1 )) gl.push(g);
  gl.sort((a, b) => a.y - b.y || a.x - b.x);
  ctx.lineWidth = 1.05 * u; const ga = 1 - smooth(1.7, 2.8, sz), gp = 1 - smooth(1.9, 3, sz);
  for (const g of gl) {
    if (g.peak && g.peak.fire && t >= g.peak.fire[0] && t < g.peak.fire[1]) { ctx.globalAlpha = gp; if (gp > 0) drawFire(ctx, g, u, sz); }
    const al = g.peak ? (g.peak.triple ? 1 : gp) : ga; if (al > 0) { ctx.globalAlpha = al; drawMtn(ctx, g, u, sz); ctx.globalAlpha = 1; }
    if (sz >= 2 && g.peak && g.peak.fire && t >= g.peak.fire[0] && t < g.peak.fire[1]) { ctx.globalAlpha = gp; if (gp > 0) drawLava(ctx, g, u); ctx.globalAlpha = 1 - gp; if (gp < 1) drawVolcano(ctx, g.peak, u); ctx.globalAlpha = 1; }
  }
  ctx.globalAlpha = 1;
  // ---- detalles urbanos
  if (sz >= 2.8) drawTowns(ctx, sz, u, tb, t);
  }
  // ---- pergamino: grano, manchas, pliegues y marco
  parchGrain(ctx, x0, y0, tu, u); drawAging(ctx, tb, u); drawSheet(ctx, tb, u);
  return c;
}
// montaña a tinta: silueta quebrada, arista que separa luz y umbría, plumeado y base que se funde con el terreno
function drawMtn(ctx, g, u, sz) {
  const { x, y, w, h, px } = g, top = y - h, big = h * sz, r = mulberry32(hash3(Math.round(x * 9), Math.round(y * 9), 31));
  if (!g.sil) {
    const jag = (x0, y0, x1, y1, n, b) => { const o = []; for (let i = 1; i <= n; i++) { const f = i / n; o.push([lerp(x0, x1, f) + (i < n ? (r() - .5) * w * .1 : 0) + Math.sin(f * Math.PI) * b, lerp(y0, y1, f) + (i < n ? (r() - .5) * h * .07 : 0)]); } return o; };
    g.sil = { l: jag(x - w, y, px, top, 5, w * .1), r: jag(px, top, x + w, y, 5, -w * .1), rg: jag(px, top, x + w * (.02 + r() * .2), y, 5, w * (.16 + r() * .1)) };
  }
  const { l, r: rr, rg } = g.sil, D = g.dark === 2;
  const all = new Path2D(); all.moveTo(x - w, y); for (const p of l) all.lineTo(p[0], p[1]); for (const p of rr) all.lineTo(p[0], p[1]); all.closePath();
  const f = ctx.createLinearGradient(0, top, 0, y), c0 = D ? '92,74,58' : g.dark ? '205,184,150' : g.snow ? '250,243,222' : '238,223,186';
  f.addColorStop(0, `rgba(${c0},1)`); f.addColorStop(.62, `rgba(${D ? '92,74,58' : '226,207,166'},.95)`); f.addColorStop(1, `rgba(${D ? '92,74,58' : '222,203,160'},0)`);
  ctx.fillStyle = f; ctx.fill(all);
  // umbría
  const sh = new Path2D(); sh.moveTo(px, top); for (const p of rr) sh.lineTo(p[0], p[1]); for (let i = rg.length - 1; i >= 0; i--) sh.lineTo(rg[i][0], rg[i][1]); sh.closePath();
  const s2 = ctx.createLinearGradient(0, top, 0, y), sc = D ? '28,18,10' : '92,62,34'; s2.addColorStop(0, `rgba(${sc},${g.snow ? .34 : .5})`); s2.addColorStop(.7, `rgba(${sc},.36)`); s2.addColorStop(1, `rgba(${sc},0)`);
  ctx.fillStyle = s2; ctx.fill(sh);
  ctx.strokeStyle = D ? C.ink : 'rgba(52,35,19,.9)'; ctx.lineWidth = Math.min(1.15, .6 + big / 60) * u;
  ctx.beginPath(); ctx.moveTo(x - w * .93, y - h * .05); for (const p of l) if (p[1] < y - h * .05) ctx.lineTo(p[0], p[1]); for (const p of rr) if (p[1] < y - h * .04) ctx.lineTo(p[0], p[1]); ctx.stroke();
  // arista y plumeado
  ctx.lineWidth = .65 * u; ctx.beginPath();
  if (big > 13) { ctx.moveTo(px, top); for (const p of rg) if (p[1] < y - h * .15) ctx.lineTo(p[0], p[1]); }
  const n = clamp(Math.round(big / 5), 2, 13);
  for (let i = 1; i <= n; i++) {
    const k = i / (n + 1), q = k * 5, a = Math.min(4, q | 0), e0 = a ? rr[a - 1] : [px, top], e = [lerp(e0[0], rr[a][0], q - a), lerp(e0[1], rr[a][1], q - a)], b0 = a ? rg[a - 1] : [px, top], b = [lerp(b0[0], rg[a][0], q - a), lerp(b0[1], rg[a][1], q - a)];
    const wd = e[0] - b[0], ln = Math.min(h * .2, y - e[1]) * (.75 + r() * .4), sx = e[0] - wd * .06;
    ctx.moveTo(sx, e[1]); ctx.lineTo(sx - wd * (.5 + r() * .35), e[1] + ln);
  }
  // barrancos de la solana
  if (big > 24) for (let i = 0; i < 3; i++) { const k = .28 + i * .2 + r() * .08, sx = lerp(px, x - w, k * .62) , sy = top + h * k; ctx.moveTo(sx, sy); ctx.lineTo(sx - w * .05, sy + h * .09); ctx.lineTo(sx - w * .02, sy + h * .16); }
  ctx.stroke();
  if (g.snow && big > 13) { // límite de las nieves
    ctx.beginPath(); const ly = top + h * .4; ctx.moveTo(lerp(px, x - w, .3), ly); for (let i = 1; i <= 5; i++) ctx.lineTo(lerp(lerp(px, x - w, .3), lerp(px, x + w, .32), i / 5), ly + (i % 2 ? h * .08 : -h * .03)); ctx.lineWidth = .5 * u; ctx.strokeStyle = 'rgba(52,35,19,.5)'; ctx.stroke();
  }
}
function drawHill(ctx, g, u, sz) {
  const { x, y, w, h } = g, p = new Path2D(); p.moveTo(x - w, y); p.bezierCurveTo(x - w * .55, y - h * .75, x + w * .35, y - h * .8, x + w, y);
  const f = ctx.createLinearGradient(x - w, 0, x + w, 0); f.addColorStop(0, 'rgba(240,227,190,.85)'); f.addColorStop(.55, 'rgba(222,206,160,.7)'); f.addColorStop(1, 'rgba(150,116,70,.5)');
  ctx.fillStyle = f; ctx.fill(p); ctx.strokeStyle = 'rgba(52,35,19,.85)'; ctx.lineWidth = .9 * u; ctx.stroke(p);
  const n = clamp(Math.round(w * sz / 4), 1, 6); ctx.beginPath();
  for (let i = 0; i < n; i++) { const k = .3 + i / n * .6, ex = x + w * k, ey = y - h * .58 * (1 - k * k) ; ctx.moveTo(ex, ey + .8 * u); ctx.quadraticCurveTo(ex + w * .02, ey + h * .12, ex - w * .06, Math.min(y, ey + h * .3)); }
  ctx.lineWidth = .55 * u; ctx.stroke();
}
// árbol: copa lobulada o conífera, con sombra a la derecha
const CONIF = { mirkwood: .4, bosquenegro: .4, dorthonion: .75, taurnufuin: .75, druadan: .4, trollshaws: .35 };
function treePath(P, x, y, r, con) {
  if (con) { P.moveTo(x - r * .85, y - r * .1); P.lineTo(x - r * .3, y - r * 1); P.lineTo(x - r * .6, y - r * .95); P.lineTo(x, y - r * 2.35); P.lineTo(x + r * .6, y - r * .95); P.lineTo(x + r * .3, y - r * 1); P.lineTo(x + r * .85, y - r * .1); P.closePath(); return; }
  P.moveTo(x - r * .8, y - r * .15);
  P.bezierCurveTo(x - r * 1.45, y - r * .3, x - r * 1.25, y - r * 1.15, x - r * .78, y - r * 1.1);
  P.bezierCurveTo(x - r * .75, y - r * 1.8, x + r * .2, y - r * 1.95, x + r * .4, y - r * 1.4);
  P.bezierCurveTo(x + r * 1.05, y - r * 1.5, x + r * 1.4, y - r * .85, x + r * 1, y - r * .6);
  P.bezierCurveTo(x + r * 1.25, y - r * .15, x + r * .75, y + r * .05, x + r * .45, y - r * .12);
  P.quadraticCurveTo(x - r * .1, y + r * .12, x - r * .8, y - r * .15); P.closePath();
}
function drawForest(ctx, f, rows, tb, u, sz) {
  const cp = CONIF[f.id] ?? (f.g.bb.y0 < 260 ? .55 : .14), gold = f.golden, tiny = rows.length && rows[0].r * sz < 3.2;
  const fills = gold ? ['#e3bf62', '#d3a647', '#efd384'] : ['#a9a86c', '#969a5c', '#bcb680'], ink = gold ? 'rgba(104,70,18,.85)' : 'rgba(50,44,22,.82)';
  for (const row of rows) {
    if (row.y + row.r < tb.y0 || row.y - row.r * 2.8 > tb.y1 || row.x1 < tb.x0 || row.x0 > tb.x1) continue;
    const P = [new Path2D(), new Path2D(), new Path2D()], sh = new Path2D(), tr = new Path2D(), gs = new Path2D(), lf = new Path2D();
    for (let q = 0; q < row.xs.length; q++) {
      const x = row.xs[q], y = row.ys[q], h = hash3(Math.round(x * 13), Math.round(y * 13), 5), r = row.rs[q] * (.86 + (h >> 4 & 15) / 50);
      if (x + r * 1.6 < tb.x0 || x - r * 1.6 > tb.x1) continue;
      const con = !gold && (h & 1023) / 1023 < cp;
      if (tiny) { P[h >>> 12 & 1].moveTo(x + r, y - r * .8); P[h >>> 12 & 1].arc(x, y - r * .8, r, 0, 6.3); continue; }
      gs.moveTo(x + r * 1.7, y + r * .1); gs.ellipse(x + r * .5, y + r * .1, r * 1.2, r * .32, 0, 0, 6.3);
      treePath(P[(h >>> 12) % 3], x, y, r, con);
      if (con) { sh.moveTo(x, y - r * 2.35); sh.lineTo(x + r * .6, y - r * .95); sh.lineTo(x + r * .3, y - r); sh.lineTo(x + r * .85, y - r * .1); sh.lineTo(x + r * .1, y - r * .1); sh.closePath(); }
      else { sh.moveTo(x + r * .4, y - r * 1.4); sh.bezierCurveTo(x + r * 1.05, y - r * 1.5, x + r * 1.4, y - r * .85, x + r, y - r * .6); sh.bezierCurveTo(x + r * 1.25, y - r * .15, x + r * .75, y + r * .05, x + r * .45, y - r * .12); sh.quadraticCurveTo(x, y + r * .08, x - r * .5, y - r * .1); sh.quadraticCurveTo(x + r * .6, y - r * .5, x + r * .4, y - r * 1.4); sh.closePath(); }
      tr.moveTo(x, y - r * .1); tr.lineTo(x, y + r * .5);
      if (r * sz > 8 && !con) { lf.moveTo(x - r * .75, y - r * .75); lf.quadraticCurveTo(x - r * .5, y - r * .5, x - r * .25, y - r * .75); lf.moveTo(x - r * .3, y - r * 1.3); lf.quadraticCurveTo(x - r * .05, y - r * 1.05, x + r * .2, y - r * 1.3); lf.moveTo(x + r * .2, y - r * .7); lf.quadraticCurveTo(x + r * .45, y - r * .45, x + r * .7, y - r * .7); }
    }
    if (!tiny) { ctx.fillStyle = 'rgba(70,48,22,.2)'; ctx.fill(gs); ctx.strokeStyle = 'rgba(74,50,26,.9)'; ctx.lineWidth = .9 * u; ctx.stroke(tr); }
    ctx.strokeStyle = tiny ? 'rgba(50,44,22,.5)' : ink; ctx.lineWidth = (tiny ? .5 : .7) * u;
    P.forEach((p, i) => { ctx.fillStyle = fills[i]; ctx.fill(p); });
    ctx.fillStyle = gold ? 'rgba(132,84,16,.32)' : 'rgba(58,52,22,.36)'; ctx.fill(sh);
    P.forEach((p) => ctx.stroke(p)); ctx.lineWidth = .5 * u; ctx.stroke(lf);
  }
}
function drawFire(ctx, g, u, sz) {
  const x = g.px, y = g.y - g.h, r = g.h * 1.1;
  const grd = ctx.createRadialGradient(x, y, 0, x, y, r);
  grd.addColorStop(0, 'rgba(226,88,28,.85)'); grd.addColorStop(1, 'rgba(226,88,28,0)');
  ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - g.w * .5, y - g.h * .6, x + g.w * .1, y - g.h * 1.1); ctx.quadraticCurveTo(x + g.w * .6, y - g.h * 1.5, x, y - g.h * 2);
  ctx.strokeStyle = 'rgba(42,31,20,.55)'; ctx.lineWidth = 1.3 * u; ctx.stroke();
}
const WASTE_TINT = { desert: 'rgba(205,160,80,.17)', ash: 'rgba(70,55,45,.2)', rock: 'rgba(120,100,80,.11)', heath: 'rgba(130,95,120,.1)', ice: 'rgba(255,255,255,.42)' };
function drawWaste(ctx, w, L, sz, u, tb, lands) {
  const tl = lands.filter((l) => hit(l.g.bb, tb, 2));
  if (!tl.length && w.k !== 'ice') return;
  ctx.save();
  if (w.k !== 'ice') { const lp = new Path2D(); for (const l of tl) lp.addPath(l.g.path); ctx.clip(lp); }
  ctx.clip(w.g.path);
  ctx.fillStyle = RELIEF.c ? 'rgba(0,0,0,0)' : WASTE_TINT[w.k]; ctx.fillRect(Math.max(tb.x0, w.g.bb.x0), Math.max(tb.y0, w.g.bb.y0), Math.min(tb.x1, w.g.bb.x1) - Math.max(tb.x0, w.g.bb.x0), Math.min(tb.y1, w.g.bb.y1) - Math.max(tb.y0, w.g.bb.y0));
  if (sz >= .45) {
    const cell = 15 * u, seed = hash(w.id) & 0xffff;
    const gx0 = Math.max(w.g.bb.x0, tb.x0 - cell), gx1 = Math.min(w.g.bb.x1, tb.x1 + cell);
    const gy0 = Math.max(w.g.bb.y0, tb.y0 - cell), gy1 = Math.min(w.g.bb.y1, tb.y1 + cell);
    const dots = new Path2D(), lines = new Path2D(), dark = new Path2D();
    for (let ix = Math.floor(gx0 / cell); ix * cell < gx1; ix++) for (let iy = Math.floor(gy0 / cell); iy * cell < gy1; iy++) {
      const r = mulberry32(hash3(ix, iy, seed + L * 131));
      const x = (ix + r()) * cell, y = (iy + r()) * cell, v = r();
      if (w.k === 'desert') {
        for (let q = 0; q < 2; q++) { const dx = (r() - .5) * cell, dy = (r() - .5) * cell; dots.moveTo(x + dx + .45 * u, y + dy); dots.arc(x + dx, y + dy, .45 * u, 0, 6.3); }
        if (sz >= 1.2 && v < .28) {
          const d = (5 + r() * 4) * u;
          lines.moveTo(x - d, y); lines.quadraticCurveTo(x - d * .2, y - d * .55, x + d * .5, y - d * .1); lines.quadraticCurveTo(x + d * .8, y + d * .05, x + d, y + d * .02);
          dark.moveTo(x - d * .1, y - d * .32); dark.quadraticCurveTo(x + d * .35, y - d * .05, x + d * .5, y - d * .1);
        }
      } else if (w.k === 'ash') {
        for (let q = 0; q < 3; q++) { const dx = (r() - .5) * cell, dy = (r() - .5) * cell; dark.moveTo(x + dx + .5 * u, y + dy); dark.arc(x + dx, y + dy, .5 * u, 0, 6.3); }
        if (sz >= 1.6 && v < .35) {
          let cx = x, cy = y, a = r() * 6.3;
          lines.moveTo(cx, cy);
          for (let q = 0; q < 3; q++) { a += (r() - .5) * 1.6; cx += Math.cos(a) * 3.5 * u; cy += Math.sin(a) * 3.5 * u; lines.lineTo(cx, cy); }
        }
      } else if (w.k === 'rock') {
        if (v < .6) { const d = (2 + r() * 1.5) * u; lines.moveTo(x - d, y); lines.lineTo(x - d * .3, y - d * .9); lines.lineTo(x + d * .2, y - d * .3); lines.lineTo(x + d * .6, y - d * .7); lines.lineTo(x + d, y); }
        dots.moveTo(x + 3 * u + .4 * u, y + 2 * u); dots.arc(x + 3 * u, y + 2 * u, .4 * u, 0, 6.3);
      } else if (w.k === 'heath') {
        if (v < .8) { const d = 2.2 * u; lines.moveTo(x - d, y - d * .8); lines.lineTo(x, y); lines.lineTo(x + d, y - d * .8); lines.moveTo(x, y); lines.lineTo(x, y - d); }
        dots.moveTo(x + 2.5 * u + .45 * u, y - u); dots.arc(x + 2.5 * u, y - u, .45 * u, 0, 6.3);
      } else if (w.k === 'ice') {
        if (v < .55) { const d = 2.2 * u; lines.moveTo(x - d, y); lines.lineTo(x + d, y); lines.moveTo(x, y - d * .7); lines.lineTo(x, y + d * .7); }
        else if (v < .8 && sz >= 1) { const d = 5 * u; lines.moveTo(x - d, y + d * .2); lines.lineTo(x - d * .3, y - d * .1); lines.lineTo(x + d * .2, y + d * .15); lines.lineTo(x + d, y - d * .1); }
      }
    }
    const col = { desert: 'rgba(130,90,40,', ash: 'rgba(40,30,25,', rock: 'rgba(80,62,45,', heath: 'rgba(95,60,85,', ice: 'rgba(70,95,125,' }[w.k];
    ctx.fillStyle = col + '.5)'; ctx.fill(dots);
    ctx.fillStyle = col + '.55)'; ctx.fill(dark);
    ctx.strokeStyle = col + '.6)'; ctx.lineWidth = .7 * u; ctx.stroke(lines);
    if (w.k === 'desert') { ctx.lineWidth = .5 * u; ctx.stroke(dark); }
  }
  ctx.restore();
}
function drawBridge(ctx, br, u, rk) {
  const span = Math.max(.7, br.w * rk) * u * 1.25 + 4.5 * u, half = 1.5 * u;
  ctx.save(); ctx.translate(br.x, br.y); ctx.rotate(br.ang + Math.PI / 2);
  ctx.beginPath(); ctx.rect(-span / 2, -half, span, half * 2);
  ctx.fillStyle = '#e9dcb8'; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-span / 2 - 1.2 * u, -half - 1 * u); ctx.lineTo(-span / 2, -half); ctx.lineTo(span / 2, -half); ctx.lineTo(span / 2 + 1.2 * u, -half - 1 * u);
  ctx.moveTo(-span / 2 - 1.2 * u, half + 1 * u); ctx.lineTo(-span / 2, half); ctx.lineTo(span / 2, half); ctx.lineTo(span / 2 + 1.2 * u, half + 1 * u);
  ctx.strokeStyle = C.ink; ctx.lineWidth = .9 * u; ctx.stroke();
  ctx.restore();
}
const RAMMAS = (() => {
  const pts = [];
  for (let a = -2.55; a <= 2.6; a += .15) pts.push([1675 + Math.cos(a) * 37, 1071 + Math.sin(a) * 28]);
  const g = mk(pts, false, .05, 3, 2700, true);
  return { g, bb: g.bb };
})();
function drawRammas(ctx, u, sz) {
  // la muralla nace y muere en la falda del monte: no lo atraviesa
  const fa = RELIEF.c && fieldAt(RELIEF.F), free = (p) => { if (!fa) return true; fa.at(p[0], p[1]); return fa.S(RELIEF.F.M) < .3; }, W = new Path2D(); let on = false;
  for (const p of RAMMAS.g.pts) { if (!free(p)) { on = false; continue; } W[on ? 'lineTo' : 'moveTo'](p[0], p[1]); on = true; }
  ctx.strokeStyle = 'rgba(90,70,48,.85)'; ctx.lineWidth = 2.2 * u; ctx.stroke(W);
  ctx.strokeStyle = '#efe3c2'; ctx.lineWidth = .9 * u; ctx.stroke(W);
  if (sz >= 3) {
    ctx.setLineDash([.9 * u, 1.6 * u]); ctx.strokeStyle = 'rgba(90,70,48,.9)'; ctx.lineWidth = 3.6 * u; ctx.stroke(W); ctx.setLineDash([]);
    ctx.fillStyle = '#efe3c2'; ctx.strokeStyle = C.ink; ctx.lineWidth = .7 * u;
    for (const k of [.12, .35, .5, .62, .88]) {
      const p = RAMMAS.g.pts[Math.floor(k * (RAMMAS.g.pts.length - 1))];
      if (!free(p)) continue;
      if (SEL.ok) { estampa(ctx, sello('castillo2', p[0], p[1], 30 * u * Math.pow(sz / 3, .25)), sz); continue; }
      ctx.beginPath(); ctx.rect(p[0] - 1.1, p[1] - 1.1, 2.2, 2.2); ctx.fill(); ctx.stroke();
    }
  }
}
// volcán visto de cerca: cráter, coladas que serpentean ladera abajo y penacho de humo
function drawVolcano(ctx, p, u) {
  const r = mulberry32(666), ga = ctx.globalAlpha; ctx.save(); ctx.translate(p.x, p.y); ctx.lineCap = ctx.lineJoin = 'round';
  const gl = ctx.createRadialGradient(0, 0, 0, 0, 0, 17); gl.addColorStop(0, 'rgba(232,96,30,.6)'); gl.addColorStop(.35, 'rgba(214,80,26,.26)'); gl.addColorStop(1, 'rgba(200,70,20,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, 0, 17, 0, 6.3); ctx.fill();
  for (const [a0, len, w] of [[1.95, 25, .95], [.95, 19, .7], [2.9, 16, .6], [.2, 13, .45], [1.45, 12, .5]]) {
    let a = a0, x = Math.cos(a) * 2.4, y = Math.sin(a) * 2; const pts = [[x, y]];
    for (let d = 0; d < len; d += 1.5) { a = a0 + (a - a0) * .8 + (r() - .5) * .9; x += Math.cos(a) * 1.5; y += Math.sin(a) * 1.35; pts.push([x, y]); }
    for (const [c, k] of [['rgba(70,24,10,.75)', 1.9], ['rgba(196,58,18,.95)', 1.2], ['rgba(255,186,72,.95)', .45]]) for (let i = 1; i < pts.length; i++) { ctx.strokeStyle = c; ctx.lineWidth = Math.max(.3 * u, w * k * (1 - i / pts.length * .75)); ctx.beginPath(); ctx.moveTo(pts[i - 1][0], pts[i - 1][1]); ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); }
  }
  ctx.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * Math.PI * 2, q = 3.1 + (i % 18 ? (r() - .5) * .7 : 0); ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q * .82); } ctx.closePath();
  const cg = ctx.createRadialGradient(0, .3, 0, 0, 0, 3.3); cg.addColorStop(0, '#ffd27a'); cg.addColorStop(.35, '#e86a22'); cg.addColorStop(.75, '#7a2410'); cg.addColorStop(1, '#2c130a'); ctx.fillStyle = cg; ctx.fill(); ctx.strokeStyle = 'rgba(38,18,8,.9)'; ctx.lineWidth = .8 * u; ctx.stroke();
  for (let i = 0; i < 26; i++) { const f = i / 26, x = f * 34 + (r() - .5) * 7 * f, y = -f * 25 - Math.sin(f * 5) * 2.5 + (r() - .5) * 6 * f, q = 1.8 + f * 8 * (.7 + r() * .6), al = .3 * (1 - f) + .03, g = ctx.createRadialGradient(x - q * .2, y - q * .25, 0, x, y, q), c = f < .14 ? '120,56,30' : '66,52,42'; g.addColorStop(0, `rgba(${c},${al})`); g.addColorStop(.6, `rgba(${c},${al * .7})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, q, 0, 6.3); ctx.fill(); }
  ctx.restore(); ctx.globalAlpha = ga;
}
function drawLava(ctx, g, u) {
  const x = g.px, y = g.y - g.h;
  ctx.save();
  for (const [dx, k] of [[-.7, 1], [.6, .8], [.05, .6]]) {
    ctx.beginPath(); ctx.moveTo(x, y + g.h * .03);
    ctx.bezierCurveTo(x + g.w * dx * .2, y + g.h * .3, x + g.w * dx * .7, y + g.h * .45, x + g.w * dx * .85, y + g.h * .92);
    ctx.strokeStyle = 'rgba(190,50,18,.9)'; ctx.lineWidth = (1.5 * k + .5) * u; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,190,70,.95)'; ctx.lineWidth = .55 * k * u; ctx.stroke();
  }
  ctx.restore();
}
function drawCompass(ctx, u) {
  ctx.save(); ctx.translate(150, 1340);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.2 * u; ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = .6 * u; ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = .5 * u;
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8, r1 = i % 4 === 0 ? 56 : (i % 2 === 0 ? 40 : 26);
    const ax = Math.sin(a), ay = -Math.cos(a), bx = Math.cos(a), by = Math.sin(a), w = i % 4 === 0 ? 7 : 4;
    ctx.beginPath(); ctx.moveTo(ax * r1, ay * r1); ctx.lineTo(bx * w, by * w); ctx.lineTo(0, 0); ctx.closePath(); ctx.fillStyle = i % 4 === 0 ? C.red : C.ink; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ax * r1, ay * r1); ctx.lineTo(-bx * w, -by * w); ctx.lineTo(0, 0); ctx.closePath(); ctx.fillStyle = C.land; ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = C.red; ctx.font = '20px Uncial'; ctx.textAlign = 'center'; ctx.fillText('N', 0, -68);
  ctx.restore();
}
// mosaico de parcelas irregulares con surcos, setos y prados
function drawFields(ctx, f, u, tb) {
  const seed = hash(f.id) & 0xffff, cell = 4.8;
  ctx.save(); ctx.clip(f.g.path);
  const gx0 = Math.max(f.g.bb.x0, tb.x0 - cell), gx1 = Math.min(f.g.bb.x1, tb.x1 + cell), gy0 = Math.max(f.g.bb.y0, tb.y0 - cell), gy1 = Math.min(f.g.bb.y1, tb.y1 + cell);
  const crn = (ix, iy) => { const h = hash3(ix, iy, seed + 2); return [(ix + ((h & 255) / 255 - .5) * .62) * cell, (iy + ((h >> 8 & 255) / 255 - .5) * .62) * cell]; };
  const cols = ['rgba(222,184,96,.4)', 'rgba(176,176,104,.38)', 'rgba(200,160,100,.32)', 'rgba(240,222,170,.45)', 'rgba(158,164,100,.34)'], hedge = new Path2D(), furrow = new Path2D(), dots = new Path2D();
  for (let ix = Math.floor(gx0 / cell) - 1; ix * cell < gx1 + cell; ix++) for (let iy = Math.floor(gy0 / cell) - 1; iy * cell < gy1 + cell; iy++) {
    const h = hash3(ix, iy, seed), v = (h & 1023) / 1023; if (v < .16 + (f.g.bb.x1 - f.g.bb.x0 < 70 ? .15 : .85) * smooth(.38, .72, NZ[1](ix / 4.3 + seed % 7, iy / 4.3))) continue;
    const a = crn(ix, iy), b = crn(ix + 1, iy), c = crn(ix + 1, iy + 1), d = crn(ix, iy + 1), p = new Path2D();
    p.moveTo(a[0], a[1]); p.lineTo(b[0], b[1]); p.lineTo(c[0], c[1]); p.lineTo(d[0], d[1]); p.closePath(); ctx.fillStyle = cols[(h >>> 10) % 5]; ctx.fill(p);
    hedge.moveTo(a[0], a[1]); hedge.lineTo(b[0], b[1]); hedge.moveTo(a[0], a[1]); hedge.lineTo(d[0], d[1]);
    if (v < .78) { const n = clamp(Math.round(cell / u / 5), 2, 12), s = h >> 14 & 1; for (let i = 1; i < n; i++) { const k = i / n, P = s ? a : a, Q = s ? b : d, R1 = s ? d : b; furrow.moveTo(lerp(P[0], Q[0], k), lerp(P[1], Q[1], k)); furrow.lineTo(lerp(R1[0], c[0], k), lerp(R1[1], c[1], k)); } }
    else if (v > .86) for (let i = 0; i < 4; i++) { const q = lerp(a[0], c[0], .2 + .2 * i), w = lerp(a[1], c[1], .25 + ((h >> (i * 3)) & 7) / 14); dots.moveTo(q + .3, w); dots.arc(q, w, .3, 0, 6.3); }
  }
  ctx.strokeStyle = 'rgba(110,78,36,.3)'; ctx.lineWidth = .5 * u; ctx.stroke(furrow);
  ctx.strokeStyle = 'rgba(84,82,38,.62)'; ctx.lineWidth = 1.2 * u; ctx.setLineDash([1.6 * u, 1.3 * u]); ctx.stroke(hedge); ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(94,98,50,.85)'; ctx.fill(dots); ctx.restore();
}
const RANGE_SEGS = [];
RANGES.forEach((r) => { if (r.pts) for (let i = 0; i < r.pts.length - 1; i++) RANGE_SEGS.push({ r, a: r.pts[i], b: r.pts[i + 1] }); });
function drawGrass(ctx, L, sz, u, tb, lands, t, F, pon) {
  const cell = (sz < 1.9 ? 21 : 24) * u, mg = 9 * u, fa = F && fieldAt(F), near = PLACES.filter((p) => placeState(p, t) && p.x > tb.x0 - 20 && p.x < tb.x1 + 20 && p.y > tb.y0 - 20 && p.y < tb.y1 + 20);
  const tufts = new Path2D(), trees = new Path2D(), shd = new Path2D(), trunk = new Path2D(), stones = new Path2D(), bush = new Path2D();
  const forests = FORESTS.filter((f) => liveAt(f, t) && hit(f.g.bb, tb, 10));
  const marsh = MARSHES.filter((f) => liveAt(f, t) && hit(f.g.bb, tb, 10));
  const fields = sz >= 2.8 ? FIELDS.filter((f) => liveAt(f, t) && hit(f.g.bb, tb, 10)) : [];
  const segs = RANGE_SEGS.filter((s) => liveAt(s.r, t) && hit({ x0: Math.min(s.a[0], s.b[0]), x1: Math.max(s.a[0], s.b[0]), y0: Math.min(s.a[1], s.b[1]), y1: Math.max(s.a[1], s.b[1]) }, tb, (s.r.wd || 12) + 10));
  const tl = lands.filter((l) => hit(l.g.bb, tb, 2));
  if (!tl.length) return;
  for (let ix = Math.floor((tb.x0 - mg) / cell); ix * cell < tb.x1 + mg; ix++) for (let iy = Math.floor((tb.y0 - mg) / cell); iy * cell < tb.y1 + mg; iy++) {
    const r = mulberry32(hash3(ix, iy, L * 31 + 7));
    if (r() < .3) continue;
    const x = (ix + r()) * cell, y = (iy + r()) * cell;
    if (!isLand(x, y, tl)) continue;
    let bad = false;
    for (const f of forests) if (pointInPoly(x, y, f.g.pts, f.g.bb)) { bad = true; break; }
    if (!bad) for (const f of marsh) if (pointInPoly(x, y, f.g.pts, f.g.bb)) { bad = true; break; }
    if (!bad) for (const f of fields) if (pointInPoly(x, y, f.g.pts, f.g.bb)) { bad = true; break; }
    if (!bad) for (const s of segs) if (distSeg(x, y, s.a[0], s.a[1], s.b[0], s.b[1]) < (s.r.wd || 12) / 2 + 6) { bad = true; break; }
    if (bad) continue;
    let dry = clamp((y - 1180) / 160, 0, 1);
    if (fa) { fa.at(x, y); if (fa.S(F.RV) > .42 || fa.S(F.M) > .12) continue; dry = Math.max(dry, fa.S(F.WD), fa.S(F.WA), fa.S(F.WI)); }
    if (near.some((p) => Math.hypot(p.x - x, p.y - y) < Math.max(5, 13 * u))) continue;
    // los sotos se agrupan donde el ruido lo pide: nada de reparto uniforme
    const v = r(), wood = smooth(.5, .78, NZ[2](x / 46, y / 46)) * (1 - dry), g = 3 * u;
    if (v < .035 * (1 - dry) + wood * .8) {
      const n = wood > .4 && r() < .7 ? 2 + Math.floor(r() * 4) : 1, con = y < 260 || r() < .16;
      const set = []; for (let q = 0; q < n; q++) set.push([x + (q ? (r() - .5) * 11 * u : 0), y + (q ? (r() - .5) * 6 * u : 0), (sz < 1.4 ? 1.9 : 2.7) * u * (.8 + r() * .5)]);
      set.sort((a, b) => a[1] - b[1]);
      if (pon) { for (const [a, b, s] of set) pon(sello(con ? 'pino' + (ix & 1) : 'arbol' + ((ix * 7 + iy + (a * 9 | 0)) & 3), a, b + s * .4, s * (con ? 2.9 : 3.3) * Math.pow(sz / 1.4, .3))); } else for (const [a, b, s] of set) { shd.moveTo(a + s * 1.6, b + s * .2); shd.ellipse(a + s * .5, b + s * .2, s * 1.1, s * .3, 0, 0, 6.3); treePath(trees, a, b, s, con); trunk.moveTo(a, b - s * .1); trunk.lineTo(a, b + s * .5); }
    } else if (pon && v > .8) { if (v > .97) pon(sello('roca1', x, y, 9 * u * (.8 + r() * .6))); else if (v < .84) pon(sello('mata0', x, y, 11 * u * (.8 + r() * .5))); }
    else if (v > .93) { const s = 1.5 * u; stones.moveTo(x - s, y); stones.lineTo(x - s * .5, y - s); stones.lineTo(x + s * .4, y - s * 1.1); stones.lineTo(x + s, y); stones.moveTo(x + s * 1.3, y + s * .5); stones.lineTo(x + s * 1.6, y); stones.lineTo(x + s * 2.1, y + s * .5); }
    else if (v > .8) { const s = 1.4 * u; bush.moveTo(x - s, y); bush.arc(x, y, s, Math.PI, 0); bush.moveTo(x + s * .8, y + s * .4); bush.arc(x + s * 1.6, y + s * .4, s * .7, Math.PI, 0); }
    else if (sz >= 1.4 && v > .3) { tufts.moveTo(x - g * .9, y - g * .75); tufts.lineTo(x - g * .2, y); tufts.moveTo(x, y - g); tufts.lineTo(x, y); tufts.moveTo(x + g * .9, y - g * .75); tufts.lineTo(x + g * .2, y); }
  }
  ctx.strokeStyle = 'rgba(94,74,38,.5)'; ctx.lineWidth = .65 * u; ctx.stroke(tufts);
  ctx.strokeStyle = 'rgba(70,50,30,.7)'; ctx.stroke(stones);
  ctx.fillStyle = 'rgba(150,146,86,.75)'; ctx.fill(bush); ctx.strokeStyle = 'rgba(58,50,24,.7)'; ctx.stroke(bush);
  ctx.fillStyle = 'rgba(70,48,22,.2)'; ctx.fill(shd); ctx.stroke(trunk);
  ctx.fillStyle = '#aeac72'; ctx.fill(trees); ctx.lineWidth = .7 * u; ctx.stroke(trees);
}
function seaDir(p, lands) {
  const key = lands.map((l) => l.id).join();
  if (p._seaK === key) return p._sea;
  let best = null;
  for (let r = 3; r <= 12 && best === null; r += 3) {
    let sx = 0, sy = 0, n = 0;
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; if (!isLand(x, y, lands)) { sx += Math.cos(a); sy += Math.sin(a); n++; } }
    if (n) best = Math.atan2(sy, sx);
  }
  p._seaK = key; p._sea = best;
  return best;
}
function house(ctx, x, y, s, u, roof, ruin) {
  if (ruin) ctx.setLineDash([1.8 * u, 1.8 * u]);
  ctx.beginPath(); ctx.rect(x - s, y - s * .5, s * 2, s); ctx.fillStyle = ruin ? '#e5dbbf' : '#efe3c2'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - s * 1.15, y - s * .5); ctx.lineTo(x, y - s * 1.25); ctx.lineTo(x + s * 1.15, y - s * .5); ctx.closePath();
  ctx.fillStyle = ruin ? '#b9a88a' : roof || '#a5432a'; ctx.fill(); ctx.stroke();
  ctx.setLineDash([]);
}
function smial(ctx, x, y, s, door) {
  ctx.beginPath(); ctx.arc(x, y, s, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#9db36a'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y - s * .05, s * .36, Math.PI, 0); ctx.closePath(); ctx.fillStyle = door; ctx.fill();
}
function tower(ctx, x, y, w, h, u, fill, roof) {
  ctx.beginPath(); ctx.rect(x - w / 2, y - h, w, h); ctx.fillStyle = fill || '#efe3c2'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - w * .65, y - h); ctx.lineTo(x, y - h - w * 1.1); ctx.lineTo(x + w * .65, y - h); ctx.closePath(); ctx.fillStyle = roof || '#7a5a3a'; ctx.fill(); ctx.stroke();
}
function wallRing(ctx, x, y, rx, ry, u, ruin, n, gate) {
  if (ruin) ctx.setLineDash([1.4 * u, 1.4 * u]);
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, gate === undefined ? 0 : gate + .35, gate === undefined ? Math.PI * 2 : gate + Math.PI * 2 - .35);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6 * u; ctx.stroke();
  ctx.strokeStyle = ruin ? '#d9ccaa' : '#efe3c2'; ctx.lineWidth = .7 * u; ctx.stroke();
  ctx.strokeStyle = C.ink; ctx.lineWidth = .7 * u; ctx.setLineDash([]);
  if (ruin) return;
  ctx.fillStyle = '#efe3c2';
  for (let i = 0; i < n; i++) { const a = (gate || 0) + .35 + i / n * (Math.PI * 2 - .7) + (gate === undefined ? 0 : (Math.PI * 2 - .7) / n / 2); ctx.beginPath(); ctx.arc(x + Math.cos(a) * rx, y + Math.sin(a) * ry, .5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
}
function ship(ctx, x, y, s, a, u) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.beginPath(); ctx.moveTo(-s, -s * .35); ctx.quadraticCurveTo(0, s * .6, s, -s * .35); ctx.closePath(); ctx.fillStyle = '#8a5f3a'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -s * .3); ctx.lineTo(0, -s * 1.8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(.1 * s, -s * 1.7); ctx.quadraticCurveTo(s * .85, -s * 1.1, .1 * s, -s * .5); ctx.closePath(); ctx.fillStyle = '#fbf6e6'; ctx.fill(); ctx.stroke();
  ctx.restore();
}
function mallorn(ctx, x, y, r, u) {
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - r * 1.2); ctx.strokeStyle = '#6b5a3a'; ctx.lineWidth = .7 * u; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y - r * 1.6, r, 0, Math.PI * 2); ctx.fillStyle = '#e7c95a'; ctx.fill(); ctx.strokeStyle = '#6b4f12'; ctx.lineWidth = .6 * u; ctx.stroke();
  ctx.beginPath(); ctx.arc(x - r * .3, y - r * 1.8, r * .45, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,240,170,.7)'; ctx.fill();
  ctx.strokeStyle = C.ink;
}
const SPECIAL_TOWNS = {
  edoras(ctx, p, u, sz, st) {
    ctx.beginPath(); ctx.ellipse(p.x, p.y + .6, 3.4, 2.4, 0, 0, Math.PI * 2); ctx.fillStyle = '#b9c27a'; ctx.fill(); ctx.stroke();
    if (sz >= 4) {
      ctx.setLineDash([.5 * u, .9 * u]); ctx.lineWidth = 1.4 * u; ctx.beginPath(); ctx.ellipse(p.x, p.y + .6, 3.9, 2.8, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = .7 * u;
      const rnd = mulberry32(31);
      for (let q = 0; q < 9; q++) { const a = rnd() * Math.PI * 2, d = 1.5 + rnd() * 1.4; house(ctx, p.x + Math.cos(a) * d, p.y + .9 + Math.sin(a) * d * .65, .32, u, '#b98a2a'); }
    }
    ctx.beginPath(); ctx.rect(p.x - 1.2, p.y - 1, 2.4, 1); ctx.fillStyle = '#efe3c2'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p.x - 1.45, p.y - 1); ctx.lineTo(p.x - .9, p.y - 1.9); ctx.lineTo(p.x + .9, p.y - 1.9); ctx.lineTo(p.x + 1.45, p.y - 1); ctx.closePath();
    ctx.fillStyle = '#e2b62f'; ctx.fill(); ctx.stroke();
  },
  hornburg(ctx, p, u) {
    ctx.beginPath(); ctx.moveTo(p.x - 3.2, p.y + 1.8); ctx.lineTo(p.x + 3.4, p.y + .6); ctx.lineWidth = 1.8 * u; ctx.stroke(); ctx.strokeStyle = '#efe3c2'; ctx.lineWidth = .7 * u; ctx.stroke(); ctx.strokeStyle = C.ink;
    ctx.beginPath(); ctx.ellipse(p.x - 2.3, p.y + .2, 1.6, 1.2, 0, 0, Math.PI * 2); ctx.fillStyle = '#e3d6b4'; ctx.fill(); ctx.stroke();
    tower(ctx, p.x - 2.4, p.y + .5, 1, 2.4, u);
  },
  bree(ctx, p, u, sz) {
    ctx.beginPath(); ctx.arc(p.x, p.y, 3.6, .35, Math.PI - .35); ctx.moveTo(p.x + 3.6 * Math.cos(Math.PI + .35), p.y + 3.6 * Math.sin(Math.PI + .35));
    ctx.arc(p.x, p.y, 3.6, Math.PI + .35, Math.PI * 2 - .35);
    ctx.strokeStyle = '#4f6b30'; ctx.lineWidth = 1.5 * u; ctx.stroke(); ctx.strokeStyle = C.ink; ctx.lineWidth = .7 * u;
    const rnd = mulberry32(77);
    for (let q = 0; q < 12; q++) { const a = rnd() * Math.PI * 2, d = .9 + rnd() * 2; house(ctx, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * .8, .38, u, q % 3 ? '#7a6a4a' : '#a5432a'); }
  },
  esgaroth(ctx, p, u) {
    ctx.beginPath(); ctx.moveTo(p.x - 1.6, p.y); ctx.lineTo(p.x - 9, p.y); ctx.lineWidth = 1.3 * u; ctx.stroke(); ctx.lineWidth = .7 * u;
    ctx.beginPath(); ctx.rect(p.x - 2, p.y - 1.8, 4, 3.6); ctx.fillStyle = '#c9a46c'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); for (let i = 0; i < 9; i++) { ctx.moveTo(p.x - 2 + i * .5, p.y + 1.8); ctx.lineTo(p.x - 2 + i * .5, p.y + 2.3); } ctx.stroke();
    for (let i = 0; i < 6; i++) house(ctx, p.x - 1.2 + (i % 3) * 1.2, p.y - .7 + Math.floor(i / 3) * 1.5, .38, u, '#7a5a3a');
  },
  carasgaladhon(ctx, p, u) {
    ctx.beginPath(); ctx.arc(p.x, p.y, 3.6, 0, Math.PI * 2); ctx.fillStyle = 'rgba(120,150,60,.25)'; ctx.fill(); ctx.strokeStyle = '#4f6b30'; ctx.lineWidth = 1.3 * u; ctx.stroke(); ctx.strokeStyle = C.ink;
    const rnd = mulberry32(5);
    for (let q = 0; q < 8; q++) { const a = q / 8 * Math.PI * 2 + .3, d = 2.2; mallorn(ctx, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * .8 + 1, .55 + rnd() * .2, u); }
    mallorn(ctx, p.x, p.y + .8, 1.1, u);
  },
  imladris(ctx, p, u) {
    const rnd = mulberry32(9);
    for (let q = 0; q < 7; q++) { const a = rnd() * Math.PI * 2, d = .6 + rnd() * 1.8; house(ctx, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * .7, .36, u, '#5f86b8'); }
    tower(ctx, p.x + .3, p.y - .2, .6, 1.8, u, '#f7f1df', '#5f86b8');
    ctx.fillStyle = 'rgba(70,110,60,.9)';
    for (let q = 0; q < 10; q++) { const a = rnd() * Math.PI * 2, d = 2.4 + rnd(); ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * .7, .35, 0, Math.PI * 2); ctx.fill(); }
  },
  minasmorgul(ctx, p, u, sz, st, t) {
    const evil = t >= TA(2002);
    if (evil) { const g = ctx.createRadialGradient(p.x, p.y - 2, 0, p.x, p.y - 2, 5); g.addColorStop(0, 'rgba(140,220,150,.55)'); g.addColorStop(1, 'rgba(140,220,150,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y - 2, 5, 0, Math.PI * 2); ctx.fill(); }
    wallRing(ctx, p.x, p.y + .5, 2.4, 1.4, u, false, 5);
    tower(ctx, p.x, p.y + .6, 1, 4.2, u, evil ? '#dfe9d6' : '#f7f1df', evil ? '#5b7a5e' : '#c8c2b0');
    ctx.beginPath(); ctx.arc(p.x, p.y - 2.6, .25, 0, Math.PI * 2); ctx.fillStyle = evil ? '#8fe0a0' : '#fffaf0'; ctx.fill();
  },
  argonath(ctx, p, u) {
    for (const dx of [-2.4, 2.4]) {
      const x = p.x + dx, y = p.y + 1.5, f = dx < 0 ? -1 : 1;
      ctx.beginPath(); ctx.rect(x - .9, y - .6, 1.8, .6); ctx.fillStyle = '#d8ccae'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - .55, y - .6); ctx.lineTo(x - .45, y - 3.4); ctx.lineTo(x + .45, y - 3.4); ctx.lineTo(x + .55, y - .6); ctx.closePath(); ctx.fillStyle = '#e8dfc8'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y - 3.8, .4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - f * .4, y - 3.2); ctx.lineTo(x - f * 1.1, y - 4.6); ctx.lineTo(x - f * 1.3, y - 4.4); ctx.stroke();
    }
  },
  erebor(ctx, p, u, sz) {
    if (sz < 4) return;
    ctx.beginPath(); ctx.moveTo(p.x - .9, p.y + 1); ctx.lineTo(p.x - .9, p.y - .1); ctx.arc(p.x, p.y - .1, .9, Math.PI, 0); ctx.lineTo(p.x + .9, p.y + 1); ctx.closePath();
    ctx.fillStyle = '#2a1f14'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p.x, p.y + 1); ctx.quadraticCurveTo(p.x + .8, p.y + 3, p.x + .2, p.y + 5.5); ctx.strokeStyle = C.river; ctx.lineWidth = .8 * u; ctx.stroke(); ctx.strokeStyle = C.ink; ctx.lineWidth = .7 * u;
  },
  bagend(ctx, p, u, sz) {
    if (sz < 5) return;
    ctx.beginPath(); ctx.arc(p.x, p.y + .6, 1.4, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#8fae5e'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(p.x, p.y + .6, .5, 0, Math.PI * 2); ctx.fillStyle = '#2f6b3a'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(p.x, p.y + .6, .08, 0, Math.PI * 2); ctx.fillStyle = '#e2b62f'; ctx.fill();
  },
  dolamroth(ctx, p, u) {
    wallRing(ctx, p.x, p.y, 2.6, 2, u, false, 6);
    tower(ctx, p.x - .8, p.y + .4, .9, 2.6, u, '#f7f1df', '#5f86b8'); tower(ctx, p.x + .9, p.y + .6, .7, 1.8, u, '#f7f1df', '#5f86b8');
  },
};
function drawTowns(ctx, sz, u, tb, t) {
  const lands = landsAt(t);
  for (const p of PLACES) {
    if (p.x < tb.x0 - 25 || p.x > tb.x1 + 25 || p.y < tb.y0 - 25 || p.y > tb.y1 + 25) continue;
    const st = placeState(p, t);
    if (!st) continue;
    if (p.id === 'minastirith') { drawMinasTirith(ctx, p, u); continue; }
    if (p.id === 'orthanc') { drawIsengard(ctx, p, u, t); continue; }
    if (p.id === 'baraddur' || p.id === 'baraddur2') { if (st === 1) drawDarkTower(ctx, p, u); continue; }
    ctx.lineWidth = .7 * u; ctx.strokeStyle = C.ink;
    const sp = SPECIAL_TOWNS[p.id];
    if (sp && st === 1) { if (sz >= 3.6 || p.id === 'edoras') sp(ctx, p, u, sz, st, t); continue; }
    if (sz < 4 || !TOWN_K.has(p.k)) continue;
    const rnd = mulberry32(hash(p.id) + 99);
    const shire = pointInPoly(p.x, p.y, SHIRE_POLY.pts, SHIRE_POLY.bb) || pointInPoly(p.x, p.y, BUCK_POLY.pts, BUCK_POLY.bb);
    if (p.k === 'inn') {
      house(ctx, p.x, p.y, .7, u, '#5f7a3a');
      ctx.beginPath(); ctx.moveTo(p.x + .9, p.y + .35); ctx.lineTo(p.x + .9, p.y - .9); ctx.lineTo(p.x + 1.5, p.y - .9); ctx.stroke();
      ctx.beginPath(); ctx.rect(p.x + 1.2, p.y - .85, .55, .45); ctx.fillStyle = '#c49a2c'; ctx.fill(); ctx.stroke();
      continue;
    }
    const n = st === 2 ? 4 : p.k === 'village' ? 6 : [16, 11, 8, 6, 5][p.t] || 5;
    const R = 1.2 + n * .16;
    const walled = !shire && st && (p.k === 'fort' || (p.k === 'city' && p.t <= 2)) && sz >= 5;
    ctx.lineWidth = .8 * u;
    if (walled) wallRing(ctx, p.x, p.y + .2, R + 1.4, (R + 1.4) * .82, u, st === 2, p.k === 'fort' ? 6 : 8, Math.PI / 2);
    if (p.k === 'haven' && st === 1) {
      const a = seaDir(p, lands);
      if (a !== null) {
        ctx.lineWidth = 1.1 * u;
        for (const da of [-.5, 0, .5]) {
          const bx = p.x + Math.cos(a + da) * (R * .9), by = p.y + Math.sin(a + da) * (R * .9);
          ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a) * 3.2, by + Math.sin(a) * 3.2); ctx.stroke();
        }
        ctx.lineWidth = .6 * u;
        for (let q = 0; q < 3; q++) { const d = R + 3.5 + q * 1.6, aa = a + (q - 1) * .45; ship(ctx, p.x + Math.cos(aa) * d, p.y + Math.sin(aa) * d, .7, 0, u); }
        ctx.lineWidth = .8 * u;
      }
    }
    for (let q = 0; q < n; q++) {
      const a = rnd() * Math.PI * 2, d = 1.1 + rnd() * R;
      const x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d * .8, s = .45 + rnd() * .2;
      if (shire) smial(ctx, x, y, s, q % 3 ? '#2f6b3a' : '#c49a2c');
      else house(ctx, x, y, s, u, p.k === 'village' ? '#7a6a4a' : null, st === 2);
    }
    if (!shire && st === 1 && (p.k === 'city' || p.k === 'fort') && p.t <= 1) tower(ctx, p.x, p.y + .4, .8, 2.2, u);
  }
}
function drawMinasTirith(ctx, p, u) {
  ctx.save(); ctx.translate(p.x - 1.5, p.y + .5);
  for (let i = 7; i >= 1; i--) {
    const r = .55 + i * .62;
    ctx.beginPath(); ctx.arc(0, 0, r, -Math.PI * .62, Math.PI * .62); ctx.closePath();
    ctx.fillStyle = i % 2 ? '#f7f1df' : '#ece2c6'; ctx.fill();
    ctx.strokeStyle = C.ink; ctx.lineWidth = (i === 7 ? 1.4 : .8) * u; ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, -.4); ctx.lineTo(4.9, -.1); ctx.lineTo(0, .3); ctx.closePath(); ctx.fillStyle = '#d8ccae'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.rect(-.25, -2.2, .5, 2.2); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.stroke();
  ctx.restore();
}
function drawIsengard(ctx, p, u, t) {
  const st = isengardState(t), r = 2.6;
  ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  ctx.fillStyle = st === 1 ? '#c9cf8f' : st === 2 ? '#8d8478' : '#b9c4c2'; ctx.fill();
  ctx.lineWidth = 3 * u; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.lineWidth = 1.5 * u; ctx.strokeStyle = '#d8ccae'; ctx.stroke();
  if (st === 2) { ctx.fillStyle = 'rgba(40,30,20,.5)'; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * 1.6, p.y + Math.sin(a) * 1.6, .25, 0, Math.PI * 2); ctx.fill(); } }
  if (st === 3) { ctx.strokeStyle = 'rgba(46,74,96,.5)'; ctx.lineWidth = .6 * u; ctx.beginPath(); for (let i = -2; i <= 2; i++) { ctx.moveTo(p.x - 1.6, p.y + i * .8); ctx.quadraticCurveTo(p.x - .8, p.y + i * .8 - .3, p.x, p.y + i * .8); ctx.quadraticCurveTo(p.x + .8, p.y + i * .8 + .3, p.x + 1.6, p.y + i * .8); } ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(p.x - .35, p.y + .4); ctx.lineTo(p.x - .2, p.y - 1.9); ctx.lineTo(p.x + .2, p.y - 1.9); ctx.lineTo(p.x + .35, p.y + .4); ctx.closePath();
  ctx.fillStyle = '#1d1712'; ctx.fill();
}
function drawDarkTower(ctx, p, u) {
  ctx.save(); ctx.translate(p.x, p.y + 2);
  ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(-1.6, -3); ctx.lineTo(-1.1, -9); ctx.lineTo(-1.6, -10); ctx.lineTo(-.4, -10.6); ctx.lineTo(0, -12.5); ctx.lineTo(.4, -10.6); ctx.lineTo(1.6, -10); ctx.lineTo(1.1, -9); ctx.lineTo(1.6, -3); ctx.lineTo(3, 0); ctx.closePath();
  ctx.fillStyle = '#2a1f14'; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = u; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -10.9, .45, .22, 0, 0, Math.PI * 2); ctx.fillStyle = '#e2581c'; ctx.fill();
  ctx.restore();
}


// ================= sellos grabados: cada monte, árbol, ciudad o bestia es un dibujo a plumilla que se estampa =================
const octOf = (sz) => clamp(Math.round(Math.log2(sz / .5)), 0, 5), crece = (sz, base, min, e) => base * Math.pow(Math.max(.6, sz / min), e) / sz;
function selBox(id, x, y, W) { const m = SELLOS_M[id], h = m[3] * W / m[2], x0 = x - m[4] * W, y0 = y - m[5] * h; return { x0, y0, x1: x0 + W, y1: y0 + h }; }
function estampa(ctx, it, sz) {
  const m = SELLOS_M[it.id], b = it.b, d = it.W * sz * TDPR / m[2], l = d > .6 ? 0 : d > .3 ? 1 : d > .15 ? 2 : 3, q = 1 / (1 << l), im = SEL.lv[l];
  if (it.f) { ctx.save(); ctx.translate(b.x0 + b.x1, 0); ctx.scale(-1, 1); }
  ctx.drawImage(im, m[0] * q, m[1] * q, m[2] * q, m[3] * q, b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0);
  if (it.f) ctx.restore();
}
const sello = (id, x, y, W, f) => ({ id, x, y, W, f, b: selBox(id, x, y, W) });
// puntos repartidos «a ojo» por una cordillera: los del nivel anterior se conservan y entre ellos nacen otros menores
function banda(o, pts, hw, base, e, cap) {
  if (o._bn) return o._bn;
  const rnd = mulberry32(4100 + hash(o.id)), segs = samplePolyline(pts, 3), n = segs.length, all = [], G = new Map(), C = 24, out = [];
  const near = (x, y, d) => { const q = Math.ceil(d / C); for (let a = -q; a <= q; a++) for (let b = -q; b <= q; b++) { const c = G.get((Math.floor(x / C) + a) + ':' + (Math.floor(y / C) + b)); if (c) for (const p of c) if (Math.hypot(p.x - x, (p.y - y) * 1.55) < d) return true; } return false; };
  for (let k = 0; k <= 5; k++) {
    const sz = .5 * (1 << k), Wk = crece(sz, base, .5, e), d = Wk * .46, h = Math.max(hw * (1 + .13 * k) - Wk * .1, Wk * .27), tries = Math.min(9000, Math.ceil(n * 3 * h * 2 / (d * d) * 9) + 20);
    for (let q = 0; q < tries; q++) {
      const i = Math.floor(rnd() * n), g = segs[i], v = rnd() * 2 - 1, fin = Math.min(1, (Math.min(i, n - 1 - i) * 3 + 4) / (hw * 1.2)), of = Math.sign(v) * Math.pow(Math.abs(v), 1.15) * h * (.4 + .6 * fin), x = g.x + g.nx * of, y = g.y + g.ny * of;
      if (near(x, y, d)) continue;
      const pt = { x, y, k, c: Math.min(1, Math.abs(of) / Math.max(hw, h)), r: rnd(), r2: rnd(), fin }; all.push(pt); const key = Math.floor(x / C) + ':' + Math.floor(y / C); if (!G.has(key)) G.set(key, []); G.get(key).push(pt);
    }
    out[k] = all.slice().sort((a, b) => a.y - b.y);
  }
  return (o._bn = out);
}
const SELLO_DE = {
  minastirith: 'minastirith', orthanc: 'orthanc', baraddur: 'baraddur', baraddur2: 'baraddur', minasmorgul: 'minasmorgul', argonath: 'argonath', edoras: 'edoras', hornburg: 'hornburg', imladris: 'imladris', carasgaladhon: 'carasgaladhon', bagend: 'bagend', esgaroth: 'esgaroth', dolamroth: 'dolamroth', mithlond: 'mithlond', morannon: 'morannon', cirithungol: 'cirithungol', moriagate: 'moria', moria: 'enano', gondolin: 'gondolin', armenelos: 'armenelos', osgiliath: 'ciudad1', umbar: 'umbar',
  beorn: 'beorn', rhosgobel: 'granja', bree: 'aldea1', barrows: 'tumulos', haudh: 'tumulos', druadan: 'druadan', dunharrow: 'menhir', threefarthing: 'menhir', erech: 'druadan', brandybridge: 'puente', lastbridge: 'puente', bridgekd: 'puente', bombadil: 'granja', maggot: 'granja', trolls: 'troll', willow: 'sauce', eyrie: 'aguila', elostirion: 'torre1', menegroth: 'elfo0', nargothrond: 'enano', carrock: 'roca1', teeth: 'oscuro0', isenmouthe: 'oscuro1', hobbiton: 'hobbit0', wellinghall: 'oscuro_a1', cerinamroth: 'mallorn1', crossroads: 'roca0', himring: 'castillo1', tolsirion: 'torre0', dale: 'ciudad2', deadmarshes: 'seco1', cormallen: 'campamento', amondin: 'almenara', emerie: 'oveja', framsburg: 'castillo2', amonsul: 'torre0', angband: null, erebor: null, mountdoom: null,
};
const HITO = new Set('minastirith orthanc baraddur minasmorgul argonath edoras hornburg imladris carasgaladhon bagend esgaroth dolamroth mithlond morannon cirithungol moria gondolin armenelos osgiliath umbar amonsul'.split(' '));
const PICO_DE = { orodruin: ['orodruin', 'mountdoom'], erebor: ['erebor', 'erebor'], thangorodrim: ['thangorodrim', 'angband'], caradhras: ['caradhras', null] };
const enComarca = (p) => pointInPoly(p.x, p.y, SHIRE_POLY.pts, SHIRE_POLY.bb) || pointInPoly(p.x, p.y, BUCK_POLY.pts, BUCK_POLY.bb);
function selloLugar(p, st, t) {
  const h = hash(p.id);
  if (p.id === 'amonsul' && st === 2) return 'amonsul';
  if (p.id === 'osgiliath' && (st === 2 || t >= TA(2475))) return 'osgiliath';
  if (st === 2) return p.k === 'spot' ? null : p.k === 'dark' ? 'oscuro' + h % 2 : 'ruina' + h % 3;
  if (p.id === 'minasmorgul' && t < TA(2002)) return 'castillo1';
  if (p.id in SELLO_DE) return SELLO_DE[p.id];
  if ((p.k === 'city' || p.k === 'village') && enComarca(p)) return 'hobbit' + h % 2;
  switch (p.k) { case 'city': return p.t <= 2 ? 'ciudad' + h % 3 : 'aldea' + h % 4; case 'fort': return 'castillo' + h % 3; case 'tower': return 'torre0'; case 'dwarf': return 'enano'; case 'haven': return 'puerto' + (p.x < 940 && p.y < 760 ? 1 : 0); case 'elf': return 'elfo' + h % 2; case 'dark': return 'oscuro' + h % 2; case 'village': return 'aldea' + h % 4; case 'inn': return 'posada'; case 'beacon': return 'almenara'; }
  return null;
}
const HMIN = [.68, .98, 1.9, 3.7, 5.4], solapa = (a, b, k) => { const ka = (a.x1 - a.x0) * k, kb = (b.x1 - b.x0) * k, va = (a.y1 - a.y0) * k, vb = (b.y1 - b.y0) * k; return a.x0 + ka < b.x1 - kb && a.x1 - ka > b.x0 + kb && a.y0 + va < b.y1 - vb && a.y1 - va > b.y0 + vb; };
const HITOS = new Map();
// hitos visibles en un nivel de zoom: los importantes eligen sitio primero y los que no caben quedan como símbolo
function hitos(L) {
  const key = L + '|' + SIG; let R = HITOS.get(key); if (R) return R;
  const sz = levelScale(L), t = TNOW, list = [], de = new Map(), c = [];
  const mt = PLACE.minastirith && placeState(PLACE.minastirith, t) && sz >= HMIN[0] * .96;
  for (const p of PEAKS) if (liveAt(p, t) && !(mt && p.id === 'mindolluin')) {
    const q = PICO_DE[p.id], fuego = p.fire && t >= p.fire[0] && t < p.fire[1];
    if (q && !(p.fire && !fuego)) { if (sz >= .33) c.push({ pr: -2, id: q[0], x: p.x, y: p.y + (p.triple ? 8 : 0), w: crece(sz, p.id === 'caradhras' ? 60 : p.id === 'thangorodrim' ? 108 : 84, .5, .34), pl: q[1], monte: 1 }); }
    else { const chico = p.s < 1 && !p.snow; if (sz >= (chico ? 1.4 : .5)) c.push({ pr: chico ? 7.5 : -.5, id: p.id === 'amonsul' ? null : chico ? 'monte' + hash(p.id) % 7 : (p.fire ? 'monteo' : p.snow ? 'monten' : 'monte') + hash(p.id) % (p.fire ? 5 : 7), x: p.x, y: p.y, w: crece(sz, chico ? 40 : 58 * (.7 + .3 * p.s), .5, .33), pl: null, monte: 1 }); }
  }
  for (const p of PLACES) { const st = placeState(p, t); if (!st || sz < HMIN[p.t] * .96) continue; const id = selloLugar(p, st, t); if (!id) continue; const hi = HITO.has(id), m = SELLOS_M[id], fino = m[3] > m[2] * 1.25; c.push({ pr: p.t * 2 - (hi ? 1 : 0), id, x: p.x, y: p.y, w: crece(sz, (hi ? 80 : /^(aldea|hobbit|granja|puente|posada)/.test(id) ? 50 : /^(aguila|oveja|roca)/.test(id) ? 34 : fino ? 26 : 56) * (p.t > 2 ? 1.05 : 1), HMIN[p.t], .37), pl: p.id }); }
  c.sort((a, b) => a.pr - b.pr);
  for (const q of c) if (q.id && SELLOS_M[q.id]) for (const k of [1, .78, .62]) { const it = sello(q.id, q.x, q.y, q.w * k); if (list.some((o) => solapa(o.b, it.b, .14))) continue; it.pl = q.pl; it.monte = q.monte; list.push(it); if (q.pl) de.set(q.pl, it); break; }
  R = { list, de, sim: PLACES.filter((p) => placeState(p, t) && !de.has(p.id) && sz >= T[p.t] * .9) };
  if (HITOS.size > 40) HITOS.clear(); HITOS.set(key, R); return R;
}
// ¿un dibujo colocado delante taparía un hito o el símbolo de un lugar?
function tapa(it, H) {
  const b = it.b, w = it.W;
  for (const h of H.list) { const c = h.b; if (it.y > h.y - (h.y - c.y0) * .1 && b.x1 - w * .2 > c.x0 && b.x0 + w * .2 < c.x1 && b.y0 < c.y1 && b.y1 > c.y0) return true; if (Math.abs(it.x - h.x) < h.W * .4 && Math.abs(it.y - h.y) < h.W * .14) return true; }
  for (const p of H.sim) if (p.x > b.x0 + w * .16 && p.x < b.x1 - w * .16 && p.y > b.y0 && p.y < b.y1) return true;
  return false;
}
const OSCURAS = new Set(['ephel', 'lithui', 'morgai', 'gorgoroth_b', 'angmar']);
function sellosMonte(tb, sz, t, lands, H, out) {
  const k = octOf(sz), Wm = crece(sz, 54, .5, .29);
  for (const r of RANGES) if (liveAt(r, t) && hit(r.bb, tb, Wm)) {
    const pts = r.pts || Array.from({ length: 25 }, (_, q) => [r.ring[0] + Math.cos(q / 24 * 6.2832) * r.ring[2], r.ring[1] + 4 + Math.sin(q / 24 * 6.2832) * r.ring[2] * .85]);
    for (const g of banda(r, pts, (r.wd || 12) / 2 * 1.15, 54, .29)[k]) {
      const W = Wm * (.55 + .45 * r.s) * (.72 + .5 * g.r) * (1 - .34 * g.c) * (.72 + .28 * g.fin) * (k && g.k === k ? .8 : 1), id = (OSCURAS.has(r.id) ? 'monteo' : r.snow && g.c < .6 ? 'monten' : 'monte') + Math.floor(g.r2 * (OSCURAS.has(r.id) ? 5 : 7)), it = sello(id, g.x, g.y, W);
      if (hit(it.b, tb) && isLand(g.x, g.y, lands) && !tapa(it, H)) out.push(it);
    }
  }
  const Wh = crece(sz, 30, .5, .34);
  for (const h of HILLS) if (liveAt(h, t) && hit(h.bb, tb, Wh)) for (const g of banda(h, h.pts, 9 * (h.w || 1), 30, .34)[k]) {
    const it = sello('colina' + Math.floor(g.r2 * 5), g.x, g.y, Wh * (.7 + .5 * g.r) * (1 - .3 * g.c));
    if (hit(it.b, tb) && isLand(g.x, g.y, lands) && !tapa(it, H)) out.push(it);
  }
}
const ARBOLES = { negro: ['oscuro_a0', 'oscuro_a1', 'oscuro_a2', 'pino2', 'pino0'], viejo: ['oscuro_a0', 'oscuro_a2', 'arbol1', 'arbol3'], fangorn: ['oscuro_a1', 'oscuro_a0', 'arbol1', 'arbol3'], lorien: ['mallorn0', 'mallorn1', 'mallorn2'], dorthonion: ['pino0', 'pino1', 'pino2'], doriath: ['arbol0', 'arbol1', 'arbol2', 'oscuro_a1'], elmoth: ['oscuro_a0', 'oscuro_a2'], tolfuin_f: ['pino0', 'pino2', 'arbol1'], cotobosque: ['arbol0', 'arbol2', 'arbol3'] };
const ARB_COMUN = ['arbol0', 'arbol1', 'arbol2', 'arbol3', 'arbol0', 'pino1'];
function sellosBosque(tb, sz, t, H, out) {
  const k = octOf(sz), sk = .5 * (1 << k), sp = crece(sk, 10.5, .5, .4), sy = sp * .62;
  for (const f of FORESTS) if (liveAt(f, t) && hit(f.g.bb, tb, sp * 3)) {
    const esp = ARBOLES[f.id] || ARB_COMUN, e = f.light ? 1.7 : 1, a = sp * e, b = sy * e, seed = hash(f.id) & 0xffff, lk = LAKES.filter((l) => liveAt(l, t) && hit(l.g.bb, f.g.bb)), chico = Math.min(1, Math.min(f.g.bb.x1 - f.g.bb.x0, f.g.bb.y1 - f.g.bb.y0) / (sp * 4));
    for (let iy = Math.floor((tb.y0 - sp) / b); iy * b < tb.y1 + sp * 2.6; iy++) for (let ix = Math.floor((tb.x0 - sp * 1.4) / a) - 1; ix * a < tb.x1 + sp * 1.4; ix++) {
      const h = hash3(ix, iy, seed + k), x = (ix + (iy & 1) * .5 + ((h & 255) / 255 - .5) * .6) * a, y = (iy + ((h >> 8 & 255) / 255 - .5) * .7) * b;
      if (!pointInPoly(x, y, f.g.pts, f.g.bb)) continue;
      if (k > 1 && NZ[1](x / 17 + 40, y / 13) > .8) continue; // claros
      if (lk.some((l) => pointInPoly(x, y, l.g.pts, l.g.bb))) continue;
      const it = sello(esp[(h >> 16 & 255) % esp.length], x, y, sp * (1.18 + (h >> 24 & 63) / 110) * (.7 + .3 * chico));
      if (hit(it.b, tb) && !tapa(it, H)) out.push(it);
    }
  }
}
// vida del mapa: tres mallas, cada una más fina, que aparecen al acercarse y permanecen en su sitio
const MALLAS = [[74, 1.35, 40], [31, 3.3, 38], [13, 7.6, 42]];
const caminoCerca = (x, y, t, d) => ROADS.some((r) => liveAt(r, t) && hit(r.g.bb, { x0: x - d, y0: y - d, x1: x + d, y1: y + d }) && r.g.pts.some((q) => Math.abs(q[0] - x) < d && Math.abs(q[1] - y) < d));
function elige(x, y, r, t, fa, viv) {
  fa.at(x, y); const F = RELIEF.F, m = fa.S(F.M), rv = fa.S(F.RV), wa = fa.S(F.WA), wd = fa.S(F.WD), wi = fa.S(F.WI), mr = fa.S(F.MR), fr = fa.S(F.FR) + fa.S(F.FG), v = r();
  if (rv > .3 || fr > .25 || fa.S(F.C1) < .9) return null;
  const mordor = x > 1755 && y > 930 && y < 1262, tb = (L) => { let s = 0; for (const [, p] of L) s += p; let q = v * s; for (const [id, p] of L) if ((q -= p) <= 0) return id; return null; };
  if (m > .22) return tb([['aguila', 1], [null, 5]]);
  if (mr > .2) return tb([['sauce', 3], ['seco1', 2], ['mata0', 2]]);
  if (mordor || wa > .3) return tb([[t >= SA(1000) ? 'orcos' : 'roca1', 5], ['seco0', 3], ['seco1', 3], ['roca0', 2], ['roca1', 2], [t >= TA(2002) || (t > SA(2250) && t < TA(1)) ? 'nazgul' : null, 1], ['campamento', .6]]);
  if (wi > .3) return tb([['lobo', 3], ['roca1', 3], ['pino1', 3], [null, 2]]);
  if (wd > .25 || y > 1330) return tb([['mumak', 2.4], ['palmera', 5], ['campamento', 2], ['jinete', 1.5], ['roca1', 2], ['roca0', 2]]);
  let p = null, d = 1e9; for (const q of viv) { const e = Math.hypot(q.x - x, q.y - y); if (e < d) { d = e; p = q; } }
  if (p && p.k === 'dark' && d < 75) return tb([['orcos', 4], ['seco0', 3], ['seco1', 2], ['lobo', 3], ['roca0', 1]]);
  if (t >= TA(1601) && x > 1010 && x < 1125 && y > 495 && y < 625) return tb([['hobbit0', 3], ['hobbit1', 3], ['granja', 3], ['molino', 2], ['oveja', 3], ['arbol2', 2], ['carro', 1.5], ['caminante', 1]]);
  if (x > 1450 && x < 1665 && y > 880 && y < 1008) return t >= TA(2510) ? tb([['caballo0', 5], ['caballo1', 3], ['jinete', 3], ['granja', 2.5], ['aldea0', 1.5], ['tumulos', .6], ['mata0', 2]]) : tb([['caballo0', 3], ['ciervo', 3], ['mata0', 3], ['roca1', 1]]);
  if (p && p.k !== 'dark' && p.k !== 'spot' && d < (p.t < 2 ? 72 : 46)) return tb([['granja', 4], ['molino', 2.4], ['aldea' + (hash3(x | 0, y | 0, 3) % 4), 3], ['oveja', 3], ['carro', 1.4], ['arbol2', 2], ['caballo0', 1]]);
  return tb([['ciervo', 3], ['lobo', 1.5], [t >= TA(1) ? 'ruina' + (hash3(x | 0, y | 0, 5) % 3) : 'menhir', 1.5], ['menhir', .8], ['campamento', .9], ['roca1', 1.4], ['roca0', 1.2], ['arbol0', 2], ['arbol3', 2], [y < 420 ? 'pino0' : 'arbol1', 3], ['mata0', 2.4], ['caminante', .5], [y < 520 && x > 1300 ? 'troll' : null, .5], [null, 2]]);
}
const TALLA = { aguila: .8, lobo: .72, ciervo: .72, caballo0: .85, caballo1: .85, jinete: .85, nazgul: .85, oveja: .85, caminante: .32, troll: .6, mumak: 1.2, carro: 1.05, sauce: .85, palmera: .62, seco0: .52, seco1: .52, roca0: .6, roca1: .55, mata0: .5, menhir: 1.05, molino: .95, aldea0: 1.35, aldea1: 1.35, aldea2: 1.35, aldea3: 1.35, granja: 1.15, hobbit0: 1.25, hobbit1: 1.25, ruina0: 1.15, ruina1: 1.15, ruina2: 1.05, campamento: 1.05, orcos: 1.1, tumulos: 1.2, pino0: .55, arbol0: .62, arbol1: .6, arbol2: .66, arbol3: .6 }, MOVIL = /^(aguila|lobo|ciervo|caballo|jinete|nazgul|oveja|mumak|carro)/;
function sellosVida(tb, sz, t, lands, H, F, out) {
  const fa = fieldAt(F), viv = PLACES.filter((p) => placeState(p, t) === 1 && hit({ x0: p.x - 80, y0: p.y - 80, x1: p.x + 80, y1: p.y + 80 }, tb));
  MALLAS.forEach(([c, mn, base], li) => {
    if (sz < mn * .95) return; const W = crece(sz, base, mn, .42), mg = W * 1.3;
    for (let ix = Math.floor((tb.x0 - mg) / c); ix * c < tb.x1 + mg; ix++) for (let iy = Math.floor((tb.y0 - mg) / c); iy * c < tb.y1 + mg; iy++) {
      const r = mulberry32(hash3(ix, iy, 881 + li)); if (r() < .3) continue;
      const x = (ix + .12 + r() * .76) * c, y = (iy + .12 + r() * .76) * c; if (!isLand(x, y, lands)) continue;
      const id = elige(x, y, r, t, fa, viv); if (!id || !SELLOS_M[id]) continue;
      const it = sello(id, x, y, W * (MOVIL.test(id) ? Math.pow(Math.max(1, sz / mn), -.24) : 1) * (TALLA[id] || 1) * (.88 + r() * .24), MOVIL.test(id) && r() < .5);
      if (!hit(it.b, tb) || tapa(it, H) || H.list.some((h) => solapa(h.b, it.b, .05)) || H.sim.some((p) => Math.hypot(p.x - x, p.y - y) < W * .7) || (id !== 'carro' && caminoCerca(x, y, t, W * .3))) continue;
      out.push(it);
    }
  });
  // caminantes, carros y jinetes por los caminos
  if (LAYERS.roads && sz >= 2.7) { const W = crece(sz, 25, 2.8, .42); ROADS.forEach((rd, ri) => { if (!liveAt(rd, t) || !hit(rd.g.bb, tb, W)) return; samplePolyline(rd.g.pts, 27).forEach((q, i) => { const h = hash3(i, ri, 60); if ((h & 15) > (sz > 5 ? 9 : 5)) return; const id = q.x > 1755 && q.y > 930 ? 'orcos' : ['carro', 'jinete', 'caminante', 'carro', 'caballo0'][(h >>> 4) % 5], it = sello(id, q.x, q.y, W * (TALLA[id] || 1) * (id === 'orcos' ? 1.2 : 1), id !== 'caminante' && (h >> 9 & 1)); if (hit(it.b, tb) && isLand(q.x, q.y, lands) && !tapa(it, H)) out.push(it); }); }); }
}
// el mar también se puebla al acercarse
const MARES = [[330, .3, 52, .52], [120, 1.9, 58, .36], [44, 5.4, 60, .3]];
function sellosMar(tb, sz, t, lands, out) {
  const [ix0, iy0, ix1, iy1] = SHEET.in;
  MARES.forEach(([c, mn, base, pb], li) => {
    if (sz < mn) return; const W = crece(sz, base, mn, .38), mg = W * 1.2;
    for (let ix = Math.floor((tb.x0 - mg) / c); ix * c < tb.x1 + mg; ix++) for (let iy = Math.floor((tb.y0 - mg) / c); iy * c < tb.y1 + mg; iy++) {
      const r = mulberry32(hash3(ix, iy, 1500 + li)); if (r() > pb) continue;
      const x = (ix + .2 + r() * .6) * c, y = (iy + .2 + r() * .6) * c, v = r(), z = W * 1.0, q = li ? W * .7 : 46;
      if (x < ix0 + 60 || x > ix1 - 60 || y < iy0 + 60 || y > iy1 - 30 || (x > 40 && x < 260 && y > 1230) || (x > 340 && x < 800 && y > 1290)) continue;
      if ([[0, 0], [-q, 0], [q, 0], [0, -q], [0, q * .6], [-q * .7, -q * .7], [q * .7, -q * .7]].some(([a, b]) => isLand(x + a, y + b, lands))) continue;
      const id = li === 0 ? (v < .22 ? 'serpiente' : v < .4 ? 'ballena' : v < .5 ? 'kraken' : v < .7 ? 'nave1' : y > 1150 && v < .85 ? 'corsario' : y < 760 ? 'nave2' : 'nave0') : v < .1 ? 'serpiente' : v < .25 ? 'ballena' : y > 1150 && v < .5 ? 'corsario' : y < 800 && v < .7 ? 'nave2' : v < .85 ? 'nave0' : 'nave1';
      const it = sello(id, x, y, z * (id === 'serpiente' || id === 'kraken' ? 1.15 : .95), r() < .5); if (hit(it.b, tb)) out.push(it);
    }
  });
}
// cartela con el título y la edad que se contempla
function cartela(ctx, u, t) {
  const cx = 570, cy = 1405, ink = C.ink; ctx.save(); ctx.translate(cx, cy); ctx.lineJoin = 'round'; ctx.strokeStyle = ink; const lw = Math.max(1.3, .9 * u);
  const P = (f) => { const p = new Path2D(); f(p); return p; };
  ctx.lineWidth = lw;
  for (const s of [-1, 1]) { ctx.save(); ctx.scale(s, 1);
    ctx.fillStyle = '#cdb27a'; let q = P((p) => { p.moveTo(140, 6); p.lineTo(212, 16); p.lineTo(196, 36); p.lineTo(214, 60); p.lineTo(140, 50); p.closePath(); }); ctx.fill(q); ctx.stroke(q);
    ctx.fillStyle = '#8d6f41'; q = P((p) => { p.moveTo(140, 50); p.lineTo(166, 53); p.lineTo(166, 40); p.closePath(); }); ctx.fill(q); ctx.stroke(q); ctx.restore(); }
  const b = P((p) => { p.moveTo(-166, -44); p.bezierCurveTo(-90, -58, 90, -58, 166, -44); p.lineTo(166, 40); p.bezierCurveTo(90, 27, -90, 27, -166, 40); p.closePath(); });
  const g = ctx.createLinearGradient(-166, 0, 166, 0); g.addColorStop(0, '#d9c08a'); g.addColorStop(.12, '#f3e4bb'); g.addColorStop(.88, '#f3e4bb'); g.addColorStop(1, '#d9c08a'); ctx.fillStyle = g; ctx.fill(b); ctx.stroke(b);
  ctx.beginPath(); const hs = Math.max(2.4, 2.6 * u); for (const s of [-1, 1]) for (let y = -42; y < 38; y += hs) { const l = 7 + 9 * Math.abs(Math.sin(y * 1.7)); ctx.moveTo(s * 165, y); ctx.lineTo(s * (165 - l), y - .6); ctx.moveTo(s * 143, 10 + (y + 42) * .48); ctx.lineTo(s * (168 + l), 14 + (y + 42) * .5); } ctx.lineWidth = Math.max(.5, .5 * u); ctx.strokeStyle = 'rgba(60,40,20,.5)'; ctx.stroke();
  ctx.strokeStyle = 'rgba(120,64,30,.8)'; ctx.lineWidth = Math.max(.7, .6 * u); ctx.stroke(P((p) => { p.moveTo(-156, -37); p.bezierCurveTo(-88, -50, 88, -50, 156, -37); p.lineTo(156, 31); p.bezierCurveTo(88, 19, -88, 19, -156, 31); p.closePath(); }));
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  const arco = (tx, font, y, k, col, ls) => { ctx.font = font; ctx.fillStyle = col; const w = [...tx].map((ch) => ctx.measureText(ch).width + ls), T0 = w.reduce((a, c) => a + c, 0); let x = -T0 / 2; [...tx].forEach((ch, i) => { const m = x + w[i] / 2; ctx.save(); ctx.translate(m, y + k * (m * m) / 166 / 166); ctx.rotate(Math.atan(2 * k * m / 166 / 166)); ctx.fillText(ch, 0, 0); ctx.restore(); x += w[i]; }); };
  arco('LA TIERRA MEDIA', '25px Uncial', -10, 11, C.red, 1.6); const ed = AGES[Math.max(0, ageOf(t))];
  arco(ed ? ed.name : '', 'italic 17px Fell', 15, 11, ink, 1.2);
  ctx.strokeStyle = ink; ctx.fillStyle = C.red; ctx.lineWidth = Math.max(.8, .6 * u); // estrella de ocho puntas
  ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, rr = i % 2 ? 3.4 : i % 4 ? 8 : 13; ctx[i ? 'lineTo' : 'moveTo'](Math.sin(a) * rr, -68 - Math.cos(a) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function sellosTesela(ctx, L, sz, u, tb, t, lands, F) {
  const H = hitos(L), out = []; for (const h of H.list) if (hit(h.b, tb)) out.push(h);
  sellosMonte(tb, sz, t, lands, H, out); sellosBosque(tb, sz, t, H, out);
  if (sz >= 1.28) { sellosVida(tb, sz, t, lands, H, F, out); drawGrass(ctx, L, sz, u, tb, lands, t, F, (it) => { if (hit(it.b, tb) && !tapa(it, H)) out.push(it); }); }
  sellosMar(tb, sz, t, lands, out);
  out.sort((a, b) => a.y - b.y || a.x - b.x || a.W - b.W);
  ctx.imageSmoothingQuality = 'medium'; ctx.fillStyle = 'rgba(80,54,24,.16)'; ctx.beginPath();
  for (const it of out) if (!it.monte && it.id.charCodeAt(0) !== 109 && !/^(colina|nave|serp|ball|kra|cors|aguila)/.test(it.id)) { ctx.moveTo(it.x + it.W * .5, it.y); ctx.ellipse(it.x + it.W * .08, it.y, it.W * .42, it.W * .09, 0, 0, 6.3); } ctx.fill();
  for (const it of out) estampa(ctx, it, sz);
}

// ================= composición de las teselas =================
let interacting = false;
function drawTiles(ctx, budgetMs) {
  const s = view.s, L = levelFor(s), sz = levelScale(L), tu = TS / sz;
  const [mx0, my0] = toMap(0, 0), [mx1, my1] = toMap(W, H);
  const i0 = Math.floor(mx0 / tu), i1 = Math.floor(mx1 / tu), j0 = Math.floor(my0 / tu), j1 = Math.floor(my1 / tu);
  const place = (Lx, i, j, c) => {
    const tux = TS / levelScale(Lx);
    const [sx0, sy0] = toScreen(i * tux, j * tux), [sx1, sy1] = toScreen((i + 1) * tux, (j + 1) * tux);
    const x0 = Math.round(sx0), y0 = Math.round(sy0);
    ctx.drawImage(c, x0, y0, Math.round(sx1) - x0, Math.round(sy1) - y0);
  };
  const need = [], missing = [];
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
    const tl = getTile(L, i, j, SIG);
    need.push({ i, j, tl });
    if (!tl) missing.push({ i, j });
  }
  if (missing.length) {
    for (let d = 1; d <= 6; d++) {
      const Lp = L - d; if (Lp < 0) break;
      const tup = TS / levelScale(Lp);
      let ok = 0;
      const pi0 = Math.floor(mx0 / tup), pi1 = Math.floor(mx1 / tup), pj0 = Math.floor(my0 / tup), pj1 = Math.floor(my1 / tup);
      for (let i = pi0; i <= pi1; i++) for (let j = pj0; j <= pj1; j++) {
        const tl = getTile(Lp, i, j, SIG) || anyTile(Lp, i, j);
        if (tl) { place(Lp, i, j, tl.canvas); ok++; }
      }
      if (ok) break;
    }
  }
  for (const n of need) {
    const tl = n.tl || anyTile(L, n.i, n.j);
    if (tl) place(L, n.i, n.j, tl.canvas);
  }
  if (missing.length) {
    const ci = (mx0 + mx1) / 2 / tu, cj = (my0 + my1) / 2 / tu;
    missing.sort((a, b) => Math.hypot(a.i + .5 - ci, a.j + .5 - cj) - Math.hypot(b.i + .5 - ci, b.j + .5 - cj));
    const t0 = performance.now();
    let drawn = 0;
    for (const mm of missing) {
      if (drawn && performance.now() - t0 > budgetMs) break;
      const c = renderTile(L, mm.i, mm.j);
      storeTile(L, mm.i, mm.j, SIG, c);
      place(L, mm.i, mm.j, c);
      drawn++;
    }
    if (drawn < missing.length) needBase = true;
  }
}

// ================= rótulos y lugares =================
const LSTYLE = {
  R: { f: 'Uncial', c: C.red, up: 1, ls: .2 },
  r: { f: 'Uncial', c: C.red, up: 1, ls: .16 },
  b: { f: 'Uncial', c: C.ink, ls: .08 },
  s: { f: 'italic {}px Fell', c: C.water, ls: .06, halo: 'rgba(222,211,174,.85)' },
  m: { f: 'italic {}px Fell', c: C.ink, ls: .04 },
  v: { f: 'FellSC', c: C.soft, ls: .03 },
  g: { f: 'italic {}px Fell', c: C.soft, ls: .08, halo: 'rgba(226,211,168,.8)' },
};
// los rótulos de regiones crecen con el zoom: discretos en la vista general, plenos de cerca
function labelScale(k, s) {
  const big = k === 'R' || k === 'r' || k === 'g';
  const v = big ? .56 + .3 * Math.log2(s / .5) : .74 + .2 * Math.log2(s / .5);
  return clamp(v, big ? .48 : .7, 1);
}
const fontOf = (st, z) => st.f.includes('{}') ? st.f.replace('{}', z) : `${z}px ${st.f}`;
const HAS_LS = 'letterSpacing' in CanvasRenderingContext2D.prototype;
const wcache = new Map();
function measure(ctx, text, font, ls) {
  const key = font + '|' + ls + '|' + text;
  let w = wcache.get(key);
  if (w === undefined) {
    ctx.font = font; if (HAS_LS) ctx.letterSpacing = ls + 'px';
    w = ctx.measureText(text).width;
    if (!HAS_LS) w += ls * text.length;
    if (wcache.size > 4000) wcache.clear();
    wcache.set(key, w);
  }
  return w;
}
const EXTRA_LABELS = [
  { n: 'Beleriand, bajo las olas', x: 420, y: 600, k: 'g', z: 22, t: 0, a: SINK, mx: 3 },
  { n: 'Atalantë, la Sumergida', x: 330, y: 1060, k: 'g', z: 20, t: 0, a: SINK_NUMENOR, mx: 4 },
];
const ALL_LABELS = LABELS.concat(EXTRA_LABELS);
const KIND = { city: 'Ciudad', fort: 'Fortaleza', haven: 'Puerto', dwarf: 'Reino enano', tower: 'Torre', elf: 'Reino élfico', dark: 'Fortaleza del Enemigo', spot: 'Paraje', village: 'Aldea', inn: 'Posada', beacon: 'Almenara' };
const PLACE_Z = [15.5, 14.5, 13.5, 13, 12.5];
let placedPlaces = [], forcedPlaces = new Set();
let fadeActive = false, frameDt = 16;
let selChar = null, selPlace = null, showRoute = true, detailRefresh = null, detailKind = null;
let hoverPlace = null, hoverTok = null, hoverMark = -1;
function fadeAlpha(o, target) {
  if (o._al === undefined) o._al = target;
  if (o._al !== target) {
    const d = frameDt / 450;
    o._al = target > o._al ? Math.min(target, o._al + d) : Math.max(target, o._al - d);
    if (o._al !== target) fadeActive = true;
  }
  return o._al;
}
function symbol(ctx, k, x, y, sc, ruin) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.lineWidth = 1.2; ctx.strokeStyle = C.ink; ctx.fillStyle = C.land;
  if (ruin) { ctx.globalAlpha *= .6; ctx.setLineDash([2, 1.5]); }
  const P = (f) => { ctx.beginPath(); f(); };
  switch (k) {
    case 'city': P(() => ctx.arc(0, 0, 4.2, 0, Math.PI * 2)); ctx.fill(); ctx.stroke(); P(() => ctx.arc(0, 0, 1.5, 0, Math.PI * 2)); ctx.fillStyle = C.ink; ctx.fill(); break;
    case 'fort': P(() => { ctx.rect(-4.2, -4, 8.4, 8); ctx.moveTo(-4.2, -4); ctx.lineTo(-4.2, -6.6); ctx.lineTo(-2, -6.6); ctx.lineTo(-2, -4); ctx.moveTo(2, -4); ctx.lineTo(2, -6.6); ctx.lineTo(4.2, -6.6); ctx.lineTo(4.2, -4); }); ctx.fill(); ctx.stroke(); break;
    case 'tower': P(() => { ctx.moveTo(-3, 4); ctx.lineTo(-2.2, -7); ctx.lineTo(2.2, -7); ctx.lineTo(3, 4); ctx.closePath(); }); ctx.fill(); ctx.stroke(); P(() => { ctx.moveTo(-3.2, -7); ctx.lineTo(0, -11); ctx.lineTo(3.2, -7); }); ctx.stroke(); break;
    case 'haven': P(() => ctx.arc(0, 0, 4.4, 0, Math.PI * 2)); ctx.fill(); ctx.stroke(); P(() => { ctx.moveTo(0, -2.6); ctx.lineTo(0, 2.8); ctx.moveTo(-2.6, 1); ctx.quadraticCurveTo(0, 4.5, 2.6, 1); ctx.moveTo(-1.4, -1.6); ctx.lineTo(1.4, -1.6); }); ctx.lineWidth = 1; ctx.stroke(); break;
    case 'dwarf': P(() => { ctx.moveTo(-4.6, 4); ctx.lineTo(-4.6, -1); ctx.arc(0, -1, 4.6, Math.PI, 0); ctx.lineTo(4.6, 4); ctx.closePath(); }); ctx.fill(); ctx.stroke(); P(() => { ctx.moveTo(-2, 4); ctx.lineTo(-2, .5); ctx.arc(0, .5, 2, Math.PI, 0); ctx.lineTo(2, 4); ctx.closePath(); }); ctx.fillStyle = C.ink; ctx.fill(); break;
    case 'elf': P(() => { ctx.moveTo(0, -6.4); ctx.lineTo(1.7, -1.7); ctx.lineTo(6.4, 0); ctx.lineTo(1.7, 1.7); ctx.lineTo(0, 6.4); ctx.lineTo(-1.7, 1.7); ctx.lineTo(-6.4, 0); ctx.lineTo(-1.7, -1.7); ctx.closePath(); }); ctx.fillStyle = C.red; ctx.lineWidth = .7; ctx.fill(); ctx.stroke(); break;
    case 'dark': P(() => ctx.arc(0, 0, 5.2, 0, Math.PI * 2)); ctx.fillStyle = C.ink; ctx.fill(); P(() => ctx.arc(0, 0, 2.1, 0, Math.PI * 2)); ctx.fillStyle = '#c0391f'; ctx.fill(); break;
    case 'village': P(() => { ctx.rect(-3, -1.4, 6, 4.2); }); ctx.fill(); ctx.stroke(); P(() => { ctx.moveTo(-3.8, -1.2); ctx.lineTo(0, -4.6); ctx.lineTo(3.8, -1.2); ctx.closePath(); }); ctx.fillStyle = C.ink; ctx.fill(); break;
    case 'inn': P(() => { ctx.rect(-3, -1.4, 6, 4.2); }); ctx.fill(); ctx.stroke(); P(() => { ctx.moveTo(-3.8, -1.2); ctx.lineTo(0, -4.6); ctx.lineTo(3.8, -1.2); ctx.closePath(); }); ctx.fillStyle = C.ink; ctx.fill(); P(() => { ctx.moveTo(3, 0); ctx.lineTo(5.6, 0); ctx.lineTo(5.6, 1); }); ctx.stroke(); P(() => ctx.rect(4.6, 1, 2, 1.8)); ctx.fillStyle = C.gold; ctx.fill(); ctx.stroke(); break;
    case 'beacon': P(() => { ctx.moveTo(-4.4, 3.4); ctx.lineTo(0, -2.2); ctx.lineTo(4.4, 3.4); ctx.closePath(); }); ctx.fill(); ctx.stroke(); P(() => { ctx.moveTo(0, -2); ctx.quadraticCurveTo(-2.2, -4.6, 0, -7.6); ctx.quadraticCurveTo(.6, -5.4, 1.8, -5.6); ctx.quadraticCurveTo(1.8, -3.2, 0, -2); }); ctx.fillStyle = '#d0581f'; ctx.fill(); ctx.lineWidth = .7; ctx.stroke(); break;
    default: P(() => ctx.arc(0, 0, 2.6, 0, Math.PI * 2)); ctx.fillStyle = C.ink; ctx.fill(); P(() => ctx.arc(0, 0, 4.6, 0, Math.PI * 2)); ctx.lineWidth = .8; ctx.stroke();
  }
  ctx.restore();
}
function drawLabels(ctx) {
  const s = view.s, t = TNOW, boxes = [];
  const collide = (bs) => { for (const b of bs) for (const o of boxes) if (b.x0 < o.x1 && b.x1 > o.x0 && b.y0 < o.y1 && b.y1 > o.y0) return true; return false; };
  const cands = [];
  for (const lb of ALL_LABELS) {
    const live = liveAt(lb, t) && s >= T[lb.t] * .82 && (!lb.mx || s <= lb.mx * 1.15) && (LAYERS.minor || lb.t < 3);
    const al = fadeAlpha(lb, live ? 1 : 0);
    if (al <= .01) continue;
    const zoomA = smooth(T[lb.t] * .82, T[lb.t] * 1.05 + .01, s) * (lb.mx ? 1 - smooth(lb.mx * .85, lb.mx * 1.15, s) : 1);
    if (zoomA <= .01) continue;
    const [x, y] = toScreen(lb.x, lb.y);
    if (x < -600 || x > W + 600 || y < -300 || y > H + 300) continue;
    const pr = lb.t * 2 + (lb.k === 'R' ? -1.5 : lb.k === 'r' ? -.5 : lb.k === 's' ? .3 : lb.k === 'v' ? .9 : .6);
    cands.push({ kind: 'L', lb, x, y, al: al * zoomA, pr });
  }
  for (const p of PLACES) {
    const st = placeState(p, t);
    const forced = forcedPlaces.has(p.id);
    const show = st > 0 && (forced || (s >= T[p.t] * .9 && (LAYERS.minor || p.t < 3)));
    const al = fadeAlpha(p, show ? 1 : 0);
    if (st) p._lastSt = st;
    if (al <= .01) continue;
    const [x, y] = toScreen(p.x, p.y);
    if (x < -150 || x > W + 150 || y < -60 || y > H + 60) continue;
    cands.push({ kind: 'P', p, x, y, al, pr: forced ? -10 : p.t * 2 - .8, st: st || p._lastSt || 1, forced });
  }
  cands.sort((a, b) => a.pr - b.pr);
  const HL = SEL.ok && RELIEF.c ? hitos(levelFor(s)) : null;
  placedPlaces = [];
  const draws = [];
  for (const c of cands) {
    if (c.kind === 'L') {
      const lb = c.lb, st = LSTYLE[lb.k] || LSTYLE.m, z = Math.round(lb.z * labelScale(lb.k, s) * 2) / 2;
      const text = st.up ? lb.n.toUpperCase() : lb.n, font = fontOf(st, z), ls = Math.round(st.ls * z * 2) / 2;
      const w = measure(ctx, text, font, ls), h = z * 1.05, pad = st.up ? z * .6 : 2;
      const rot = (lb.r || 0) * Math.PI / 180, bs = [];
      if (!rot) bs.push({ x0: c.x - w / 2 - pad, x1: c.x + w / 2 + pad, y0: c.y - h / 2 - pad * .5, y1: c.y + h / 2 + pad * .5 });
      else {
        const n = Math.max(1, Math.ceil(w / h)), cs = Math.cos(rot), sn = Math.sin(rot);
        for (let q = 0; q < n; q++) { const d = -w / 2 + (q + .5) * w / n; const px = c.x + cs * d, py = c.y + sn * d; bs.push({ x0: px - h / 2, x1: px + h / 2, y0: py - h / 2, y1: py + h / 2 }); }
      }
      if (collide(bs)) continue;
      boxes.push(...bs);
      draws.push({ type: 'L', text, font, ls, st, x: c.x, y: c.y, rot, al: c.al });
    } else {
      const p = c.p, ruin = c.st === 2, tier = p.t;
      const sc = clamp(.85 + .1 * Math.log2(Math.max(.25, s)), .8, 1.25) * (tier <= 1 ? 1.05 : .92);
      const rr = 6.5 * sc;
      const name = placeName(p, t) + (ruin ? ' (ruinas)' : '');
      const z = PLACE_Z[tier] + (c.forced ? 1 : 0);
      const font = ruin ? `italic ${z}px Fell` : `${z}px FellSC`;
      const w = measure(ctx, name, font, .3), h = z;
      const gr = HL && HL.de.get(p.id), gb = gr && (([a, b], [q, z2]) => ({ x0: a, y0: b, x1: q, y1: z2 }))(toScreen(gr.b.x0, gr.b.y0), toScreen(gr.b.x1, gr.b.y1)), gx = gb && (gb.x0 + gb.x1) / 2;
      const symBox = gr ? { x0: gb.x0 + (gb.x1 - gb.x0) * .2, x1: gb.x1 - (gb.x1 - gb.x0) * .2, y0: gb.y0 + (gb.y1 - gb.y0) * .25, y1: gb.y1 - 3 } : { x0: c.x - rr, x1: c.x + rr, y0: c.y - rr - (p.k === 'tower' ? 4 : 0), y1: c.y + rr };
      if (!c.forced && !gr && collide([symBox])) continue;
      const opts = gr ? [
        [gx, gb.y1 + h * .72, 'center', { x0: gx - w / 2 - 2, x1: gx + w / 2 + 2, y0: gb.y1 - 2, y1: gb.y1 + h }],
        [gx, gb.y0 - 4, 'center', { x0: gx - w / 2 - 2, x1: gx + w / 2 + 2, y0: gb.y0 - 4 - h * .85, y1: gb.y0 - 2 }],
        [gb.x1 + 2, c.y + h * .3, 'left', { x0: gb.x1, x1: gb.x1 + 4 + w, y0: c.y - h * .6, y1: c.y + h * .5 }],
        [gb.x0 - 2, c.y + h * .3, 'right', { x0: gb.x0 - 4 - w, x1: gb.x0, y0: c.y - h * .6, y1: c.y + h * .5 }],
      ] : [
        [c.x + rr + 3, c.y + h * .34, 'left', { x0: c.x + rr + 1, x1: c.x + rr + 5 + w, y0: c.y - h * .6, y1: c.y + h * .5 }],
        [c.x - rr - 3, c.y + h * .34, 'right', { x0: c.x - rr - 5 - w, x1: c.x - rr - 1, y0: c.y - h * .6, y1: c.y + h * .5 }],
        [c.x, c.y - rr - 4, 'center', { x0: c.x - w / 2 - 2, x1: c.x + w / 2 + 2, y0: c.y - rr - 4 - h * .85, y1: c.y - rr - 2 }],
        [c.x, c.y + rr + h * .85, 'center', { x0: c.x - w / 2 - 2, x1: c.x + w / 2 + 2, y0: c.y + rr, y1: c.y + rr + h + 2 }],
      ];
      let chosen = null;
      for (const o of opts) if (!collide([o[3]])) { chosen = o; break; }
      if (!chosen && c.forced) chosen = opts[0];
      if (!chosen && tier > 1 && !gr) continue;
      boxes.push(symBox);
      if (chosen) boxes.push(chosen[3]);
      draws.push({ type: 'P', gr, gb, p, x: c.x, y: c.y, sc, ruin, name, font, chosen, al: c.al, forced: c.forced });
      placedPlaces.push({ p, x: c.x, y: c.y, r: rr + 3, box: chosen && chosen[3], box2: gr && symBox, name });
    }
  }
  for (const d of draws) if (d.type === 'P') {
    ctx.globalAlpha = d.al;
    if (d.gr) { if (d.p.id === hoverPlace || d.p.id === selPlace) { ctx.beginPath(); ctx.ellipse((d.gb.x0 + d.gb.x1) / 2, d.y, (d.gb.x1 - d.gb.x0) * .56, (d.gb.x1 - d.gb.x0) * .2, 0, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(155,42,27,.75)'; ctx.lineWidth = 2; ctx.stroke(); } continue; }
    if (d.p.id === hoverPlace || d.p.id === selPlace) { ctx.beginPath(); ctx.arc(d.x, d.y, 11 * d.sc, 0, Math.PI * 2); ctx.fillStyle = 'rgba(155,42,27,.2)'; ctx.fill(); }
    symbol(ctx, d.p.k, d.x, d.y, d.sc, d.ruin);
  }
  ctx.lineJoin = 'round';
  for (const d of draws) {
    ctx.globalAlpha = d.al;
    if (d.type === 'L') {
      ctx.font = d.font; if (HAS_LS) ctx.letterSpacing = d.ls + 'px';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.save(); ctx.translate(d.x, d.y); if (d.rot) ctx.rotate(d.rot);
      ctx.strokeStyle = d.st.halo || 'rgba(243,232,200,.88)'; ctx.lineWidth = 3.5; ctx.strokeText(d.text, 0, 0);
      ctx.fillStyle = d.st.c; ctx.fillText(d.text, 0, 0);
      ctx.restore();
    } else if (d.chosen) {
      ctx.font = d.font; if (HAS_LS) ctx.letterSpacing = '.3px';
      ctx.textAlign = d.chosen[2]; ctx.textBaseline = 'alphabetic';
      ctx.strokeStyle = 'rgba(243,232,200,.92)'; ctx.lineWidth = 3.4; ctx.strokeText(d.name, d.chosen[0], d.chosen[1]);
      ctx.fillStyle = d.ruin ? C.soft : (d.forced || d.p.id === hoverPlace || d.p.id === selPlace ? C.red : C.ink); ctx.fillText(d.name, d.chosen[0], d.chosen[1]);
    }
  }
  ctx.globalAlpha = 1; if (HAS_LS) ctx.letterSpacing = '0px';
}

(() => {
  if (typeof SELLOS_M === 'undefined') return;
  const im = new Image();
  im.onload = () => {
    let src = im; const lv = [];
    for (let k = 0; k < 4; k++) { const c = document.createElement('canvas'); c.width = Math.ceil(im.width / (1 << k)); c.height = Math.ceil(im.height / (1 << k)); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; if (k) x.filter = 'contrast(.92) brightness(1.05) sepia(.2)'; x.drawImage(src, 0, 0, im.width / (1 << k), im.height / (1 << k)); lv.push(c); src = c; }
    const listo = () => { SEL.lv = lv; SEL.ok = true; SIG = signature(TNOW); RELIEF.key = null; needBase = true; };
    if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('25px Uncial'), document.fonts.load('italic 17px Fell')]).then(listo, listo); else listo();
  };
  im.src = 'img/sellos.webp';
})();
function drawBase() {
  needBase = false; fadeActive = false;
  const ctx = bctx;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = C.sea; ctx.fillRect(0, 0, W, H);
  drawTiles(ctx, interacting ? 8 : 24);
  drawLabels(ctx);
  if (fadeActive) needBase = true;
  updateScale();
}

// ================= personajes =================
CHARACTERS.forEach((c) => {
  c.R = c.route.map(([t, r]) => [t, r === null ? null : loc(r), r]);
  c.color = RAZAS[c.raza].c;
  c.initial = c.n.replace(/^(El|La) /, '')[0];
  c.obraSet = new Set(c.obra);
  c.short = c.short || c.n.replace(/^(El Rey Brujo) de Angmar$/, '$1').replace(/ (Bolsón|Gamyi|Brandigamo|Tuk|Escudo de Roble|II Pie de Hierro|Felagund|Thalion|Turambar|Tinúviel|Celebrindal|Singollo|Tar-Minyatur|Undómiel|II|el Arquero|el Pardo|el Joven)$/, '');
});
function charPos(c, t) {
  const R = c.R;
  if (t < R[0][0]) return null;
  let lo = 0, hi = R.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (R[mid][0] <= t) lo = mid; else hi = mid - 1; }
  const [t0, p0] = R[lo];
  if (!p0) return null;
  if (lo === R.length - 1) return p0;
  const [t1, p1] = R[lo + 1];
  if (!p1) return p0;
  const dist = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
  if (!dist) return p0;
  const travel = Math.min(t1 - t0, dist / 2500 + .004);
  const ts = t1 - travel;
  if (t <= ts) return p0;
  const k = (t - ts) / travel;
  return [lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k), 1];
}
function nearestPlace(x, y, t, maxd) {
  let best = null, bd = maxd;
  for (const p of PLACES) { if (!placeState(p, t)) continue; const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = p; } }
  return best;
}
const SPOT_NAMES = { cuivienen: 'Cuiviénen', utumno: 'Utumno', aman: 'Aman', oeste: 'el Mar, rumbo al Oeste', helcaraxe: 'el Helcaraxë', thangorodrim: 'Thangorodrim', dorlomin: 'Dor-lómin', brethil: 'Brethil', doriath: 'Doriath', nanelmoth: 'Nan Elmoth', ossiriand: 'Ossiriand', dorthonion: 'Dorthonion', anfauglith: 'Anfauglith', falas: 'las Falas', nevrast: 'Nevrast', fangorn: 'Fangorn', emynmuil: 'Emyn Muil', deadmarshes: 'las Ciénagas de los Muertos', dagorlad: 'Dagorlad', caradhras: 'el Caradhras', highpass: 'el Paso Alto', mirkwood: 'el Bosque Negro', spiders: 'el Bosque Negro', lorien: 'Lórien', pelennor: 'los Campos del Pelennor', dunland: 'las Tierras Brunas', celebrant: 'el Campo de Celebrant', ithilien: 'Ithilien', ered_luin: 'las Montañas Azules', numenor: 'Númenor' };
function whereText(c, t) {
  const p = charPos(c, t);
  if (!p) return null;
  let ref = null;
  for (const k of c.R) { if (k[0] <= t) ref = k[2]; else break; }
  if (!p[2] && typeof ref === 'string') {
    if (PLACE[ref]) return 'en ' + placeName(PLACE[ref], t);
    if (SPOT_NAMES[ref]) return 'en ' + SPOT_NAMES[ref];
  }
  const pl = nearestPlace(p[0], p[1], t, 30);
  if (p[2]) return pl ? `de camino, cerca de ${placeName(pl, t)}` : 'de viaje';
  return pl ? `cerca de ${placeName(pl, t)}` : 'en tierras salvajes';
}

// ================= acontecimientos y línea temporal =================
EVENTS.forEach((e, i) => {
  e.i = i;
  e.xy = loc(e.loc);
  e.pxy = e.path ? e.path.map(loc) : null;
  e.place = typeof e.loc === 'string' && PLACE[e.loc] ? e.loc : null;
  e.who = e.who || [];
});
const N = EVENTS.length;
const ageOf = (t) => AGES.findIndex((a) => t >= a.from && t < a.to);
EVENTS.forEach((e) => { e.age = ageOf(e.t); });
const XS = [];
(() => {
  let x = 0;
  EVENTS.forEach((e, i) => {
    if (i > 0) {
      const dt = Math.max(0, e.t - EVENTS[i - 1].t);
      x += 76 + 21 * Math.log2(1 + dt * 4);
      if (e.age !== EVENTS[i - 1].age) x += 90;
    }
    XS.push(x);
  });
})();
const X_MAX = XS[N - 1];
function tAt(p) {
  if (p <= 0) return EVENTS[0].t;
  if (p >= X_MAX) return EVENTS[N - 1].t;
  let i = 0; while (XS[i + 1] < p) i++;
  const k = (p - XS[i]) / (XS[i + 1] - XS[i]);
  return EVENTS[i].t + k * (EVENTS[i + 1].t - EVENTS[i].t);
}
function nearestIdx(p) {
  let best = 0, bd = Infinity;
  XS.forEach((x, i) => { const d = Math.abs(x - p); if (d < bd) { bd = d; best = i; } });
  return best;
}
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
function fmtT(t, fine) {
  if (t <= 0) return 'A.Á. ' + Math.floor(t + 1500);
  if (t <= 590) return 'P.E. ' + Math.max(1, Math.floor(t));
  if (t <= 4031) return 'S.E. ' + Math.max(1, Math.floor(t - 590));
  const y = t - 4031, yi = Math.floor(y);
  if (fine) { const f = y - yi, m = Math.min(11, Math.floor(f * 12)); const d = clamp(Math.floor((f - m / 12) * 365) + 1, 1, 31); return `T.E. ${yi} · ${d} de ${MESES[m]}`; }
  return 'T.E. ' + Math.max(1, yi);
}
const fineT = (t) => t > 4031 + 2900;

const track = $('#tl-track'), viewport = $('#tl-viewport'), dateEl = $('#tl-date');
const PAD = 160, bandEls = [];
AGES.forEach((age, ai) => {
  const idx = EVENTS.map((e, i) => e.age === ai ? i : -1).filter((i) => i >= 0);
  if (!idx.length) return;
  const first = idx[0], last = idx[idx.length - 1];
  const start = first === 0 ? -PAD : (XS[first - 1] + XS[first]) / 2;
  const end = last === N - 1 ? X_MAX + PAD : (XS[last] + XS[last + 1]) / 2;
  const band = document.createElement('div');
  band.className = 'band band-' + ai;
  band.style.left = start + 'px'; band.style.width = (end - start) + 'px';
  const lab = document.createElement('div');
  lab.className = 'band-label';
  lab.innerHTML = `<b>${age.name}</b>${age.sub ? ' · ' + age.sub : ''}`;
  band.appendChild(lab);
  track.appendChild(band);
  bandEls.push({ band, lab, start, end, ai });
});
const tickEls = EVENTS.map((e, i) => {
  const d = document.createElement('button');
  d.className = 'tick ' + (i % 2 ? 'row-b' : 'row-a');
  d.style.left = XS[i] + 'px';
  const nextSame = XS[i + 2] !== undefined ? XS[i + 2] - XS[i] : 260;
  const prevSame = i >= 2 ? XS[i] - XS[i - 2] : 260;
  const w = Math.max(80, Math.min(230, Math.min(nextSame, prevSame) - 12));
  d.innerHTML = `<span class="dot"></span><span class="tk-date" style="max-width:${w}px">${esc(e.d.replace(/ · .*/, ''))}</span><span class="tk-title" style="max-width:${w}px">${esc(e.title)}</span>`;
  d.title = `${e.d} — ${e.title}`;
  d.addEventListener('click', () => goTo(i, true));
  track.appendChild(d);
  return d;
});
track.style.width = (X_MAX + PAD * 2) + 'px';
const mini = $('#tl-mini');
const miniMarker = document.createElement('div'); miniMarker.className = 'mini-marker';
bandEls.forEach((b) => {
  const s = document.createElement('div');
  s.className = 'mini-seg band-' + b.ai;
  s.style.flexGrow = (b.end - b.start);
  s.textContent = AGES[b.ai].name;
  s.addEventListener('click', () => goTo(EVENTS.findIndex((e) => e.age === b.ai), true));
  mini.appendChild(s);
});
mini.appendChild(miniMarker);
const TOTAL = bandEls[bandEls.length - 1].end - bandEls[0].start;

let pos = 0, cur = -1, focused = -1, follow = true, charListDirty = true;
function renderTimeline() {
  const Wt = viewport.clientWidth;
  track.style.transform = `translateX(${Math.round(Wt / 2 - pos)}px)`;
  const left = pos - Wt / 2;
  bandEls.forEach((b) => {
    const lw = b.lab.offsetWidth;
    const x = Math.max(8, Math.min(left - b.start + 8, b.end - b.start - lw - 8));
    b.lab.style.transform = `translateX(${Math.round(x)}px)`;
  });
  miniMarker.style.left = ((pos - bandEls[0].start) / TOTAL * 100) + '%';
}
function setTime(t) {
  if (t === TNOW) return;
  TNOW = t;
  const sig = signature(t);
  if (sig !== SIG) { SIG = sig; updateMinimapEra(); }
  needBase = true; needOver = true;
  charListDirty = true;
  if (detailRefresh) detailRefresh();
}
function setPos(p) {
  pos = Math.max(0, Math.min(X_MAX, p));
  renderTimeline();
  const t = tAt(pos);
  setTime(t);
  const ni = nearestIdx(pos);
  const exact = Math.abs(XS[ni] - pos) < 2;
  dateEl.textContent = exact ? EVENTS[ni].d : fmtT(t, fineT(t) && Math.abs(EVENTS[ni].t - t) < 2);
  if (ni !== cur) { cur = ni; showEvent(ni); }
}

// ================= panel =================
const panel = $('#panel');
function showTab(name) {
  panel.querySelectorAll('.tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === name));
  panel.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === 'v-' + name));
  panel.classList.remove('collapsed');
  if (name === 'chars') renderCharList();
  if (name === 'event') { detailKind = null; writeHash(); }
}
panel.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.tab)));
$('#collapse').addEventListener('click', () => panel.classList.toggle('collapsed'));
panel.querySelector('#v-event .c-head').addEventListener('click', (ev) => { if (W < 760 && !ev.target.closest('button')) panel.classList.toggle('collapsed'); });
// los objetos (anillos y Silmarils) llevan un icono dibujado en vez de una inicial
function objSVG(c) {
  if (c.obj === 'silmaril') return `<svg viewBox="-10 -10 20 20"><circle r="7" fill="${c.gem}" opacity=".35"/><path d="M0-8L1.6-1.6 8 0 1.6 1.6 0 8-1.6 1.6-8 0-1.6-1.6Z" fill="#fff" stroke="#2a1f14" stroke-width=".6"/><circle r="1.6" fill="${c.gem}"/></svg>`;
  const band = c.obj === 'nueve' ? '#6a6058' : c.obj === 'tres' && c.id === 'nenya' ? '#d9dde2' : '#d9b13a';
  const gem = c.obj === 'unico' ? '' : `<circle cy="-5.6" r="2.3" fill="${c.gem}" stroke="#2a1f14" stroke-width=".6"/>`;
  return `<svg viewBox="-10 -10 20 20"><circle r="5.2" fill="none" stroke="#2a1f14" stroke-width="3.6"/><circle r="5.2" fill="none" stroke="${band}" stroke-width="2.2"/>${gem}</svg>`;
}
const caraDe = (c) => typeof CARAS === 'undefined' ? -1 : CARAS.ids.indexOf(c.id);
const tokHTML = (c) => { const i = caraDe(c); if (i >= 0) { const f = Math.ceil(CARAS.ids.length / CARAS.n); return `<span class="tok tok-cara" style="border-color:${c.color};background-size:${CARAS.n * 100}% ${f * 100}%;background-position:${(i % CARAS.n) / (CARAS.n - 1) * 100}% ${Math.floor(i / CARAS.n) / (f - 1) * 100}%"></span>`; } return c.obj ? `<span class="tok tok-obj ${c.obj === 'silmaril' ? 'gem' : ''}">${objSVG(c)}</span>` : `<span class="tok" style="background:${c.color}">${esc(c.initial)}</span>`; };
function chipHTML(id) { const c = CHAR[id]; return c ? `<button class="pchip" data-char="${id}">${tokHTML(c)}${esc(c.short)}</button>` : ''; }
panel.addEventListener('click', (ev) => {
  const ch = ev.target.closest('[data-char]'); if (ch) { ev.preventDefault(); openChar(ch.dataset.char, true); return; }
  const pl = ev.target.closest('[data-place]'); if (pl) { ev.preventDefault(); openPlace(pl.dataset.place, true); return; }
  const evb = ev.target.closest('[data-ev]'); if (evb) { ev.preventDefault(); goTo(+evb.dataset.ev, true); showTab('event'); }
});
function showEvent(i) {
  const e = EVENTS[i], age = AGES[e.age];
  const v = $('#v-event');
  v.querySelector('.c-age').textContent = age.name + (age.sub ? ' · ' + age.sub : '');
  v.querySelector('.c-date').textContent = e.d;
  v.querySelector('.c-title').textContent = e.title;
  v.querySelector('.c-text').textContent = e.text;
  const pl = v.querySelector('.c-place');
  pl.textContent = e.lugar || '';
  if (e.place) pl.dataset.place = e.place; else delete pl.dataset.place;
  pl.onclick = e.place ? null : (ev) => { ev.preventDefault(); flyTo(e.xy[0], e.xy[1], Math.max(view.s, 1.5)); };
  v.querySelector('.c-who').innerHTML = e.who.map(chipHTML).join('');
  v.querySelector('.c-count').textContent = `${i + 1} / ${N}`;
  v.querySelector('.c-body').scrollTop = 0;
  tickEls.forEach((t, k) => t.classList.toggle('active', k === i));
  document.querySelectorAll('.age-btn').forEach((b) => b.classList.toggle('active', +b.dataset.age === e.age));
  forcedPlaces = new Set(e.place ? [e.place] : []);
  if (selPlace) forcedPlaces.add(selPlace);
  needBase = true; needOver = true;
  writeHash();
}

// ---- lista de personajes
let obraFilter = '*';
$('#v-chars .filters').addEventListener('click', (ev) => {
  const b = ev.target.closest('.chip'); if (!b) return;
  obraFilter = b.dataset.obra;
  document.querySelectorAll('#v-chars .chip').forEach((c) => c.classList.toggle('on', c === b));
  renderCharList();
});
function renderCharList() {
  if (!$('#v-chars').classList.contains('active')) return;
  charListDirty = false;
  const list = CHARACTERS.filter((c) => obraFilter === '*' || (obraFilter === 'O' ? !!c.obj : c.obraSet.has(obraFilter)));
  const rows = list.map((c) => ({ c, w: whereText(c, TNOW) }));
  rows.sort((a, b) => (!!b.w - !!a.w));
  $('#char-list').innerHTML = rows.map(({ c, w }) => `<li data-char="${c.id}" class="${w ? 'here' : ''}">${tokHTML(c)}<span><span class="nm">${esc(c.n)}</span><span class="al">${esc(RAZAS[c.raza].n)} · ${c.obra.map((o) => OBRAS[o]).join(', ')}</span></span><span class="wh">${w ? esc(w) : '—'}</span></li>`).join('');
}

// ---- fichas de personaje y de lugar
const detailTab = panel.querySelector('.tab[data-tab="detail"]');
function openDetail(title, html, kind) {
  detailTab.classList.remove('hidden');
  detailTab.textContent = title;
  $('#v-detail').innerHTML = html;
  detailKind = kind;
  showTab('detail');
}
function nowHTML(c) {
  const w = whereText(c, TNOW);
  return w ? `<b>${esc(fmtT(TNOW, fineT(TNOW)))}:</b> ${esc(w)}.` : `No aparece en el mapa en ${esc(fmtT(TNOW))}.`;
}
// el retrato a plumilla ya viene dibujado; si no se puede cargar, se pinta la acuarela de siempre
function retrato(cv, c) {
  const acuarela = () => { try { ILL.char(cv, c); } catch (e) { console.warn(e); } };
  if (typeof CARAS === 'undefined' || !CARAS.ids.includes(c.id)) return acuarela();
  const im = new Image(); cv.width = 1080; cv.height = 600;
  im.onload = () => { cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); cv.classList.add('lista'); cv.title = 'Ampliar'; cv.onclick = () => ampliar(im.src, c.n); };
  im.onerror = acuarela; im.src = `img/retratos/${c.id}.webp`;
}
function ampliar(src, nombre) {
  const d = document.createElement('div'); d.className = 'lamina'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', nombre);
  d.innerHTML = `<figure><img src="${src}" alt="Retrato de ${esc(nombre)}"><figcaption>${esc(nombre)}</figcaption></figure>`;
  const fuera = () => { d.remove(); window.removeEventListener('keydown', tecla, true); }, tecla = (e) => { if (e.key === 'Escape') { e.stopPropagation(); fuera(); } };
  d.onclick = fuera; window.addEventListener('keydown', tecla, true); document.body.appendChild(d);
}
function openChar(id, fly) {
  const c = CHAR[id]; if (!c) return;
  selChar = id; selPlace = null; showRoute = true;
  forcedPlaces = new Set(EVENTS[cur] && EVENTS[cur].place ? [EVENTS[cur].place] : []);
  const evs = EVENTS.filter((e) => e.who.includes(id));
  openDetail(c.short, `<div class="d-body">
      <canvas class="d-illus" id="d-illus" aria-hidden="true"></canvas>
      <div class="d-kind">${esc(RAZAS[c.raza].n)} · ${c.obra.map((o) => OBRAS[o]).join(' · ')}</div>
      <h2 class="d-title">${tokHTML(c)}${esc(c.n)}</h2>
      <p class="d-alias">${esc(c.alias || '')}</p>
      <div class="d-meta"><b>Vida:</b> ${esc(c.vida)}</div>
      <p class="d-text">${esc(c.desc)}</p>
      <div class="d-now" id="d-now">${nowHTML(c)}</div>
      <div class="d-actions">
        <button id="d-route" class="on">Ocultar su viaje</button>
        <button id="d-center">Centrar en el mapa</button>
        <button id="d-first">Primera aparición</button>
      </div>
      ${evs.length ? `<div class="d-sec">Acontecimientos</div><ul class="d-list">${evs.map((e) => `<li data-ev="${e.i}"><span class="dt">${esc(e.d.replace(/ · .*/, ''))}</span>${esc(e.title)}</li>`).join('')}</ul>` : ''}
    </div>`, 'char');
  retrato($('#d-illus'), c);
  $('#d-route').onclick = () => { showRoute = !showRoute; $('#d-route').classList.toggle('on', showRoute); $('#d-route').textContent = showRoute ? 'Ocultar su viaje' : 'Mostrar su viaje'; needOver = true; };
  $('#d-center').onclick = () => centerChar(c);
  $('#d-first').onclick = () => {
    const t0 = c.R[0][0];
    let best = N - 1;
    for (let i = 0; i < N; i++) if (EVENTS[i].t >= t0 - .01) { best = i; break; }
    const firstWho = EVENTS.findIndex((e) => e.who.includes(id));
    if (firstWho >= 0 && EVENTS[firstWho].t - t0 < 30) best = firstWho;
    goTo(best, true, () => centerChar(c));
  };
  detailRefresh = () => { const el = $('#d-now'); if (el && detailKind === 'char' && selChar === id) el.innerHTML = nowHTML(c); };
  if (fly) centerChar(c);
  needOver = true; needBase = true;
  writeHash();
}
function centerChar(c) {
  const p = charPos(c, TNOW);
  if (p) { flyTo(p[0], p[1], Math.max(view.s, 1.4)); return; }
  const pts = c.R.filter((k) => k[1]).map((k) => k[1]);
  fitBox(bbox(pts), 1.2, 300);
}
function placeStateText(p) {
  const st = placeState(p, TNOW);
  if (st === 1) return `Existe en ${fmtT(TNOW)}.`;
  if (st === 2) return `En ${fmtT(TNOW)} está en ruinas.`;
  if (TNOW < A(p)) return `Aún no existe en ${fmtT(TNOW)} (aparece en ${fmtT(A(p))}).`;
  return `Ya no existe en ${fmtT(TNOW)}.`;
}
function openPlace(id, fly) {
  const p = PLACE[id]; if (!p) return;
  selPlace = id; selChar = null;
  forcedPlaces = new Set([id].concat(EVENTS[cur] && EVENTS[cur].place ? [EVENTS[cur].place] : []));
  const evs = EVENTS.filter((e) => e.place === id || (!e.place && Math.hypot(e.xy[0] - p.x, e.xy[1] - p.y) < 22));
  const visitors = CHARACTERS.filter((c) => c.route.some((k) => k[1] === id));
  const names = allNames(p);
  const st = placeState(p, TNOW);
  openDetail(placeName(p, TNOW), `<div class="d-body">
      <canvas class="d-illus" id="d-illus" aria-hidden="true"></canvas>
      <div class="d-kind">${esc(KIND[p.k] || 'Lugar')}</div>
      <h2 class="d-title">${esc(placeName(p, st ? TNOW : (TNOW < A(p) ? A(p) : TNOW)))}</h2>
      ${names.length > 1 ? `<p class="d-names">También llamado: ${names.map(esc).join(', ')}</p>` : ''}
      <p class="d-text">${esc(p.d || '')}</p>
      <div class="d-now" id="d-now">${placeStateText(p)}</div>
      <div class="d-actions"><button id="d-zoom">Acercar</button></div>
      ${evs.length ? `<div class="d-sec">Acontecimientos</div><ul class="d-list">${evs.map((e) => `<li data-ev="${e.i}"><span class="dt">${esc(e.d.replace(/ · .*/, ''))}</span>${esc(e.title)}</li>`).join('')}</ul>` : ''}
      ${visitors.length ? `<div class="d-sec">Personajes que pasaron por aquí</div><div class="c-who">${visitors.map((c) => chipHTML(c.id)).join('')}</div>` : ''}
    </div>`, 'place');
  try { ILL.place($('#d-illus'), p, TNOW); } catch (e) { console.warn(e); }
  $('#d-zoom').onclick = () => flyTo(p.x, p.y, Math.max(view.s * 1.8, 4));
  detailRefresh = () => { const el = $('#d-now'); if (el && detailKind === 'place' && selPlace === id) el.innerHTML = placeStateText(p); };
  if (fly) flyTo(p.x, p.y, Math.max(view.s, T[p.t] * 1.5, 1.6));
  needBase = true; needOver = true;
  writeHash();
}

// ================= capa superior: marcas, trayectos y fichas =================
function drawObjToken(ctx, c, x, y, r, now) {
  const glow = .55 + .25 * Math.sin(now / 420 + x);
  if (c.obj === 'silmaril') {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.2);
    g.addColorStop(0, `rgba(235,248,255,${glow})`); g.addColorStop(1, 'rgba(235,248,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = '#1f3552'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#f6ecd0'; ctx.stroke();
    ctx.lineWidth = 1; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(x, y, r + 1.4, 0, Math.PI * 2); ctx.stroke();
    const k = r * .85;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 - Math.PI / 2, rr = i % 2 ? k * .28 : (i % 4 ? k * .62 : k); ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, k * .22, 0, Math.PI * 2); ctx.fillStyle = c.gem; ctx.fill();
    return;
  }
  if (c.obj === 'unico') {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.1);
    g.addColorStop(0, `rgba(226,88,28,${glow * .55})`); g.addColorStop(1, 'rgba(226,88,28,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.1, 0, Math.PI * 2); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = c.obj === 'nueve' ? '#2a1f14' : '#f6ecd0'; ctx.fill();
  ctx.lineWidth = 1; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y + .6, r * .5, 0, Math.PI * 2); ctx.lineWidth = r * .34; ctx.strokeStyle = C.ink; ctx.stroke();
  const band = c.obj === 'nueve' ? '#8c8176' : c.id === 'nenya' ? '#dfe4ea' : '#e0b43c';
  ctx.beginPath(); ctx.arc(x, y + .6, r * .5, 0, Math.PI * 2); ctx.lineWidth = r * .2; ctx.strokeStyle = band; ctx.stroke();
  if (c.obj !== 'unico') { ctx.beginPath(); ctx.arc(x, y + .6 - r * .5, r * .24, 0, Math.PI * 2); ctx.fillStyle = c.gem; ctx.fill(); ctx.lineWidth = .8; ctx.strokeStyle = C.ink; ctx.stroke(); }
}
let tokenHits = [], markHits = [];
function catmull(ctx, pts) {
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
}
function arrowHead(ctx, from, to, size, color) {
  const ang = Math.atan2(to[1] - from[1], to[0] - from[0]);
  ctx.save(); ctx.translate(to[0], to[1]); ctx.rotate(ang);
  ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(-size, -size * .6); ctx.lineTo(-size * .6, 0); ctx.lineTo(-size, size * .6); ctx.closePath();
  ctx.fillStyle = color; ctx.fill(); ctx.restore();
}
// medallones con la cara de cada personaje, recortados una sola vez
const HOJA = new Image(), MEDAL = new Map(); let hojaOk = false;
if (typeof CARAS !== 'undefined') { HOJA.onload = () => { hojaOk = true; needOver = true; }; HOJA.src = 'img/caras.webp'; }
function medalla(c) {
  let m = MEDAL.get(c.id); if (m) return m; const i = caraDe(c); if (!hojaOk || i < 0) return null;
  m = document.createElement('canvas'); m.width = m.height = 76; const x = m.getContext('2d'); x.beginPath(); x.arc(38, 38, 37, 0, 6.3); x.clip(); x.drawImage(HOJA, i % CARAS.n * CARAS.t, Math.floor(i / CARAS.n) * CARAS.t, CARAS.t, CARAS.t, 0, 0, 76, 76);
  MEDAL.set(c.id, m); return m;
}
function drawOver(now) {
  needOver = false;
  const ctx = octx;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const e = EVENTS[cur];
  // viaje del personaje seleccionado
  if (selChar && showRoute) {
    const c = CHAR[selChar];
    const segs = []; let sg = [];
    for (const k of c.R) {
      if (!k[1]) { if (sg.length) segs.push(sg); sg = []; continue; }
      const last = sg[sg.length - 1];
      if (last && last.p[0] === k[1][0] && last.p[1] === k[1][1]) continue;
      sg.push({ p: k[1], t: k[0] });
    }
    if (sg.length) segs.push(sg);
    for (const seg of segs) {
      const sp = seg.map((q) => toScreen(q.p[0], q.p[1]));
      for (let i = 0; i < sp.length - 1; i++) {
        const past = seg[i + 1].t <= TNOW;
        ctx.beginPath(); ctx.moveTo(sp[i][0], sp[i][1]); ctx.lineTo(sp[i + 1][0], sp[i + 1][1]);
        ctx.setLineDash([]); ctx.strokeStyle = 'rgba(243,232,200,.8)'; ctx.lineWidth = 6; ctx.stroke();
        ctx.strokeStyle = c.color; ctx.lineWidth = past ? 3 : 2.2; ctx.globalAlpha = past ? .95 : .6;
        ctx.setLineDash(past ? [] : [6, 5]); ctx.stroke(); ctx.globalAlpha = 1;
      }
      ctx.setLineDash([]);
      sp.forEach((q, i) => { ctx.beginPath(); ctx.arc(q[0], q[1], 3.2, 0, Math.PI * 2); ctx.fillStyle = seg[i].t <= TNOW ? c.color : C.land; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.stroke(); });
    }
  }
  // trayecto del acontecimiento
  if (e && e.pxy && e.pxy.length > 1) {
    const pts = e.pxy.map((p) => toScreen(p[0], p[1]));
    ctx.beginPath(); catmull(ctx, pts); ctx.strokeStyle = 'rgba(243,232,200,.85)'; ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath(); catmull(ctx, pts); ctx.strokeStyle = C.red; ctx.lineWidth = 3; ctx.setLineDash([9, 6]); ctx.lineDashOffset = -(now / 80) % 15; ctx.stroke();
    ctx.setLineDash([]); ctx.lineDashOffset = 0;
    const n = pts.length, p2 = pts[n - 1], p1 = pts[n - 2], p0 = pts[n - 3] || p1;
    const c2 = [p2[0] - (p2[0] - p0[0]) / 6, p2[1] - (p2[1] - p0[1]) / 6];
    arrowHead(ctx, Math.hypot(c2[0] - p2[0], c2[1] - p2[1]) > 2 ? c2 : p1, p2, 11, C.red);
  }
  // marcas de los acontecimientos de la edad en curso
  markHits = [];
  if (LAYERS.events && e) {
    for (const ev of EVENTS) {
      if (ev.age !== e.age || ev.i === cur) continue;
      const [x, y] = toScreen(ev.xy[0], ev.xy[1]);
      if (x < -10 || x > W + 10 || y < -10 || y > H + 10) continue;
      const hov = hoverMark === ev.i;
      ctx.beginPath(); ctx.arc(x, y, hov ? 7 : 5, 0, Math.PI * 2);
      ctx.fillStyle = hov ? C.red : 'rgba(155,42,27,.72)'; ctx.fill(); ctx.strokeStyle = C.land; ctx.lineWidth = 1.6; ctx.stroke();
      markHits.push({ i: ev.i, x, y });
    }
  }
  // personajes
  tokenHits = [];
  if (LAYERS.chars) {
    const act = new Set(e ? e.who : []);
    const items = [];
    for (const c of CHARACTERS) {
      const p = charPos(c, TNOW);
      if (!p) continue;
      const [x, y] = toScreen(p[0], p[1]);
      if (x < -60 || x > W + 60 || y < -60 || y > H + 60) continue;
      items.push({ c, x, y, act: act.has(c.id) || selChar === c.id, sel: selChar === c.id });
    }
    items.sort((a, b) => (b.act - a.act));
    const clusters = [], cerca = view.s < 1 ? 44 : view.s < 2.2 ? 34 : 24, tope = view.s < 1 ? 1 : view.s < 2.2 ? 4 : view.s < 4 ? 7 : 99;
    for (const it of items) {
      let cl = null;
      for (const k of clusters) if (Math.hypot(k.x - it.x, k.y - it.y) < cerca) { cl = k; break; }
      if (cl) cl.m.push(it); else clusters.push({ x: it.x, y: it.y, m: [it] });
    }
    const showNames = view.s >= 3.5;
    const nameBoxes = [], pend = [];
    for (const cl of clusters) {
      // si hay multitud, se muestran los protagonistas y un sello con cuántos más hay
      const prot = cl.m.filter((it) => it.act || hoverTok === it.c.id).length, caben = Math.max(tope, Math.min(prot, 6)); let mas = null;
      if (cl.m.length > caben + (caben > 1 ? 1 : 0)) { mas = cl.m.slice(caben); cl.m = cl.m.slice(0, caben); }
      const n = cl.m.length, R = n === 1 ? 0 : clamp(9 + n * 4.3, 17, 62);
      cl.m.forEach((it, k) => { const a = -Math.PI / 2 + k / n * Math.PI * 2; it.sx = cl.x + Math.cos(a) * R; it.sy = cl.y + Math.sin(a) * R; });
      if (n > 1) {
        ctx.strokeStyle = 'rgba(42,31,20,.4)'; ctx.lineWidth = 1;
        for (const it of cl.m) { ctx.beginPath(); ctx.moveTo(cl.x, cl.y); ctx.lineTo(it.sx, it.sy); ctx.stroke(); }
        ctx.beginPath(); ctx.arc(cl.x, cl.y, 2.5, 0, Math.PI * 2); ctx.fillStyle = C.ink; ctx.fill();
      }
      for (const it of cl.m) {
        const r = it.sel ? 17 : it.act ? 15 : 11.5, hov = hoverTok === it.c.id, rr = r + (hov ? 1.5 : 0);
        ctx.globalAlpha = it.act || hov ? 1 : .94;
        if (it.sel) { ctx.beginPath(); ctx.arc(it.sx, it.sy, r + 5 + Math.sin(now / 300) * 1.5, 0, Math.PI * 2); ctx.strokeStyle = it.c.color; ctx.lineWidth = 2; ctx.stroke(); }
        ctx.beginPath(); ctx.arc(it.sx, it.sy + 1.5, rr + 1.5, 0, Math.PI * 2); ctx.fillStyle = 'rgba(30,16,4,.3)'; ctx.fill();
        const md = medalla(it.c);
        if (md) { ctx.imageSmoothingQuality = 'high'; ctx.drawImage(md, it.sx - rr, it.sy - rr, rr * 2, rr * 2); ctx.beginPath(); ctx.arc(it.sx, it.sy, rr, 0, Math.PI * 2); ctx.lineWidth = 3.4; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = it.act ? '#e0b24a' : it.c.color; ctx.stroke(); }
        else if (it.c.obj) drawObjToken(ctx, it.c, it.sx, it.sy, rr, now);
        else {
          ctx.beginPath(); ctx.arc(it.sx, it.sy, rr, 0, Math.PI * 2);
          ctx.fillStyle = it.c.color; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#f6ecd0'; ctx.stroke();
          ctx.lineWidth = 1; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(it.sx, it.sy, rr + 1.4, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#fff8e6'; ctx.font = `${Math.round(r * 1.15)}px FellSC`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(it.c.initial, it.sx, it.sy + 1);
        }
        ctx.globalAlpha = 1;
        tokenHits.push({ id: it.c.id, x: it.sx, y: it.sy, r: r + 3 });
        if (it.act || hov || showNames) pend.push({ it, r, hov, crowd: cl.m.length });
      }
      if (mas) {
        const a0 = cl.m[0], q = n === 1 ? [a0.sx + 11, a0.sy - 10] : [cl.x, cl.y], tx = '+' + mas.length; ctx.font = '11px FellSC'; const w = Math.max(8, ctx.measureText(tx).width / 2 + 3.5);
        ctx.beginPath(); ctx.roundRect(q[0] - w, q[1] - 7.5, w * 2, 15, 7.5); ctx.fillStyle = '#8a2a1b'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = '#f6ecd0'; ctx.stroke();
        ctx.fillStyle = '#fff8e6'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(tx, q[0], q[1] + .5);
        tokenHits.push({ grupo: mas.map((it) => it.c.short), mx: cl.x, my: cl.y, x: q[0], y: q[1], r: w + 3 });
      }
    }
    // nombres: después de dibujar todas las fichas, evitando solapes con fichas y otros nombres
    pend.sort((a, b) => (b.hov - a.hov) || (b.it.sel - a.it.sel) || (a.crowd - b.crowd));
    ctx.font = '13px FellSC'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    for (const { it, r, hov, crowd } of pend) {
      if (crowd > 4 && !hov && !it.sel) continue;
      const w = ctx.measureText(it.c.short).width;
      const bx = { x0: it.sx - w / 2 - 3, x1: it.sx + w / 2 + 3, y0: it.sy + r + 3, y1: it.sy + r + 18 };
      const hitsTok = tokenHits.some((t) => t.id !== it.c.id && t.x + t.r > bx.x0 && t.x - t.r < bx.x1 && t.y + t.r > bx.y0 && t.y - t.r < bx.y1);
      if (!hov && (hitsTok || nameBoxes.some((o) => bx.x0 < o.x1 && bx.x1 > o.x0 && bx.y0 < o.y1 && bx.y1 > o.y0))) continue;
      nameBoxes.push(bx);
      ctx.fillStyle = 'rgba(246,236,208,.95)'; ctx.fillRect(bx.x0, bx.y0, bx.x1 - bx.x0, bx.y1 - bx.y0);
      ctx.strokeStyle = 'rgba(42,31,20,.5)'; ctx.lineWidth = 1; ctx.strokeRect(bx.x0 + .5, bx.y0 + .5, bx.x1 - bx.x0 - 1, bx.y1 - bx.y0 - 1);
      ctx.fillStyle = C.ink; ctx.fillText(it.c.short, it.sx, bx.y1 - 4);
    }
  }
  // acontecimiento actual: pulso
  if (e) {
    const [x, y] = toScreen(e.xy[0], e.xy[1]);
    for (let k = 0; k < 2; k++) {
      const ph = ((now / 2200) + k * .5) % 1;
      ctx.beginPath(); ctx.arc(x, y, 7 + ph * 30, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(155,42,27,${(1 - ph) * .9})`; ctx.lineWidth = 2.4; ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fillStyle = C.red; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.stroke();
    markHits.push({ i: cur, x, y });
  }
  drawMinimap();
}

// ================= minimapa y escala =================
const mm = $('#minimap'), mctx = mm.getContext('2d');
const MMW = 200, MMH = 125, MMS = Math.min(MMW / 2500, MMH / 1560);
const MMX = (MMW - 2400 * MMS) / 2, MMY = (MMH - 1500 * MMS) / 2;
mm.width = MMW * DPR; mm.height = MMH * DPR;
let mmBg = null, mmEra = '';
function updateMinimapEra() {
  const key = LANDS.map((l) => liveAt(l, TNOW) ? 1 : 0).join('') + LAKES.map((l) => liveAt(l, TNOW) ? 1 : 0).join('');
  if (key === mmEra && mmBg) return;
  mmEra = key;
  mmBg = document.createElement('canvas'); mmBg.width = MMW * DPR; mmBg.height = MMH * DPR;
  const c = mmBg.getContext('2d');
  c.setTransform(DPR * MMS, 0, 0, DPR * MMS, DPR * MMX, DPR * MMY);
  c.fillStyle = C.sea; c.fillRect(-400, -400, 3400, 2400);
  const lands = landsAt(TNOW);
  c.lineJoin = 'round';
  for (const l of lands) { c.strokeStyle = 'rgba(42,31,20,.35)'; c.lineWidth = 16; c.stroke(l.g.path); c.strokeStyle = C.sea; c.lineWidth = 10; c.stroke(l.g.path); }
  c.fillStyle = C.land; for (const l of lands) c.fill(l.g.path);
  c.strokeStyle = C.ink; c.lineWidth = 3; for (const l of lands) c.stroke(l.g.path);
  for (const f of FORESTS) if (liveAt(f, TNOW)) { c.fillStyle = f.golden ? 'rgba(200,150,40,.5)' : 'rgba(80,100,40,.35)'; c.fill(f.g.path); }
  c.strokeStyle = 'rgba(90,70,50,.75)'; c.lineCap = 'round';
  for (const r of RANGES) if (liveAt(r, TNOW) && r.pts) { c.lineWidth = (r.wd || 12) * .8; c.beginPath(); addPoly(c, r.pts, false); c.stroke(); }
  c.strokeStyle = C.river; c.lineWidth = 4; for (const r of RIVERS) if (liveAt(r, TNOW) && r.w >= 1.3) c.stroke(r.g.path);
  for (const lk of LAKES) if (liveAt(lk, TNOW)) { c.fillStyle = C.sea; c.fill(lk.g.path); c.strokeStyle = C.ink; c.lineWidth = 2; c.stroke(lk.g.path); }
}
function drawMinimap() {
  if (!mmBg || mm.offsetParent === null) return;
  mctx.setTransform(1, 0, 0, 1, 0, 0);
  mctx.drawImage(mmBg, 0, 0);
  mctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const [x0, y0] = toMap(0, 0), [x1, y1] = toMap(W, H);
  const rx = MMX + x0 * MMS, ry = MMY + y0 * MMS, rw = (x1 - x0) * MMS, rh = (y1 - y0) * MMS;
  mctx.fillStyle = 'rgba(155,42,27,.12)'; mctx.fillRect(rx, ry, rw, rh);
  mctx.strokeStyle = C.red; mctx.lineWidth = 1.5; mctx.strokeRect(rx, ry, Math.max(3, rw), Math.max(3, rh));
  const e = EVENTS[cur];
  if (e) { mctx.beginPath(); mctx.arc(MMX + e.xy[0] * MMS, MMY + e.xy[1] * MMS, 2.5, 0, Math.PI * 2); mctx.fillStyle = C.red; mctx.fill(); }
}
(() => {
  let down = false;
  const go = (ev) => {
    const r = mm.getBoundingClientRect();
    const x = ((ev.clientX - r.left) - MMX) / MMS, y = ((ev.clientY - r.top) - MMY) / MMS;
    stopAnims(); view.cx = x; view.cy = y; clampView(); needBase = true; needOver = true;
  };
  mm.addEventListener('pointerdown', (ev) => { down = true; mm.setPointerCapture(ev.pointerId); go(ev); });
  mm.addEventListener('pointermove', (ev) => { if (down) go(ev); });
  mm.addEventListener('pointerup', () => { down = false; });
})();
const scaleBar = $('#scalebar .bar'), scaleTxt = $('#scalebar span');
function updateScale() {
  const target = 110 / view.s;
  const nice = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000];
  let v = nice[0]; for (const n of nice) if (n <= target) v = n;
  scaleBar.style.width = Math.round(v * view.s) + 'px';
  scaleTxt.textContent = v + (v === 1 ? ' milla' : ' millas');
}

// ================= animaciones de la vista =================
let anim = null, zoomAnim = null, inertia = null;
function stopAnims() { anim = null; zoomAnim = null; inertia = null; }
function animateView(to, ms = 1000) {
  stopAnims();
  const from = { ...view };
  const dist = Math.hypot(to.cx - from.cx, to.cy - from.cy);
  const sMid = Math.min(from.s, to.s, Math.max(W, H) * .8 / Math.max(1, dist));
  const lift = Math.max(0, Math.log(Math.min(from.s, to.s)) - Math.log(sMid));
  anim = { from, to, t0: performance.now(), ms: ms + lift * 250, lift };
}
function stepAnims(now) {
  let moved = false;
  if (anim) {
    const k = Math.min(1, (now - anim.t0) / anim.ms), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    const { from, to, lift } = anim;
    view.cx = lerp(from.cx, to.cx, e); view.cy = lerp(from.cy, to.cy, e);
    view.s = Math.exp(lerp(Math.log(from.s), Math.log(to.s), e) - lift * Math.sin(Math.PI * e));
    if (k >= 1) anim = null;
    moved = true;
  }
  if (zoomAnim) {
    const z = zoomAnim, ls = Math.log(view.s), d = z.ls - ls;
    const nls = Math.abs(d) < .003 ? z.ls : ls + d * .24;
    view.s = clamp(Math.exp(nls), sMin(), S_MAX);
    view.cx = z.mx - (z.ax - W / 2) / view.s; view.cy = z.my - (z.ay - H / 2) / view.s;
    if (nls === z.ls) zoomAnim = null;
    moved = true;
  }
  if (inertia) {
    const dt = Math.min(40, now - inertia.last); inertia.last = now;
    view.cx -= inertia.vx * dt / view.s; view.cy -= inertia.vy * dt / view.s;
    const f = Math.pow(.92, dt / 16);
    inertia.vx *= f; inertia.vy *= f;
    if (Math.hypot(inertia.vx, inertia.vy) < .02) inertia = null;
    moved = true;
  }
  if (moved) { clampView(); needBase = true; needOver = true; }
  return moved;
}
function zoomAt(sx, sy, factor) {
  const base = zoomAnim ? zoomAnim.ls : Math.log(view.s);
  const [mx, my] = toMap(sx, sy);
  anim = null; inertia = null;
  zoomAnim = { ls: clamp(base + Math.log(factor), Math.log(sMin()), Math.log(S_MAX)), ax: sx, ay: sy, mx, my };
}
function flyTo(x, y, s, ms) {
  const o = obstruction(), sc = clamp(s, sMin(), S_MAX);
  animateView({ cx: x - ((o.left - o.right) / 2) / sc, cy: y - ((o.top - o.bottom) / 2) / sc, s: sc }, ms || 1100);
}
function obstruction() {
  const mobile = W < 760;
  const r = panel.getBoundingClientRect(), hd = $('#header').getBoundingClientRect(), wr = wrap.getBoundingClientRect();
  if (mobile) return { left: 0, right: 0, top: hd.bottom - wr.top, bottom: panel.classList.contains('collapsed') ? 60 : Math.max(0, wr.bottom - r.top) + 6 };
  return { left: 0, right: r.width + 28, top: Math.min(hd.bottom - wr.top, 160), bottom: 0 };
}
function fitBox(bb, pad, minW) {
  const o = obstruction();
  const availW = Math.max(160, W - o.left - o.right - 60), availH = Math.max(120, H - o.top - o.bottom - 50);
  const upp = Math.max((bb.x1 - bb.x0) * pad / availW, (bb.y1 - bb.y0) * pad / availH, (minW || 200) / availW);
  const s = clamp(1 / upp, sMin(), 8);
  const cx = (bb.x0 + bb.x1) / 2 - ((o.left - o.right) / 2) / s;
  const cy = (bb.y0 + bb.y1) / 2 - ((o.top - o.bottom) / 2) / s;
  animateView({ cx, cy, s }, 1100);
}
function focusEvent(i) {
  if (!follow) return;
  const e = EVENTS[i];
  const pts = (e.pxy || []).concat([e.xy]).map((p) => [clamp(p[0], 20, 2380), clamp(p[1], 20, 1480)]);
  fitBox(bbox(pts), 1.15, Math.max(260, (e.w || 900) * .85));
  focused = i;
}

// ================= navegación temporal =================
let posAnim = null, snapTimer = null;
function animatePos(target, ms, done) {
  if (posAnim) cancelAnimationFrame(posAnim);
  const from = pos, t0 = performance.now();
  const step = (now) => {
    const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
    setPos(from + (target - from) * e);
    if (k < 1) posAnim = requestAnimationFrame(step); else { posAnim = null; done && done(); }
  };
  posAnim = requestAnimationFrame(step);
}
function goTo(i, user, after) {
  i = Math.max(0, Math.min(N - 1, i));
  if (user) stopPlay();
  const dist = Math.abs(XS[i] - pos);
  animatePos(XS[i], Math.min(1400, 350 + dist * .25), () => { if (after) after(); else focusEvent(i); });
}
function scheduleSnap() {
  clearTimeout(snapTimer);
  snapTimer = setTimeout(() => { const i = nearestIdx(pos); animatePos(XS[i], 260, () => { if (i !== focused) focusEvent(i); }); }, 220);
}
viewport.addEventListener('wheel', (ev) => {
  ev.preventDefault();
  stopPlay();
  if (posAnim) { cancelAnimationFrame(posAnim); posAnim = null; }
  const unit = ev.deltaMode === 1 ? 30 : 1;
  const d = (Math.abs(ev.deltaX) > Math.abs(ev.deltaY) ? ev.deltaX : ev.deltaY) * unit;
  setPos(pos + d * .9);
  scheduleSnap();
}, { passive: false });
(() => {
  let dragging = false, sx = 0, sp = 0, moved = false;
  viewport.addEventListener('pointerdown', (ev) => {
    if (ev.button !== 0) return;
    dragging = true; moved = false; sx = ev.clientX; sp = pos; stopPlay();
    if (posAnim) { cancelAnimationFrame(posAnim); posAnim = null; }
    clearTimeout(snapTimer);
  });
  window.addEventListener('pointermove', (ev) => {
    if (!dragging) return;
    const dx = ev.clientX - sx;
    if (Math.abs(dx) > 4 && !moved) { moved = true; viewport.setPointerCapture(ev.pointerId); viewport.classList.add('dragging'); }
    if (moved) setPos(sp - dx);
  });
  window.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false; viewport.classList.remove('dragging');
    if (moved) scheduleSnap();
  });
  viewport.addEventListener('click', (ev) => { if (moved) { ev.stopPropagation(); ev.preventDefault(); moved = false; } }, true);
})();

// ================= interacción con el mapa =================
const tip = $('#tip');
function hitTest(sx, sy) {
  for (let k = tokenHits.length - 1; k >= 0; k--) { const h = tokenHits[k]; if (Math.hypot(h.x - sx, h.y - sy) <= h.r) return h.grupo ? { type: 'grupo', g: h.grupo, x: h.x, y: h.y } : { type: 'char', id: h.id, x: h.x, y: h.y }; }
  for (const h of markHits) if (Math.hypot(h.x - sx, h.y - sy) <= 9) return { type: 'ev', i: h.i, x: h.x, y: h.y };
  for (const h of placedPlaces) {
    if (Math.hypot(h.x - sx, h.y - sy) <= h.r + 2 || [h.box, h.box2].some((b) => b && sx >= b.x0 && sx <= b.x1 && sy >= b.y0 && sy <= b.y1)) return { type: 'place', id: h.p.id, x: h.x, y: h.y };
  }
  return null;
}
function setHover(h) {
  const hp = h && h.type === 'place' ? h.id : null, ht = h && h.type === 'char' ? h.id : null, hm = h && h.type === 'ev' ? h.i : -1;
  if (hp !== hoverPlace) { hoverPlace = hp; needBase = true; }
  if (ht !== hoverTok || hm !== hoverMark) { hoverTok = ht; hoverMark = hm; needOver = true; }
  overC.classList.toggle('hand', !!h);
  if (!h) { tip.hidden = true; return; }
  let html = '';
  if (h.type === 'char') { const c = CHAR[h.id]; html = `<b>${esc(c.n)}</b><small>${esc(c.alias || RAZAS[c.raza].n)}</small>`; }
  else if (h.type === 'grupo') html = `<b>${h.g.length} más aquí</b><small>${esc(h.g.slice(0, 8).join(', '))}${h.g.length > 8 ? '…' : ''}</small>`;
  else if (h.type === 'ev') { const e = EVENTS[h.i]; html = `<b>${esc(e.title)}</b><small>${esc(e.d)}</small>`; }
  else { const p = PLACE[h.id], st = placeState(p, TNOW); html = `<b>${esc(placeName(p, TNOW))}</b><small>${esc(KIND[p.k] || '')}${st === 2 ? ' · en ruinas' : ''}</small>`; }
  tip.innerHTML = html; tip.hidden = false;
  tip.style.left = h.x + 'px'; tip.style.top = (h.y - (h.type === 'char' ? 8 : 4)) + 'px';
}
function onClickMap(sx, sy) {
  const h = hitTest(sx, sy);
  if (!h) return;
  tip.hidden = true;
  if (h.type === 'grupo') { zoomAt(h.x, h.y, 2.6); needBase = true; } else if (h.type === 'char') openChar(h.id, false);
  else if (h.type === 'ev') { goTo(h.i, true); showTab('event'); }
  else openPlace(h.id, false);
}
(() => {
  const pts = new Map();
  let start = null, moved = false, lastMoves = [], downAt = 0;
  const rect = () => overC.getBoundingClientRect();
  overC.addEventListener('wheel', (ev) => {
    ev.preventDefault();
    const r = rect(), unit = ev.deltaMode === 1 ? 30 : ev.deltaMode === 2 ? 300 : 1;
    let dy = ev.deltaY * unit;
    if (ev.ctrlKey) dy *= 3;
    zoomAt(ev.clientX - r.left, ev.clientY - r.top, Math.exp(-clamp(dy, -300, 300) * .0022));
  }, { passive: false });
  overC.addEventListener('pointerdown', (ev) => {
    const r = rect();
    pts.set(ev.pointerId, [ev.clientX - r.left, ev.clientY - r.top]);
    stopAnims();
    start = { view: { ...view }, pts: new Map(pts) };
    moved = pts.size > 1; lastMoves = []; downAt = performance.now();
    interacting = true;
    overC.classList.add('grabbing');
  });
  overC.addEventListener('pointermove', (ev) => {
    const r = rect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
    if (!pts.has(ev.pointerId)) { if (ev.pointerType === 'mouse') setHover(hitTest(x, y)); return; }
    pts.set(ev.pointerId, [x, y]);
    if (pts.size === 1 && start.pts.size === 1) {
      const [x0, y0] = start.pts.get(ev.pointerId) || [x, y];
      if (!moved && Math.hypot(x - x0, y - y0) > 4) { moved = true; overC.setPointerCapture(ev.pointerId); tip.hidden = true; }
      if (moved) {
        view.cx = start.view.cx - (x - x0) / start.view.s;
        view.cy = start.view.cy - (y - y0) / start.view.s;
        clampView(); needBase = true; needOver = true;
        lastMoves.push([performance.now(), x, y]); if (lastMoves.length > 6) lastMoves.shift();
      }
    } else if (pts.size === 2 && start.pts.size === 2) {
      moved = true;
      const ids = [...pts.keys()];
      const a0 = start.pts.get(ids[0]), b0 = start.pts.get(ids[1]), a1 = pts.get(ids[0]), b1 = pts.get(ids[1]);
      if (!a0 || !b0) return;
      const d0 = Math.hypot(a0[0] - b0[0], a0[1] - b0[1]), d1 = Math.hypot(a1[0] - b1[0], a1[1] - b1[1]);
      const m0 = [(a0[0] + b0[0]) / 2, (a0[1] + b0[1]) / 2], m1 = [(a1[0] + b1[0]) / 2, (a1[1] + b1[1]) / 2];
      const s = clamp(start.view.s * d1 / Math.max(10, d0), sMin(), S_MAX);
      const mx = start.view.cx + (m0[0] - W / 2) / start.view.s, my = start.view.cy + (m0[1] - H / 2) / start.view.s;
      view.s = s; view.cx = mx - (m1[0] - W / 2) / s; view.cy = my - (m1[1] - H / 2) / s;
      clampView(); needBase = true; needOver = true;
    }
  });
  const end = (ev) => {
    const r = rect();
    const wasMoved = moved, single = start && start.pts.size === 1;
    pts.delete(ev.pointerId);
    start = { view: { ...view }, pts: new Map(pts) };
    if (!pts.size) {
      overC.classList.remove('grabbing');
      interacting = false; needBase = true;
      if (!wasMoved && single && ev.type === 'pointerup' && performance.now() - downAt < 600) onClickMap(ev.clientX - r.left, ev.clientY - r.top);
      if (wasMoved && single && lastMoves.length >= 2) {
        const a = lastMoves[0], b = lastMoves[lastMoves.length - 1], dt = b[0] - a[0];
        if (dt > 0 && performance.now() - b[0] < 80) { inertia = { vx: (b[1] - a[1]) / dt, vy: (b[2] - a[2]) / dt, last: performance.now() }; if (Math.hypot(inertia.vx, inertia.vy) < .15) inertia = null; }
      }
    }
  };
  overC.addEventListener('pointerup', end); overC.addEventListener('pointercancel', end);
  overC.addEventListener('pointerleave', () => { if (!pts.size) setHover(null); });
  overC.addEventListener('dblclick', (ev) => { const r = rect(); zoomAt(ev.clientX - r.left, ev.clientY - r.top, ev.shiftKey ? .5 : 2.2); });
})();
$('#zoom-in').onclick = () => zoomAt(W / 2, H / 2, 1.8);
$('#zoom-out').onclick = () => zoomAt(W / 2, H / 2, 1 / 1.8);
$('#zoom-all').onclick = () => fitBox({ x0: 100, y0: 40, x1: 2380, y1: 1460 }, 1, 200);
const followBtn = $('#follow');
followBtn.onclick = () => {
  follow = !follow; followBtn.classList.toggle('on', follow);
  followBtn.setAttribute('aria-pressed', follow);
  if (follow) focusEvent(cur);
};
const layersBox = $('#layers'), layersBtn = $('#layers-btn');
layersBtn.onclick = () => { layersBox.hidden = !layersBox.hidden; layersBtn.setAttribute('aria-expanded', !layersBox.hidden); };
layersBox.addEventListener('change', (ev) => {
  const k = ev.target.dataset.layer; if (!k) return;
  LAYERS[k] = ev.target.checked;
  SIG = signature(TNOW); needBase = true; needOver = true;
});
document.addEventListener('pointerdown', (ev) => { if (!layersBox.hidden && !ev.target.closest('#layers, #layers-btn')) { layersBox.hidden = true; layersBtn.setAttribute('aria-expanded', 'false'); } });

$('#prev').onclick = () => goTo(cur - 1, true);
$('#next').onclick = () => goTo(cur + 1, true);
document.querySelectorAll('.age-btn').forEach((b) => b.addEventListener('click', () => goTo(EVENTS.findIndex((e) => e.age === +b.dataset.age), true)));
let playTimer = null;
const playBtn = $('#play');
function stopPlay() { if (playTimer) { clearInterval(playTimer); playTimer = null; playBtn.classList.remove('on'); playBtn.textContent = '▶'; playBtn.title = 'Reproducir la crónica'; } }
playBtn.onclick = () => {
  if (playTimer) return stopPlay();
  playBtn.classList.add('on'); playBtn.textContent = '❚❚'; playBtn.title = 'Pausar';
  if (cur >= N - 1) goTo(0); else goTo(cur + 1);
  playTimer = setInterval(() => { if (cur >= N - 1) stopPlay(); else goTo(cur + 1); }, 7000);
};
const about = $('#about');
window.addEventListener('keydown', (ev) => {
  if (ev.target.closest && ev.target.closest('input,textarea')) return;
  if (ev.key === 'ArrowRight' || ev.key === 'PageDown') { ev.preventDefault(); goTo(cur + 1, true); }
  else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { ev.preventDefault(); goTo(cur - 1, true); }
  else if (ev.key === 'Home') goTo(0, true);
  else if (ev.key === 'End') goTo(N - 1, true);
  else if (ev.key === ' ') { ev.preventDefault(); playBtn.click(); }
  else if (ev.key === '+' || ev.key === '=') zoomAt(W / 2, H / 2, 1.6);
  else if (ev.key === '-' || ev.key === '_') zoomAt(W / 2, H / 2, 1 / 1.6);
  else if (ev.key === '/') { ev.preventDefault(); $('#q').focus(); }
  else if (ev.key === 'Escape' && about.open) about.close();
});
$('#about-btn').onclick = () => about.showModal();
about.addEventListener('click', (ev) => { if (ev.target === about || ev.target.closest('.close')) about.close(); });

// ================= buscador =================
const SEARCH = [];
PLACES.forEach((p) => SEARCH.push({ type: 'place', id: p.id, names: allNames(p), kind: 'Lugar', sub: KIND[p.k] }));
CHARACTERS.forEach((c) => SEARCH.push({ type: 'char', id: c.id, names: [c.n].concat((c.alias || '').split(/,\s*/).filter(Boolean)), kind: 'Personaje', sub: RAZAS[c.raza].n }));
const seenL = new Set();
LABELS.forEach((l) => { const n = l.n.replace(/[←→]/g, '').trim(); if (seenL.has(n) || /^(Hacia|Al Oeste|El Camino)/.test(n)) return; seenL.add(n); SEARCH.push({ type: 'label', lb: l, names: [n], kind: l.k === 's' ? 'Aguas' : l.k === 'm' ? 'Paraje' : 'Región', sub: '' }); });
EVENTS.forEach((e) => SEARCH.push({ type: 'ev', i: e.i, names: [e.title], kind: 'Suceso', sub: e.d.replace(/ · .*/, '') }));
SEARCH.forEach((s) => { s.keys = s.names.map(norm); });
const q = $('#q'), qres = $('#qres');
let results = [], qsel = 0;
function runSearch() {
  const v = norm(q.value.trim());
  if (!v) { qres.hidden = true; results = []; return; }
  const toks = v.split(/\s+/);
  const scored = [];
  for (const s of SEARCH) {
    let best = -1;
    s.keys.forEach((k, ki) => {
      if (!toks.every((tk) => k.includes(tk))) return;
      let sc = k.startsWith(v) ? 100 : k.split(/[\s(,-]+/).some((w) => w.startsWith(toks[0])) ? 70 : 40;
      sc -= ki * 3 + k.length * .05;
      if (sc > best) best = sc;
    });
    if (best >= 0) scored.push({ s, sc: best + (s.type === 'ev' ? -15 : s.type === 'label' ? -5 : 0) });
  }
  scored.sort((a, b) => b.sc - a.sc);
  results = scored.slice(0, 14).map((x) => x.s);
  qsel = 0;
  qres.innerHTML = results.length ? results.map((r, i) => `<li data-i="${i}" class="${i === qsel ? 'sel' : ''}"><span class="k">${r.kind}</span><span>${esc(r.names[0])}</span><span class="s">${esc(r.sub || '')}</span></li>`).join('') : '<li class="empty">Nada encontrado en los anales…</li>';
  qres.hidden = false;
}
function pick(r) {
  if (!r) return;
  qres.hidden = true; q.blur();
  if (r.type === 'place') openPlace(r.id, true);
  else if (r.type === 'char') openChar(r.id, true);
  else if (r.type === 'ev') { goTo(r.i, true); showTab('event'); }
  else flyTo(r.lb.x, r.lb.y, Math.max(T[r.lb.t] * 1.3, r.lb.k === 'R' ? .7 : 1.1));
}
q.addEventListener('input', runSearch);
q.addEventListener('focus', () => { if (q.value) runSearch(); });
q.addEventListener('keydown', (ev) => {
  if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
    ev.preventDefault();
    if (!results.length) return;
    qsel = (qsel + (ev.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length;
    qres.querySelectorAll('li').forEach((li, i) => li.classList.toggle('sel', i === qsel));
    const sel = qres.querySelector('li.sel'); if (sel) sel.scrollIntoView({ block: 'nearest' });
  } else if (ev.key === 'Enter') { ev.preventDefault(); pick(results[qsel]); }
  else if (ev.key === 'Escape') { qres.hidden = true; q.blur(); }
});
qres.addEventListener('pointerdown', (ev) => { const li = ev.target.closest('li[data-i]'); if (li) { ev.preventDefault(); pick(results[+li.dataset.i]); } });
document.addEventListener('pointerdown', (ev) => { if (!ev.target.closest('#search')) qres.hidden = true; });

// ================= dirección (URL) =================
let hashTimer = null;
function writeHash() {
  clearTimeout(hashTimer);
  hashTimer = setTimeout(() => {
    let h = '#e=' + cur;
    if (selChar && detailKind === 'char') h += '&c=' + selChar;
    else if (selPlace && detailKind === 'place') h += '&p=' + selPlace;
    if (location.hash !== h) history.replaceState(null, '', h);
  }, 300);
}
function readHash() {
  const out = {};
  location.hash.replace(/^#/, '').split('&').forEach((kv) => { const [k, v] = kv.split('='); if (k) out[k] = decodeURIComponent(v || ''); });
  return out;
}

// ================= bucle principal =================
let lastNow = performance.now(), lastOver = 0, lastList = 0;
function frame(now) {
  frameDt = Math.min(80, now - lastNow); lastNow = now;
  stepAnims(now);
  if (needBase) drawBase();
  if (needOver || now - lastOver > 33) { drawOver(now); lastOver = now; }
  if (charListDirty && now - lastList > 400) { lastList = now; renderCharList(); }
  requestAnimationFrame(frame);
}
window.addEventListener('resize', () => { resize(); renderTimeline(); });

// ================= inicio =================
async function start() {
  if (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) document.documentElement.classList.add("in-app");
  resize();
  const h = readHash();
  const startIdx = h.e !== undefined && h.e !== '' && !isNaN(+h.e) ? clamp(+h.e, 0, N - 1) : 0;
  try {
    await Promise.race([
      Promise.all(['16px Uncial', '16px Fell', 'italic 16px Fell', '16px FellSC'].map((f) => document.fonts.load(f))),
      new Promise((r) => setTimeout(r, 2500)),
    ]);
  } catch (err) { /* se usan las fuentes de reserva */ }
  wcache.clear();
  TNOW = NaN;
  setPos(XS[startIdx]);
  view.s = sMin() * 1.05; view.cx = 1240; view.cy = 760; clampView();
  if (h.c && CHAR[h.c]) openChar(h.c, false);
  else if (h.p && PLACE[h.p]) openPlace(h.p, false);
  requestAnimationFrame(frame);
  setTimeout(() => {
    $('#loading').classList.add('done');
    if (h.c && CHAR[h.c]) centerChar(CHAR[h.c]);
    else if (h.p && PLACE[h.p]) flyTo(PLACE[h.p].x, PLACE[h.p].y, 2.5);
    else focusEvent(cur);
  }, 350);
  document.fonts.ready.then(() => { wcache.clear(); needBase = true; });
}
ILL.setEnv({ placeState, landsAt, isLand, pointInPoly, liveAt, SHIRE: SHIRE_POLY, BUCK: BUCK_POLY });
start();
window.__tm = { view, get t() { return TNOW; }, get cur() { return cur; }, goTo, flyTo, renderTile, getRelief, RELIEF, openChar, openPlace, tiles, get sig() { return SIG; }, get busy() { return needBase; }, paintRelief, setView(cx, cy, s) { stopAnims(); view.cx = cx; view.cy = cy; view.s = s; clampView(); needBase = true; needOver = true; } };
})();
