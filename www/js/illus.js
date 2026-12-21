/* Ilustraciones (retratos a lápiz y acuarela; lugares a plumilla), generadas en un lienzo: retratos de personajes, objetos y vistas de lugares. */
const ILL = (() => {
  let E = {};
  const W = 360, H = 200, INK = '#2a1f14', PAPER = '#f3e8c8';
  let ctx, rnd;
  const R = () => rnd();
  const P = (f) => { ctx.beginPath(); f(); };
  const fillStroke = (fill, lw = 1.2) => { if (fill) { ctx.fillStyle = fill; ctx.fill(); } ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke(); };
  function seed(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } let a = h >>> 0; rnd = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // ---------- fondo y marco ----------
  function paper(tint) {
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
    if (tint) { ctx.fillStyle = tint; ctx.fillRect(0, 0, W, H); }
  }
  function frame() {
    const g = ctx.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, W * .62);
    g.addColorStop(0, 'rgba(90,60,30,0)'); g.addColorStop(1, 'rgba(90,60,30,.28)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.strokeRect(4, 4, W - 8, H - 8);
    ctx.lineWidth = .6; ctx.strokeRect(8, 8, W - 16, H - 16);
    for (const [x, y] of [[8, 8], [W - 8, 8], [8, H - 8], [W - 8, H - 8]]) { P(() => { ctx.moveTo(x - 3, y); ctx.lineTo(x, y - 3); ctx.lineTo(x + 3, y); ctx.lineTo(x, y + 3); ctx.closePath(); }); ctx.fillStyle = '#9b2a1b'; ctx.fill(); }
  }
  function sky(kind, horizon) {
    const cols = { day: ['#dfe6e0', '#f3e8c8'], dusk: ['#e9c79a', '#f3e2c0'], night: ['#3a4560', '#7b7f8c'], dark: ['#5a2a1a', '#a8643a'], gold: ['#f1dca0', '#f6ecd0'], sea: ['#d6e0dc', '#f3e8c8'] }[kind] || ['#e6e6d6', '#f3e8c8'];
    const g = ctx.createLinearGradient(0, 0, 0, horizon); g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, horizon);
    ctx.strokeStyle = kind === 'night' ? 'rgba(255,255,255,.12)' : 'rgba(42,31,20,.13)'; ctx.lineWidth = .6;
    P(() => { for (let y = 12; y < horizon * .65; y += 3.2) { const x0 = 10 + R() * 40, x1 = W - 10 - R() * 40; ctx.moveTo(x0, y); ctx.lineTo(x1, y); } }); ctx.stroke();
    if (kind === 'night' || kind === 'dark') {
      ctx.fillStyle = kind === 'night' ? 'rgba(255,255,240,.85)' : 'rgba(255,200,150,.35)';
      for (let i = 0; i < 40; i++) { const x = 12 + R() * (W - 24), y = 12 + R() * horizon * .7, r = R() * 1.1 + .3; P(() => ctx.arc(x, y, r, 0, Math.PI * 2)); ctx.fill(); }
    } else if (kind !== 'dark') clouds(horizon);
  }
  function clouds(horizon) {
    for (let i = 0; i < 3; i++) {
      const x = 30 + R() * (W - 60), y = 22 + R() * horizon * .35, w = 30 + R() * 40;
      P(() => { ctx.moveTo(x - w, y); for (let k = 0; k < 4; k++) { const cx = x - w + (k + .5) * w / 2; ctx.quadraticCurveTo(cx - w / 8, y - 8 - R() * 6, cx + w / 4, y); } });
      ctx.fillStyle = 'rgba(250,246,234,.75)'; ctx.fill(); ctx.strokeStyle = 'rgba(42,31,20,.35)'; ctx.lineWidth = .7; ctx.stroke();
    }
  }
  function sun(x, y, r, col) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3); g.addColorStop(0, col || 'rgba(255,230,150,.9)'); g.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = g; P(() => ctx.arc(x, y, r * 3, 0, Math.PI * 2)); ctx.fill();
    P(() => ctx.arc(x, y, r, 0, Math.PI * 2)); fillStroke('#fbefc0', .8);
  }
  function ground(y, col) {
    ctx.fillStyle = col || '#e6d7ae'; ctx.fillRect(0, y, W, H - y);
    ctx.strokeStyle = 'rgba(42,31,20,.3)'; ctx.lineWidth = .6;
    P(() => { for (let i = 0; i < 70; i++) { const x = R() * W, yy = y + 4 + R() * (H - y - 6), w = 3 + R() * 6; ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); } }); ctx.stroke();
    P(() => { ctx.moveTo(0, y); ctx.lineTo(W, y); }); ctx.strokeStyle = INK; ctx.lineWidth = .8; ctx.stroke();
  }
  function hatch(x0, y0, x1, y1, step, ang, alpha) {
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
    ctx.strokeStyle = `rgba(42,31,20,${alpha || .25})`; ctx.lineWidth = .6; ctx.beginPath();
    const d = (y1 - y0) * Math.tan(ang || .8);
    for (let x = x0 - d; x < x1 + d; x += step) { ctx.moveTo(x, y1); ctx.lineTo(x + d, y0); }
    ctx.stroke(); ctx.restore();
  }
  // ---------- elementos del paisaje ----------
  function mountain(x, base, w, h, opts = {}) {
    const px = x + (R() - .5) * w * .2;
    P(() => { ctx.moveTo(x - w, base); ctx.quadraticCurveTo(x - w * .45, base - h * .5, px, base - h); ctx.quadraticCurveTo(x + w * .5, base - h * .5, x + w, base); ctx.closePath(); });
    fillStroke(opts.fill || (opts.dark ? '#5a4a3a' : '#efe3c2'), opts.lw || 1.1);
    ctx.save(); ctx.clip();
    P(() => { ctx.moveTo(px, base - h); ctx.quadraticCurveTo(x + w * .5, base - h * .5, x + w, base); ctx.lineTo(x + w * .1, base); ctx.quadraticCurveTo(px + w * .15, base - h * .45, px, base - h); });
    ctx.fillStyle = opts.dark ? 'rgba(0,0,0,.3)' : 'rgba(60,42,22,.16)'; ctx.fill();
    ctx.strokeStyle = 'rgba(42,31,20,.5)'; ctx.lineWidth = .6;
    P(() => { for (let i = 1; i < 9; i++) { const f = i / 10, sx = px + (x + w - px) * f, sy = base - h + h * f; ctx.moveTo(sx, sy); ctx.lineTo(sx - w * .25, Math.min(base, sy + h * .35)); } }); ctx.stroke();
    if (opts.snow) {
      P(() => { ctx.moveTo(px, base - h); ctx.lineTo(px - w * .3, base - h * .62); for (let k = 1; k < 5; k++) ctx.lineTo(px - w * .3 + k * w * .14, base - h * (k % 2 ? .55 : .68)); ctx.lineTo(px + w * .32, base - h * .64); ctx.closePath(); });
      fillStroke('#fffcf3', .6);
    }
    ctx.restore();
    P(() => { ctx.moveTo(x - w, base); ctx.quadraticCurveTo(x - w * .45, base - h * .5, px, base - h); ctx.quadraticCurveTo(x + w * .5, base - h * .5, x + w, base); }); ctx.strokeStyle = INK; ctx.lineWidth = opts.lw || 1.1; ctx.stroke();
    return px;
  }
  function range(base, n, hmin, hmax, opts = {}) {
    const x0 = opts.x0 ?? -20, x1 = opts.x1 ?? W + 20, step = (x1 - x0) / n;
    const list = [];
    for (let i = 0; i < n; i++) list.push([x0 + (i + .5) * step + (R() - .5) * step * .4, hmin + R() * (hmax - hmin)]);
    list.sort((a, b) => a[1] - b[1]);
    for (const [x, h] of list) mountain(x, base, step * .85 + h * .2, h, opts);
  }
  function hills(base, n, h, col) {
    for (let i = 0; i < n; i++) {
      const x = (i + .5) * W / n + (R() - .5) * 30, w = W / n * .9, hh = h * (.6 + R() * .5);
      P(() => { ctx.moveTo(x - w, base); ctx.quadraticCurveTo(x, base - hh * 2, x + w, base); }); fillStroke(col || '#e9dcb4', .9);
      ctx.strokeStyle = 'rgba(42,31,20,.3)'; ctx.lineWidth = .5; P(() => { for (let k = 0; k < 5; k++) { const xx = x + w * .2 + k * 5; ctx.moveTo(xx, base - hh * .7 + k * 2); ctx.lineTo(xx + 4, base - 2); } }); ctx.stroke();
    }
  }
  function tree(x, y, s, kind) {
    if (kind === 'pine') {
      P(() => { ctx.moveTo(x, y - s * 3); ctx.lineTo(x - s, y - s * .5); ctx.lineTo(x + s, y - s * .5); ctx.closePath(); }); fillStroke('#7d8f55', .7);
      P(() => { ctx.moveTo(x, y - s * .5); ctx.lineTo(x, y); }); ctx.stroke();
    } else if (kind === 'mallorn') {
      P(() => { ctx.moveTo(x - s * .25, y); ctx.lineTo(x - s * .12, y - s * 3); ctx.lineTo(x + s * .12, y - s * 3); ctx.lineTo(x + s * .25, y); ctx.closePath(); }); fillStroke('#e8e2d0', .7);
      for (let k = 0; k < 3; k++) { P(() => ctx.ellipse(x + (k - 1) * s * .6, y - s * 3.3 - (k % 2) * s * .5, s * .9, s * .6, 0, 0, Math.PI * 2)); fillStroke('#e3c252', .7); }
    } else if (kind === 'dead') {
      P(() => { ctx.moveTo(x, y); ctx.lineTo(x, y - s * 2.2); ctx.moveTo(x, y - s * 1.4); ctx.lineTo(x - s * .7, y - s * 2.2); ctx.moveTo(x, y - s * 1.7); ctx.lineTo(x + s * .6, y - s * 2.5); }); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke();
    } else {
      P(() => { ctx.moveTo(x, y); ctx.lineTo(x, y - s * 1.1); }); ctx.strokeStyle = INK; ctx.lineWidth = .9; ctx.stroke();
      P(() => { ctx.moveTo(x - s, y - s); ctx.bezierCurveTo(x - s * 1.1, y - s * 3, x + s * 1.1, y - s * 3, x + s, y - s); ctx.closePath(); }); fillStroke(kind === 'gold' ? '#e3c252' : '#9aa865', .7);
    }
  }
  function forest(y, n, s, kind, x0 = 0, x1 = W) { for (let i = 0; i < n; i++) tree(x0 + R() * (x1 - x0), y + R() * 6, s * (.8 + R() * .4), kind); }
  function sea(y, col) {
    ctx.fillStyle = col || '#c9d6d0'; ctx.fillRect(0, y, W, H - y);
    ctx.strokeStyle = 'rgba(42,31,20,.45)'; ctx.lineWidth = .7;
    P(() => { for (let i = 0; i < 40; i++) { const x = R() * W, yy = y + 4 + R() * (H - y - 6), w = 3 + R() * 4; ctx.moveTo(x - w, yy); ctx.quadraticCurveTo(x - w / 2, yy - 2, x, yy); ctx.quadraticCurveTo(x + w / 2, yy + 2, x + w, yy); } }); ctx.stroke();
    P(() => { ctx.moveTo(0, y); ctx.lineTo(W, y); }); ctx.strokeStyle = INK; ctx.lineWidth = .8; ctx.stroke();
  }
  function ship(x, y, s, white) {
    P(() => { ctx.moveTo(x - s * 1.6, y - s * .3); ctx.quadraticCurveTo(x, y + s * .7, x + s * 1.6, y - s * .3); ctx.closePath(); }); fillStroke(white ? '#f4f0e4' : '#8a5f3a', .8);
    if (white) { P(() => { ctx.moveTo(x + s * 1.6, y - s * .3); ctx.quadraticCurveTo(x + s * 2.1, y - s * .9, x + s * 1.9, y - s * 1.3); }); ctx.stroke(); }
    P(() => { ctx.moveTo(x, y - s * .2); ctx.lineTo(x, y - s * 2.8); }); ctx.stroke();
    P(() => { ctx.moveTo(x + s * .1, y - s * 2.7); ctx.quadraticCurveTo(x + s * 1.4, y - s * 1.6, x + s * .1, y - s * .6); ctx.closePath(); }); fillStroke('#fbf6e6', .7);
    P(() => { ctx.moveTo(x - s * .1, y - s * 2.4); ctx.quadraticCurveTo(x - s * 1, y - s * 1.6, x - s * .1, y - s * .9); ctx.closePath(); }); fillStroke('#fbf6e6', .7);
  }
  function house(x, y, w, h, roof, opts = {}) {
    P(() => ctx.rect(x - w / 2, y - h, w, h)); fillStroke(opts.wall || '#efe3c2', .8);
    P(() => { ctx.moveTo(x - w / 2 - 2, y - h); ctx.lineTo(x, y - h - w * .55); ctx.lineTo(x + w / 2 + 2, y - h); ctx.closePath(); }); fillStroke(roof || '#a5432a', .8);
    P(() => ctx.rect(x - w * .12, y - h * .55, w * .24, h * .55)); fillStroke('#5a4630', .6);
  }
  function towerB(x, y, w, h, opts = {}) {
    P(() => { ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w * .42, y - h); ctx.lineTo(x + w * .42, y - h); ctx.lineTo(x + w / 2, y); ctx.closePath(); }); fillStroke(opts.fill || '#f4ecd6', .9);
    hatch(x + w * .1, y - h, x + w / 2, y, 2.5, .3, .25);
    if (opts.cren !== false) { P(() => { for (let k = 0; k < 4; k++) ctx.rect(x - w * .48 + k * w * .28, y - h - 3, w * .16, 3); }); fillStroke(opts.fill || '#f4ecd6', .7); }
    if (opts.roof) { P(() => { ctx.moveTo(x - w * .55, y - h); ctx.lineTo(x, y - h - w * 1.3); ctx.lineTo(x + w * .55, y - h); ctx.closePath(); }); fillStroke(opts.roof, .8); }
    ctx.fillStyle = opts.win || INK; for (let k = 1; k < h / 14; k++) { P(() => ctx.rect(x - 1, y - h + k * 14, 2, 4)); ctx.fill(); }
  }
  function wall(x0, x1, y, h, fill) {
    P(() => ctx.rect(x0, y - h, x1 - x0, h)); fillStroke(fill || '#efe3c2', .9);
    P(() => { for (let x = x0; x < x1 - 3; x += 6) ctx.rect(x, y - h - 3, 3.5, 3); }); fillStroke(fill || '#efe3c2', .6);
    ctx.strokeStyle = 'rgba(42,31,20,.25)'; ctx.lineWidth = .5; P(() => { for (let yy = y - h + 4; yy < y; yy += 4) { ctx.moveTo(x0, yy); ctx.lineTo(x1, yy); } }); ctx.stroke();
  }
  function glow(x, y, r, col) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); ctx.fillStyle = g; P(() => ctx.arc(x, y, r, 0, Math.PI * 2)); ctx.fill(); }
  function smoke(x, y, h, col) {
    for (let i = 0; i < 9; i++) { const yy = y - i * h / 9, xx = x + Math.sin(i * .9) * 8 + i * 2.5, r = 6 + i * 2.2; P(() => ctx.arc(xx, yy, r, 0, Math.PI * 2)); ctx.fillStyle = col || 'rgba(60,45,35,.35)'; ctx.fill(); }
  }
  function smialScene(x, y, s) {
    P(() => { ctx.moveTo(x - s * 4, y); ctx.quadraticCurveTo(x, y - s * 3.4, x + s * 4, y); }); fillStroke('#a9be78', 1);
    P(() => ctx.arc(x, y - s * .05, s * .9, Math.PI, 0)); fillStroke('#2f6b3a', 1);
    P(() => ctx.arc(x, y - s * .5, s * .1, 0, Math.PI * 2)); ctx.fillStyle = '#e2b62f'; ctx.fill();
    for (const dx of [-2, 2]) { P(() => ctx.arc(x + dx * s, y - s * .6, s * .35, 0, Math.PI * 2)); fillStroke('#f6eed6', .8); P(() => { ctx.moveTo(x + dx * s - s * .35, y - s * .6); ctx.lineTo(x + dx * s + s * .35, y - s * .6); ctx.moveTo(x + dx * s, y - s * .95); ctx.lineTo(x + dx * s, y - s * .25); }); ctx.stroke(); }
    P(() => { ctx.moveTo(x - s * .9, y + 1); ctx.lineTo(x - s * 1.6, y + s * 1.5); ctx.moveTo(x + s * .9, y + 1); ctx.lineTo(x + s * 1.6, y + s * 1.5); }); ctx.strokeStyle = 'rgba(42,31,20,.5)'; ctx.lineWidth = .7; ctx.stroke();
    for (let i = 0; i < 9; i++) { P(() => ctx.arc(x - s * 3.4 + i * s * .85, y - s * .15, s * .28, 0, Math.PI * 2)); ctx.fillStyle = ['#c0392b', '#e2b62f', '#d98cb3', '#f6eed6'][i % 4]; ctx.fill(); }
  }
  function figure(x, y, s, col) {
    P(() => ctx.arc(x, y - s * 2.6, s * .45, 0, Math.PI * 2)); fillStroke(col || INK, .5);
    P(() => { ctx.moveTo(x - s * .7, y); ctx.lineTo(x - s * .45, y - s * 2.2); ctx.lineTo(x + s * .45, y - s * 2.2); ctx.lineTo(x + s * .7, y); ctx.closePath(); }); fillStroke(col || INK, .5);
  }
  function statue(x, y, s, dir) {
    P(() => ctx.rect(x - s * 1.2, y - s * .8, s * 2.4, s * .8)); fillStroke('#d8ccae', .8);
    P(() => { ctx.moveTo(x - s * .8, y - s * .8); ctx.lineTo(x - s * .55, y - s * 5); ctx.lineTo(x + s * .55, y - s * 5); ctx.lineTo(x + s * .8, y - s * .8); ctx.closePath(); }); fillStroke('#e8dfc8', .9);
    hatch(x, y - s * 5, x + s * .8, y - s * .8, 2, .2, .3);
    P(() => ctx.arc(x, y - s * 5.5, s * .55, 0, Math.PI * 2)); fillStroke('#e8dfc8', .9);
    P(() => { ctx.moveTo(x - s * .7, y - s * 5.9); ctx.lineTo(x, y - s * 6.6); ctx.lineTo(x + s * .7, y - s * 5.9); }); ctx.stroke();
    P(() => { ctx.moveTo(x + dir * s * .5, y - s * 4.6); ctx.lineTo(x + dir * s * 1.6, y - s * 6.6); ctx.lineTo(x + dir * s * 1.9, y - s * 6.3); ctx.lineTo(x + dir * s * .7, y - s * 4.2); }); fillStroke('#e8dfc8', .9);
    P(() => { ctx.moveTo(x - dir * s * .6, y - s * 4.4); ctx.lineTo(x - dir * s * .9, y - s * 2.4); ctx.moveTo(x - dir * s * .9, y - s * 2.4); ctx.lineTo(x - dir * s * .9, y - s * 7); }); ctx.stroke();
  }
  function darkTower(x, y, s, eye) {
    P(() => { ctx.moveTo(x - s * 3, y); ctx.lineTo(x - s * 1.6, y - s * 4); ctx.lineTo(x - s, y - s * 11); ctx.lineTo(x - s * 1.7, y - s * 12); ctx.lineTo(x - s * .6, y - s * 12.6); ctx.lineTo(x - s * .4, y - s * 14.5); ctx.lineTo(x, y - s * 12.8); ctx.lineTo(x + s * .4, y - s * 14.5); ctx.lineTo(x + s * .6, y - s * 12.6); ctx.lineTo(x + s * 1.7, y - s * 12); ctx.lineTo(x + s, y - s * 11); ctx.lineTo(x + s * 1.6, y - s * 4); ctx.lineTo(x + s * 3, y); ctx.closePath(); });
    fillStroke('#1d1712', 1);
    if (eye) { glow(x, y - s * 13.2, s * 4, 'rgba(255,110,30,.8)'); P(() => ctx.ellipse(x, y - s * 13.2, s * .9, s * .4, 0, 0, Math.PI * 2)); ctx.fillStyle = '#ffb347'; ctx.fill(); P(() => ctx.ellipse(x, y - s * 13.2, s * .15, s * .35, 0, 0, Math.PI * 2)); ctx.fillStyle = INK; ctx.fill(); }
  }
  function city(x, y, w, h, roofs, opts = {}) {
    if (opts.wall !== false) wall(x - w / 2, x + w / 2, y, h * .35, opts.wallFill);
    const n = Math.round(w / 14);
    for (let i = 0; i < n; i++) { const hx = x - w / 2 + 8 + i * (w - 16) / Math.max(1, n - 1), hh = h * (.25 + R() * .25); house(hx, y - h * .35 + 2, 9 + R() * 4, hh * .6, roofs[i % roofs.length], { wall: opts.wallFill }); }
    if (opts.towers !== false) { towerB(x - w / 2, y, 12, h * .6, { roof: opts.troof }); towerB(x + w / 2, y, 12, h * .6, { roof: opts.troof }); }
    if (opts.keep) towerB(x + (opts.keepX || 0), y - h * .3, 14, h * .8, { roof: opts.troof, fill: opts.keepFill });
  }
  function doorDwarf(x, y, w, h, light) {
    P(() => { ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w / 2, y - h + w / 2); ctx.arc(x, y - h + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w / 2, y); ctx.closePath(); }); fillStroke('#2a1f14', 1.2);
    P(() => { ctx.moveTo(x - w / 2 - 5, y); ctx.lineTo(x - w / 2 - 5, y - h + w / 2); ctx.arc(x, y - h + w / 2, w / 2 + 5, Math.PI, 0); ctx.lineTo(x + w / 2 + 5, y); }); ctx.lineWidth = 1; ctx.stroke();
    if (light) { ctx.strokeStyle = 'rgba(220,230,255,.85)'; ctx.lineWidth = .8; P(() => { ctx.moveTo(x, y - h * .25); ctx.lineTo(x, y - h * .7); ctx.moveTo(x - 6, y - h * .5); ctx.lineTo(x + 6, y - h * .5); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; ctx.moveTo(x, y - h * .82); ctx.lineTo(x + Math.cos(a) * 4, y - h * .82 + Math.sin(a) * 4); } }); ctx.stroke(); }
  }
  function beacon(x, y, lit) {
    P(() => { ctx.moveTo(x - 70, y); ctx.quadraticCurveTo(x, y - 70, x + 70, y); }); fillStroke('#e6d7ae', 1);
    P(() => { ctx.moveTo(x - 8, y - 34); ctx.lineTo(x + 8, y - 34); ctx.lineTo(x + 5, y - 44); ctx.lineTo(x - 5, y - 44); ctx.closePath(); }); fillStroke('#8a6a4a', .8);
    if (lit) { glow(x, y - 54, 34, 'rgba(255,140,40,.7)'); P(() => { ctx.moveTo(x - 6, y - 44); ctx.quadraticCurveTo(x - 10, y - 60, x, y - 74); ctx.quadraticCurveTo(x + 2, y - 62, x + 8, y - 64); ctx.quadraticCurveTo(x + 9, y - 52, x + 6, y - 44); ctx.closePath(); }); fillStroke('#e8742a', .8); }
  }

  // ---------- lugares ----------
  const near = (p, list, d) => list && list.some((o) => o.pts ? o.pts.some((q) => Math.hypot(q[0] - p.x, q[1] - p.y) < d) : Math.hypot(o.x - p.x, o.y - p.y) < d);
  function placeCtx(p, t) {
    const lands = E.landsAt ? E.landsAt(t) : [];
    let seaNear = false;
    if (lands.length) for (let i = 0; i < 12 && !seaNear; i++) { const a = i / 12 * Math.PI * 2; if (!E.isLand(p.x + Math.cos(a) * 16, p.y + Math.sin(a) * 16, lands)) seaNear = true; }
    const inForest = FORESTS.some((f) => E.liveAt(f, t) && f.g && E.pointInPoly(p.x, p.y, f.g.pts, f.g.bb));
    const golden = FORESTS.some((f) => f.golden && f.g && E.pointInPoly(p.x, p.y, f.g.pts, f.g.bb));
    const mtn = RANGES.some((r) => E.liveAt(r, t) && r.pts && near(p, [r], 70)) || PEAKS.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 60);
    const snow = RANGES.some((r) => r.snow && r.pts && near(p, [r], 70));
    const shire = !!E.SHIRE && (E.pointInPoly(p.x, p.y, E.SHIRE.pts, E.SHIRE.bb) || E.pointInPoly(p.x, p.y, E.BUCK.pts, E.BUCK.bb));
    const mordor = p.x > 1760 && p.x < 2100 && p.y > 960 && p.y < 1200;
    return { seaNear, inForest, golden, mtn, snow, shire, mordor };
  }
  const SPECIAL = {
    minastirith() {
      sky('dusk', 150); range(150, 6, 60, 110, { snow: 1 }); ground(150, '#e3d6ae');
      const x = 190, y = 160;
      for (let i = 0; i < 7; i++) { const w = 150 - i * 18, h = 14; P(() => ctx.ellipse(x - i * 4, y - i * 13, w / 2, h / 2 + 2, 0, Math.PI, 0)); fillStroke(i % 2 ? '#f7f1df' : '#ece2c6', 1); P(() => ctx.rect(x - i * 4 - w / 2, y - i * 13, w, 10)); ctx.fillStyle = i % 2 ? '#f7f1df' : '#ece2c6'; ctx.fill(); P(() => { ctx.moveTo(x - i * 4 - w / 2, y - i * 13); ctx.lineTo(x - i * 4 - w / 2, y - i * 13 + 10); ctx.moveTo(x - i * 4 + w / 2, y - i * 13); ctx.lineTo(x - i * 4 + w / 2, y - i * 13 + 10); }); ctx.stroke(); }
      P(() => { ctx.moveTo(x - 10, y); ctx.lineTo(x + 60, y - 70); ctx.lineTo(x + 60, y - 64); ctx.lineTo(x - 2, y); ctx.closePath(); }); fillStroke('#e1d6b8', .9);
      towerB(x - 28, y - 84, 10, 70, { fill: '#fffaf0' });
      P(() => { ctx.moveTo(x - 28, y - 158); ctx.lineTo(x - 28, y - 172); ctx.lineTo(x - 16, y - 168); ctx.lineTo(x - 28, y - 164); }); fillStroke('#fbf6e6', .7);
    },
    baraddur() { sky('dark', 160); range(160, 7, 30, 60, { dark: 1 }); ground(160, '#4a3a2e'); darkTower(180, 168, 9.5, true); smoke(250, 120, 110); },
    orthanc(p, t) {
      sky(t >= TA(2990) && t < TA(3019, 3, 3) ? 'dark' : 'day', 140); range(140, 5, 50, 100, { snow: 1 }); ground(140, t >= TA(2990) ? '#9d9284' : '#cfd5a8');
      P(() => ctx.ellipse(180, 160, 150, 22, 0, 0, Math.PI * 2)); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#d8ccae'; ctx.stroke();
      P(() => { ctx.moveTo(165, 165); ctx.lineTo(168, 40); ctx.lineTo(160, 22); ctx.lineTo(172, 32); ctx.lineTo(180, 14); ctx.lineTo(188, 32); ctx.lineTo(200, 22); ctx.lineTo(192, 40); ctx.lineTo(195, 165); ctx.closePath(); }); fillStroke('#1d1712', 1);
      ctx.strokeStyle = 'rgba(255,255,255,.18)'; P(() => { for (let k = 0; k < 4; k++) { ctx.moveTo(172 + k * 5, 160); ctx.lineTo(173 + k * 4.5, 44); } }); ctx.stroke();
    },
    erebor(p, t) {
      const smaug = t >= TA(2770) && t < TA(2941, 11); sky(smaug ? 'dark' : 'day', 165); ground(165, '#e3d6ae');
      mountain(180, 170, 150, 130, { lw: 1.4 }); doorDwarf(180, 168, 22, 34, !smaug);
      P(() => { ctx.moveTo(180, 170); ctx.bezierCurveTo(200, 178, 160, 186, 190, 196); }); ctx.strokeStyle = '#3b566e'; ctx.lineWidth = 3; ctx.stroke();
      if (smaug) { smoke(205, 50, 50, 'rgba(60,40,30,.3)'); glow(180, 160, 30, 'rgba(255,120,40,.6)'); }
    },
    imladris() {
      sky('dusk', 120); range(120, 5, 40, 80, { snow: 1 });
      P(() => { ctx.moveTo(0, 120); ctx.lineTo(110, 200); ctx.lineTo(0, 200); }); fillStroke('#cdbf94', 1);
      P(() => { ctx.moveTo(W, 120); ctx.lineTo(250, 200); ctx.lineTo(W, 200); }); fillStroke('#cdbf94', 1);
      ctx.fillStyle = '#e6d7ae'; P(() => { ctx.moveTo(110, 200); ctx.lineTo(160, 130); ctx.lineTo(200, 130); ctx.lineTo(250, 200); ctx.closePath(); }); ctx.fill();
      P(() => { ctx.moveTo(250, 140); ctx.lineTo(240, 186); }); ctx.strokeStyle = '#7fa0b8'; ctx.lineWidth = 4; ctx.stroke();
      house(165, 168, 22, 14, '#5f86b8'); house(198, 172, 26, 16, '#5f86b8'); towerB(182, 160, 9, 40, { roof: '#5f86b8', cren: false });
      forest(185, 9, 5, 'round', 100, 260); forest(150, 6, 5, 'pine', 0, 90); forest(150, 6, 5, 'pine', 270, W);
    },
    bagend() { sky('day', 140); hills(140, 4, 18, '#cfdc9e'); ground(140, '#cfdc9e'); smialScene(180, 165, 16); tree(270, 150, 12, 'round'); },
    hobbiton() { sky('day', 130); hills(130, 4, 18, '#cfdc9e'); ground(130, '#cfdc9e'); smialScene(110, 160, 10); smialScene(240, 150, 8); house(300, 175, 26, 16, '#7a6a4a'); P(() => { ctx.moveTo(0, 185); ctx.quadraticCurveTo(180, 170, W, 190); }); ctx.strokeStyle = '#3b566e'; ctx.lineWidth = 3; ctx.stroke(); },
    moria(p, t) { sky('night', 120); P(() => { ctx.moveTo(0, 40); ctx.lineTo(W, 30); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); }); fillStroke('#a49a88', 1); hatch(0, 30, W, H, 4, .4, .2); doorDwarf(180, 185, 60, 110, true); tree(110, 185, 14, 'round'); tree(250, 185, 14, 'round'); P(() => { ctx.moveTo(0, 195); ctx.lineTo(W, 195); }); },
    argonath() { sky('day', 150); range(150, 4, 50, 80); sea(150, '#bfd0cc'); statue(110, 180, 12, -1); statue(250, 180, 12, 1); ship(180, 182, 4); },
    mountdoom() { sky('dark', 150); ground(150, '#4a3a2e'); const px = mountain(180, 160, 120, 120, { dark: 1 }); glow(px, 45, 50, 'rgba(255,110,30,.7)'); smoke(px, 30, 40); P(() => { ctx.moveTo(px, 45); ctx.bezierCurveTo(px - 20, 80, px - 40, 110, px - 50, 160); }); ctx.strokeStyle = '#e2581c'; ctx.lineWidth = 3; ctx.stroke(); },
    carasgaladhon() { sky('gold', 150); ground(150, '#d9cf98'); for (let i = 0; i < 7; i++) tree(30 + i * 50 + R() * 10, 180, 10 + R() * 5, 'mallorn'); tree(180, 190, 20, 'mallorn'); P(() => { ctx.ellipse(180, 140, 30, 5, 0, 0, Math.PI * 2); }); fillStroke('#f6eed6', .8); glow(180, 100, 40, 'rgba(255,240,180,.5)'); },
    edoras() { sky('day', 140); range(140, 6, 50, 90, { snow: 1 }); ground(140, '#cfd5a8'); P(() => { ctx.moveTo(60, 175); ctx.quadraticCurveTo(180, 70, 300, 175); }); fillStroke('#bcc78a', 1); for (let i = 0; i < 9; i++) house(110 + i * 17, 160 - Math.sin(i / 8 * Math.PI) * 30, 12, 8, '#b98a2a'); house(180, 108, 40, 16, '#e2b62f', { wall: '#f6eed6' }); P(() => { for (let x = 70; x < 295; x += 5) { ctx.moveTo(x, 172 - Math.sin((x - 60) / 240 * Math.PI) * 18); ctx.lineTo(x, 164 - Math.sin((x - 60) / 240 * Math.PI) * 18); } }); ctx.stroke(); },
    hornburg() { sky('night', 130); P(() => { ctx.moveTo(0, 30); ctx.lineTo(120, 120); ctx.lineTo(120, 200); ctx.lineTo(0, 200); }); fillStroke('#a49a88', 1); P(() => { ctx.moveTo(W, 20); ctx.lineTo(240, 120); ctx.lineTo(240, 200); ctx.lineTo(W, 200); }); fillStroke('#a49a88', 1); ground(170, '#cfd5a8'); wall(100, 260, 172, 22); towerB(150, 168, 30, 70, {}); P(() => ctx.rect(150 - 6, 150, 12, 18)); fillStroke(INK, .5); },
    mithlond() { sky('dusk', 130); sun(290, 120, 12); sea(135, '#cfd9d3'); ship(220, 150, 9, true); ship(300, 160, 6, true); P(() => { ctx.moveTo(0, 135); ctx.lineTo(110, 135); ctx.lineTo(90, 200); ctx.lineTo(0, 200); }); fillStroke('#e6d7ae', 1); towerB(40, 140, 14, 60, { roof: '#5f86b8' }); house(80, 140, 22, 14, '#5f86b8'); P(() => ctx.rect(100, 160, 60, 5)); fillStroke('#c9a46c', .8); },
    menegroth() { sky('day', 120); forest(120, 18, 8, 'round'); ground(150, '#cfd5a8'); P(() => { ctx.moveTo(60, 150); ctx.quadraticCurveTo(180, 40, 300, 150); }); fillStroke('#bcb08a', 1); doorDwarf(180, 150, 30, 46); P(() => ctx.rect(150, 150, 60, 6)); fillStroke('#d8ccae', .8); sea(165, '#bfd0cc'); },
    gondolin() { sky('day', 160); range(165, 9, 60, 110, { snow: 1 }); ground(165, '#cfd5a8'); P(() => { ctx.moveTo(90, 170); ctx.quadraticCurveTo(180, 110, 270, 170); }); fillStroke('#d9cf98', 1); city(180, 140, 120, 60, ['#e2b62f', '#f6eed6'], { troof: '#e2b62f', keep: true, wallFill: '#fbf6e6', keepFill: '#fffaf0' }); },
    nargothrond() { sky('day', 110); P(() => { ctx.moveTo(0, 60); ctx.quadraticCurveTo(180, 20, W, 70); ctx.lineTo(W, 160); ctx.lineTo(0, 160); }); fillStroke('#bcb08a', 1); hatch(0, 30, W, 160, 5, .5, .18); doorDwarf(180, 160, 40, 60); sea(160, '#bfd0cc'); P(() => ctx.rect(150, 160, 60, 6)); fillStroke('#d8ccae', .8); },
    thangorodrim() { sky('dark', 160); ground(160, '#3e322a'); mountain(120, 165, 70, 110, { dark: 1 }); mountain(250, 165, 70, 120, { dark: 1 }); mountain(185, 168, 85, 150, { dark: 1 }); smoke(185, 20, 30); smoke(250, 50, 40); doorDwarf(185, 166, 22, 30); glow(185, 150, 30, 'rgba(255,80,30,.5)'); },
    meneltarma() { sky('day', 140); sea(140); P(() => { ctx.moveTo(40, 142); ctx.quadraticCurveTo(180, 120, 320, 142); }); fillStroke('#cfd5a8', 1); mountain(180, 138, 90, 110, { snow: 1 }); ship(300, 165, 6); },
    osgiliath(p, t) { const ruin = t >= TA(2475); sky(ruin ? 'dusk' : 'day', 130); ground(130, '#d9cf98'); sea(155, '#b8c9c6'); P(() => ctx.rect(0, 140, W, 14)); fillStroke('#e8dfc8', 1); for (let x = 20; x < W; x += 40) { P(() => ctx.arc(x, 155, 10, Math.PI, 0)); ctx.fillStyle = '#b8c9c6'; ctx.fill(); ctx.stroke(); } city(90, 140, 120, 60, ['#a5432a'], { wall: !ruin }); P(() => ctx.arc(260, 110, 24, Math.PI, 0)); fillStroke(ruin ? '#c8bfa8' : '#f6eed6', 1); P(() => ctx.rect(236, 110, 48, 30)); fillStroke(ruin ? '#c8bfa8' : '#f6eed6', 1); if (ruin) { ctx.fillStyle = 'rgba(42,31,20,.4)'; for (let i = 0; i < 20; i++) { P(() => ctx.rect(R() * W, 120 + R() * 30, 4, 3)); ctx.fill(); } } },
    minasmorgul(p, t) { const evil = t >= TA(2002); sky('night', 150); range(150, 5, 60, 100, { dark: evil }); ground(150, '#6c6455'); if (evil) glow(180, 60, 80, 'rgba(140,230,160,.55)'); towerB(180, 160, 24, 120, { fill: evil ? '#dfe9d6' : '#f4ecd6', roof: evil ? '#5b7a5e' : '#c8c2b0', win: evil ? '#8fe0a0' : INK }); wall(110, 250, 162, 22, evil ? '#c9d4c0' : '#efe3c2'); },
    cirithungol() { sky('dark', 150); range(150, 5, 60, 100, { dark: 1 }); ground(150, '#4a3a2e'); towerB(180, 150, 26, 80, { fill: '#5a4a3a' }); towerB(180, 75, 18, 30, { fill: '#5a4a3a' }); glow(180, 60, 20, 'rgba(255,110,30,.6)'); },
    shelob() { sky('dark', 200); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(0, 0, W, H); creature('shelob'); },
    trolls() { sky('dusk', 140); forest(140, 10, 7, 'round'); ground(150, '#cfd5a8'); for (const [x, s] of [[110, 1], [180, 1.15], [250, .95]]) { P(() => { ctx.ellipse(x, 160 - 30 * s, 22 * s, 32 * s, 0, 0, Math.PI * 2); }); fillStroke('#a49a88', 1); P(() => ctx.ellipse(x, 120 - 30 * s, 12 * s, 11 * s, 0, 0, Math.PI * 2)); fillStroke('#a49a88', 1); hatch(x, 100, x + 22, 190, 3, .2, .3); } },
    rauros() { sky('day', 80); range(80, 3, 30, 50); P(() => { ctx.moveTo(0, 90); ctx.lineTo(W, 90); ctx.lineTo(W, 120); ctx.lineTo(0, 120); }); fillStroke('#a49a88', 1); ctx.fillStyle = '#c9d6d0'; ctx.fillRect(120, 90, 120, 90); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1; P(() => { for (let x = 122; x < 240; x += 4) { ctx.moveTo(x, 92); ctx.lineTo(x + 2, 180); } }); ctx.stroke(); sea(170); glow(180, 175, 50, 'rgba(255,255,255,.6)'); },
    dolguldur() { sky('dark', 140); forest(160, 26, 9, 'dead'); P(() => { ctx.moveTo(80, 170); ctx.quadraticCurveTo(180, 70, 280, 170); }); fillStroke('#5a4a3a', 1); towerB(180, 110, 22, 60, { fill: '#2a1f14' }); wall(140, 220, 120, 16, '#3a2f24'); },
    angband() { SPECIAL.thangorodrim(); },
    morannon() { sky('dark', 150); range(150, 8, 60, 110, { dark: 1 }); ground(150, '#4a3a2e'); wall(70, 290, 165, 50, '#4a3a2e'); P(() => ctx.rect(150, 125, 60, 40)); fillStroke('#1d1712', 1); towerB(60, 165, 20, 100, { fill: '#3a2f24' }); towerB(300, 165, 20, 100, { fill: '#3a2f24' }); },
    elvenking() { sky('day', 120); forest(120, 18, 8, 'round'); ground(150, '#cfd5a8'); P(() => { ctx.moveTo(80, 150); ctx.quadraticCurveTo(180, 50, 280, 150); }); fillStroke('#bcb08a', 1); doorDwarf(180, 150, 26, 40); sea(162, '#bfd0cc'); P(() => ctx.rect(170, 150, 20, 30)); fillStroke('#d8ccae', .8); },
    dale(p, t) { const ruin = t >= TA(2770) && t < TA(2944); sky('day', 150); mountain(180, 150, 140, 110); ground(150, '#cfd5a8'); city(180, 172, 200, 50, ['#a5432a', '#7a5a3a'], { wall: !ruin }); },
    esgaroth() { sky('day', 120); range(120, 1, 70, 70, { x0: 140, x1: 260 }); sea(130, '#c9d6d0'); P(() => ctx.rect(70, 150, 230, 8)); fillStroke('#c9a46c', 1); P(() => { for (let x = 75; x < 300; x += 8) { ctx.moveTo(x, 158); ctx.lineTo(x, 172); } }); ctx.stroke(); for (let i = 0; i < 9; i++) house(85 + i * 25, 150, 18, 14 + (i % 3) * 4, i % 2 ? '#7a5a3a' : '#a5432a'); P(() => ctx.rect(0, 152, 70, 3)); fillStroke('#c9a46c', .8); },
    bree() { sky('dusk', 130); hills(130, 3, 22, '#cfd5a8'); ground(140, '#cfd5a8'); house(180, 170, 80, 40, '#7a5a3a'); house(100, 166, 34, 22, '#a5432a'); house(270, 168, 30, 20, '#7a6a4a'); P(() => { ctx.moveTo(222, 140); ctx.lineTo(238, 140); ctx.lineTo(238, 146); }); ctx.stroke(); P(() => ctx.rect(230, 146, 18, 14)); fillStroke('#e2b62f', .8); P(() => ctx.ellipse(239, 153, 5, 3, 0, 0, Math.PI * 2)); fillStroke('#f6eed6', .6); },
    amonsul() { sky('dusk', 160); ground(160, '#cfd5a8'); P(() => { ctx.moveTo(60, 170); ctx.quadraticCurveTo(180, 20, 300, 170); }); fillStroke('#d9cf98', 1); P(() => ctx.ellipse(180, 98, 30, 6, 0, 0, Math.PI * 2)); ctx.stroke(); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; P(() => ctx.rect(180 + Math.cos(a) * 30 - 2, 90 + Math.sin(a) * 6, 4, 8)); fillStroke('#cfc5ae', .6); } },
    rivendell() { SPECIAL.imladris(); },
    lastbridge() { sky('day', 120); hills(120, 4, 16); ground(120, '#d9cf98'); sea(150, '#bfd0cc'); P(() => { ctx.moveTo(30, 150); ctx.lineTo(330, 150); ctx.lineTo(330, 140); ctx.lineTo(30, 140); ctx.closePath(); }); fillStroke('#e3d6b4', 1); for (let x = 60; x < 330; x += 60) { P(() => ctx.arc(x, 162, 22, Math.PI, 0)); ctx.fillStyle = '#bfd0cc'; ctx.fill(); ctx.stroke(); } ctx.fillStyle = '#e3d6b4'; for (let x = 82; x < 320; x += 60) { P(() => ctx.rect(x, 150, 16, 40)); ctx.fill(); ctx.stroke(); } forest(130, 6, 6, 'round', 0, 60); forest(130, 6, 6, 'round', 300, W); },
    numenor() { SPECIAL.meneltarma(); },
  };
  SPECIAL.baraddur2 = SPECIAL.baraddur; SPECIAL.brandybridge = SPECIAL.lastbridge; SPECIAL.bridgekd = SPECIAL.lastbridge; SPECIAL.oldford = SPECIAL.lastbridge; SPECIAL.meneltarmaS = SPECIAL.meneltarma; SPECIAL.armenelos = SPECIAL.meneltarma; SPECIAL.moriagate = SPECIAL.moria; SPECIAL.harlond = SPECIAL.mithlond;
  function genericPlace(p, t, st) {
    const c = placeCtx(p, t), k = p.k, ruin = st === 2;
    const skyK = k === 'dark' || c.mordor ? 'dark' : k === 'elf' ? 'gold' : ['day', 'dusk', 'day'][Math.floor(R() * 3)];
    const hz = 140;
    sky(skyK, hz);
    if (c.mtn) range(hz, 6, 40, 80, { snow: c.snow, dark: skyK === 'dark' }); else if (skyK !== 'dark') hills(hz, 4, 16);
    if (c.seaNear && (k === 'haven' || R() < .5)) sea(hz + 10); else ground(hz, skyK === 'dark' ? '#5a4a3a' : c.shire ? '#cfdc9e' : '#e3d6ae');
    if (c.inForest) { forest(hz + 4, 10, 8, c.golden ? 'mallorn' : 'round', 0, 90); forest(hz + 4, 10, 8, c.golden ? 'mallorn' : 'round', 270, W); }
    const x = 180, y = 175;
    switch (k) {
      case 'city': city(x, y, 180, 70, ['#a5432a', '#7a5a3a', '#b98a2a'], { keep: true, wall: !c.shire }); break;
      case 'fort': wall(x - 90, x + 90, y, 30); towerB(x - 90, y, 20, 60); towerB(x + 90, y, 20, 60); towerB(x, y - 30, 26, 60); break;
      case 'tower': towerB(x, y, 26, 120, { roof: '#7a5a3a' }); break;
      case 'haven': P(() => ctx.rect(30, hz + 8, 140, 6)); fillStroke('#c9a46c', .8); house(70, hz + 8, 26, 16, '#5f86b8'); towerB(130, hz + 8, 14, 50, { roof: '#5f86b8' }); ship(230, hz + 32, 8, true); ship(300, hz + 26, 6); break;
      case 'dwarf': mountain(x, y, 150, 140, { snow: c.snow }); doorDwarf(x, y, 30, 46, true); break;
      case 'elf': forest(y - 2, 8, 9, c.golden ? 'mallorn' : 'round', 80, 280); house(x - 30, y, 30, 18, '#5f86b8', { wall: '#fbf6e6' }); towerB(x + 20, y, 12, 60, { roof: '#5f86b8', cren: false, fill: '#fbf6e6' }); break;
      case 'dark': darkTower(x, y, 6, false); glow(x, y - 70, 40, 'rgba(255,80,30,.35)'); break;
      case 'village': if (c.shire) { smialScene(130, y - 5, 10); smialScene(250, y - 10, 8); } else { for (let i = 0; i < 5; i++) house(90 + i * 45, y - (i % 2) * 6, 26, 16, '#7a6a4a'); } break;
      case 'inn': house(x, y, 90, 44, '#7a5a3a'); P(() => { ctx.moveTo(x + 48, y - 40); ctx.lineTo(x + 66, y - 40); ctx.lineTo(x + 66, y - 34); }); ctx.stroke(); P(() => ctx.rect(x + 58, y - 34, 18, 14)); fillStroke('#5f7a3a', .8); break;
      case 'beacon': beacon(x, y + 10, t >= TA(3019, 3, 8) && t < TA(3019, 4)); break;
      default:
        if (c.inForest) forest(y - 10, 8, 9, c.golden ? 'mallorn' : 'round', 110, 250);
        else { P(() => { ctx.moveTo(x - 6, y); ctx.lineTo(x - 4, y - 36); ctx.lineTo(x + 5, y - 38); ctx.lineTo(x + 7, y); ctx.closePath(); }); fillStroke('#cfc5ae', 1); hatch(x, y - 38, x + 7, y, 2, .2, .35); P(() => { ctx.moveTo(40, 196); ctx.quadraticCurveTo(140, 170, x - 12, y + 2); }); ctx.strokeStyle = 'rgba(138,79,42,.7)'; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.4; ctx.stroke(); ctx.setLineDash([]); }
    }
    if (ruin) { ctx.fillStyle = 'rgba(243,232,200,.45)'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = 'rgba(42,31,20,.6)'; ctx.lineWidth = 1; P(() => { for (let i = 0; i < 14; i++) { const xx = 70 + R() * 220, yy = 120 + R() * 60; ctx.moveTo(xx, yy); ctx.lineTo(xx + 5 + R() * 8, yy + R() * 10 - 5); } }); ctx.stroke(); }
  }

  // ---------- personajes ----------
  const L = (o) => o;
  const LOOK = {
    thingol: L({ hair: '#d8d8d8', long: 1, crown: 'silver', cloak: '#6a7f9a' }),
    melian: L({ hair: '#2a2a2a', long: 1, circlet: '#cfd8ff', cloak: '#3d4f7a', bg: 'night', fem: 1, glow: 1 }),
    cirdan: L({ hair: '#e8e8e8', long: 1, beard: '#e8e8e8', blen: 2, cloak: '#7d93a6', bg: 'sea' }),
    feanor: L({ hair: '#1a1a1a', long: 1, cloak: '#8c3b22', item: 'hammer', bg: 'dark' }),
    maedhros: L({ hair: '#a8401e', long: 1, cloak: '#8c3b22', item: 'sword', circlet: '#e2b62f' }),
    fingolfin: L({ hair: '#1a1a1a', long: 1, crown: 'silver', cloak: '#2f5d8a', item: 'shield' }),
    fingon: L({ hair: '#1a1a1a', long: 1, braid: '#e2b62f', cloak: '#2f5d8a', item: 'bow' }),
    turgon: L({ hair: '#1a1a1a', long: 1, crown: 'gold', cloak: '#e8e2d0', item: 'sword' }),
    galadriel: L({ hair: '#e2c25a', long: 1, circlet: '#ffffff', cloak: '#f2efe4', fem: 1, item: 'ring', ring: '#ffffff', bg: 'gold', glow: 1 }),
    finrod: L({ hair: '#e2c25a', long: 1, crown: 'gold', cloak: '#3d6e8a', item: 'harp' }),
    beren: L({ hair: '#3a2a1a', beard: '#3a2a1a', blen: 0, cloak: '#6b6b5a', item: 'silmaril' }),
    luthien: L({ hair: '#141414', long: 1, flowers: 1, cloak: '#4f5f8a', fem: 1, bg: 'night', glow: 1 }),
    hurin: L({ hair: '#2a2a2a', beard: '#2a2a2a', blen: 1, helm: 1, cloak: '#5a4630', item: 'axe' }),
    turin: L({ hair: '#141414', helm: 'dragon', cloak: '#2a2a2a', item: 'sword', blade: '#1d1d1d' }),
    tuor: L({ hair: '#e2c25a', long: 1, cloak: '#4f7a8a', item: 'axe', bg: 'sea' }),
    idril: L({ hair: '#e2c25a', long: 1, circlet: '#e2b62f', cloak: '#f2efe4', fem: 1 }),
    earendil: L({ hair: '#e2c25a', long: 1, circlet: '#ffffff', gem: 1, cloak: '#3d6e8a', bg: 'night', glow: 1 }),
    elwing: L({ hair: '#2a2a2a', long: 1, circlet: '#ffffff', cloak: '#f2efe4', fem: 1, bg: 'sea' }),
    glorfindel: L({ hair: '#f0d264', long: 1, circlet: '#e2b62f', cloak: '#f2efe4', item: 'sword', glow: 1 }),
    elrond: L({ hair: '#1a1a1a', long: 1, circlet: '#e8e8e8', cloak: '#4a5f7a', item: 'ring', ring: '#3f6fd0' }),
    elros: L({ hair: '#1a1a1a', long: 1, crown: 'silver', cloak: '#2f5d8a', bg: 'sea' }),
    gilgalad: L({ hair: '#1a1a1a', long: 1, helm: 'star', cloak: '#2f5d8a', item: 'spear' }),
    celebrimbor: L({ hair: '#2a2a2a', long: 1, cloak: '#6a5a8a', item: 'hammer', bg: 'dark' }),
    arpharazon: L({ hair: '#141414', beard: '#141414', blen: 0, crown: 'gold', cloak: '#3a2a1a', bg: 'dark' }),
    elendil: L({ hair: '#1a1a1a', beard: '#1a1a1a', blen: 0, helm: 'star', cloak: '#1f2f4a', item: 'sword' }),
    isildur: L({ hair: '#1a1a1a', beard: '#1a1a1a', blen: 0, helm: 1, cloak: '#1f2f4a', item: 'sword', ring: '#e2b62f' }),
    anarion: L({ hair: '#1a1a1a', helm: 1, cloak: '#1f2f4a', item: 'sword' }),
    celeborn: L({ hair: '#e0e0e0', long: 1, circlet: '#e8e8e8', cloak: '#8a9a7a' }),
    veantur: L({ hair: '#9a9a9a', beard: '#9a9a9a', blen: 1, cloak: '#2f4a5a', bg: 'sea' }),
    aldarion: L({ hair: '#1a1a1a', cloak: '#2f4a5a', circlet: '#e2b62f', bg: 'sea' }),
    erendis: L({ hair: '#1a1a1a', long: 1, circlet: '#e8e8e8', cloak: '#7a8a6a', fem: 1 }),
    narvi: L({ dwarf: 1, hair: '#6a4a2a', beard: '#6a4a2a', blen: 2, hood: '#7a5a3a', item: 'hammer' }),
    oropher: L({ hair: '#d8c070', long: 1, leaves: 1, cloak: '#4f6b30' }),
    amdir: L({ hair: '#d8c070', long: 1, circlet: '#e2b62f', cloak: '#6b8a3a', bg: 'gold' }),
    tarpalantir: L({ hair: '#e0e0e0', beard: '#e0e0e0', blen: 1, crown: 'silver', cloak: '#f2efe4' }),
    miriel: L({ hair: '#1a1a1a', long: 1, crown: 'gold', cloak: '#3d4f7a', fem: 1 }),
    amandil: L({ hair: '#9a9a9a', beard: '#9a9a9a', blen: 1, cloak: '#2f4a5a', bg: 'sea' }),
    bilbo: L({ hobbit: 1, hair: '#7a5a3a', cloak: '#a5432a', vest: '#e2b62f', item: 'ring', ring: '#e2b62f' }),
    gandalf: L({ hair: '#bdbdbd', beard: '#c8c8c8', blen: 3, hat: '#8a8f99', cloak: '#8a8f99', item: 'staff' }),
    thorin: L({ dwarf: 1, hair: '#1a1a1a', beard: '#1a1a1a', blen: 2, hood: '#2f5d8a', item: 'sword' }),
    balin: L({ dwarf: 1, hair: '#e8e8e8', beard: '#e8e8e8', blen: 2, hood: '#a5432a' }),
    dain: L({ dwarf: 1, hair: '#a8401e', beard: '#a8401e', blen: 2, helm: 1, item: 'axe', cloak: '#5a4630' }),
    beorn: L({ hair: '#141414', beard: '#141414', blen: 2, bushy: 1, cloak: '#6b4a2a', bg: 'day' }),
    thranduil: L({ hair: '#e8dca0', long: 1, leaves: 1, cloak: '#4f6b30' }),
    bard: L({ hair: '#1a1a1a', beard: '#1a1a1a', blen: 0, cloak: '#3a4a5a', item: 'bow' }),
    radagast: L({ hair: '#7a5a3a', beard: '#7a5a3a', blen: 2, hat: '#6b5a3a', cloak: '#6b5a3a', item: 'staff', bird: 1 }),
    saruman: L({ hair: '#f2f2f2', long: 1, beard: '#f2f2f2', blen: 3, cloak: '#f2efe4', item: 'staff', staffCol: '#1d1712' }),
    frodo: L({ hobbit: 1, hair: '#3a2a1a', cloak: '#6f7f5a', item: 'ring', ring: '#e2b62f', brooch: 1 }),
    sam: L({ hobbit: 1, hair: '#8a6a3a', cloak: '#6f7f5a', vest: '#8a6a3a', brooch: 1 }),
    merry: L({ hobbit: 1, hair: '#b08a4a', cloak: '#4f6b30', brooch: 1 }),
    pippin: L({ hobbit: 1, hair: '#b08a4a', cloak: '#1d1d1d', vest: '#e8e8e8', brooch: 1 }),
    aragorn: L({ hair: '#2a2a2a', beard: '#2a2a2a', blen: 0, stubble: 1, cloak: '#3f4f3a', item: 'sword' }),
    arwen: L({ hair: '#141414', long: 1, circlet: '#e8e8e8', cloak: '#4a5f7a', fem: 1, bg: 'night' }),
    boromir: L({ hair: '#5a3a1a', beard: '#5a3a1a', blen: 0, cloak: '#6b2a1b', item: 'horn' }),
    legolas: L({ hair: '#f0dc8a', long: 1, cloak: '#5f7a3a', item: 'bow' }),
    gimli: L({ dwarf: 1, hair: '#a8401e', beard: '#a8401e', blen: 2, helm: 1, item: 'axe', cloak: '#6b4a2a' }),
    faramir: L({ hair: '#5a3a1a', cloak: '#4f6b30', item: 'bow' }),
    denethor: L({ hair: '#9a9a9a', cloak: '#1d1d1d', vest: '#d8d8d8', item: 'palantir' }),
    theoden: L({ hair: '#e8e8e8', long: 1, beard: '#e8e8e8', blen: 2, crown: 'gold', cloak: '#4f6b30' }),
    eowyn: L({ hair: '#f0d264', long: 1, helm: 1, cloak: '#e8e2d0', fem: 1, item: 'sword' }),
    eomer: L({ hair: '#e2c25a', beard: '#e2c25a', blen: 0, helm: 'horse', cloak: '#4f6b30', item: 'spear' }),
    grima: L({ hair: '#141414', long: 1, pale: 1, cloak: '#1d1d1d' }),
    eorl: L({ hair: '#f0d264', long: 1, helm: 'horse', cloak: '#4f6b30', item: 'spear' }),
    bombadil: L({ hair: '#7a5a3a', beard: '#7a5a3a', blen: 1, hat: 'tom', cloak: '#3f6fd0', vest: '#e2b62f' }),
  };
  function lookFor(c) {
    const l = Object.assign({}, LOOK[c.id] || {});
    const race = c.raza;
    if (!LOOK[c.id]) {
      if (race === 'elfo' || race === 'medio') Object.assign(l, { hair: '#2a2a2a', long: 1, cloak: '#2f5d8a' });
      else if (race === 'enano') Object.assign(l, { dwarf: 1, hair: '#6a4a2a', beard: '#6a4a2a', blen: 2, hood: '#7a5a3a' });
      else if (race === 'hobbit') Object.assign(l, { hobbit: 1, hair: '#7a5a3a', cloak: '#6f7f5a' });
      else if (race === 'istar') Object.assign(l, { hair: '#bdbdbd', beard: '#c8c8c8', blen: 3, hat: '#8a8f99', cloak: '#8a8f99', item: 'staff' });
      else Object.assign(l, { hair: '#3a2a1a', beard: '#3a2a1a', blen: 0, cloak: '#8c3b22' });
    }
    if (race === 'elfo' || race === 'medio') l.ears = 'elf';
    if (l.hobbit) l.ears = 'hobbit';
    return l;
  }
  function bustBg(l, c) {
    const kind = l.bg || (c.raza === 'mal' ? 'dark' : 'dusk');
    sky(kind, H);
    if (kind === 'sea') { sea(150); ship(300, 160, 6, true); }
    else if (kind !== 'night' && kind !== 'dark') { ctx.globalAlpha = .55; range(170, 6, 30, 70, { snow: 1 }); ctx.globalAlpha = 1; }
    if (l.glow) glow(W / 2, 80, 110, 'rgba(255,250,220,.75)');
  }
  function bust(l) {
    const cx = W / 2, hy = l.dwarf ? 92 : l.hobbit ? 96 : 82, hr = (l.hobbit ? 25 : 22) + (l.fat ? 5 : 0), hh = l.hobbit ? 25 : 27;
    const skin = l.skin || (l.pale ? '#ece6d8' : l.dwarf ? '#e8cdb0' : '#f0dcc0');
    const sw = (l.dwarf ? 82 : l.hobbit ? 66 : 70) + (l.fat ? 14 : 0);
    // pelo largo por detrás
    if (l.long) { P(() => { ctx.moveTo(cx - hr - 4, hy - 8); ctx.quadraticCurveTo(cx - hr - 12, hy + 50, cx - hr - 10, hy + 72); ctx.lineTo(cx + hr + 10, hy + 72); ctx.quadraticCurveTo(cx + hr + 12, hy + 50, cx + hr + 4, hy - 8); ctx.closePath(); }); fillStroke(l.hair, 1); hairStrands(cx, hy, hr, 72); }
    // hombros y manto
    P(() => { ctx.moveTo(cx - sw - 20, H); ctx.quadraticCurveTo(cx - sw, hy + 42, cx - 14, hy + 30); ctx.lineTo(cx + 14, hy + 30); ctx.quadraticCurveTo(cx + sw, hy + 42, cx + sw + 20, H); ctx.closePath(); });
    fillStroke(l.cloak || '#7a6a4a', 1.2);
    ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = .8;
    P(() => { for (let k = 0; k < 6; k++) { const x = cx - sw + k * 10 - 10; ctx.moveTo(x + 18, hy + 52); ctx.quadraticCurveTo(x + 6, hy + 90, x, H); const x2 = cx + sw - k * 10 + 10; ctx.moveTo(x2 - 18, hy + 52); ctx.quadraticCurveTo(x2 - 6, hy + 90, x2, H); } }); ctx.stroke();
    ctx.restore();
    // túnica
    P(() => { ctx.moveTo(cx - 22, H); ctx.lineTo(cx - 18, hy + 34); ctx.lineTo(cx, hy + 58); ctx.lineTo(cx + 18, hy + 34); ctx.lineTo(cx + 22, H); ctx.closePath(); }); fillStroke(l.vest || shade(l.cloak || '#7a6a4a'), 1);
    if (l.brooch) { P(() => { ctx.moveTo(cx - 34, hy + 50); ctx.lineTo(cx - 28, hy + 42); ctx.lineTo(cx - 22, hy + 50); ctx.lineTo(cx - 28, hy + 58); ctx.closePath(); }); fillStroke('#6fae5a', .8); }
    if (l.tree) { ctx.strokeStyle = '#f2f2ee'; ctx.lineWidth = 1.4; P(() => { const x = cx - 42, y = hy + 96; ctx.moveTo(x, y); ctx.lineTo(x, y - 26); for (const [a, b] of [[-8, -20], [8, -20], [-6, -12], [6, -12], [0, -32]]) { ctx.moveTo(x, y + b / 2); ctx.lineTo(x + a, y + b); } }); ctx.stroke(); ctx.fillStyle = '#f2f2ee'; for (let k = 0; k < 7; k++) { const a = Math.PI * (1.15 + k * .12); P(() => ctx.arc(cx - 42 + Math.cos(a) * 14, hy + 72 + Math.sin(a) * 10, 1.2, 0, Math.PI * 2)); ctx.fill(); } }
    if (l.swan) { P(() => { const x = cx - 44, y = hy + 84; ctx.moveTo(x - 10, y); ctx.quadraticCurveTo(x, y + 8, x + 10, y); ctx.quadraticCurveTo(x + 4, y - 4, x + 4, y - 14); ctx.quadraticCurveTo(x + 9, y - 18, x + 10, y - 14); ctx.quadraticCurveTo(x + 7, y - 14, x + 6, y - 6); ctx.quadraticCurveTo(x - 2, y - 6, x - 10, y); }); fillStroke('#f6f6f6', .6); }
    // cuello
    P(() => ctx.rect(cx - 8, hy + hh - 8, 16, 14)); fillStroke(skin, 1);
    // orejas
    for (const s of [-1, 1]) {
      if (l.ears === 'elf') P(() => { ctx.moveTo(cx + s * hr * .95, hy - 2); ctx.lineTo(cx + s * (hr + 9), hy - 16); ctx.lineTo(cx + s * (hr + 1), hy + 8); ctx.closePath(); });
      else if (l.ears === 'hobbit') P(() => { ctx.moveTo(cx + s * hr * .95, hy - 2); ctx.lineTo(cx + s * (hr + 6), hy - 10); ctx.lineTo(cx + s * (hr + 2), hy + 8); ctx.closePath(); });
      else P(() => ctx.ellipse(cx + s * hr, hy + 2, 4, 7, 0, 0, Math.PI * 2));
      fillStroke(skin, 1);
    }
    // cabeza
    P(() => ctx.ellipse(cx, hy, hr, hh, 0, 0, Math.PI * 2)); fillStroke(skin, 1.2);
    // cara
    ctx.strokeStyle = INK; ctx.lineWidth = 1.1;
    P(() => { ctx.moveTo(cx - 13, hy - 7); ctx.quadraticCurveTo(cx - 8, hy - 10, cx - 3, hy - 7); ctx.moveTo(cx + 3, hy - 7); ctx.quadraticCurveTo(cx + 8, hy - 10, cx + 13, hy - 7); }); ctx.stroke();
    ctx.fillStyle = INK; for (const s of [-1, 1]) { P(() => ctx.ellipse(cx + s * 8, hy - 2, 2, 1.6, 0, 0, Math.PI * 2)); ctx.fill(); }
    P(() => { ctx.moveTo(cx, hy - 3); ctx.lineTo(cx - 3, hy + 8); ctx.lineTo(cx + 1, hy + 9); }); ctx.lineWidth = .9; ctx.stroke();
    if (l.patch) { P(() => ctx.ellipse(cx - 8, hy - 2, 5, 4, 0, 0, Math.PI * 2)); ctx.fillStyle = INK; ctx.fill(); P(() => { ctx.moveTo(cx - hr, hy - 10); ctx.lineTo(cx + hr * .6, hy - 18); }); ctx.lineWidth = 1.2; ctx.stroke(); }
    if (!l.beard || l.blen === 0) { P(() => { ctx.moveTo(cx - 6, hy + 15); ctx.quadraticCurveTo(cx, hy + (l.fem ? 18 : 16), cx + 6, hy + 15); }); ctx.strokeStyle = l.fem ? '#9b2a1b' : INK; ctx.stroke(); }
    if (l.fem) { ctx.fillStyle = 'rgba(200,90,80,.18)'; for (const s of [-1, 1]) { P(() => ctx.arc(cx + s * 12, hy + 7, 4, 0, Math.PI * 2)); ctx.fill(); } }
    // barba
    if (l.beard) {
      const len = [8, 26, 44, 62][l.blen || 0];
      P(() => { ctx.moveTo(cx - hr + 1, hy + 2); ctx.quadraticCurveTo(cx - hr + 2, hy + 18 + len * .4, cx - 4, hy + hh + len * .6); ctx.lineTo(cx, hy + hh + len); ctx.lineTo(cx + 4, hy + hh + len * .6); ctx.quadraticCurveTo(cx + hr - 2, hy + 18 + len * .4, cx + hr - 1, hy + 2); ctx.quadraticCurveTo(cx + 10, hy + 14, cx, hy + 13); ctx.quadraticCurveTo(cx - 10, hy + 14, cx - hr + 1, hy + 2); ctx.closePath(); });
      fillStroke(l.beard, 1);
      ctx.strokeStyle = 'rgba(42,31,20,.45)'; ctx.lineWidth = .6; P(() => { for (let k = -3; k <= 3; k++) { ctx.moveTo(cx + k * 4, hy + 16); ctx.quadraticCurveTo(cx + k * 5, hy + hh + len * .3, cx + k * 2, hy + hh + len * .8); } }); ctx.stroke();
      P(() => { ctx.moveTo(cx - 7, hy + 13); ctx.quadraticCurveTo(cx, hy + 9, cx + 7, hy + 13); }); ctx.strokeStyle = INK; ctx.lineWidth = .9; ctx.stroke();
    } else if (l.stubble) { ctx.fillStyle = 'rgba(42,31,20,.25)'; for (let i = 0; i < 60; i++) { const a = Math.PI * (.15 + R() * .7), r = hr * (.75 + R() * .22); P(() => ctx.arc(cx + Math.cos(a) * r * .95, hy + 4 + Math.sin(a) * r * 1.05, .5, 0, Math.PI * 2)); ctx.fill(); } }
    // pelo por delante
    if (!l.hat && !l.hood) {
      if (l.hobbit || l.bushy) { ctx.fillStyle = l.hair; for (let k = 0; k < 11; k++) { const a = Math.PI * (1.05 + k * .09); P(() => ctx.arc(cx + Math.cos(a) * hr * .95, hy - 4 + Math.sin(a) * hh * .95, l.bushy ? 9 : 7, 0, Math.PI * 2)); fillStroke(l.hair, .8); } }
      else { P(() => { ctx.moveTo(cx - hr - 2, hy + (l.long ? 12 : -2)); ctx.quadraticCurveTo(cx - hr - 2, hy - hh - 8, cx, hy - hh - 3); ctx.quadraticCurveTo(cx + hr + 2, hy - hh - 8, cx + hr + 2, hy + (l.long ? 12 : -2)); ctx.quadraticCurveTo(cx + hr - 4, hy - hh + 6, cx + 2, hy - hh + 8); ctx.quadraticCurveTo(cx - hr + 4, hy - hh + 6, cx - hr - 2, hy + (l.long ? 12 : -2)); ctx.closePath(); }); fillStroke(l.hair, 1); hairStrands(cx, hy - hh + 2, hr, 6); }
      if (l.braid) { P(() => { ctx.moveTo(cx - hr - 2, hy); ctx.lineTo(cx - hr - 4, hy + 50); }); ctx.strokeStyle = l.braid; ctx.lineWidth = 3; ctx.stroke(); }
    }
    // tocados
    if (l.hat === 'tom') {
      P(() => ctx.ellipse(cx, hy - hh + 4, hr + 14, 6, 0, 0, Math.PI * 2)); fillStroke('#3f6fd0', 1);
      P(() => { ctx.moveTo(cx - hr + 2, hy - hh + 4); ctx.lineTo(cx - hr + 6, hy - hh - 22); ctx.lineTo(cx + hr - 6, hy - hh - 22); ctx.lineTo(cx + hr - 2, hy - hh + 4); ctx.closePath(); }); fillStroke('#3f6fd0', 1);
      P(() => { ctx.moveTo(cx + hr - 6, hy - hh - 6); ctx.quadraticCurveTo(cx + hr + 20, hy - hh - 30, cx + hr + 26, hy - hh - 44); }); ctx.strokeStyle = '#2a6b8a'; ctx.lineWidth = 3; ctx.stroke();
    } else if (l.hat) {
      P(() => ctx.ellipse(cx, hy - hh + 6, hr + 26, 7, -.05, 0, Math.PI * 2)); fillStroke(l.hat, 1);
      P(() => { ctx.moveTo(cx - hr - 2, hy - hh + 6); ctx.quadraticCurveTo(cx - 6, hy - hh - 30, cx + 18, hy - hh - 66); ctx.quadraticCurveTo(cx + 6, hy - hh - 26, cx + hr + 2, hy - hh + 6); ctx.closePath(); }); fillStroke(l.hat, 1);
      hatch(cx, hy - hh - 60, cx + hr + 4, hy - hh + 6, 3, -.2, .25);
      P(() => { ctx.moveTo(cx - hr - 4, hy - hh + 14); ctx.quadraticCurveTo(cx - hr - 8, hy + 20, cx - hr - 2, hy + 30); ctx.moveTo(cx + hr + 4, hy - hh + 14); ctx.quadraticCurveTo(cx + hr + 8, hy + 20, cx + hr + 2, hy + 30); }); ctx.strokeStyle = l.hair; ctx.lineWidth = 6; ctx.stroke();
    } else if (l.hood) {
      P(() => { ctx.moveTo(cx - hr - 8, hy + 30); ctx.quadraticCurveTo(cx - hr - 12, hy - hh - 12, cx, hy - hh - 10); ctx.quadraticCurveTo(cx + hr + 12, hy - hh - 12, cx + hr + 8, hy + 30); ctx.lineTo(cx + hr - 2, hy + 14); ctx.quadraticCurveTo(cx + hr, hy - hh + 4, cx, hy - hh + 2); ctx.quadraticCurveTo(cx - hr, hy - hh + 4, cx - hr + 2, hy + 14); ctx.closePath(); }); fillStroke(l.hood, 1.1);
    }
    if (l.helm) {
      const hc = l.helm === 'dragon' ? '#5a5a5a' : l.helm === 'gondor' ? '#ececee' : '#b8b8b0';
      P(() => { ctx.moveTo(cx - hr - 3, hy - 2); ctx.quadraticCurveTo(cx - hr - 3, hy - hh - 10, cx, hy - hh - 10); ctx.quadraticCurveTo(cx + hr + 3, hy - hh - 10, cx + hr + 3, hy - 2); ctx.lineTo(cx + hr - 3, hy - 6); ctx.quadraticCurveTo(cx, hy - 14, cx - hr + 3, hy - 6); ctx.closePath(); }); fillStroke(hc, 1.1);
      P(() => { ctx.moveTo(cx - 2, hy - 12); ctx.lineTo(cx - 2, hy + 4); ctx.lineTo(cx + 2, hy + 4); ctx.lineTo(cx + 2, hy - 12); }); fillStroke(hc, .8);
      if (l.helm === 'star') { P(() => star(cx, hy - hh - 2, 5)); fillStroke('#f6f0d0', .6); }
      if (l.helm === 'horse') { P(() => { ctx.moveTo(cx, hy - hh - 10); ctx.quadraticCurveTo(cx + 30, hy - hh - 20, cx + 34, hy + 30); ctx.quadraticCurveTo(cx + 20, hy - hh, cx, hy - hh - 6); }); fillStroke('#f6f0d0', .8); }
      if (l.helm === 'gondor') for (const sd of [-1, 1]) { P(() => { ctx.moveTo(cx + sd * (hr + 1), hy - 12); ctx.quadraticCurveTo(cx + sd * (hr + 18), hy - 30, cx + sd * (hr + 14), hy - 52); ctx.quadraticCurveTo(cx + sd * (hr + 8), hy - 30, cx + sd * (hr - 2), hy - 22); ctx.closePath(); }); fillStroke('#fbfbf6', .8); ctx.strokeStyle = 'rgba(42,31,20,.4)'; ctx.lineWidth = .5; P(() => { for (let k = 0; k < 4; k++) { ctx.moveTo(cx + sd * (hr + 2 + k * 2), hy - 18 - k * 6); ctx.lineTo(cx + sd * (hr + 8 + k * 2), hy - 24 - k * 7); } }); ctx.stroke(); }
      if (l.helm === 'plume') { P(() => { ctx.moveTo(cx, hy - hh - 10); ctx.quadraticCurveTo(cx - 10, hy - hh - 40, cx + 30, hy - hh - 30); ctx.quadraticCurveTo(cx + 44, hy - hh - 10, cx + 36, hy + 10); ctx.quadraticCurveTo(cx + 24, hy - hh - 10, cx + 4, hy - hh - 8); ctx.closePath(); }); fillStroke('#fbfbf6', .8); }
      if (l.helm === 'dragon') { P(() => { ctx.moveTo(cx - 6, hy - hh - 8); ctx.quadraticCurveTo(cx, hy - hh - 30, cx + 16, hy - hh - 26); ctx.lineTo(cx + 8, hy - hh - 18); ctx.lineTo(cx + 6, hy - hh - 8); ctx.closePath(); }); fillStroke('#c9a227', .8); }
    }
    if (l.crown) {
      const cc = l.crown === 'gold' ? '#e2b62f' : '#e0e0e0';
      P(() => { ctx.moveTo(cx - hr + 1, hy - hh + 10); for (let k = 0; k <= 6; k++) ctx.lineTo(cx - hr + 1 + k * (2 * hr - 2) / 6, hy - hh + (k % 2 ? -6 : 2)); ctx.lineTo(cx + hr - 1, hy - hh + 10); ctx.closePath(); }); fillStroke(cc, 1);
      P(() => ctx.arc(cx, hy - hh + 4, 2.2, 0, Math.PI * 2)); ctx.fillStyle = '#9b2a1b'; ctx.fill();
    }
    if (l.circlet) {
      P(() => ctx.ellipse(cx, hy - hh + 12, hr - 1, 4, 0, Math.PI * .05, Math.PI * .95, true)); ctx.strokeStyle = l.circlet === '#ffffff' ? '#e2b62f' : l.circlet; ctx.lineWidth = 2; ctx.stroke();
      if (l.gem) glow(cx, hy - hh + 9, 18, 'rgba(255,255,240,.95)');
      P(() => ctx.arc(cx, hy - hh + 9, 2.4, 0, Math.PI * 2)); fillStroke(l.circlet, .6);
    }
    if (l.leaves) { for (let k = 0; k < 9; k++) { const a = Math.PI * (1.1 + k * .1); P(() => ctx.ellipse(cx + Math.cos(a) * hr, hy - 4 + Math.sin(a) * hh, 5, 2.5, a, 0, Math.PI * 2)); fillStroke(k % 3 ? '#6b8a3a' : '#a5432a', .6); } }
    if (l.flowers) { for (let k = 0; k < 5; k++) { const a = Math.PI * (1.2 + k * .15); P(() => ctx.arc(cx + Math.cos(a) * hr, hy - 2 + Math.sin(a) * hh, 3, 0, Math.PI * 2)); fillStroke('#f6f6ee', .6); } }
    item(l, cx, hy);
    if (l.bird) { P(() => { ctx.moveTo(cx + 56, hy + 44); ctx.quadraticCurveTo(cx + 64, hy + 30, cx + 74, hy + 40); ctx.quadraticCurveTo(cx + 66, hy + 50, cx + 56, hy + 44); }); fillStroke('#7a5a3a', .8); }
  }
  function hairStrands(cx, y, hr, len) { ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = .6; P(() => { for (let k = -4; k <= 4; k++) { ctx.moveTo(cx + k * hr / 4, y); ctx.quadraticCurveTo(cx + k * hr / 3.2, y + len * .5, cx + k * hr / 3.6 * 1.3, y + len); } }); ctx.stroke(); }
  function shade(hex) { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.min(255, Math.round(v * .75 + 64)); return `rgb(${f(n >> 16 & 255)},${f(n >> 8 & 255)},${f(n & 255)})`; }
  function star(x, y, r) { for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? r * .4 : r; k ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); }
  function ringShape(x, y, r, col, gem) {
    P(() => ctx.ellipse(x, y, r, r * .45, 0, 0, Math.PI * 2)); ctx.strokeStyle = INK; ctx.lineWidth = r * .42; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = r * .3; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = r * .07; P(() => ctx.ellipse(x, y - r * .05, r * .92, r * .38, 0, Math.PI * 1.1, Math.PI * 1.6)); ctx.stroke();
    if (gem) { glow(x, y - r * .45, r * 1.2, gem.replace(')', ',.7)').replace('rgb', 'rgba')); P(() => { ctx.moveTo(x, y - r * .9); ctx.lineTo(x + r * .3, y - r * .5); ctx.lineTo(x, y - r * .25); ctx.lineTo(x - r * .3, y - r * .5); ctx.closePath(); }); fillStroke(gem, .8); }
  }
  function item(l, cx, hy) {
    const it = l.item;
    if (it === 'staff') { P(() => { ctx.moveTo(cx + 62, H); ctx.lineTo(cx + 66, hy - 50); }); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = l.staffCol || '#7a5a3a'; ctx.lineWidth = 4; ctx.stroke(); P(() => ctx.arc(cx + 66, hy - 54, 6, 0, Math.PI * 2)); fillStroke(l.staffCol || '#7a5a3a', 1); }
    else if (it === 'sword') { P(() => { ctx.moveTo(cx - 64, H); ctx.lineTo(cx - 64, hy - 30); ctx.lineTo(cx - 60, hy - 38); ctx.lineTo(cx - 56, hy - 30); ctx.lineTo(cx - 56, H); ctx.closePath(); }); fillStroke(l.blade || '#dfe3e6', 1); P(() => ctx.rect(cx - 74, hy + 74, 28, 5)); fillStroke('#c9a227', 1); }
    else if (it === 'bow') { P(() => { ctx.moveTo(cx + 50, hy - 40); ctx.quadraticCurveTo(cx + 100, hy + 40, cx + 50, H); }); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = '#8a5f3a'; ctx.lineWidth = 2.4; ctx.stroke(); P(() => { ctx.moveTo(cx + 50, hy - 40); ctx.lineTo(cx + 50, H); }); ctx.strokeStyle = INK; ctx.lineWidth = .6; ctx.stroke(); }
    else if (it === 'axe') { P(() => { ctx.moveTo(cx - 62, H); ctx.lineTo(cx - 62, hy - 20); }); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 3; ctx.stroke(); P(() => { ctx.moveTo(cx - 62, hy - 18); ctx.quadraticCurveTo(cx - 90, hy - 30, cx - 88, hy - 4); ctx.quadraticCurveTo(cx - 80, hy + 4, cx - 62, hy + 2); ctx.closePath(); }); fillStroke('#cfd3d6', 1); }
    else if (it === 'hammer') { P(() => { ctx.moveTo(cx - 62, H); ctx.lineTo(cx - 62, hy); }); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 3; ctx.stroke(); P(() => ctx.rect(cx - 76, hy - 12, 28, 14)); fillStroke('#9a9ea2', 1); }
    else if (it === 'spear') { P(() => { ctx.moveTo(cx + 64, H); ctx.lineTo(cx + 64, hy - 60); }); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 2.4; ctx.stroke(); P(() => { ctx.moveTo(cx + 64, hy - 84); ctx.quadraticCurveTo(cx + 72, hy - 66, cx + 64, hy - 58); ctx.quadraticCurveTo(cx + 56, hy - 66, cx + 64, hy - 84); }); fillStroke('#e6eaee', 1); }
    else if (it === 'shield') { P(() => ctx.ellipse(cx - 70, hy + 80, 24, 30, 0, 0, Math.PI * 2)); fillStroke('#2f5d8a', 1.2); P(() => star(cx - 70, hy + 80, 12)); fillStroke('#e8e8e8', .6); }
    else if (it === 'harp') { P(() => { ctx.moveTo(cx - 80, H - 6); ctx.quadraticCurveTo(cx - 88, hy + 30, cx - 60, hy + 40); ctx.lineTo(cx - 54, H - 6); ctx.closePath(); }); ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = 'rgba(42,31,20,.6)'; ctx.lineWidth = .5; P(() => { for (let k = 0; k < 6; k++) { ctx.moveTo(cx - 78 + k * 4, H - 6); ctx.lineTo(cx - 72 + k * 3, hy + 40 + k); } }); ctx.stroke(); }
    else if (it === 'horn') { P(() => { ctx.moveTo(cx + 40, hy + 80); ctx.quadraticCurveTo(cx + 70, hy + 100, cx + 86, hy + 70); ctx.lineTo(cx + 96, hy + 74); ctx.quadraticCurveTo(cx + 76, hy + 112, cx + 38, hy + 88); ctx.closePath(); }); fillStroke('#e8dcc0', 1); P(() => { ctx.moveTo(cx + 54, hy + 86); ctx.lineTo(cx + 56, hy + 96); ctx.moveTo(cx + 70, hy + 84); ctx.lineTo(cx + 74, hy + 94); }); ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 2; ctx.stroke(); }
    else if (it === 'palantir') { glow(cx + 60, hy + 92, 30, 'rgba(255,120,40,.5)'); P(() => ctx.arc(cx + 60, hy + 92, 14, 0, Math.PI * 2)); fillStroke('#1d1d24', 1); P(() => ctx.arc(cx + 55, hy + 87, 4, 0, Math.PI * 2)); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fill(); }
    else if (it === 'mug') { P(() => { ctx.rect(cx + 44, hy + 78, 22, 28); }); fillStroke('#a07a4a', 1); P(() => { ctx.moveTo(cx + 66, hy + 84); ctx.quadraticCurveTo(cx + 78, hy + 92, cx + 66, hy + 100); }); ctx.lineWidth = 2; ctx.stroke(); P(() => ctx.ellipse(cx + 55, hy + 78, 12, 5, 0, 0, Math.PI * 2)); fillStroke('#fbf6e6', .8); }
    else if (it === 'mushrooms') { P(() => { ctx.moveTo(cx + 36, hy + 90); ctx.lineTo(cx + 84, hy + 90); ctx.lineTo(cx + 78, hy + 112); ctx.lineTo(cx + 42, hy + 112); ctx.closePath(); }); fillStroke('#c9a46c', 1); for (let k = 0; k < 4; k++) { P(() => ctx.arc(cx + 46 + k * 10, hy + 90, 6, Math.PI, 0)); fillStroke(k % 2 ? '#e8dcc0' : '#c49a6c', .7); } }
    else if (it === 'silmaril') { glow(cx + 58, hy + 92, 34, 'rgba(255,255,245,.95)'); P(() => star(cx + 58, hy + 92, 9)); fillStroke('#ffffff', .6); }
    if (it === 'ring' || l.ring) { const x = it === 'ring' ? cx + 60 : cx - 40, y = it === 'ring' ? hy + 92 : hy + 104; glow(x, y, 20, l.ring === '#e2b62f' ? 'rgba(255,200,80,.6)' : 'rgba(220,235,255,.7)'); ringShape(x, y, 9, l.ring || '#e2b62f', l.ring && l.ring !== '#e2b62f' ? (l.ring === '#ffffff' ? 'rgb(240,240,255)' : 'rgb(63,111,208)') : null); }
  }
  // criaturas y figuras especiales
  const CREATURE_X = {};
  function creature(id, c) {
    if (CREATURE_X[id] && (ctx.wash || !CREATURES.has(id))) { CREATURE_X[id](c); return; }
    const cx = W / 2;
    switch (id) {
      case 'glaurung': case 'smaug': {
        const body = id === 'smaug' ? '#a3261b' : '#8a8a2a', belly = id === 'smaug' ? '#e2b62f' : '#d8c86a';
        sky('dark', H); if (id === 'smaug') { ctx.fillStyle = 'rgba(226,182,47,.6)'; for (let i = 0; i < 60; i++) { P(() => ctx.arc(R() * W, 170 + R() * 30, 2 + R() * 3, 0, Math.PI * 2)); ctx.fill(); } }
        if (id === 'smaug') { P(() => { ctx.moveTo(120, 120); ctx.lineTo(30, 30); ctx.lineTo(60, 100); ctx.lineTo(20, 80); ctx.lineTo(70, 140); ctx.closePath(); }); fillStroke('#6b1a12', 1); }
        P(() => { ctx.moveTo(60, H); ctx.bezierCurveTo(90, 120, 150, 140, 190, 90); ctx.lineTo(230, 70); ctx.bezierCurveTo(200, 120, 150, 160, 130, H); ctx.closePath(); }); fillStroke(body, 1.3);
        ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = .7; P(() => { for (let k = 0; k < 10; k++) { const tt = k / 10, x = 80 + tt * 130, y = H - tt * 120; ctx.moveTo(x, y); ctx.lineTo(x + 18, y + 10); } }); ctx.stroke();
        P(() => { ctx.moveTo(185, 95); ctx.lineTo(205, 60); ctx.lineTo(290, 70); ctx.lineTo(320, 88); ctx.lineTo(290, 98); ctx.lineTo(300, 110); ctx.lineTo(250, 108); ctx.lineTo(215, 105); ctx.closePath(); }); fillStroke(body, 1.3);
        P(() => { ctx.moveTo(250, 98); for (let k = 0; k < 6; k++) { ctx.lineTo(258 + k * 7, k % 2 ? 98 : 104); } }); ctx.strokeStyle = '#fbf6e6'; ctx.lineWidth = 1.4; ctx.stroke();
        P(() => { ctx.moveTo(210, 62); ctx.lineTo(196, 30); ctx.lineTo(222, 60); ctx.moveTo(228, 64); ctx.lineTo(222, 34); ctx.lineTo(238, 64); }); fillStroke('#e8dcc0', 1);
        glow(255, 76, 10, 'rgba(255,200,40,.9)'); P(() => ctx.ellipse(255, 76, 5, 2.5, -.2, 0, Math.PI * 2)); ctx.fillStyle = '#ffd34a'; ctx.fill(); P(() => ctx.ellipse(255, 76, 1, 2.4, 0, 0, Math.PI * 2)); ctx.fillStyle = INK; ctx.fill();
        if (id === 'smaug') { glow(330, 96, 40, 'rgba(255,120,30,.6)'); }
        P(() => { ctx.moveTo(110, H); ctx.bezierCurveTo(130, 160, 170, 140, 200, 100); }); ctx.strokeStyle = belly; ctx.lineWidth = 6; ctx.stroke();
        break;
      }
      case 'balrog': sky('dark', H); glow(cx, 120, 140, 'rgba(255,90,20,.7)');
        P(() => { ctx.moveTo(cx - 20, 70); ctx.quadraticCurveTo(cx - 120, 10, cx - 170, 60); ctx.quadraticCurveTo(cx - 120, 70, cx - 60, 120); ctx.closePath(); ctx.moveTo(cx + 20, 70); ctx.quadraticCurveTo(cx + 120, 10, cx + 170, 60); ctx.quadraticCurveTo(cx + 120, 70, cx + 60, 120); ctx.closePath(); }); fillStroke('#1d1712', 1);
        P(() => { ctx.moveTo(cx - 60, H); ctx.quadraticCurveTo(cx - 50, 100, cx - 26, 90); ctx.lineTo(cx + 26, 90); ctx.quadraticCurveTo(cx + 50, 100, cx + 60, H); ctx.closePath(); }); fillStroke('#2a1f14', 1.2);
        P(() => ctx.ellipse(cx, 70, 22, 26, 0, 0, Math.PI * 2)); fillStroke('#2a1f14', 1.2);
        P(() => { ctx.moveTo(cx - 16, 54); ctx.quadraticCurveTo(cx - 36, 40, cx - 30, 14); ctx.quadraticCurveTo(cx - 26, 36, cx - 8, 46); ctx.moveTo(cx + 16, 54); ctx.quadraticCurveTo(cx + 36, 40, cx + 30, 14); ctx.quadraticCurveTo(cx + 26, 36, cx + 8, 46); }); fillStroke('#3a2f24', 1);
        ctx.fillStyle = '#ffb347'; for (const s of [-1, 1]) { P(() => ctx.ellipse(cx + s * 8, 68, 4, 2, 0, 0, Math.PI * 2)); ctx.fill(); }
        P(() => { ctx.moveTo(cx + 50, 150); ctx.bezierCurveTo(cx + 120, 120, cx + 90, 190, cx + 160, 170); }); ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 2; ctx.stroke();
        smoke(cx - 10, 30, 30, 'rgba(30,20,15,.35)'); break;
      case 'shelob': if (!c) { /* fondo ya pintado */ } else { sky('dark', H); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, 0, W, H); }
        ctx.strokeStyle = 'rgba(240,240,240,.35)'; ctx.lineWidth = .6; P(() => { for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; ctx.moveTo(cx, 90); ctx.lineTo(cx + Math.cos(a) * 200, 90 + Math.sin(a) * 140); } for (let r = 20; r < 200; r += 22) ctx.ellipse(cx, 90, r, r * .7, 0, 0, Math.PI * 2); }); ctx.stroke();
        ctx.strokeStyle = '#1d1712'; ctx.lineWidth = 4;
        for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { P(() => { ctx.moveTo(cx + s * 20, 110 + k * 8); ctx.quadraticCurveTo(cx + s * (70 + k * 10), 50 + k * 20, cx + s * (110 + k * 12), 150 + k * 12); }); ctx.stroke(); }
        P(() => ctx.ellipse(cx, 140, 40, 34, 0, 0, Math.PI * 2)); fillStroke('#2a1f14', 1.2);
        P(() => ctx.ellipse(cx, 104, 22, 18, 0, 0, Math.PI * 2)); fillStroke('#2a1f14', 1.2);
        ctx.fillStyle = '#9be36a'; for (let k = 0; k < 8; k++) { P(() => ctx.arc(cx - 12 + (k % 4) * 8, 98 + Math.floor(k / 4) * 6, 2.4, 0, Math.PI * 2)); ctx.fill(); }
        break;
      case 'treebeard': sky('day', H); forest(170, 12, 10, 'round');
        P(() => { ctx.moveTo(cx - 50, H); ctx.lineTo(cx - 40, 60); ctx.quadraticCurveTo(cx, 30, cx + 40, 60); ctx.lineTo(cx + 50, H); ctx.closePath(); }); fillStroke('#8a6a4a', 1.3);
        ctx.strokeStyle = 'rgba(42,31,20,.5)'; ctx.lineWidth = .8; P(() => { for (let k = -4; k <= 4; k++) { ctx.moveTo(cx + k * 9, 70); ctx.quadraticCurveTo(cx + k * 11, 130, cx + k * 10, H); } }); ctx.stroke();
        P(() => { ctx.moveTo(cx - 40, 64); ctx.lineTo(cx - 80, 20); ctx.moveTo(cx - 60, 40); ctx.lineTo(cx - 90, 44); ctx.moveTo(cx + 40, 64); ctx.lineTo(cx + 84, 16); ctx.moveTo(cx + 64, 38); ctx.lineTo(cx + 96, 48); }); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
        for (const [x, y] of [[cx - 80, 20], [cx - 90, 44], [cx + 84, 16], [cx + 96, 48], [cx, 40]]) { P(() => ctx.arc(x, y, 14, 0, Math.PI * 2)); fillStroke('#7d8f55', .8); }
        ctx.fillStyle = '#1d1712'; for (const s of [-1, 1]) { P(() => ctx.ellipse(cx + s * 14, 86, 5, 3, 0, 0, Math.PI * 2)); ctx.fill(); }
        ctx.fillStyle = 'rgba(180,220,120,.8)'; for (const s of [-1, 1]) { P(() => ctx.arc(cx + s * 14, 86, 1.6, 0, Math.PI * 2)); ctx.fill(); }
        P(() => { ctx.moveTo(cx - 26, 106); ctx.quadraticCurveTo(cx, 180, cx + 26, 106); ctx.closePath(); }); fillStroke('#8fa06a', 1); break;
      case 'gollum': sky('night', H); sea(160, '#4a5a64');
        P(() => { ctx.moveTo(cx - 40, H); ctx.quadraticCurveTo(cx - 36, 130, cx - 10, 124); ctx.lineTo(cx + 10, 124); ctx.quadraticCurveTo(cx + 36, 130, cx + 40, H); ctx.closePath(); }); fillStroke('#cfc6ae', 1);
        P(() => ctx.ellipse(cx, 92, 30, 34, 0, 0, Math.PI * 2)); fillStroke('#d8d0b8', 1.2);
        for (const s of [-1, 1]) { P(() => { ctx.moveTo(cx + s * 26, 86); ctx.lineTo(cx + s * 52, 70); ctx.lineTo(cx + s * 28, 100); ctx.closePath(); }); fillStroke('#d8d0b8', 1); }
        for (const s of [-1, 1]) { P(() => ctx.ellipse(cx + s * 12, 88, 10, 12, 0, 0, Math.PI * 2)); fillStroke('#e8f0f4', 1); P(() => ctx.arc(cx + s * 12, 90, 5, 0, Math.PI * 2)); ctx.fillStyle = '#3f7fb0'; ctx.fill(); P(() => ctx.arc(cx + s * 12, 90, 2.2, 0, Math.PI * 2)); ctx.fillStyle = INK; ctx.fill(); }
        P(() => { ctx.moveTo(cx - 10, 112); ctx.quadraticCurveTo(cx, 116, cx + 10, 112); }); ctx.stroke();
        ctx.strokeStyle = INK; ctx.lineWidth = .7; P(() => { for (let k = -2; k <= 2; k++) { ctx.moveTo(cx + k * 6, 60); ctx.quadraticCurveTo(cx + k * 9, 50, cx + k * 12, 56); } }); ctx.stroke();
        glow(cx + 60, 170, 20, 'rgba(255,200,80,.6)'); ringShape(cx + 60, 170, 8, '#e2b62f'); break;
      case 'witchking': case 'nazgul': sky('dark', H); glow(cx, 80, 90, 'rgba(160,190,220,.25)');
        P(() => { ctx.moveTo(cx - 90, H); ctx.quadraticCurveTo(cx - 60, 110, cx - 34, 60); ctx.quadraticCurveTo(cx, 10, cx + 34, 60); ctx.quadraticCurveTo(cx + 60, 110, cx + 90, H); ctx.closePath(); }); fillStroke('#141010', 1.3);
        P(() => ctx.ellipse(cx, 78, 20, 26, 0, 0, Math.PI * 2)); ctx.fillStyle = '#000'; ctx.fill();
        ctx.fillStyle = '#cfe0ff'; for (const s of [-1, 1]) { P(() => ctx.ellipse(cx + s * 8, 76, 3, 1.5, 0, 0, Math.PI * 2)); ctx.fill(); }
        if (id === 'witchking') { P(() => { ctx.moveTo(cx - 24, 46); for (let k = 0; k <= 8; k++) ctx.lineTo(cx - 24 + k * 6, k % 2 ? 26 : 44); ctx.lineTo(cx + 24, 50); ctx.lineTo(cx - 24, 50); ctx.closePath(); }); fillStroke('#c9c9c0', 1); }
        P(() => { ctx.moveTo(cx - 74, H); ctx.lineTo(cx - 70, 60); }); ctx.strokeStyle = '#9aa0a6'; ctx.lineWidth = 3; ctx.stroke(); break;
      case 'sauron': sky('dark', H); glow(cx, 90, 160, 'rgba(255,90,20,.55)');
        P(() => { ctx.moveTo(cx - 100, H); ctx.quadraticCurveTo(cx - 80, 120, cx - 30, 110); ctx.lineTo(cx + 30, 110); ctx.quadraticCurveTo(cx + 80, 120, cx + 100, H); ctx.closePath(); }); fillStroke('#1d1712', 1.3);
        for (const s of [-1, 1]) { P(() => { ctx.moveTo(cx + s * 30, 112); ctx.lineTo(cx + s * 70, 100); ctx.lineTo(cx + s * 76, 120); ctx.lineTo(cx + s * 40, 130); ctx.closePath(); }); fillStroke('#2a2420', 1); }
        P(() => { ctx.moveTo(cx - 26, 116); ctx.lineTo(cx - 30, 60); ctx.lineTo(cx - 40, 20); ctx.lineTo(cx - 20, 44); ctx.lineTo(cx - 10, 8); ctx.lineTo(cx, 40); ctx.lineTo(cx + 10, 8); ctx.lineTo(cx + 20, 44); ctx.lineTo(cx + 40, 20); ctx.lineTo(cx + 30, 60); ctx.lineTo(cx + 26, 116); ctx.closePath(); }); fillStroke('#2a2420', 1.3);
        P(() => { ctx.moveTo(cx - 18, 76); ctx.lineTo(cx + 18, 76); ctx.moveTo(cx, 66); ctx.lineTo(cx, 104); }); ctx.strokeStyle = '#ff9a3a'; ctx.lineWidth = 2; ctx.stroke();
        glow(cx + 70, 160, 22, 'rgba(255,200,80,.7)'); ringShape(cx + 70, 160, 9, '#e2b62f'); break;
      case 'morgoth': sky('dark', H); smoke(60, 160, 120); smoke(300, 160, 120);
        P(() => { ctx.moveTo(cx - 130, H); ctx.quadraticCurveTo(cx - 100, 110, cx - 40, 100); ctx.lineTo(cx + 40, 100); ctx.quadraticCurveTo(cx + 100, 110, cx + 130, H); ctx.closePath(); }); fillStroke('#0f0c0a', 1.3);
        P(() => { ctx.moveTo(cx - 30, 104); ctx.lineTo(cx - 32, 50); ctx.quadraticCurveTo(cx, 30, cx + 32, 50); ctx.lineTo(cx + 30, 104); ctx.closePath(); }); fillStroke('#2a2420', 1.3);
        P(() => { ctx.moveTo(cx - 34, 52); for (let k = 0; k <= 8; k++) ctx.lineTo(cx - 34 + k * 8.5, k % 2 ? 20 : 46); ctx.lineTo(cx + 34, 56); ctx.closePath(); }); fillStroke('#3a3a3a', 1.2);
        for (const dx of [-17, 0, 17]) { glow(cx + dx, 44, 16, 'rgba(255,255,240,.95)'); P(() => star(cx + dx, 44, 5)); fillStroke('#fff', .5); }
        ctx.fillStyle = '#ff6a2a'; for (const s of [-1, 1]) { P(() => ctx.ellipse(cx + s * 11, 74, 4, 2, 0, 0, Math.PI * 2)); ctx.fill(); }
        P(() => { ctx.moveTo(cx + 90, H); ctx.lineTo(cx + 110, 90); }); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(); P(() => ctx.rect(cx + 92, 70, 36, 24)); fillStroke('#2a2420', 1); break;
    }
  }
  // objetos: anillos y Silmarils
  function objectArt(c) {
    const cx = W / 2, cy = 100;
    if (c.obj === 'silmaril') {
      sky('night', H); ctx.globalAlpha = .45; for (const [x, col] of [[90, 'rgba(230,235,255,.9)'], [270, 'rgba(255,220,120,.9)']]) { glow(x, 80, 70, col); tree(x, 190, 18, 'round'); } ctx.globalAlpha = 1;
      glow(cx, cy, 120, 'rgba(255,255,250,.95)');
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1; P(() => { for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; ctx.moveTo(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26); ctx.lineTo(cx + Math.cos(a) * (60 + (k % 2) * 30), cy + Math.sin(a) * (60 + (k % 2) * 30)); } }); ctx.stroke();
      P(() => { ctx.moveTo(cx, cy - 26); ctx.lineTo(cx + 22, cy - 8); ctx.lineTo(cx + 14, cy + 22); ctx.lineTo(cx - 14, cy + 22); ctx.lineTo(cx - 22, cy - 8); ctx.closePath(); }); fillStroke('rgba(250,252,255,.95)', 1);
      ctx.strokeStyle = 'rgba(120,150,200,.8)'; ctx.lineWidth = .8; P(() => { ctx.moveTo(cx, cy - 26); ctx.lineTo(cx, cy + 22); ctx.moveTo(cx - 22, cy - 8); ctx.lineTo(cx + 14, cy + 22); ctx.moveTo(cx + 22, cy - 8); ctx.lineTo(cx - 14, cy + 22); ctx.moveTo(cx - 22, cy - 8); ctx.lineTo(cx + 22, cy - 8); }); ctx.stroke();
      return;
    }
    if (c.obj === 'unico') {
      sky('dark', H); glow(cx, cy, 150, 'rgba(255,100,20,.55)');
      ctx.save(); ctx.translate(cx, cy);
      P(() => ctx.ellipse(0, 0, 80, 36, 0, 0, Math.PI * 2)); ctx.strokeStyle = '#3a2a10'; ctx.lineWidth = 26; ctx.stroke();
      const g = ctx.createLinearGradient(0, -40, 0, 40); g.addColorStop(0, '#fff0a0'); g.addColorStop(.5, '#e2b62f'); g.addColorStop(1, '#8a6410');
      ctx.strokeStyle = g; ctx.lineWidth = 22; ctx.stroke();
      ctx.font = '10px Uncial, serif'; ctx.fillStyle = 'rgba(255,90,30,.95)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const txt = 'ash nazg durbatulûk · ash nazg gimbatul · ash nazg thrakatulûk · ';
      for (let i = 0; i < txt.length; i++) { const a = i / txt.length * Math.PI * 2; ctx.save(); ctx.translate(Math.cos(a) * 80, Math.sin(a) * 36); ctx.rotate(a + Math.PI / 2); ctx.fillText(txt[i], 0, 0); ctx.restore(); }
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3; P(() => ctx.ellipse(0, -2, 76, 32, 0, Math.PI * 1.15, Math.PI * 1.55)); ctx.stroke();
      ctx.restore(); return;
    }
    if (c.obj === 'tres') {
      sky('night', H);
      const gem = c.id === 'narya' ? 'rgb(208,48,40)' : c.id === 'nenya' ? 'rgb(240,244,255)' : 'rgb(63,111,208)';
      const col = c.id === 'narya' ? '#e2b62f' : c.id === 'nenya' ? '#e8eaee' : '#e2b62f';
      glow(cx, cy, 120, c.id === 'narya' ? 'rgba(255,120,60,.5)' : 'rgba(200,220,255,.55)');
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = .8; P(() => star(cx, cy, 90)); ctx.stroke();
      ringShape(cx, cy + 20, 46, col, gem); return;
    }
    if (c.obj === 'siete') {
      sky('dark', H); glow(cx, 140, 120, 'rgba(255,130,40,.4)');
      P(() => { ctx.moveTo(cx - 80, H - 10); ctx.lineTo(cx - 60, 150); ctx.lineTo(cx - 90, 140); ctx.lineTo(cx + 100, 140); ctx.lineTo(cx + 60, 150); ctx.lineTo(cx + 80, H - 10); ctx.closePath(); }); fillStroke('#4a4a4a', 1.2);
      ringShape(cx, 110, 34, '#e2b62f', 'rgb(208,48,40)');
      P(() => { ctx.moveTo(cx + 110, 30); ctx.lineTo(cx + 70, 100); }); ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 5; ctx.stroke(); P(() => { ctx.save(); ctx.translate(cx + 110, 30); ctx.rotate(.5); ctx.rect(-16, -9, 32, 18); ctx.restore(); }); fillStroke('#9a9ea2', 1);
      return;
    }
    if (c.obj === 'nueve') {
      sky('dark', H);
      for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 - Math.PI / 2, x = cx + Math.cos(a) * 130, y = cy + 10 + Math.sin(a) * 70; ctx.globalAlpha = .55; figure(x, y + 26, 10, '#0f0c0a'); ctx.globalAlpha = 1; }
      for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 - Math.PI / 2; ringShape(cx + Math.cos(a) * 64, cy + Math.sin(a) * 40, 11, '#d8d8d0'); }
      glow(cx, cy, 30, 'rgba(160,190,220,.4)');
    }
  }

  // ================= ampliación: más figuras, criaturas y lugares =================
  function river(pts, w, col) {
    P(() => { ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); } const l = pts[pts.length - 1]; ctx.lineTo(l[0], l[1]); });
    ctx.strokeStyle = INK; ctx.lineWidth = w + 2; ctx.stroke(); ctx.strokeStyle = col || '#a9c0c4'; ctx.lineWidth = w; ctx.stroke();
  }
  function waterfall(x0, x1, y0, y1, tint) {
    ctx.fillStyle = tint || '#d6e2e2'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1; P(() => { for (let x = x0 + 2; x < x1; x += 3.5) { ctx.moveTo(x, y0); ctx.quadraticCurveTo(x + 1, (y0 + y1) / 2, x + (R() - .5) * 3, y1); } }); ctx.stroke();
    ctx.strokeStyle = 'rgba(42,31,20,.35)'; ctx.lineWidth = .5; P(() => { for (let x = x0 + 4; x < x1; x += 9) { ctx.moveTo(x, y0); ctx.lineTo(x + 1, y1); } }); ctx.stroke();
    glow((x0 + x1) / 2, y1, (x1 - x0) * .7, 'rgba(255,255,255,.7)');
  }
  function stones(list, col) { for (const [x, y, s] of list) { P(() => { ctx.moveTo(x - s, y); ctx.lineTo(x - s * .8, y - s * 3); ctx.quadraticCurveTo(x, y - s * 3.6, x + s * .8, y - s * 3); ctx.lineTo(x + s, y); ctx.closePath(); }); fillStroke(col || '#cfc5ae', .8); hatch(x, y - s * 3.4, x + s, y, 2, .2, .3); } }
  function mound(x, y, w, h, col) { P(() => { ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x, y - h * 2, x + w, y); ctx.closePath(); }); fillStroke(col || '#bcc78a', 1); ctx.strokeStyle = 'rgba(42,31,20,.3)'; ctx.lineWidth = .5; P(() => { for (let k = 0; k < 8; k++) { const xx = x - w * .6 + k * w * .16; ctx.moveTo(xx, y - h * .8 + Math.abs(k - 4) * h * .12); ctx.lineTo(xx + 2, y - 3); } }); ctx.stroke(); }
  function eagle(x, y, s, col) {
    for (const d of [-1, 1]) {
      ctx.save(); ctx.translate(x, y); ctx.scale(d, 1);
      P(() => { ctx.moveTo(0, 0); ctx.quadraticCurveTo(s * 1.6, -s * 2.2, s * 4.2, -s * 1.6); for (let k = 0; k < 6; k++) { const f = k / 6; ctx.lineTo(s * (4.2 - f * 3.2) - s * .1, -s * (1.6 - f * 1.4) + s * .55); ctx.lineTo(s * (4.0 - (k + 1) / 6 * 3.2), -s * (1.6 - (k + 1) / 6 * 1.4)); } ctx.lineTo(s * .5, s * .3); ctx.closePath(); });
      fillStroke(col || '#7a5a3a', .9);
      ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = .5; P(() => { for (let k = 1; k < 6; k++) { ctx.moveTo(s * .6 + k * s * .5, -s * .3 - k * s * .15); ctx.lineTo(s * .9 + k * s * .5, -s * 1 - k * s * .08); } }); ctx.stroke();
      ctx.restore();
    }
    P(() => ctx.ellipse(x, y + s * .4, s * .55, s * 1.1, 0, 0, Math.PI * 2)); fillStroke(col || '#7a5a3a', .9);
    P(() => ctx.arc(x, y - s * .6, s * .42, 0, Math.PI * 2)); fillStroke('#e8dcc0', .8);
    P(() => { ctx.moveTo(x - s * .12, y - s * .5); ctx.lineTo(x, y - s * .1); ctx.lineTo(x + s * .12, y - s * .5); }); fillStroke('#e2b62f', .6);
    P(() => { ctx.moveTo(x - s * .4, y + s * 1.4); ctx.lineTo(x, y + s * 2); ctx.lineTo(x + s * .4, y + s * 1.4); ctx.closePath(); }); fillStroke(col || '#7a5a3a', .8);
  }
  function horseHead(col, mane) {
    P(() => { ctx.moveTo(96, 200); ctx.bezierCurveTo(100, 140, 125, 92, 160, 66); ctx.lineTo(168, 40); ctx.lineTo(180, 62); ctx.lineTo(188, 44); ctx.lineTo(192, 66); ctx.quadraticCurveTo(232, 82, 268, 124); ctx.quadraticCurveTo(278, 142, 260, 150); ctx.quadraticCurveTo(232, 152, 206, 136); ctx.quadraticCurveTo(194, 166, 214, 200); ctx.closePath(); });
    fillStroke(col, 1.4);
    hatch(100, 120, 170, 200, 4, -.4, .15);
    P(() => { for (let k = 0; k < 14; k++) { const tt = k / 14, x = 100 + tt * 64, y = 196 - tt * 130; ctx.moveTo(x + 4, y); ctx.quadraticCurveTo(x - 22, y + 6, x - 30 + (k % 3) * 4, y + 22); } }); ctx.strokeStyle = mane; ctx.lineWidth = 2.4; ctx.stroke(); ctx.strokeStyle = 'rgba(42,31,20,.45)'; ctx.lineWidth = .6; ctx.stroke();
    P(() => ctx.ellipse(204, 96, 5, 3.4, .3, 0, Math.PI * 2)); ctx.fillStyle = INK; ctx.fill(); P(() => ctx.arc(203, 95, 1.2, 0, Math.PI * 2)); ctx.fillStyle = '#fff'; ctx.fill();
    P(() => ctx.ellipse(260, 134, 3, 2, .5, 0, Math.PI * 2)); ctx.fillStyle = INK; ctx.fill();
    P(() => { ctx.moveTo(244, 146); ctx.quadraticCurveTo(252, 150, 262, 148); }); ctx.strokeStyle = INK; ctx.lineWidth = .9; ctx.stroke();
  }
  function houndHead(col) {
    P(() => { ctx.moveTo(90, 200); ctx.bezierCurveTo(96, 150, 120, 110, 150, 94); ctx.lineTo(152, 62); ctx.lineTo(176, 88); ctx.quadraticCurveTo(230, 92, 282, 118); ctx.quadraticCurveTo(290, 128, 280, 134); ctx.quadraticCurveTo(240, 140, 210, 136); ctx.quadraticCurveTo(196, 168, 210, 200); ctx.closePath(); });
    fillStroke(col, 1.4);
    ctx.strokeStyle = 'rgba(42,31,20,.4)'; ctx.lineWidth = .7; P(() => { for (let k = 0; k < 40; k++) { const x = 100 + R() * 150, y = 96 + R() * 100; if (y < 100 + (x - 150) * .2 || x > 200 && y > 136) continue; ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 4); } }); ctx.stroke();
    P(() => ctx.arc(284, 122, 6, 0, Math.PI * 2)); ctx.fillStyle = INK; ctx.fill();
    P(() => ctx.ellipse(200, 104, 4.5, 3, .1, 0, Math.PI * 2)); ctx.fillStyle = INK; ctx.fill(); P(() => ctx.arc(199, 103, 1.2, 0, Math.PI * 2)); ctx.fillStyle = '#ffd34a'; ctx.fill();
    P(() => { ctx.moveTo(238, 136); ctx.quadraticCurveTo(258, 142, 276, 134); }); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke();
  }
  function orcBust(o) {
    const cx = W / 2, hy = 92, skin = o.skin || '#8a9466';
    P(() => { ctx.moveTo(cx - 100, H); ctx.quadraticCurveTo(cx - 90, hy + 40, cx - 20, hy + 34); ctx.lineTo(cx + 20, hy + 34); ctx.quadraticCurveTo(cx + 90, hy + 40, cx + 100, H); ctx.closePath(); }); fillStroke(o.armor || '#3a3430', 1.3);
    ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = .8; P(() => { for (let y = hy + 48; y < H; y += 7) for (let x = cx - 100 + (y % 14 ? 0 : 5); x < cx + 100; x += 10) { ctx.moveTo(x, y); ctx.arc(x + 5, y, 5, Math.PI, 0); } }); ctx.stroke(); ctx.restore();
    if (o.hand) { P(() => { ctx.ellipse(cx, hy + 80, 10, 13, 0, 0, Math.PI * 2); for (let k = 0; k < 4; k++) ctx.rect(cx - 9 + k * 5, hy + 58, 3.2, 14); }); ctx.fillStyle = '#f6f2e6'; ctx.fill(); }
    if (o.eye) { P(() => ctx.ellipse(cx, hy + 78, 12, 6, 0, 0, Math.PI * 2)); ctx.fillStyle = '#c0391f'; ctx.fill(); P(() => ctx.ellipse(cx, hy + 78, 2, 5, 0, 0, Math.PI * 2)); ctx.fillStyle = INK; ctx.fill(); }
    for (const s of [-1, 1]) { P(() => { ctx.moveTo(cx + s * 24, hy - 10); ctx.lineTo(cx + s * 52, hy - 26); ctx.lineTo(cx + s * 26, hy + 8); ctx.closePath(); }); fillStroke(skin, 1); }
    const fw = o.fat ? 36 : 28;
    P(() => { ctx.moveTo(cx - fw, hy - 18); ctx.quadraticCurveTo(cx - fw - 4, hy + 24, cx - 14, hy + 36); ctx.lineTo(cx + 14, hy + 36); ctx.quadraticCurveTo(cx + fw + 4, hy + 24, cx + fw, hy - 18); ctx.quadraticCurveTo(cx, hy - 46, cx - fw, hy - 18); ctx.closePath(); }); fillStroke(skin, 1.3);
    ctx.strokeStyle = 'rgba(42,31,20,.4)'; ctx.lineWidth = .7; P(() => { ctx.moveTo(cx - 18, hy - 22); ctx.lineTo(cx - 6, hy - 14); ctx.moveTo(cx + 18, hy - 22); ctx.lineTo(cx + 6, hy - 14); if (o.scar) { ctx.moveTo(cx - 20, hy - 30); ctx.lineTo(cx + 4, hy + 20); } }); ctx.stroke();
    for (const s of [-1, 1]) { P(() => ctx.ellipse(cx + s * 11, hy - 8, 5, 3, s * .3, 0, Math.PI * 2)); ctx.fillStyle = '#e8c23a'; ctx.fill(); P(() => ctx.arc(cx + s * 11, hy - 8, 1.6, 0, Math.PI * 2)); ctx.fillStyle = INK; ctx.fill(); }
    P(() => { ctx.moveTo(cx - 4, hy - 4); ctx.lineTo(cx - 6, hy + 8); ctx.lineTo(cx + 6, hy + 8); ctx.lineTo(cx + 4, hy - 4); }); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke();
    P(() => { ctx.moveTo(cx - 16, hy + 18); ctx.quadraticCurveTo(cx, hy + 24, cx + 16, hy + 18); }); ctx.stroke();
    for (const s of [-1, 1]) { P(() => { ctx.moveTo(cx + s * 10, hy + 20); ctx.lineTo(cx + s * 12, hy + 10); ctx.lineTo(cx + s * 14, hy + 20); }); fillStroke('#f6f2e6', .7); }
    if (o.helm) { P(() => { ctx.moveTo(cx - fw - 3, hy - 14); ctx.quadraticCurveTo(cx, hy - 56, cx + fw + 3, hy - 14); ctx.lineTo(cx + fw - 4, hy - 18); ctx.quadraticCurveTo(cx, hy - 30, cx - fw + 4, hy - 18); ctx.closePath(); }); fillStroke('#4a4440', 1.1); if (o.spike) { P(() => { ctx.moveTo(cx - 5, hy - 44); ctx.lineTo(cx, hy - 64); ctx.lineTo(cx + 5, hy - 44); }); fillStroke('#4a4440', 1); } }
    if (o.crown) { P(() => { ctx.moveTo(cx - 20, hy - 30); for (let k = 0; k <= 6; k++) ctx.lineTo(cx - 20 + k * 6.7, hy - (k % 2 ? 48 : 34)); ctx.lineTo(cx + 20, hy - 30); ctx.closePath(); }); fillStroke('#a8901f', 1); }
    if (o.weapon) { P(() => { ctx.moveTo(cx + 74, H); ctx.lineTo(cx + 80, hy - 30); }); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = '#5a4630'; ctx.lineWidth = 3; ctx.stroke(); P(() => { ctx.moveTo(cx + 80, hy - 30); ctx.quadraticCurveTo(cx + 110, hy - 20, cx + 104, hy + 10); ctx.lineTo(cx + 79, hy - 4); ctx.closePath(); }); fillStroke('#9a9ea2', 1); }
  }
  function orcScene(o) { sky(o.sky || 'dark', H); if (o.cave) { ctx.fillStyle = 'rgba(20,14,10,.45)'; ctx.fillRect(0, 0, W, H); glow(60, 60, 50, 'rgba(255,140,40,.6)'); glow(300, 70, 40, 'rgba(255,140,40,.5)'); } else range(170, 6, 40, 80, { dark: 1 }); orcBust(o); }
  Object.assign(CREATURE_X, {
    ungoliant() { sky('dark', H); ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 0, W, H); glow(70, 40, 40, 'rgba(230,235,255,.35)'); glow(290, 40, 40, 'rgba(255,220,120,.35)'); creature('shelob'); const g = ctx.createRadialGradient(W / 2, 130, 20, W / 2, 130, 200); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#ff5a3a'; for (let k = 0; k < 8; k++) { P(() => ctx.arc(W / 2 - 12 + (k % 4) * 8, 98 + Math.floor(k / 4) * 6, 2.4, 0, Math.PI * 2)); ctx.fill(); } },
    huan() { sky('day', H); range(170, 6, 30, 60, { snow: 1 }); ground(170, '#cfd5a8'); houndHead('#d8d2c4'); },
    thorondor() { sky('dusk', H); range(190, 7, 40, 110, { snow: 1 }); eagle(W / 2, 90, 26, '#6b4a2a'); },
    gwaihir() { sky('day', H); range(190, 7, 30, 80, { snow: 1 }); eagle(W / 2, 96, 22, '#8a6a3a'); eagle(70, 40, 6, '#8a6a3a'); eagle(300, 50, 5, '#8a6a3a'); },
    sombragris() { sky('day', H); range(170, 6, 30, 70, { snow: 1 }); ground(170, '#cfd5a8'); horseHead('#e8eaee', '#ffffff'); },
    gothmog() { creature('balrog'); P(() => { ctx.moveTo(W / 2 - 50, 190); ctx.lineTo(W / 2 - 90, 60); }); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); P(() => { ctx.moveTo(W / 2 - 90, 60); ctx.quadraticCurveTo(W / 2 - 130, 60, W / 2 - 126, 96); ctx.lineTo(W / 2 - 92, 80); ctx.closePath(); }); fillStroke('#3a3a3a', 1); glow(W / 2 - 100, 76, 30, 'rgba(255,120,30,.6)'); },
    hombresauce() { sky('dusk', H); ground(160, '#cfd5a8'); river([[0, 182], [120, 176], [240, 186], [W, 178]], 12);
      P(() => { ctx.moveTo(130, 175); ctx.quadraticCurveTo(120, 110, 150, 70); ctx.lineTo(210, 70); ctx.quadraticCurveTo(240, 110, 230, 175); ctx.closePath(); }); fillStroke('#8a7a5a', 1.3);
      ctx.strokeStyle = 'rgba(42,31,20,.5)'; ctx.lineWidth = .8; P(() => { for (let k = 0; k < 8; k++) { ctx.moveTo(140 + k * 11, 80); ctx.quadraticCurveTo(135 + k * 12, 130, 138 + k * 12, 175); } }); ctx.stroke();
      P(() => ctx.ellipse(180, 130, 10, 22, 0, 0, Math.PI * 2)); ctx.fillStyle = '#2a1f14'; ctx.fill();
      ctx.fillStyle = '#1d1712'; for (const s of [-1, 1]) { P(() => ctx.ellipse(180 + s * 16, 100, 6, 3, -s * .3, 0, Math.PI * 2)); ctx.fill(); }
      ctx.strokeStyle = '#6b7a3a'; ctx.lineWidth = 1.2; P(() => { for (let k = 0; k < 40; k++) { const x0 = 150 + R() * 60, y0 = 60 + R() * 20, dir = R() < .5 ? -1 : 1, x1 = x0 + dir * (40 + R() * 80); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, y0 - 30, x1, y0 + 40 + R() * 60); } }); ctx.stroke();
      P(() => { ctx.moveTo(150, 175); ctx.lineTo(100, 190); ctx.moveTo(210, 175); ctx.lineTo(270, 192); }); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); },
    bregalad() { creature('treebeard'); ctx.fillStyle = '#c0392b'; for (const [x, y] of [[W / 2 - 80, 20], [W / 2 - 90, 44], [W / 2 + 84, 16], [W / 2 + 96, 48], [W / 2, 40]]) for (let k = 0; k < 7; k++) { P(() => ctx.arc(x + (R() - .5) * 18, y + (R() - .5) * 18, 2, 0, Math.PI * 2)); ctx.fill(); } },
    bocasauron() { sky('dark', H); range(170, 6, 50, 90, { dark: 1 }); const cx = W / 2;
      P(() => { ctx.moveTo(cx - 100, H); ctx.quadraticCurveTo(cx - 80, 110, cx - 26, 104); ctx.lineTo(cx + 26, 104); ctx.quadraticCurveTo(cx + 80, 110, cx + 100, H); ctx.closePath(); }); fillStroke('#141010', 1.3);
      P(() => ctx.ellipse(cx, 84, 24, 30, 0, 0, Math.PI * 2)); fillStroke('#d8ccb8', 1.2);
      P(() => { ctx.moveTo(cx - 28, 92); ctx.lineTo(cx - 30, 54); ctx.lineTo(cx - 20, 30); ctx.lineTo(cx - 10, 44); ctx.lineTo(cx, 22); ctx.lineTo(cx + 10, 44); ctx.lineTo(cx + 20, 30); ctx.lineTo(cx + 30, 54); ctx.lineTo(cx + 28, 92); ctx.lineTo(cx + 22, 92); ctx.quadraticCurveTo(cx, 84, cx - 22, 92); ctx.closePath(); }); fillStroke('#2a2420', 1.2);
      P(() => { ctx.moveTo(cx - 14, 98); ctx.quadraticCurveTo(cx, 108, cx + 14, 98); ctx.quadraticCurveTo(cx, 104, cx - 14, 98); }); fillStroke('#5a1a14', .8);
      ctx.fillStyle = '#f6f2e6'; for (let k = 0; k < 7; k++) { P(() => ctx.rect(cx - 12 + k * 3.5, 98.5 + Math.abs(k - 3) * -.3, 2.6, 3)); ctx.fill(); }
      P(() => { ctx.moveTo(cx + 60, H); ctx.lineTo(cx + 64, 70); }); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); P(() => { ctx.moveTo(cx + 64, 70); ctx.lineTo(cx + 100, 80); ctx.lineTo(cx + 64, 94); }); fillStroke('#1d1712', .8); glow(cx + 76, 82, 8, 'rgba(255,90,30,.7)'); },
    azog() { orcScene({ skin: '#ebe6d8', scar: 1, weapon: 1, sky: 'dark' }); },
    bolg() { orcScene({ skin: '#7a8456', helm: 1, spike: 1, weapon: 1, armor: '#2a2420' }); },
    grantrasgo() { orcScene({ skin: '#9aa06a', fat: 1, crown: 1, cave: 1 }); },
    shagrat() { orcScene({ skin: '#6a7448', helm: 1, eye: 1, weapon: 1 }); },
    ugluk() { orcScene({ skin: '#5a6440', helm: 1, hand: 1, weapon: 1, sky: 'dusk' }); },
  });
  Object.assign(LOOK, {
    ecthelion: { hair: '#1a1a1a', long: 1, helm: 'plume', cloak: '#f2efe4', item: 'sword', bg: 'day' },
    maeglin: { hair: '#141414', long: 1, pale: 1, cloak: '#1d1d1d', vest: '#5a5a6a', item: 'hammer', bg: 'dark' },
    maglor: { hair: '#1a1a1a', long: 1, cloak: '#8c3b22', item: 'harp', bg: 'sea' },
    morwen: { hair: '#141414', long: 1, cloak: '#3a3a4a', fem: 1, circlet: '#d8d8d8', bg: 'dusk' },
    nienor: { hair: '#e2c25a', long: 1, cloak: '#d8d8e8', fem: 1, bg: 'day' },
    beleg: { hair: '#2a2a2a', long: 1, cloak: '#4f6b30', item: 'bow', bg: 'day' },
    fili: { dwarf: 1, hair: '#e2c25a', beard: '#e2c25a', blen: 1, hood: '#2f5d8a', item: 'sword' },
    kili: { dwarf: 1, hair: '#5a3a1a', beard: '#5a3a1a', blen: 1, hood: '#2f5d8a', item: 'bow' },
    gloin: { dwarf: 1, hair: '#d8d8d8', beard: '#d8d8d8', blen: 2, hood: '#f0f0ea', item: 'axe' },
    thror: { dwarf: 1, hair: '#f2f2f2', beard: '#f2f2f2', blen: 3, crown: 'gold', cloak: '#7a5a3a' },
    thrain: { dwarf: 1, hair: '#9a9a9a', beard: '#9a9a9a', blen: 2, hood: '#5a4630', item: 'ring', ring: '#e2b62f', patch: 1 },
    haldir: { hair: '#e2c25a', long: 1, cloak: '#7a8a6a', item: 'bow', bg: 'gold' },
    elladan: { hair: '#1a1a1a', long: 1, helm: 1, cloak: '#5a6a7a', item: 'sword', twin: 1 },
    beregond: { hair: '#5a3a1a', helm: 'gondor', cloak: '#1d1d1d', vest: '#d8d8d8', item: 'spear', tree: 1 },
    imrahil: { hair: '#1a1a1a', helm: 'gondor', cloak: '#2f5d8a', vest: '#e8e8e8', item: 'sword', bg: 'sea', swan: 1 },
    butterbur: { hair: '#9a9a9a', fat: 1, cloak: '#a5432a', vest: '#f2efe4', item: 'mug' },
    maggot: { hobbit: 1, hair: '#7a6a4a', cloak: '#6b5a3a', vest: '#c9a46c', item: 'mushrooms' },
    rosie: { hobbit: 1, hair: '#b08a4a', cloak: '#c98a8a', vest: '#f2efe4', fem: 1, flowers: 1 },
    goldberry: { hair: '#f0d264', long: 1, cloak: '#5f8a6a', vest: '#d8e0d8', fem: 1, flowers: 1, bg: 'sea', glow: 1 },
    ghanburighan: { hair: '#4a3a2a', bushy: 1, beard: '#4a3a2a', blen: 1, cloak: '#7a6a4a', skin: '#c9a888', item: 'spear' },
  });
  Object.assign(SPECIAL, {
    lammoth() { sky('night', 130); sea(150, '#7f8d96'); P(() => { ctx.moveTo(0, 60); ctx.lineTo(110, 90); ctx.lineTo(130, 150); ctx.lineTo(0, 150); }); fillStroke('#6a6258', 1); P(() => { ctx.moveTo(W, 50); ctx.lineTo(240, 90); ctx.lineTo(220, 150); ctx.lineTo(W, 150); }); fillStroke('#6a6258', 1); ctx.strokeStyle = 'rgba(240,240,240,.45)'; ctx.lineWidth = .7; P(() => { for (let k = 0; k < 9; k++) { ctx.moveTo(110, 90 + k * 6); ctx.quadraticCurveTo(175, 110 + k * 3, 240, 90 + k * 6); } }); ctx.stroke(); for (let r = 20; r < 90; r += 16) { P(() => ctx.arc(175, 110, r, -2.6, -.5)); ctx.strokeStyle = `rgba(255,255,255,${.5 - r / 200})`; ctx.lineWidth = 1.4; ctx.stroke(); } },
    nandungortheb() { sky('dark', 150); ground(150, '#4a4238'); forest(160, 14, 11, 'dead'); ctx.strokeStyle = 'rgba(240,240,240,.5)'; ctx.lineWidth = .6; for (const [x, y] of [[90, 90], [250, 80], [180, 120]]) { P(() => { for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 40, y + Math.sin(a) * 30); } for (let r = 8; r < 40; r += 8) ctx.ellipse(x, y, r, r * .75, 0, 0, Math.PI * 2); }); ctx.stroke(); } ctx.fillStyle = '#9be36a'; for (let k = 0; k < 10; k++) { P(() => ctx.arc(30 + R() * 300, 120 + R() * 60, 1.6, 0, Math.PI * 2)); ctx.fill(); } },
    druadan() { sky('dusk', 120); range(120, 5, 40, 80, { snow: 1 }); ground(140, '#bcc78a'); forest(146, 16, 10, 'round'); stones([[110, 186, 8], [250, 186, 8]], '#b8ae96'); for (const x of [110, 250]) { P(() => ctx.arc(x, 158, 7, 0, Math.PI * 2)); fillStroke('#b8ae96', .8); ctx.fillStyle = INK; P(() => ctx.rect(x - 4, 157, 3, 2)); ctx.fill(); P(() => ctx.rect(x + 1, 157, 3, 2)); ctx.fill(); } figure(180, 190, 10, '#5a4a3a'); },
    willow() { CREATURE_X.hombresauce(); },
    dolbaran() { sky('night', 140); range(140, 4, 40, 70); P(() => { ctx.moveTo(40, 190); ctx.quadraticCurveTo(180, 90, 320, 190); }); fillStroke('#7a8a6a', 1); glow(190, 140, 50, 'rgba(255,120,40,.6)'); P(() => ctx.arc(190, 140, 10, 0, Math.PI * 2)); fillStroke('#1d1d24', 1); figure(176, 156, 7, '#3a3a2a'); for (const x of [110, 240, 270]) { P(() => ctx.ellipse(x, 170, 12, 4, 0, 0, Math.PI * 2)); fillStroke('#5a5a4a', .6); } },
    midgewater() { sky('day', 120); ground(120, '#b8c79a'); for (let i = 0; i < 9; i++) { P(() => ctx.ellipse(30 + R() * 300, 140 + R() * 50, 20 + R() * 20, 4 + R() * 3, 0, 0, Math.PI * 2)); fillStroke('#a9c0c4', .6); } ctx.strokeStyle = '#4f6b30'; ctx.lineWidth = .8; P(() => { for (let k = 0; k < 80; k++) { const x = R() * W, y = 130 + R() * 65; ctx.moveTo(x, y); ctx.lineTo(x + (R() - .5) * 4, y - 6 - R() * 8); } }); ctx.stroke(); ctx.fillStyle = INK; for (let k = 0; k < 120; k++) { P(() => ctx.arc(R() * W, 60 + R() * 80, .6, 0, Math.PI * 2)); ctx.fill(); } for (const x of [150, 175, 200]) figure(x, 170, 6, '#5a4630'); },
    nimrodel() { sky('gold', 200); forest(110, 9, 13, 'mallorn'); P(() => { ctx.moveTo(0, 120); ctx.lineTo(140, 110); ctx.lineTo(140, 200); ctx.lineTo(0, 200); }); fillStroke('#b8ae96', 1); P(() => { ctx.moveTo(W, 120); ctx.lineTo(220, 110); ctx.lineTo(220, 200); ctx.lineTo(W, 200); }); fillStroke('#b8ae96', 1); waterfall(140, 220, 110, 170, '#d6e2d8'); sea(170, '#c9d6c4'); figure(70, 120, 6, '#5f7a3a'); },
    deadmarshes() { sky('dusk', 110); range(110, 6, 20, 40, { dark: 1 }); ground(110, '#8a8a6a'); for (let i = 0; i < 10; i++) { P(() => ctx.ellipse(30 + R() * 300, 125 + R() * 65, 18 + R() * 25, 4 + R() * 3, 0, 0, Math.PI * 2)); fillStroke('#6a7a7a', .6); } for (let i = 0; i < 9; i++) { const x = 30 + R() * 300, y = 125 + R() * 60; glow(x, y, 8, 'rgba(180,255,200,.8)'); P(() => ctx.ellipse(x, y + 8, 4, 5, 0, 0, Math.PI * 2)); ctx.strokeStyle = 'rgba(230,240,230,.7)'; ctx.lineWidth = .8; ctx.stroke(); } ctx.strokeStyle = '#4a5a3a'; ctx.lineWidth = .8; P(() => { for (let k = 0; k < 70; k++) { const x = R() * W, y = 120 + R() * 75; ctx.moveTo(x, y); ctx.lineTo(x + (R() - .5) * 4, y - 6 - R() * 8); } }); ctx.stroke(); },
    hennethannun() { sky('dusk', 200); sun(180, 110, 18, 'rgba(255,170,80,.9)'); P(() => { ctx.rect(0, 0, W, H); ctx.moveTo(110, 160); ctx.lineTo(110, 70); ctx.quadraticCurveTo(180, 20, 250, 70); ctx.lineTo(250, 160); ctx.closePath(); }); ctx.fillStyle = '#6a5e50'; ctx.fill('evenodd'); hatch(0, 0, 110, H, 4, .5, .25); hatch(250, 0, W, H, 4, .5, .25); waterfall(116, 244, 40, 160, 'rgba(255,200,120,.45)'); ctx.fillStyle = '#5a5045'; ctx.fillRect(0, 160, W, 40); figure(140, 190, 9, '#3f4f3a'); figure(220, 190, 9, '#3f4f3a'); },
    dunharrow() { sky('day', 130); mountain(180, 140, 160, 130, { dark: 1, snow: 1 }); ground(140, '#bcc78a'); stones([[60, 196, 5], [96, 184, 4.5], [124, 172, 4], [146, 162, 3.5], [164, 154, 3], [176, 148, 2.6]], '#b8ae96'); doorDwarf(186, 140, 14, 22); P(() => { ctx.moveTo(40, 200); ctx.lineTo(178, 146); }); ctx.strokeStyle = 'rgba(138,79,42,.7)'; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.4; ctx.stroke(); ctx.setLineDash([]); for (let i = 0; i < 6; i++) { P(() => { ctx.moveTo(250 + i * 16, 180); ctx.lineTo(258 + i * 16, 166); ctx.lineTo(266 + i * 16, 180); ctx.closePath(); }); fillStroke('#e8dfc8', .6); } },
    rhosgobel() { sky('day', 140); forest(140, 14, 9, 'round', 0, 120); forest(140, 14, 9, 'round', 240, W); ground(140, '#cfd5a8'); P(() => ctx.rect(150, 140, 60, 36)); fillStroke('#c9a46c', 1); P(() => { ctx.moveTo(140, 142); ctx.quadraticCurveTo(180, 100, 220, 142); ctx.closePath(); }); fillStroke('#b89a5a', 1); P(() => ctx.arc(180, 160, 8, Math.PI, 0)); fillStroke('#5a4630', .8); for (let i = 0; i < 12; i++) { const x = 40 + R() * 280, y = 30 + R() * 80; P(() => { ctx.moveTo(x - 5, y); ctx.quadraticCurveTo(x - 2, y - 4, x, y); ctx.quadraticCurveTo(x + 2, y - 4, x + 5, y); }); ctx.strokeStyle = INK; ctx.lineWidth = .9; ctx.stroke(); } },
    carrock() { sky('day', 120); range(120, 5, 40, 70, { snow: 1 }); sea(130, '#b8c9c6'); P(() => { ctx.moveTo(110, 170); ctx.lineTo(130, 90); ctx.quadraticCurveTo(180, 70, 230, 90); ctx.lineTo(250, 170); ctx.closePath(); }); fillStroke('#a49a88', 1.2); hatch(180, 80, 250, 170, 3, .3, .3); P(() => { for (let k = 0; k < 6; k++) ctx.rect(140 + k * 5, 160 - k * 10, 10, 3); }); fillStroke('#cfc5ae', .5); eagle(80, 50, 8); eagle(290, 40, 6); },
    beorn() { sky('day', 130); range(130, 5, 30, 60, { snow: 1 }); ground(130, '#cfd5a8'); P(() => ctx.rect(110, 120, 150, 50)); fillStroke('#a07a4a', 1.2); P(() => { ctx.moveTo(100, 122); ctx.lineTo(185, 86); ctx.lineTo(270, 122); ctx.closePath(); }); fillStroke('#7a5a3a', 1.2); P(() => ctx.rect(176, 140, 18, 30)); fillStroke('#3a2a1a', .8); P(() => { for (let x = 20; x < W; x += 8) { ctx.moveTo(x, 196); ctx.lineTo(x, 178); } ctx.moveTo(20, 184); ctx.lineTo(W, 184); }); ctx.strokeStyle = INK; ctx.lineWidth = .9; ctx.stroke(); ctx.fillStyle = '#e2b62f'; for (let k = 0; k < 30; k++) { P(() => ctx.arc(R() * W, 100 + R() * 70, 1.4, 0, Math.PI * 2)); ctx.fill(); } P(() => { ctx.ellipse(300, 160, 22, 14, 0, 0, Math.PI * 2); ctx.moveTo(318, 152); ctx.arc(316, 150, 8, 0, Math.PI * 2); }); fillStroke('#5a3a1a', 1); },
    eyrie() { sky('dusk', 200); range(200, 6, 70, 150, { snow: 1 }); P(() => { ctx.moveTo(220, 100); ctx.lineTo(320, 100); ctx.lineTo(320, 110); ctx.lineTo(220, 110); ctx.closePath(); }); fillStroke('#a49a88', 1); P(() => ctx.ellipse(270, 98, 26, 6, 0, Math.PI, 0)); fillStroke('#8a6a3a', .8); eagle(140, 70, 16); eagle(270, 80, 7); eagle(60, 30, 5); },
    goblintown() { sky('dark', 200); ctx.fillStyle = 'rgba(15,10,8,.6)'; ctx.fillRect(0, 0, W, H); for (const [x, y] of [[60, 90], [300, 70], [180, 140]]) glow(x, y, 50, 'rgba(255,140,40,.6)'); ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 3; P(() => { ctx.moveTo(0, 110); ctx.quadraticCurveTo(180, 130, W, 100); ctx.moveTo(40, 160); ctx.quadraticCurveTo(200, 175, W, 150); }); ctx.stroke(); P(() => { for (let x = 10; x < W; x += 30) { ctx.moveTo(x, 112 + Math.sin(x / 60) * 6); ctx.lineTo(x, 200); } }); ctx.lineWidth = 1.4; ctx.stroke(); for (let i = 0; i < 9; i++) figure(30 + i * 36, 120 + (i % 2) * 40, 5, '#2a2a1a'); },
    ravenhill() { sky('day', 140); mountain(80, 150, 120, 110); ground(150, '#cfd5a8'); P(() => { ctx.moveTo(170, 160); ctx.quadraticCurveTo(250, 70, 340, 160); }); fillStroke('#bcb08a', 1); P(() => ctx.rect(240, 92, 30, 26)); fillStroke('#cfc5ae', 1); P(() => ctx.rect(250, 104, 10, 14)); fillStroke(INK, .5); for (let i = 0; i < 9; i++) { const x = 180 + R() * 160, y = 30 + R() * 50; P(() => { ctx.moveTo(x - 6, y); ctx.quadraticCurveTo(x - 2, y - 5, x, y); ctx.quadraticCurveTo(x + 2, y - 5, x + 6, y); }); ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke(); } },
    ironhills() { sky('day', 140); range(150, 6, 50, 90, { fill: '#b0aaa0' }); ground(150, '#c8bfa8'); doorDwarf(180, 150, 26, 36, true); for (let i = 0; i < 7; i++) { const x = 70 + i * 36; if (Math.abs(x - 180) < 20) continue; figure(x, 186, 7, '#5a4630'); P(() => { ctx.moveTo(x + 6, 188); ctx.lineTo(x + 8, 150); }); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke(); } },
    fornost(p, t) { sky('dusk', 140); ground(140, '#cfd5a8'); P(() => { ctx.moveTo(40, 180); ctx.quadraticCurveTo(180, 80, 320, 180); }); fillStroke('#bcb08a', 1); city(180, 130, 140, 50, ['#a5432a'], { keep: true }); if (t >= TA(1975)) { ctx.fillStyle = 'rgba(243,232,200,.5)'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = .4; for (let i = 0; i < 5; i++) figure(80 + i * 50, 190, 8, '#8a9aa8'); ctx.globalAlpha = 1; } },
    annuminas(p, t) { sky('day', 120); range(120, 4, 20, 40); sea(140, '#b8c9c6'); P(() => { ctx.moveTo(0, 140); ctx.lineTo(200, 140); ctx.lineTo(170, 200); ctx.lineTo(0, 200); }); fillStroke('#cfd5a8', 1); city(100, 150, 150, 70, ['#5f86b8', '#a5432a'], { keep: true, wallFill: '#fbf6e6' }); if (t >= TA(861)) { ctx.fillStyle = 'rgba(243,232,200,.5)'; ctx.fillRect(0, 0, W, H); } },
    amonhen() { sky('day', 130); range(130, 4, 30, 50); sea(150, '#b8c9c6'); P(() => { ctx.moveTo(60, 200); ctx.quadraticCurveTo(140, 90, 220, 200); }); fillStroke('#a49a88', 1); for (const x of [128, 152]) { P(() => ctx.rect(x - 3, 110, 6, 40)); fillStroke('#cfc5ae', .8); } P(() => { ctx.rect(122, 104, 36, 6); ctx.moveTo(128, 104); ctx.lineTo(130, 84); ctx.lineTo(150, 84); ctx.lineTo(152, 104); }); fillStroke('#cfc5ae', .8); waterfall(260, 300, 130, 160); },
    cormallen() { sky('day', 130); forest(130, 16, 8, 'round'); ground(140, '#bcc78a'); for (const [x, c] of [[100, '#1d1d1d'], [150, '#2f5d8a'], [210, '#4f6b30'], [260, '#f2efe4']]) { P(() => { ctx.moveTo(x, 190); ctx.lineTo(x, 110); }); ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke(); P(() => { ctx.moveTo(x, 112); ctx.lineTo(x + 24, 118); ctx.lineTo(x, 128); }); fillStroke(c, .7); } for (let i = 0; i < 8; i++) figure(80 + i * 28, 196, 6, i % 2 ? '#5a4630' : '#2f5d8a'); },
    pelargir() { sky('day', 120); ground(120, '#cfd5a8'); sea(150, '#a9bcc0'); city(110, 150, 180, 50, ['#a5432a', '#7a5a3a'], { keep: true }); ship(240, 170, 8); ship(300, 178, 10); ship(200, 186, 6); for (const [x, y, s] of [[240, 170, 8], [300, 178, 10]]) { P(() => { ctx.moveTo(x + s * .1, y - s * 2.7); ctx.quadraticCurveTo(x + s * 1.4, y - s * 1.6, x + s * .1, y - s * .6); ctx.closePath(); }); ctx.fillStyle = '#1d1712'; ctx.fill(); } },
    dolamroth() { sky('dusk', 140); sea(140, '#b8c9c6'); P(() => { ctx.moveTo(0, 140); ctx.lineTo(240, 140); ctx.lineTo(210, 200); ctx.lineTo(0, 200); }); fillStroke('#a49a88', 1); wall(60, 220, 140, 24, '#f4ecd6'); towerB(90, 130, 18, 70, { roof: '#5f86b8' }); towerB(150, 126, 22, 90, { roof: '#5f86b8' }); towerB(205, 132, 16, 60, { roof: '#5f86b8' }); P(() => { ctx.moveTo(150, 22); ctx.lineTo(150, 10); ctx.lineTo(176, 14); ctx.lineTo(150, 20); }); fillStroke('#2f5d8a', .6); ship(300, 170, 6, true); },
    umbar() { sky('dusk', 120); P(() => { ctx.moveTo(0, 120); ctx.quadraticCurveTo(100, 100, 200, 125); ctx.lineTo(200, 200); ctx.lineTo(0, 200); }); fillStroke('#e3c88e', 1); sea(140, '#a9bcc0'); city(80, 150, 140, 50, ['#a5432a', '#c9a46c'], {}); for (const [x, y, s] of [[220, 165, 8], [280, 172, 10], [330, 160, 6]]) { ship(x, y, s); P(() => { ctx.moveTo(x + s * .1, y - s * 2.7); ctx.quadraticCurveTo(x + s * 1.4, y - s * 1.6, x + s * .1, y - s * .6); ctx.closePath(); ctx.moveTo(x - s * .1, y - s * 2.4); ctx.quadraticCurveTo(x - s, y - s * 1.6, x - s * .1, y - s * .9); ctx.closePath(); }); ctx.fillStyle = '#1d1712'; ctx.fill(); } },
    aglarond() { sky('dark', 200); ctx.fillStyle = '#2a2420'; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { const x = R() * W, h = 30 + R() * 90, top = R() < .5; P(() => { if (top) { ctx.moveTo(x - 6, 0); ctx.lineTo(x, h); ctx.lineTo(x + 6, 0); } else { ctx.moveTo(x - 7, H); ctx.lineTo(x, H - h); ctx.lineTo(x + 7, H); } ctx.closePath(); }); const c = ['#d8e8ff', '#ffe8c8', '#e8d8ff', '#d8fff0'][i % 4]; fillStroke(c, .6); glow(x, top ? h : H - h, 12, 'rgba(255,255,255,.6)'); } glow(180, 120, 60, 'rgba(255,240,200,.4)'); },
    wellinghall() { sky('day', 200); forest(100, 10, 16, 'round'); P(() => { ctx.moveTo(90, 200); ctx.lineTo(110, 60); ctx.quadraticCurveTo(180, 20, 250, 60); ctx.lineTo(270, 200); }); ctx.strokeStyle = '#6b5a3a'; ctx.lineWidth = 10; ctx.stroke(); ctx.lineWidth = 1; ctx.strokeStyle = INK; ctx.stroke(); waterfall(165, 195, 70, 170); sea(172, '#b8c9c6'); glow(130, 120, 16, 'rgba(150,220,120,.7)'); glow(230, 120, 16, 'rgba(150,220,120,.7)'); },
    erech() { sky('night', 140); range(140, 5, 50, 90, { snow: 1 }); ground(140, '#8a8a6a'); P(() => { ctx.moveTo(80, 190); ctx.quadraticCurveTo(180, 100, 280, 190); }); fillStroke('#7a7a5a', 1); P(() => ctx.ellipse(180, 126, 24, 24, 0, 0, Math.PI * 2)); fillStroke('#141414', 1.2); ctx.globalAlpha = .4; for (let i = 0; i < 9; i++) figure(40 + i * 36, 196 - (i % 3) * 6, 8, '#cfe0e8'); ctx.globalAlpha = 1; },
    crossroads() { sky('dusk', 140); forest(140, 12, 10, 'round'); ground(140, '#a9a07a'); sun(180, 120, 14, 'rgba(255,170,80,.9)'); P(() => { ctx.moveTo(120, 180); ctx.lineTo(130, 100); ctx.lineTo(160, 96); ctx.lineTo(166, 180); ctx.closePath(); }); fillStroke('#cfc5ae', 1); P(() => ctx.arc(220, 176, 14, 0, Math.PI * 2)); fillStroke('#cfc5ae', 1); for (let k = 0; k < 8; k++) { const a = Math.PI * (1.1 + k * .1); P(() => ctx.arc(220 + Math.cos(a) * 14, 176 + Math.sin(a) * 14, 2.6, 0, Math.PI * 2)); fillStroke(k % 2 ? '#f6f6ee' : '#e2b62f', .5); } },
    barrows() { sky('night', 150); for (const [x, y, w, h] of [[70, 160, 70, 26], [190, 150, 80, 34], [300, 165, 60, 20]]) mound(x, y, w, h, '#8a9a6a'); ground(160, '#7a8a5a'); stones([[150, 186, 5], [170, 190, 4], [230, 188, 5], [250, 186, 4]], '#cfc5ae'); ctx.fillStyle = 'rgba(230,235,240,.35)'; for (let i = 0; i < 6; i++) { P(() => ctx.ellipse(R() * W, 160 + R() * 30, 60, 6, 0, 0, Math.PI * 2)); ctx.fill(); } glow(190, 130, 12, 'rgba(180,220,255,.6)'); },
    bombadil() { sky('dusk', 140); hills(140, 3, 18, '#bcc78a'); ground(140, '#bcc78a'); house(180, 166, 80, 34, '#7a6a4a'); ctx.fillStyle = 'rgba(255,200,90,.9)'; for (const x of [154, 206]) { P(() => ctx.rect(x - 5, 146, 10, 10)); ctx.fill(); } river([[0, 190], [120, 184], [240, 192], [W, 186]], 12); for (let i = 0; i < 8; i++) { const x = 20 + R() * 320; P(() => ctx.ellipse(x, 188, 5, 2, 0, 0, Math.PI * 2)); fillStroke('#6b8a3a', .5); P(() => ctx.arc(x, 186, 1.6, 0, Math.PI * 2)); ctx.fillStyle = '#fff'; ctx.fill(); } },
    ford() { sky('dusk', 120); P(() => { ctx.moveTo(0, 80); ctx.lineTo(120, 130); ctx.lineTo(0, 130); }); fillStroke('#a49a88', 1); P(() => { ctx.moveTo(W, 80); ctx.lineTo(240, 130); ctx.lineTo(W, 130); }); fillStroke('#a49a88', 1); sea(130, '#a9c0c4'); for (let i = 0; i < 5; i++) { const x = 90 + i * 45, y = 150 + (i % 2) * 10; P(() => { ctx.moveTo(x - 18, y + 14); ctx.quadraticCurveTo(x - 10, y - 10, x + 6, y - 16); ctx.lineTo(x + 12, y - 12); ctx.quadraticCurveTo(x + 4, y - 4, x + 18, y + 14); ctx.closePath(); }); fillStroke('#f6f8f8', .8); } for (let i = 0; i < 3; i++) figure(260 + i * 22, 128, 8, '#141010'); figure(70, 128, 6, '#f2efe4'); },
    tharbad() { sky('dusk', 130); ground(130, '#a9b08a'); sea(150, '#a9bcc0'); P(() => ctx.rect(40, 138, 110, 10)); fillStroke('#cfc5ae', 1); P(() => ctx.rect(210, 138, 110, 10)); fillStroke('#cfc5ae', 1); for (const x of [70, 120, 240, 290]) { P(() => ctx.rect(x, 148, 14, 40)); fillStroke('#cfc5ae', 1); } P(() => { ctx.moveTo(150, 138); ctx.lineTo(160, 146); ctx.lineTo(150, 148); ctx.moveTo(210, 138); ctx.lineTo(200, 146); ctx.lineTo(210, 148); }); ctx.stroke(); ctx.strokeStyle = '#4f6b30'; P(() => { for (let k = 0; k < 40; k++) { const x = R() * W, y = 150 + R() * 40; ctx.moveTo(x, y); ctx.lineTo(x, y - 8); } }); ctx.stroke(); },
    tolsirion() { sky('dark', 130); range(130, 6, 30, 60, { dark: 1 }); sea(140, '#7f8d96'); P(() => ctx.ellipse(180, 150, 80, 18, 0, 0, Math.PI * 2)); fillStroke('#6a6258', 1); towerB(180, 146, 26, 100, { fill: '#5a4a3a' }); glow(180, 60, 20, 'rgba(255,110,30,.5)'); for (const x of [100, 120, 250]) { P(() => { ctx.ellipse(x, 140, 9, 5, 0, 0, Math.PI * 2); ctx.moveTo(x + 9, 138); ctx.lineTo(x + 15, 132); ctx.lineTo(x + 14, 140); }); fillStroke('#3a3430', .8); } },
    cabed() { sky('dusk', 200); P(() => { ctx.moveTo(0, 60); ctx.lineTo(160, 70); ctx.lineTo(150, 200); ctx.lineTo(0, 200); }); fillStroke('#a49a88', 1); P(() => { ctx.moveTo(W, 50); ctx.lineTo(200, 80); ctx.lineTo(210, 200); ctx.lineTo(W, 200); }); fillStroke('#a49a88', 1); hatch(0, 60, 160, 200, 4, .5, .25); hatch(200, 50, W, 200, 4, -.5, .25); ctx.fillStyle = '#6a8a96'; ctx.fillRect(150, 180, 60, 20); forest(70, 6, 7, 'round', 0, 140); figure(150, 70, 5, '#f2efe4'); },
    sirionhavens() { sky('dusk', 130); sun(80, 120, 12); sea(130, '#bfd0cc'); P(() => { ctx.moveTo(W, 130); ctx.lineTo(180, 130); ctx.lineTo(210, 200); ctx.lineTo(W, 200); }); fillStroke('#cfd5a8', 1); towerB(260, 136, 16, 70, { roof: '#5f86b8' }); house(310, 140, 28, 16, '#5f86b8'); ship(110, 160, 8, true); ship(60, 175, 5, true); },
    himring() { sky('day', 160); ground(160, '#bcc78a'); P(() => { ctx.moveTo(40, 190); ctx.quadraticCurveTo(180, -10, 320, 190); }); fillStroke('#a9a07a', 1); hatch(180, 40, 320, 190, 4, -.5, .2); wall(130, 230, 96, 20, '#e8e2d0'); towerB(180, 90, 22, 56, { roof: '#8c3b22' }); P(() => { ctx.moveTo(180, 28); ctx.lineTo(180, 14); ctx.lineTo(196, 18); ctx.lineTo(180, 22); }); fillStroke('#8c3b22', .6); },
    haudh() { sky('dusk', 140); ground(140, '#7a6a5a'); ctx.fillStyle = 'rgba(60,45,35,.4)'; for (let i = 0; i < 80; i++) { P(() => ctx.arc(R() * W, 145 + R() * 50, .8, 0, Math.PI * 2)); ctx.fill(); } mound(180, 168, 120, 48, '#8fae5e'); },
    mirrormere() { sky('night', 120); range(120, 6, 40, 80, { snow: 1 }); sea(120, '#3a4a5a'); for (let k = 0; k < 7; k++) { const x = 150 + k * 10 - Math.abs(k - 3) * 2, y = 150 - Math.abs(k - 3) * 6; glow(x, y, 6, 'rgba(255,255,240,.95)'); } P(() => { ctx.moveTo(140, 160); for (let k = 0; k <= 6; k++) ctx.lineTo(140 + k * 13, k % 2 ? 140 : 156); ctx.lineTo(218, 160); }); ctx.strokeStyle = 'rgba(255,230,150,.5)'; ctx.lineWidth = 1; ctx.stroke(); stones([[60, 186, 4]], '#cfc5ae'); },
    gladden() { sky('dusk', 120); range(120, 4, 30, 60); ground(120, '#a9b08a'); sea(150, '#a9bcc0'); ctx.strokeStyle = '#4f6b30'; ctx.lineWidth = 1; P(() => { for (let k = 0; k < 90; k++) { const x = R() * W, y = 125 + R() * 70; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 2, y - 8, x + (R() - .5) * 6, y - 14 - R() * 8); } }); ctx.stroke(); for (let k = 0; k < 20; k++) { P(() => ctx.arc(R() * W, 115 + R() * 70, 2.2, 0, Math.PI * 2)); ctx.fillStyle = '#e2b62f'; ctx.fill(); } glow(200, 170, 10, 'rgba(255,200,80,.7)'); },
    elostirion() { sky('dusk', 140); sun(320, 110, 10); sea(140, '#bfd0cc'); P(() => { ctx.moveTo(0, 140); ctx.lineTo(260, 140); ctx.lineTo(240, 200); ctx.lineTo(0, 200); }); fillStroke('#bcc78a', 1); hills(140, 3, 20, '#bcc78a'); towerB(80, 130, 12, 70, { cren: false, roof: '#cfd8e8' }); towerB(150, 120, 14, 90, { cren: false, roof: '#cfd8e8' }); towerB(210, 130, 12, 70, { cren: false, roof: '#cfd8e8' }); },
    tolbrandir() { sky('day', 120); range(120, 4, 30, 50); sea(130, '#a9bcc0'); P(() => { ctx.moveTo(140, 180); ctx.lineTo(160, 60); ctx.lineTo(175, 40); ctx.lineTo(195, 60); ctx.lineTo(220, 180); ctx.closePath(); }); fillStroke('#a49a88', 1.2); hatch(180, 40, 220, 180, 3, .2, .3); waterfall(250, 330, 130, 170); },
    armenelos() { sky('day', 140); mountain(300, 140, 70, 110, { snow: 1 }); ground(140, '#cfd5a8'); city(160, 168, 200, 70, ['#5f86b8', '#f6eed6'], { keep: true, wallFill: '#fbf6e6', keepFill: '#fffaf0' }); P(() => { ctx.moveTo(60, 120); ctx.lineTo(60, 80); }); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); P(() => ctx.arc(60, 70, 16, 0, Math.PI * 2)); fillStroke('#fbfbf6', .8); },
    andunie() { sky('dusk', 130); sun(80, 120, 14); sea(140, '#bfd0cc'); P(() => { ctx.moveTo(W, 140); ctx.lineTo(140, 140); ctx.lineTo(170, 200); ctx.lineTo(W, 200); }); fillStroke('#cfd5a8', 1); city(260, 150, 160, 60, ['#5f86b8', '#a5432a'], { keep: true }); ship(80, 170, 8, true); },
    cerinamroth() { sky('gold', 200); for (let i = 0; i < 6; i++) tree(40 + i * 56, 190, 12, 'mallorn'); P(() => { ctx.moveTo(80, 190); ctx.quadraticCurveTo(180, 110, 280, 190); }); fillStroke('#bcc78a', 1); for (let i = 0; i < 30; i++) { const x = 110 + R() * 140, y = 160 + R() * 28; P(() => star(x, y, 2.6)); fillStroke('#e2b62f', .3); } figure(170, 150, 6, '#f2efe4'); figure(186, 150, 6, '#2f4a3a'); },
    zirak() { sky('dark', 200); mountain(180, 210, 140, 190, { snow: 1, dark: 1 }); P(() => { ctx.moveTo(60, 20); ctx.lineTo(120, 60); ctx.lineTo(100, 66); ctx.lineTo(170, 40); }); ctx.strokeStyle = '#fff6c0'; ctx.lineWidth = 2; ctx.stroke(); glow(176, 30, 30, 'rgba(255,255,255,.7)'); figure(170, 40, 4, '#f2efe4'); figure(186, 40, 4, '#2a1f14'); glow(186, 34, 12, 'rgba(255,90,20,.7)'); },
    crickhollow() { sky('dusk', 140); ground(140, '#bcc78a'); house(190, 176, 90, 30, '#7a6a4a'); P(() => { for (let x = 0; x < W; x += 6) { ctx.moveTo(x, 196); ctx.arc(x + 3, 192, 4, 0, Math.PI * 2); } }); fillStroke('#4f6b30', .5); ctx.fillStyle = 'rgba(255,200,90,.9)'; P(() => ctx.rect(150, 160, 10, 8)); ctx.fill(); },
    maggot() { sky('day', 130); hills(130, 3, 16, '#cfdc9e'); ground(130, '#cfdc9e'); house(170, 168, 70, 30, '#7a5a3a'); house(250, 166, 40, 20, '#a5432a'); for (let i = 0; i < 14; i++) { const x = 30 + R() * 110, y = 150 + R() * 40; P(() => ctx.rect(x - .8, y - 4, 1.6, 4)); fillStroke('#f6eed6', .4); P(() => ctx.arc(x, y - 4, 3, Math.PI, 0)); fillStroke('#c9a46c', .5); } for (const x of [290, 310, 326]) { P(() => { ctx.ellipse(x, 186, 7, 4, 0, 0, Math.PI * 2); ctx.moveTo(x + 9, 184); ctx.arc(x + 8, 182, 3, 0, Math.PI * 2); }); fillStroke('#7a5a3a', .6); } },
    longbottom() { sky('day', 120); hills(120, 4, 14, '#cfdc9e'); ground(120, '#cfdc9e'); for (let r = 0; r < 5; r++) for (let i = 0; i < 18; i++) { const x = 10 + i * 20 + (r % 2) * 10, y = 140 + r * 12; P(() => { ctx.moveTo(x, y); ctx.lineTo(x - 4, y - 7); ctx.moveTo(x, y); ctx.lineTo(x + 4, y - 7); ctx.moveTo(x, y); ctx.lineTo(x, y - 9); }); ctx.strokeStyle = '#4f6b30'; ctx.lineWidth = 1.2; ctx.stroke(); } smialScene(290, 130, 7); P(() => { ctx.moveTo(90, 110); ctx.quadraticCurveTo(100, 90, 90, 70); ctx.quadraticCurveTo(80, 50, 96, 36); }); ctx.strokeStyle = 'rgba(120,120,120,.5)'; ctx.lineWidth = 3; ctx.stroke(); },
    gundabad() { sky('dark', 200); mountain(180, 200, 170, 170, { dark: 1, snow: 1 }); doorDwarf(180, 196, 30, 44); for (let i = 0; i < 5; i++) { const x = 90 + i * 45; if (i === 2) continue; P(() => { ctx.moveTo(x, 196); ctx.lineTo(x, 150); ctx.lineTo(x + 14, 156); ctx.lineTo(x, 162); }); fillStroke('#8c2a1b', .8); } },
    carndum() { sky('night', 200); range(200, 6, 80, 140, { dark: 1, snow: 1 }); towerB(180, 190, 30, 110, { fill: '#3a3430' }); wall(110, 250, 192, 30, '#3a3430'); glow(180, 80, 30, 'rgba(160,200,255,.35)'); },
    durthang() { sky('dark', 200); P(() => { ctx.moveTo(0, 200); ctx.lineTo(120, 70); ctx.lineTo(240, 100); ctx.lineTo(W, 200); }); fillStroke('#4a3a2e', 1); towerB(150, 90, 24, 60, { fill: '#2a2420' }); wall(110, 200, 94, 18, '#2a2420'); glow(150, 50, 20, 'rgba(255,110,30,.5)'); },
    isenmouthe() { sky('dark', 200); range(200, 6, 90, 150, { dark: 1 }); wall(40, 320, 196, 46, '#3a3430'); towerB(120, 196, 26, 110, { fill: '#2a2420' }); towerB(240, 196, 26, 110, { fill: '#2a2420' }); smoke(180, 90, 80); },
    teeth() { sky('dark', 200); range(200, 6, 90, 150, { dark: 1 }); towerB(90, 196, 34, 140, { fill: '#2a2420' }); towerB(270, 196, 34, 140, { fill: '#2a2420' }); for (const x of [90, 270]) { glow(x, 70, 14, 'rgba(255,110,30,.7)'); } wall(107, 253, 196, 60, '#3a3430'); },
    nurn() { sky('dark', 120); range(120, 6, 40, 70, { dark: 1 }); sea(140, '#6a7a7a'); P(() => { ctx.moveTo(0, 160); ctx.lineTo(W, 160); ctx.lineTo(W, 200); ctx.lineTo(0, 200); }); fillStroke('#8a7a5a', 1); P(() => { for (let x = 0; x < W; x += 12) { ctx.moveTo(x, 162); ctx.lineTo(x + 30, 200); } }); ctx.strokeStyle = 'rgba(42,31,20,.3)'; ctx.lineWidth = .6; ctx.stroke(); for (let i = 0; i < 6; i++) figure(40 + i * 55, 192, 5, '#3a3430'); },
    fordsisen() { sky('dusk', 120); range(120, 4, 50, 90, { snow: 1 }); ground(120, '#bcc78a'); river([[0, 170], [120, 160], [240, 172], [W, 160]], 18); stones([[150, 168, 3], [170, 164, 3], [190, 168, 3], [210, 166, 3]], '#cfc5ae'); for (const x of [80, 280]) mound(x, 150, 24, 10, '#9fae6a'); },
    greendragon() { sky('dusk', 130); hills(130, 3, 16, '#cfdc9e'); ground(130, '#cfdc9e'); house(170, 176, 100, 46, '#6b8a3a'); ctx.fillStyle = 'rgba(255,200,90,.9)'; for (const x of [134, 206]) { P(() => ctx.rect(x - 6, 150, 12, 12)); ctx.fill(); } P(() => { ctx.moveTo(232, 120); ctx.lineTo(262, 120); ctx.lineTo(262, 126); }); ctx.stroke(); P(() => ctx.rect(250, 126, 26, 20)); fillStroke('#f6eed6', .8); P(() => { ctx.moveTo(254, 140); ctx.quadraticCurveTo(262, 128, 272, 134); ctx.lineTo(268, 140); ctx.quadraticCurveTo(262, 136, 258, 142); ctx.closePath(); }); fillStroke('#3f7a3a', .6); },
    framsburg() { sky('day', 130); range(130, 5, 30, 60, { snow: 1 }); ground(130, '#bcc78a'); P(() => { ctx.moveTo(80, 180); ctx.quadraticCurveTo(180, 90, 280, 180); }); fillStroke('#a9b07a', 1); P(() => { for (let x = 110; x < 252; x += 5) { ctx.moveTo(x, 150 - Math.sin((x - 110) / 142 * Math.PI) * 30); ctx.lineTo(x, 136 - Math.sin((x - 110) / 142 * Math.PI) * 30); } }); ctx.stroke(); house(180, 124, 40, 16, '#b98a2a'); for (const x of [60, 300]) { P(() => { ctx.ellipse(x, 186, 14, 6, 0, 0, Math.PI * 2); ctx.moveTo(x + 12, 182); ctx.lineTo(x + 20, 170); ctx.lineTo(x + 24, 174); }); fillStroke('#f2efe4', .7); } },
  });
  // ================= retratos a lápiz y acuarela =================
  // Todo se pinta en dos capas: «color» (aguadas que luego se tratan como acuarela) y «lápiz» (líneas de grafito).
  function lum(col) {
    if (typeof col !== 'string') return { l: 0, a: 1, colored: true };
    let r, g, b, a = 1, m;
    if (col[0] === '#') { const n = parseInt(col.length === 4 ? col.slice(1).split('').map((c) => c + c).join('') : col.slice(1, 7), 16); r = n >> 16 & 255; g = n >> 8 & 255; b = n & 255; }
    else if ((m = col.match(/rgba?\(([^)]+)\)/))) { const p = m[1].split(',').map(Number); [r, g, b] = p; if (p.length > 3) a = p[3]; }
    else return { l: 0, a: 1, colored: true };
    const l = (.3 * r + .59 * g + .11 * b) / 255, sat = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
    return { l, a, colored: sat > .22 || l > .45 };
  }
  function makeDual(L, K) {
    const d = { _fs: '#000', _ss: INK, _lw: 1, _ga: 1 };
    Object.defineProperties(d, {
      fillStyle: { get() { return this._fs; }, set(v) { this._fs = v; } },
      strokeStyle: { get() { return this._ss; }, set(v) { this._ss = v; } },
      lineWidth: { get() { return this._lw; }, set(v) { this._lw = v; } },
      globalAlpha: { get() { return this._ga; }, set(v) { this._ga = v; L.globalAlpha = v; K.globalAlpha = v; } },
      lineCap: { set(v) { L.lineCap = K.lineCap = v; } }, lineJoin: { set(v) { L.lineJoin = K.lineJoin = v; } },
      font: { set(v) { L.font = v; } }, textAlign: { set(v) { L.textAlign = v; } }, textBaseline: { set(v) { L.textBaseline = v; } },
      filter: { set(v) { L.filter = v; }, get() { return L.filter; } },
    });
    for (const m of ['beginPath', 'moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'arc', 'ellipse', 'rect', 'closePath', 'save', 'restore', 'translate', 'rotate', 'scale', 'clip', 'setLineDash', 'setTransform']) d[m] = (...a) => { L[m](...a); K[m](...a); };
    const occlude = (col) => { if (typeof col !== 'string' || lum(col).a < .85) return; K.save(); K.globalCompositeOperation = 'destination-out'; K.fillStyle = '#000'; K.fill(); K.restore(); };
    d.fill = (...a) => { L.fillStyle = d._fs; L.fill(...a); occlude(d._fs); };
    d.fillRect = (...a) => { L.fillStyle = d._fs; L.fillRect(...a); };
    d.fillText = (...a) => { L.fillStyle = d._fs; L.fillText(...a); };
    d.strokeRect = (x, y, w, h) => { d.beginPath(); d.rect(x, y, w, h); d.stroke(); };
    d.createLinearGradient = (...a) => L.createLinearGradient(...a);
    d.createRadialGradient = (...a) => L.createRadialGradient(...a);
    d.stroke = () => {
      const s = d._ss, c = lum(s);
      if (c.colored) { L.strokeStyle = s; L.lineWidth = d._lw; L.stroke(); if (typeof s === 'string' && c.l < .8 && d._lw > 1.6) { K.strokeStyle = 'rgba(52,42,34,.35)'; K.lineWidth = .45; K.stroke(); } return; }
      K.strokeStyle = `rgba(48,38,30,${Math.min(1, c.a * .95)})`; K.lineWidth = Math.max(.4, Math.min(1.3, d._lw * .62)); K.stroke();
    };
    d.pencil = (w, a) => { K.strokeStyle = `rgba(48,38,30,${a ?? .85})`; K.lineWidth = w; K.stroke(); };
    d.wash = (col) => { L.fillStyle = col; L.fill(); occlude(col); };
    d.fs = 1;
    d.soft = (col, blur) => { L.save(); L.filter = `blur(${(blur * d.fs).toFixed(2)}px)`; L.fillStyle = col; L.fill(); L.restore(); };
    d.L = L; d.K = K;
    return d;
  }
  function noiseField(w, h, cell, sd) {
    const gw = Math.ceil(w / cell) + 2, gh = Math.ceil(h / cell) + 2, g = new Float32Array(gw * gh);
    let a = sd * 2654435761 >>> 0;
    for (let i = 0; i < g.length; i++) { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; g[i] = ((t ^ t >>> 14) >>> 0) / 4294967296; }
    const out = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      const fy = y / cell, iy = fy | 0; let ty = fy - iy; ty = ty * ty * (3 - 2 * ty);
      for (let x = 0; x < w; x++) {
        const fx = x / cell, ix = fx | 0; let tx = fx - ix; tx = tx * tx * (3 - 2 * tx);
        const i0 = iy * gw + ix, a0 = g[i0] + (g[i0 + 1] - g[i0]) * tx, a1 = g[i0 + gw] + (g[i0 + gw + 1] - g[i0 + gw]) * tx;
        out[y * w + x] = a0 + (a1 - a0) * ty;
      }
    }
    return out;
  }
  function boxBlur(src, w, h, r) {
    const tmp = new Float32Array(w * h), out = new Float32Array(w * h), n = 2 * r + 1;
    for (let y = 0; y < h; y++) { let s = 0; const o = y * w; for (let x = -r; x <= r; x++) s += src[o + Math.min(w - 1, Math.max(0, x))]; for (let x = 0; x < w; x++) { tmp[o + x] = s / n; s += src[o + Math.min(w - 1, x + r + 1)] - src[o + Math.max(0, x - r)]; } }
    for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += tmp[Math.min(h - 1, Math.max(0, y)) * w + x]; for (let y = 0; y < h; y++) { out[y * w + x] = s / n; s += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x]; } }
    return out;
  }
  const PAPER_RGB = [245, 240, 228];
  function watercolorFinish(main, Lc, Kc, dpr, sd) {
    const w = Lc.width, h = Lc.height, Lx = Lc.getContext('2d'), Kx = Kc.getContext('2d');
    const Li = Lx.getImageData(0, 0, w, h), Ki = Kx.getImageData(0, 0, w, h), src = Li.data, kd = Ki.data;
    const nx = noiseField(w, h, 6 * dpr, sd + 1), ny = noiseField(w, h, 6 * dpr, sd + 2), nb = noiseField(w, h, 34 * dpr, sd + 3);
    const nv = noiseField(w, h, 30 * dpr, sd + 4), nf = noiseField(w, h, 1.4 * dpr, sd + 5), ng = noiseField(w, h, 3 * dpr, sd + 6);
    const out = new Uint8ClampedArray(src.length), amp = 1.8 * dpr, A = new Float32Array(w * h);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      const sx = Math.min(w - 1, Math.max(0, Math.round(x + (nx[i] - .5) * 2 * amp))), sy = Math.min(h - 1, Math.max(0, Math.round(y + (ny[i] - .5) * 2 * amp)));
      const j = (sy * w + sx) * 4, o = i * 4;
      out[o] = src[j]; out[o + 1] = src[j + 1]; out[o + 2] = src[j + 2]; out[o + 3] = src[j + 3]; A[i] = src[j + 3] / 255;
    }
    const B = boxBlur(boxBlur(A, w, h, Math.round(2.5 * dpr)), w, h, Math.round(2.5 * dpr));
    const lumA = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) lumA[i] = (out[i * 4] * .3 + out[i * 4 + 1] * .59 + out[i * 4 + 2] * .11) / 255;
    const LB = boxBlur(lumA, w, h, Math.round(2 * dpr));
    const fade = .17 * h;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      const d = Math.min(x, w - x, y * 1.15, h - y) / fade;
      let v = Math.min(1, Math.max(0, d + (nv[i] - .5) * .7)); v = v * v * (3 - 2 * v);
      const o = i * 4, a = A[i];
      if (a > 0) {
        const e = Math.max(0, a - B[i]) + Math.max(0, LB[i] - lumA[i]) * 1.4;
        const dens = Math.min(1.45, (.8 + .32 * nb[i]) * (1 + .9 * e) * (.88 + .24 * nf[i]) * (.94 + .12 * ng[i]));
        let r = PAPER_RGB[0] + (out[o] - PAPER_RGB[0]) * dens, g = PAPER_RGB[1] + (out[o + 1] - PAPER_RGB[1]) * dens, b = PAPER_RGB[2] + (out[o + 2] - PAPER_RGB[2]) * dens;
        const l = .3 * r + .59 * g + .11 * b; r += (l - r) * .16; g += (l - g) * .16; b += (l - b) * .16;
        out[o] = r; out[o + 1] = g; out[o + 2] = b; out[o + 3] = a * 255 * v * (.9 + .1 * nf[i]);
      }
      if (kd[o + 3]) kd[o + 3] = kd[o + 3] * (.35 + .8 * nf[(i + 7919) % (w * h)]) * Math.min(1, v * 1.7 + .15);
    }
    Li.data.set(out); Lx.putImageData(Li, 0, 0); Kx.putImageData(Ki, 0, 0);
    main.save(); main.setTransform(1, 0, 0, 1, 0, 0);
    main.drawImage(Lc, 0, 0);
    main.globalCompositeOperation = 'multiply'; main.drawImage(Kc, 0, 0);
    main.restore();
  }
  function watercolorPaper(main) {
    main.fillStyle = `rgb(${PAPER_RGB.join(',')})`; main.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) { main.fillStyle = R() < .5 ? 'rgba(120,100,70,.06)' : 'rgba(255,255,255,.35)'; main.fillRect(R() * W, R() * H, .6 + R(), .6 + R()); }
    main.strokeStyle = 'rgba(120,100,70,.07)'; main.lineWidth = .4;
    for (let i = 0; i < 40; i++) { const x = R() * W, y = R() * H, a = R() * 6.3; main.beginPath(); main.moveTo(x, y); main.quadraticCurveTo(x + Math.cos(a) * 4, y + Math.sin(a) * 4 + 2, x + Math.cos(a) * 9, y + Math.sin(a) * 9); main.stroke(); }
  }

  // ---------- fondos brumosos ----------
  const BG2 = {
    day: { sky: ['#bfcdd3', '#ece6d6'], far: '#a9b7c0', mid: '#93a08f', ground: '#b6b38e', tree: '#6f7d5a' },
    dusk: { sky: ['#d9b98e', '#efe2c6'], far: '#b9a7a3', mid: '#9a8f7c', ground: '#b5a780', tree: '#6d6a4e' },
    night: { sky: ['#56627a', '#9aa0ab'], far: '#6c7890', mid: '#56607a', ground: '#6e7266', tree: '#3e4a48' },
    dark: { sky: ['#6e4c3a', '#b9906a'], far: '#7a5c4c', mid: '#5c463a', ground: '#6a584a', tree: '#3c2e26' },
    sea: { sky: ['#c3cfd0', '#ede7d8'], far: '#aab6ba', mid: '#8d9c98', ground: '#9fb2ae', tree: '#6f7d5a' },
    gold: { sky: ['#e6d3a0', '#f2e8cc'], far: '#c9b98a', mid: '#b3a36e', ground: '#c2b47a', tree: '#c9a447' },
    shire: { sky: ['#c6d3d2', '#eee8d6'], far: '#aab9a6', mid: '#98ad78', ground: '#a9b97a', tree: '#6f8a4a' },
  };
  function ridge(base, amp, col, n, alpha) {
    const pts = []; let peak = R() * 6;
    for (let x = -10; x <= W + 10; x += 5) { peak += (R() - .5) * 1.2; pts.push([x, base - amp * (.5 + .5 * Math.sin(x / (18 + n * 6) + peak * .2)) * (.6 + .4 * Math.abs(Math.sin(x / (7 + n * 3) + n)))]); }
    P(() => { ctx.moveTo(-10, H + 10); for (const [x, y] of pts) ctx.lineTo(x, y); ctx.lineTo(W + 10, H + 10); ctx.closePath(); });
    ctx.globalAlpha = alpha ?? 1; ctx.wash(col); ctx.globalAlpha = 1;
    P(() => { pts.forEach(([x, y], i) => { if (R() < .55) { i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } else ctx.moveTo(x, y); }); }); ctx.pencil(.4, .35);
  }
  function mist(y, h, a) { const g = ctx.createLinearGradient(0, y - h, 0, y + h); g.addColorStop(0, 'rgba(246,242,232,0)'); g.addColorStop(.5, `rgba(246,242,232,${a})`); g.addColorStop(1, 'rgba(246,242,232,0)'); ctx.fillStyle = g; ctx.fillRect(0, y - h, W, h * 2); }
  function trunk(x, y0, y1, w, col, leaf) {
    P(() => { ctx.moveTo(x - w, y1); ctx.bezierCurveTo(x - w * .7, (y0 + y1) / 2, x - w * .5, y0 + 20, x - w * .35, y0); ctx.lineTo(x + w * .35, y0); ctx.bezierCurveTo(x + w * .5, y0 + 20, x + w * .7, (y0 + y1) / 2, x + w, y1); ctx.closePath(); });
    ctx.wash(col); ctx.pencil(.45, .6);
    P(() => { for (let k = 0; k < 6; k++) { const yy = y0 + R() * (y1 - y0); ctx.moveTo(x - w * .5, yy); ctx.lineTo(x - w * .1, yy + 2); } }); ctx.pencil(.35, .5);
    for (let k = 0; k < 3; k++) { const yy = y0 + 10 + k * 18, d = k % 2 ? 1 : -1; P(() => { ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + d * 14, yy - 10, x + d * 26, yy - 22); }); ctx.pencil(.5, .55); }
    if (leaf) for (let k = 0; k < 9; k++) { P(() => ctx.ellipse(x + (R() - .5) * 70, y0 + (R() - .3) * 50, 14 + R() * 14, 9 + R() * 8, 0, 0, Math.PI * 2)); ctx.globalAlpha = .45; ctx.soft(leaf, 2.5); ctx.globalAlpha = 1; }
  }
  function bg2(kind, side) {
    const p = BG2[kind] || BG2.day;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, p.sky[0]); g.addColorStop(.75, p.sky[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let k = 0; k < 5; k++) { P(() => ctx.ellipse(R() * W, 15 + R() * 60, 30 + R() * 40, 6 + R() * 8, 0, 0, Math.PI * 2)); ctx.globalAlpha = .5; ctx.soft(kind === 'night' || kind === 'dark' ? 'rgba(40,40,50,.5)' : 'rgba(250,248,240,.9)', 4); ctx.globalAlpha = 1; }
    if (kind === 'night') { ctx.fillStyle = 'rgba(255,255,245,.8)'; for (let i = 0; i < 30; i++) { P(() => ctx.arc(R() * W, R() * 90, R() * .8 + .2, 0, Math.PI * 2)); ctx.fill(); } }
    if (kind === 'sea') { ridge(120, 30, p.far, 2, .7); ctx.fillStyle = '#a9bab8'; ctx.fillRect(0, 128, W, H); P(() => { for (let i = 0; i < 40; i++) { const x = R() * W, y = 132 + R() * 60; ctx.moveTo(x, y); ctx.lineTo(x + 4 + R() * 8, y); } }); ctx.pencil(.35, .4); mist(128, 10, .6); return; }
    ridge(120, 46, p.far, 3, .75); mist(118, 16, .55);
    ridge(150, 26, p.mid, 5, .8); mist(150, 12, .45);
    ctx.fillStyle = p.ground; ctx.fillRect(0, 160, W, H);
    if (kind === 'gold') { for (const x of [side > 0 ? 300 : 40, side > 0 ? 340 : 80, side > 0 ? 262 : 22]) trunk(x, 10, H + 5, 7, '#dcd8cc', '#d9b65a'); }
    else if (kind !== 'dark') for (const x of [side > 0 ? 312 : 34, side > 0 ? 344 : 64]) trunk(x, 30 + R() * 20, H + 5, 4 + R() * 2, p.tree, kind === 'night' ? null : p.tree);
    if (kind === 'dark') { glow(W * .7, 150, 90, 'rgba(255,120,50,.35)'); }
  }

  // ---------- la figura ----------
  const OLD_HAIR = new Set(['#e8e8e8', '#bdbdbd', '#c8c8c8', '#9a9a9a', '#e0e0e0', '#f2f2f2', '#d8d8d8']);
  function darker(hex, k) { const c = lum(hex); if (hex[0] !== '#') return hex; const n = parseInt(hex.slice(1, 7), 16), f = (v) => Math.round(v * k); return `rgb(${f(n >> 16 & 255)},${f(n >> 8 & 255)},${f(n & 255)})`; }
  function figure2(l, fx) {
    const dwarf = !!l.dwarf, hob = !!l.hobbit, fem = !!l.fem;
    const hy = dwarf ? 88 : hob ? 92 : 72, k = dwarf ? 1.12 : hob ? 1.05 : 1, hx = fx;
    const skin = l.skin || (l.pale ? '#e4dccc' : dwarf ? '#d6ab88' : hob ? '#e2b996' : '#e0c0a0');
    const hair = l.hair || '#3a2a1a', cloak = l.cloak || '#7a6a4a', old = OLD_HAIR.has(hair);
    const ny = hy + 24 * k, sw = (dwarf ? 66 : hob ? 50 : fem ? 46 : 58) + (l.fat ? 12 : 0);
    const longH = l.long && !l.hat;
    if (l.hood) { ctx.save(); ctx.translate(hx, hy); ctx.scale(k, k); P(() => { ctx.moveTo(14, -12); ctx.bezierCurveTo(12, -36, -28, -36, -27, -4); ctx.bezierCurveTo(-27, 14, -24, 26, -18, 34); ctx.lineTo(6, 30); ctx.closePath(); }); ctx.wash(darker(l.hood, .8)); ctx.pencil(.6); ctx.restore(); }
    // cuerpo y manto
    P(() => { ctx.moveTo(hx - 9, ny - 2); ctx.quadraticCurveTo(hx - sw * .7, ny + 1, hx - sw, ny + 24); ctx.bezierCurveTo(hx - sw - 8, ny + 52, hx - sw - 6, ny + 90, hx - sw - 14, H + 10); ctx.lineTo(hx + sw + 10, H + 10); ctx.bezierCurveTo(hx + sw + 2, ny + 90, hx + sw + 4, ny + 52, hx + sw * .86, ny + 20); ctx.quadraticCurveTo(hx + sw * .55, ny + 1, hx + 10, ny - 2); ctx.closePath(); });
    ctx.wash(cloak); ctx.pencil(.7);
    ctx.save(); ctx.clip();
    { const g = ctx.createLinearGradient(hx - sw - 10, 0, hx + sw, 0); g.addColorStop(0, 'rgba(30,22,16,.45)'); g.addColorStop(.6, 'rgba(30,22,16,.08)'); g.addColorStop(1, 'rgba(255,250,235,.12)'); ctx.fillStyle = g; ctx.fillRect(hx - sw - 20, ny - 10, sw * 2 + 40, H); }
    for (let i = 0; i < 9; i++) { const x0 = hx - sw + 8 + i * (sw * 2 - 10) / 9 + (R() - .5) * 6; P(() => { ctx.moveTo(x0, ny + 18 + R() * 14); ctx.bezierCurveTo(x0 - 3, ny + 60, x0 + 4, ny + 90, x0 - 2 + (R() - .5) * 8, H + 5); ctx.lineTo(x0 + 3, H + 5); ctx.bezierCurveTo(x0 + 6, ny + 90, x0 + 1, ny + 60, x0 + 1, ny + 22); ctx.closePath(); }); ctx.globalAlpha = .55; ctx.soft('rgba(25,18,12,.5)', 1.6); ctx.globalAlpha = 1; P(() => { ctx.moveTo(x0, ny + 26); ctx.bezierCurveTo(x0 - 3, ny + 60, x0 + 4, ny + 90, x0 - 2, H + 5); }); ctx.pencil(.35, .4); }
    ctx.restore();
    // túnica abierta
    const vest = l.vest || darker(cloak, 1.25);
    P(() => { ctx.moveTo(hx - 8, ny); ctx.quadraticCurveTo(hx - 12, ny + 50, hx - 18, H + 10); ctx.lineTo(hx + 28, H + 10); ctx.quadraticCurveTo(hx + 20, ny + 50, hx + 11, ny); ctx.closePath(); });
    ctx.wash(vest); ctx.pencil(.55);
    ctx.save(); ctx.clip(); P(() => ctx.rect(hx - 20, ny, 14, H)); ctx.soft('rgba(30,22,16,.25)', 3); ctx.restore();
    if (l.armor) {
      for (const [x, y, rx, rot] of [[hx - sw * .66, ny + 16, sw * .34, .35], [hx + sw * .6, ny + 14, sw * .32, -.3]]) {
        for (let q = 1; q >= 0; q--) { P(() => ctx.ellipse(x, y + q * 6, rx - q * 2, 9, rot, Math.PI, 0)); ctx.wash(l.armor); ctx.save(); ctx.clip(); P(() => ctx.ellipse(x - rx * .3, y + q * 7 - 6, rx * .5, 4, rot, 0, Math.PI * 2)); ctx.soft('rgba(220,220,230,.35)', 2); ctx.restore(); P(() => ctx.ellipse(x, y + q * 6, rx - q * 2, 9, rot, Math.PI, 0)); ctx.pencil(.5, .8); }
        if (l.armorSpikes) { P(() => { for (let i = 0; i < 3; i++) { const sx = x - rx * .5 + i * rx * .5; ctx.moveTo(sx - 3, y - 9); ctx.lineTo(sx, y - 18); ctx.lineTo(sx + 3, y - 7); } }); ctx.wash(l.armor); ctx.pencil(.4); }
      }
      P(() => { for (let i = 0; i < 4; i++) { ctx.moveTo(hx - 10, ny + 40 + i * 14); ctx.quadraticCurveTo(hx + 6, ny + 44 + i * 14, hx + 24, ny + 40 + i * 14); } }); ctx.pencil(.4, .55);
    }
    if (l.tree) { P(() => { const x = hx + 6, y = ny + 52; ctx.moveTo(x, y + 18); ctx.lineTo(x, y - 8); for (const [a, b] of [[-7, -2], [7, -2], [-5, 6], [5, 6], [-8, -10], [8, -10]]) { ctx.moveTo(x, y + b / 2); ctx.lineTo(x + a, y + b); } }); ctx.strokeStyle = '#f4f4ee'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.fillStyle = '#f4f4ee'; for (let q = 0; q < 7; q++) { const a = Math.PI * (1.15 + q * .12); P(() => ctx.arc(hx + 6 + Math.cos(a) * 12, ny + 46 + Math.sin(a) * 8, 1, 0, Math.PI * 2)); ctx.fill(); } }
    if (l.swan) { P(() => { const x = hx + 4, y = ny + 50; ctx.moveTo(x - 8, y); ctx.quadraticCurveTo(x, y + 6, x + 8, y); ctx.quadraticCurveTo(x + 3, y - 3, x + 3, y - 11); ctx.quadraticCurveTo(x + 7, y - 14, x + 8, y - 11); ctx.quadraticCurveTo(x + 5, y - 11, x + 5, y - 5); ctx.quadraticCurveTo(x - 2, y - 5, x - 8, y); }); ctx.wash('#f6f6f2'); ctx.pencil(.4); }
    if (l.brooch || (!dwarf && !l.armor && !l.orc)) { P(() => ctx.ellipse(hx - 12, ny + 7, 3.4, 2.6, .3, 0, Math.PI * 2)); ctx.wash(l.brooch ? '#7fae6a' : '#b89a4a'); ctx.pencil(.4); }
    // cuello
    ctx.save(); ctx.translate(hx, hy); ctx.scale(k, k);
    if (l.long && !l.hood) {
      // melena: cae por detrás de la cabeza y sobre el hombro de atrás; un mechón asoma tras la mejilla lejana
      const hp = () => { ctx.moveTo(8, -25); ctx.bezierCurveTo(-14, -31, -27, -10, -25, 22); ctx.bezierCurveTo(-24, 46, -30, 62, -36, 84); ctx.quadraticCurveTo(-22, 92, -6, 82); ctx.bezierCurveTo(-8, 56, -4, 36, -3, 18); ctx.lineTo(4, 6); ctx.closePath(); };
      P(hp); ctx.wash(hair); ctx.save(); ctx.clip(); P(() => ctx.ellipse(-12, 40, 10, 40, .15, 0, Math.PI * 2)); ctx.soft('rgba(25,18,12,.28)', 4); P(() => ctx.ellipse(-16, -6, 4, 14, .2, 0, Math.PI * 2)); ctx.soft('rgba(255,250,235,.3)', 3); ctx.restore();
      P(() => { for (let i = 0; i < 16; i++) { const t = i / 15, x0 = -22 + t * 18; ctx.moveTo(2 - t * 6, -24 + t * 4); ctx.bezierCurveTo(x0 - 6, -14, x0 - 4, 30 + R() * 10, x0 - 10 + t * 4 + (R() - .5) * 6, 70 + R() * 14); } }); ctx.pencil(.28, .5);
      P(() => { ctx.moveTo(12, -12); ctx.bezierCurveTo(17, 2, 15, 18, 19, 34); ctx.quadraticCurveTo(15, 36, 11, 30); ctx.quadraticCurveTo(12, 10, 9, -8); ctx.closePath(); }); ctx.wash(darker(hair, .9)); P(() => { for (let i = 0; i < 4; i++) { ctx.moveTo(11 + i, -10); ctx.bezierCurveTo(15 + i, 4, 13 + i, 18, 16 + i * .8, 32); } }); ctx.pencil(.25, .45);
    }
    P(() => { ctx.moveTo(-7, 12); ctx.lineTo(-8, 27); ctx.quadraticCurveTo(0, 31, 9, 26); ctx.lineTo(8, 16); ctx.closePath(); }); ctx.wash(skin); ctx.pencil(.45, .6);
    P(() => ctx.ellipse(1, 18, 9, 5, 0, 0, Math.PI * 2)); ctx.soft('rgba(90,55,35,.35)', 2);
    if (l.braid) { P(() => { for (let i = 0; i < 9; i++) ctx.ellipse(-3 + i * .5, 6 + i * 6, 2.2, 3.4, .3, 0, Math.PI * 2); }); ctx.wash(l.braid); ctx.pencil(.3, .6); }
    // orejas (la visible queda detrás)
    if (!l.hood) {
      if (l.ears === 'orc') P(() => { ctx.moveTo(-5, -3); ctx.quadraticCurveTo(-16, -6, -25, -14); ctx.quadraticCurveTo(-17, 0, -10, 6); ctx.quadraticCurveTo(-7.5, 8, -5, 6); ctx.closePath(); });
      else if (l.ears === 'elf') P(() => { ctx.moveTo(-5, -2); ctx.quadraticCurveTo(-11, -9, -14, -17); ctx.quadraticCurveTo(-10, -5, -9.5, 5); ctx.quadraticCurveTo(-7.5, 8, -5, 6); ctx.closePath(); });
      else if (l.ears === 'hobbit') P(() => { ctx.moveTo(-5, -2); ctx.quadraticCurveTo(-10, -7, -12, -11); ctx.quadraticCurveTo(-11, 0, -9.5, 6); ctx.quadraticCurveTo(-7.5, 8, -5, 6); ctx.closePath(); });
      else P(() => ctx.ellipse(-7.5, 1.5, 3.2, 5.4, .15, 0, Math.PI * 2));
      ctx.wash(skin); ctx.pencil(.45, .7); P(() => { ctx.moveTo(-8.5, -1); ctx.quadraticCurveTo(-6.5, 1, -8, 4); }); ctx.pencil(.35, .5);
    }
    // cabeza
    const sx = hob ? 1.08 : fem ? .95 : dwarf ? 1.06 : 1;
    ctx.save(); ctx.scale(sx, 1);
    const head = () => { ctx.moveTo(-9, 9); ctx.bezierCurveTo(-17, 0, -17, -23, -1, -25); ctx.bezierCurveTo(9, -25.5, 14, -17, 13, -9); ctx.quadraticCurveTo(12.4, -6.5, 12.8, -4.5); ctx.quadraticCurveTo(14.2, 0, 15.6, 4.6); ctx.quadraticCurveTo(15.2, 7, 12.6, 7.4); ctx.quadraticCurveTo(13.6, 9.4, 13, 11); ctx.quadraticCurveTo(13.4, 13.2, 12.2, 14.4); ctx.quadraticCurveTo(12.4, fem ? 17.5 : 18.4, 9.4, fem ? 19.6 : 20.6); ctx.quadraticCurveTo(3, fem ? 21.5 : 23, -3.5, 17.5); ctx.quadraticCurveTo(-7.5, 13.5, -9, 9); ctx.closePath(); };
    P(head); ctx.wash(skin);
    ctx.save(); ctx.clip();
    { const g = ctx.createLinearGradient(-17, 0, 8, 0); g.addColorStop(0, 'rgba(95,58,36,.5)'); g.addColorStop(.55, 'rgba(95,58,36,.08)'); g.addColorStop(1, 'rgba(255,245,230,.18)'); ctx.fillStyle = g; ctx.fillRect(-20, -30, 40, 60); }
    P(() => ctx.ellipse(-1, -17, 16, 6, 0, 0, Math.PI * 2)); ctx.soft('rgba(95,58,36,.22)', 3);
    P(() => ctx.ellipse(1, 4, 3.5, 7, -.2, 0, Math.PI * 2)); ctx.soft('rgba(95,58,36,.2)', 2.5);
    P(() => ctx.ellipse(9, -8.5, 4, 2, 0, 0, Math.PI * 2)); ctx.soft('rgba(255,248,235,.35)', 1.5);
    P(() => ctx.ellipse(12.5, 2, 1.3, 3.5, .3, 0, Math.PI * 2)); ctx.soft('rgba(255,248,235,.3)', 1);
    P(() => ctx.ellipse(6, -3.2, 9, 3.4, -.05, 0, Math.PI * 2)); ctx.soft('rgba(95,60,40,.32)', 1.5);
    P(() => ctx.ellipse(11.5, 7.8, 3, 1.3, 0, 0, Math.PI * 2)); ctx.soft('rgba(95,60,40,.35)', 1);
    P(() => ctx.ellipse(4, 15, 10, 5, .3, 0, Math.PI * 2)); ctx.soft('rgba(95,58,36,.22)', 2);
    if (fem || hob) { P(() => ctx.ellipse(5, 6, 4, 3, 0, 0, Math.PI * 2)); ctx.soft('rgba(200,105,85,.3)', 2); }
    ctx.restore();
    P(head); ctx.pencil(.5, .7);
    if (!l.faceless && !l.visor2) {
    // rasgos
    const eye = l.ears === 'elf' ? '#4d6170' : '#3a2a1e', brow = old ? '#8a8a8a' : darker(hair[0] === '#' ? hair : '#3a2a1a', .7);
    P(() => { ctx.moveTo(-.4, -3.2); ctx.quadraticCurveTo(2.6, -5.3, 6.1, -3.4); ctx.moveTo(9.1, -3.8); ctx.quadraticCurveTo(10.7, -5.2, 12.3, -4.1); }); ctx.pencil(.75, .95);
    P(() => { ctx.moveTo(.6, -2.2); ctx.quadraticCurveTo(3, -1.3, 5.4, -2.4); }); ctx.pencil(.3, .45);
    P(() => { ctx.arc(3.5, -3.1, 1.15, 0, Math.PI * 2); ctx.moveTo(12, -3.7); ctx.arc(11.1, -3.7, .85, 0, Math.PI * 2); }); ctx.wash(eye);
    ctx.fillStyle = 'rgba(255,255,255,.8)'; P(() => ctx.arc(3.9, -3.5, .35, 0, Math.PI * 2)); ctx.fill();
    P(() => { ctx.moveTo(-1.2, -6.4); ctx.quadraticCurveTo(3, -8.3, 7.2, -6.9); ctx.moveTo(9.4, -7.2); ctx.quadraticCurveTo(11, -8, 12.6, -7.2); }); ctx.strokeStyle = brow; ctx.lineWidth = fem ? .7 : 1.1; ctx.stroke(); ctx.pencil(.35, .4);
    P(() => { ctx.moveTo(9.4, -2.4); ctx.quadraticCurveTo(11.4, 2, 13.4, 5.3); ctx.moveTo(10.4, 6.4); ctx.quadraticCurveTo(12, 7.7, 13.7, 6.9); }); ctx.pencil(.5, .75);
    P(() => { ctx.moveTo(7, 11.4); ctx.quadraticCurveTo(10, 12.3, 12.9, 11.2); }); ctx.pencil(.6, .85);
    if (fem) { P(() => { ctx.moveTo(8, 11.6); ctx.quadraticCurveTo(10.5, 13.6, 12.6, 11.6); ctx.quadraticCurveTo(10.5, 12.2, 8, 11.6); }); ctx.wash('rgba(175,85,75,.55)'); }
    P(() => ctx.ellipse(10.4, 13.4, 2.2, .8, 0, 0, Math.PI * 2)); ctx.soft('rgba(110,60,45,.3)', .8);
    if (old) { P(() => { ctx.moveTo(1, -10.5); ctx.quadraticCurveTo(6, -11.5, 11, -10.3); ctx.moveTo(2, -12.5); ctx.quadraticCurveTo(6, -13.5, 10.5, -12.4); ctx.moveTo(-1.5, -2.5); ctx.lineTo(-3, -3.5); ctx.moveTo(-1.2, -1.5); ctx.lineTo(-3, -1.4); ctx.moveTo(8, 6); ctx.quadraticCurveTo(6.5, 9, 7, 11); }); ctx.pencil(.3, .45); }
    if (l.patch) { P(() => ctx.ellipse(3.4, -3, 3.6, 2.8, 0, 0, Math.PI * 2)); ctx.wash('#2a2420'); P(() => { ctx.moveTo(-14, -9); ctx.lineTo(13, -9.5); }); ctx.pencil(.7); }
    if (l.stubble) { ctx.fillStyle = 'rgba(40,30,22,.35)'; for (let i = 0; i < 70; i++) { const t = R(), x = -6 + t * 18, y = 9 + Math.sin(t * Math.PI) * 9 + R() * 3; P(() => ctx.arc(x, y, .3, 0, Math.PI * 2)); ctx.fill(); } }
    }
    if (l.orc) {
      P(() => ctx.ellipse(6, -5.5, 10, 3.2, 0, 0, Math.PI * 2)); ctx.soft('rgba(20,14,8,.55)', 1.2);
      P(() => { ctx.arc(3.5, -3, 1.35, 0, Math.PI * 2); ctx.moveTo(12, -3.6); ctx.arc(11.1, -3.6, .95, 0, Math.PI * 2); }); ctx.wash('#e0b83a');
      P(() => { ctx.arc(3.6, -3, .5, 0, Math.PI * 2); ctx.moveTo(11.5, -3.6); ctx.arc(11.2, -3.6, .4, 0, Math.PI * 2); }); ctx.wash('#140e0a');
      P(() => { ctx.moveTo(-1.5, -5); ctx.quadraticCurveTo(4, -8.5, 13, -5.5); }); ctx.pencil(1.1, .9);
      P(() => { ctx.moveTo(5.2, 11.6); ctx.quadraticCurveTo(9.5, 13, 13.4, 11); }); ctx.pencil(.8, .95);
      P(() => { ctx.moveTo(7.6, 11.9); ctx.lineTo(8.3, 8.2); ctx.lineTo(9.1, 12); ctx.moveTo(11, 11.6); ctx.lineTo(11.7, 8.6); ctx.lineTo(12.4, 11.4); }); ctx.wash('#efe4c4'); ctx.pencil(.25, .7);
      P(() => ctx.ellipse(12, 6.5, 3.2, 2, 0, 0, Math.PI * 2)); ctx.soft('rgba(40,30,20,.45)', 1);
      for (let i = 0; i < 9; i++) { P(() => ctx.arc(-8 + R() * 20, -16 + R() * 30, .5 + R() * .6, 0, Math.PI * 2)); ctx.soft('rgba(40,30,20,.45)', .4); }
      P(() => { ctx.moveTo(-6, 2); ctx.quadraticCurveTo(0, 6, 4, 4); ctx.moveTo(-4, -12); ctx.quadraticCurveTo(2, -14, 6, -11); }); ctx.pencil(.35, .55);
      if (l.scar) { P(() => { ctx.moveTo(-3, -15); ctx.lineTo(9, 5); ctx.moveTo(0, -16); ctx.lineTo(12, 1); ctx.moveTo(-8, -6); ctx.lineTo(2, 12); }); ctx.strokeStyle = 'rgba(160,80,70,.6)'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.pencil(.35, .7); }
    }
    if (l.faceless) {
      P(head); ctx.wash('#141216'); P(() => ctx.ellipse(4, 0, 12, 16, 0, 0, Math.PI * 2)); ctx.soft('rgba(0,0,0,.6)', 3);
      glow(3.5, -3, 3.4, 'rgba(255,236,190,.95)'); glow(11, -3.6, 2.6, 'rgba(255,236,190,.85)');
    }
    if (l.visor2) {
      const full = l.visor2 === 'full', vp = () => { ctx.moveTo(14.5, -8.5); ctx.quadraticCurveTo(13, -26, -1, -27.5); ctx.quadraticCurveTo(-17, -27, -18, -8); ctx.quadraticCurveTo(-18, 6, -11, full ? 16 : 6); if (full) { ctx.quadraticCurveTo(-3, 22, 9.4, 21.5); ctx.quadraticCurveTo(14, 18, 14.6, 12); ctx.lineTo(16.4, 4.6); } else { ctx.lineTo(-4, 3); ctx.lineTo(15.8, 3.6); } ctx.lineTo(14.5, -8.5); ctx.closePath(); };
      P(vp); ctx.wash(l.visorCol || '#3c3a3e'); ctx.save(); ctx.clip(); P(() => ctx.ellipse(-12, -6, 9, 22, 0, 0, Math.PI * 2)); ctx.soft('rgba(0,0,0,.45)', 3); P(() => ctx.ellipse(5, -18, 7, 3, -.3, 0, Math.PI * 2)); ctx.soft('rgba(230,230,240,.45)', 1.5); ctx.restore(); P(vp); ctx.pencil(.6);
      P(() => ctx.rect(-2, -4.5, 17.5, 2.2)); ctx.wash('#0c0a0a'); if (l.slitGlow) { glow(8, -3.4, 7, 'rgba(255,120,40,.8)'); }
      P(() => { ctx.moveTo(-4, -10); ctx.quadraticCurveTo(5, -12, 14.6, -9); ctx.moveTo(-14, -18); ctx.quadraticCurveTo(-4, -24, 8, -22); }); ctx.pencil(.35, .5);
      if (!full) { P(() => { ctx.moveTo(6, 11.4); ctx.quadraticCurveTo(10, 14, 13.6, 10.6); ctx.lineTo(13, 12.6); ctx.quadraticCurveTo(10, 15.2, 6.4, 12.2); ctx.closePath(); }); ctx.wash('#3a1612'); P(() => ctx.rect(6.8, 11.5, 6.2, 1.4)); ctx.wash('#eadfc4'); P(() => { for (let i = 0; i < 6; i++) { ctx.moveTo(7.4 + i, 11.5); ctx.lineTo(7.4 + i, 12.9); } }); ctx.pencil(.15, .7); }
    }
    // barba
    if (l.beard) {
      const Lb = [5, 18, 34, 58][l.blen || 0];
      const bp = () => { ctx.moveTo(-7.5, 2); ctx.quadraticCurveTo(-8.5, 14 + Lb * .3, -1, 19 + Lb * .5); ctx.quadraticCurveTo(4, 22 + Lb, 8, 21 + Lb); ctx.quadraticCurveTo(14.5, 15 + Lb * .45, 13.4, 13); ctx.quadraticCurveTo(10, 14.4, 6.5, 13.2); ctx.quadraticCurveTo(3, 10, -1, 7.5); ctx.quadraticCurveTo(-4, 5, -7.5, 2); ctx.closePath(); };
      P(bp); ctx.wash(l.beard); ctx.save(); ctx.clip(); P(() => ctx.ellipse(-4, 16 + Lb * .5, 10, 8 + Lb * .4, 0, 0, Math.PI * 2)); ctx.soft('rgba(40,30,20,.25)', 3); ctx.restore();
      P(() => { for (let i = 0; i < 16; i++) { const x0 = -6 + i * 1.2; ctx.moveTo(x0 + 2, 8 + (i < 6 ? 0 : 5)); ctx.bezierCurveTo(x0, 14 + Lb * .4, x0 + 2, 16 + Lb * .7, x0 + 3 + (R() - .5) * 4, 15 + Lb * (.7 + R() * .3)); } }); ctx.pencil(.28, .5);
      P(bp); ctx.pencil(.45, .55);
      P(() => { ctx.moveTo(13, 8); ctx.quadraticCurveTo(10, 8.4, 7, 10.8); ctx.quadraticCurveTo(5.8, 13, 5.2, 15); ctx.quadraticCurveTo(8, 11.8, 13.3, 10.4); ctx.closePath(); }); ctx.wash(darker(l.beard, .92)); ctx.pencil(.35, .6);
    }
    ctx.restore(); // fin escala de cabeza
    // pelo sobre el cráneo
    if (!l.hood) {
      const cap = () => { ctx.moveTo(12.6, -11); ctx.quadraticCurveTo(11, -20, 3, -24.5); ctx.quadraticCurveTo(-12, -26.5, -16.8, -12); ctx.quadraticCurveTo(-18, -2, -12, longH ? 6 : 5); ctx.lineTo(-9, 1); ctx.quadraticCurveTo(-10, -6, -4, -10); ctx.quadraticCurveTo(1, -14.5, 6, -14); ctx.quadraticCurveTo(10, -13.5, 12.6, -11); ctx.closePath(); };
      if (hob || l.bushy) {
        P(cap); ctx.wash(hair);
        for (let i = 0; i < 16; i++) { const a = Math.PI * (.95 + i * .075), r = l.bushy ? 21 : 18; P(() => ctx.arc(-2 + Math.cos(a) * r, -8 + Math.sin(a) * r * .95, l.bushy ? 5 : 3.6, 0, Math.PI * 2)); ctx.wash(hair); ctx.pencil(.35, .55); }
        P(() => { for (let i = 0; i < 12; i++) { const x = -14 + R() * 24, y = -22 + R() * 12; ctx.moveTo(x + 2, y); ctx.arc(x, y, 2, 0, Math.PI * 1.4); } }); ctx.pencil(.3, .5);
      } else if (!l.hat) {
        P(cap); ctx.wash(hair); ctx.save(); ctx.clip(); P(() => ctx.ellipse(-12, -4, 8, 16, 0, 0, Math.PI * 2)); ctx.soft('rgba(20,14,10,.25)', 3); P(() => ctx.ellipse(2, -21, 6, 2.5, -.2, 0, Math.PI * 2)); ctx.soft('rgba(255,250,235,.35)', 2); ctx.restore();
        P(() => { for (let i = 0; i < 16; i++) { const a = i / 15; ctx.moveTo(11 - a * 4, -12 - a * 10); ctx.quadraticCurveTo(-2 - a * 4, -22 + a * 4, -15 + a * 2, -6 + a * 8); } }); ctx.pencil(.3, .55);
        P(cap); ctx.pencil(.35, .35);
      }
    } else {
      P(() => { ctx.moveTo(14.5, -12); ctx.quadraticCurveTo(12, -28, -2, -30); ctx.quadraticCurveTo(-21, -29, -22, -8); ctx.quadraticCurveTo(-22, 10, -15, 22); ctx.lineTo(-9, 12); ctx.quadraticCurveTo(-11, -4, -4, -11); ctx.quadraticCurveTo(4, -16, 14.5, -12); ctx.closePath(); }); ctx.wash(l.hood); ctx.pencil(.6);
      P(() => { ctx.moveTo(13, -14); ctx.quadraticCurveTo(0, -18, -8, -6); ctx.moveTo(-6, -24); ctx.quadraticCurveTo(-16, -16, -18, 4); }); ctx.pencil(.35, .5);
      ctx.save(); P(() => { ctx.moveTo(14.5, -12); ctx.quadraticCurveTo(4, -17, -4, -11); ctx.lineTo(-4, 0); ctx.lineTo(15, 0); ctx.closePath(); }); ctx.clip(); P(() => ctx.rect(-4, -12, 20, 8)); ctx.soft('rgba(40,28,20,.25)', 2); ctx.restore();
    }
    // tocados
    if (l.hat === 'tom') {
      P(() => ctx.ellipse(0, -19, 22, 5, -.1, 0, Math.PI * 2)); ctx.wash('#4f72b0'); ctx.pencil(.5);
      P(() => { ctx.moveTo(-12, -20); ctx.lineTo(-10, -44); ctx.quadraticCurveTo(0, -48, 10, -44); ctx.lineTo(12, -21); ctx.closePath(); }); ctx.wash('#4f72b0'); ctx.pencil(.5);
      P(() => { ctx.moveTo(8, -40); ctx.bezierCurveTo(20, -58, 34, -62, 40, -74); ctx.bezierCurveTo(30, -58, 22, -50, 10, -36); ctx.closePath(); }); ctx.wash('#5a8a7a'); ctx.pencil(.35);
    } else if (l.hat) {
      P(() => { ctx.moveTo(-15, -21); ctx.bezierCurveTo(-14, -46, -22, -64, -38, -86); ctx.bezierCurveTo(-14, -68, 4, -44, 15, -22); ctx.closePath(); }); ctx.wash(l.hat);
      ctx.save(); ctx.clip(); P(() => ctx.rect(-40, -90, 26, 70)); ctx.soft('rgba(25,20,15,.3)', 4); ctx.restore(); P(() => { ctx.moveTo(-15, -21); ctx.bezierCurveTo(-14, -46, -22, -64, -38, -86); ctx.bezierCurveTo(-14, -68, 4, -44, 15, -22); }); ctx.pencil(.55);
      P(() => ctx.ellipse(0, -19.5, 32, 7, -.12, 0, Math.PI * 2)); ctx.wash(darker(l.hat, .9)); ctx.pencil(.55);
      if (l.hair) { P(() => { ctx.moveTo(-12, -16); ctx.bezierCurveTo(-22, 0, -22, 20, -20, 34); ctx.lineTo(-12, 30); ctx.quadraticCurveTo(-12, 8, -8, -6); ctx.closePath(); }); ctx.wash(l.hair); P(() => { for (let i = 0; i < 6; i++) { ctx.moveTo(-12 + i, -14); ctx.bezierCurveTo(-20 + i, 4, -20 + i, 18, -18 + i, 32); } }); ctx.pencil(.3, .5); }
      ctx.save(); P(head); ctx.clip(); P(() => ctx.ellipse(4, -16, 16, 6, 0, 0, Math.PI * 2)); ctx.soft('rgba(40,28,20,.3)', 3); ctx.restore();
    }
    if (l.helm) {
      const hc = l.helm === 'dragon' ? '#6a6a66' : l.helm === 'gondor' ? '#e4e4e2' : '#a9aba8';
      if (l.helm === 'horse') { P(() => { ctx.moveTo(-2, -27); ctx.bezierCurveTo(-26, -30, -32, 0, -28, 44); ctx.quadraticCurveTo(-18, 12, -8, -20); ctx.closePath(); }); ctx.wash('#e8dcae'); P(() => { for (let i = 0; i < 8; i++) { ctx.moveTo(-4 - i, -26); ctx.bezierCurveTo(-24 - i, -24, -28, 4, -26 + i, 40); } }); ctx.pencil(.3, .5); }
      if (l.helm === 'plume') { P(() => { ctx.moveTo(-2, -27); ctx.bezierCurveTo(-12, -48, -36, -42, -38, -8); ctx.quadraticCurveTo(-26, -32, -4, -24); ctx.closePath(); }); ctx.wash('#f6f4ec'); P(() => { for (let i = 0; i < 8; i++) { ctx.moveTo(-4, -27); ctx.quadraticCurveTo(-18 - i, -42 + i * 2, -34 + i, -12 - i * 2); } }); ctx.pencil(.3, .45); }
      if (l.helm === 'gondor') { P(() => { ctx.moveTo(-13, -16); ctx.quadraticCurveTo(-28, -26, -26, -46); ctx.quadraticCurveTo(-20, -32, -6, -24); ctx.closePath(); }); ctx.wash('#f8f8f4'); P(() => { for (let i = 0; i < 5; i++) { ctx.moveTo(-12 - i * 2, -18 - i * 3); ctx.lineTo(-18 - i * 2, -24 - i * 4); } }); ctx.pencil(.3, .5); }
      const hp = () => { ctx.moveTo(14.5, -8.5); ctx.quadraticCurveTo(13, -26, -1, -27.5); ctx.quadraticCurveTo(-17, -27, -18, -8); ctx.quadraticCurveTo(-18, 2, -15, 8); ctx.lineTo(-10, 6); ctx.quadraticCurveTo(-11, -4, -6, -9); ctx.quadraticCurveTo(2, -12, 14.5, -8.5); ctx.closePath(); };
      P(hp); ctx.wash(hc); ctx.save(); ctx.clip(); P(() => ctx.ellipse(-12, -10, 8, 16, 0, 0, Math.PI * 2)); ctx.soft('rgba(20,20,25,.35)', 3); P(() => ctx.ellipse(4, -20, 6, 3, -.3, 0, Math.PI * 2)); ctx.soft('rgba(255,255,255,.7)', 1.5); ctx.restore(); P(hp); ctx.pencil(.6);
      P(() => { ctx.moveTo(-6, -9); ctx.quadraticCurveTo(2, -12.5, 14.5, -8.5); }); ctx.pencil(.8, .8);
      P(() => { ctx.moveTo(12.4, -9); ctx.lineTo(13.6, -1); ctx.lineTo(15, -1.4); ctx.lineTo(14.6, -9); ctx.closePath(); }); ctx.wash(hc); ctx.pencil(.4);
      if (l.helm === 'star') { P(() => star(9, -19, 3.4)); ctx.wash('#f8f4dc'); ctx.pencil(.3); glow(9, -19, 7, 'rgba(255,255,240,.7)'); }
      if (l.helm === 'dragon') { P(() => { ctx.moveTo(-4, -27); ctx.quadraticCurveTo(4, -44, 18, -42); ctx.lineTo(10, -36); ctx.lineTo(8, -26); ctx.closePath(); }); ctx.wash('#b89a3a'); ctx.pencil(.4); }
    }
    if (l.crown) {
      const cc = l.crown === 'gold' ? '#c9a23a' : '#cfd2d4';
      P(() => { ctx.moveTo(-16.5, -12.5); ctx.lineTo(-16.5, -17); for (let i = 0; i < 5; i++) { const x = -16.5 + i * 6; ctx.lineTo(x + 3, -25 + (i === 2 ? -2 : 0)); ctx.lineTo(x + 6, -18); } ctx.lineTo(13.5, -16); ctx.lineTo(13.5, -12.5); ctx.quadraticCurveTo(0, -15.5, -16.5, -12.5); ctx.closePath(); });
      ctx.wash(cc); ctx.pencil(.45); P(() => { ctx.moveTo(-16, -14); ctx.quadraticCurveTo(0, -17, 13, -14); }); ctx.pencil(.3, .5); P(() => ctx.arc(-1, -14.6, 1.1, 0, Math.PI * 2)); ctx.wash('#9b2a1b');
    }
    if (l.spikes) {
      P(() => { ctx.moveTo(-17, -16); for (let i = 0; i < 7; i++) { const x = -17 + i * 4.8; ctx.lineTo(x + 2.4, -40 - (i % 2 ? 0 : 8) - (i === 3 ? 6 : 0)); ctx.lineTo(x + 4.8, -20); } ctx.lineTo(15, -12); ctx.quadraticCurveTo(0, -18, -17, -12); ctx.closePath(); });
      ctx.wash(l.spikes); ctx.save(); ctx.clip(); P(() => ctx.rect(-20, -50, 14, 40)); ctx.soft('rgba(0,0,0,.4)', 2); ctx.restore(); P(() => { ctx.moveTo(-17, -16); for (let i = 0; i < 7; i++) { const x = -17 + i * 4.8; ctx.lineTo(x + 2.4, -40 - (i % 2 ? 0 : 8) - (i === 3 ? 6 : 0)); ctx.lineTo(x + 4.8, -20); } }); ctx.pencil(.45);
      if (l.sils) for (const [x, y] of [[-12, -17], [-1, -18.5], [10, -17]]) { glow(x, y, 7, 'rgba(255,255,245,.95)'); P(() => star(x, y, 2.2)); ctx.wash('#ffffff'); }
    }
    if (l.circlet) {
      P(() => { ctx.moveTo(-15.5, -11.5); ctx.quadraticCurveTo(0, -16.5, 13, -12.6); }); ctx.strokeStyle = l.circlet === '#ffffff' ? '#c9a23a' : l.circlet; ctx.lineWidth = 1.2; ctx.stroke(); ctx.pencil(.25, .5);
      if (l.gem) glow(12, -12.8, 12, 'rgba(255,255,245,.95)');
      P(() => ctx.ellipse(12, -12.8, 1.1, 1.4, 0, 0, Math.PI * 2)); ctx.wash(l.gem ? '#ffffff' : l.circlet); ctx.pencil(.25);
    }
    if (l.leaves) for (let i = 0; i < 10; i++) { const t = i / 9, x = -16 + t * 28, y = -14 - Math.sin(t * Math.PI) * 3; P(() => ctx.ellipse(x, y, 3.4, 1.6, -.6 + t * 1.2, 0, Math.PI * 2)); ctx.wash(i % 3 ? '#7d9a4a' : '#a8502e'); ctx.pencil(.25, .5); }
    if (l.flowers) for (let i = 0; i < 7; i++) { const t = i / 6, x = -15 + t * 26, y = -14 - Math.sin(t * Math.PI) * 3; P(() => ctx.arc(x, y, 1.6, 0, Math.PI * 2)); ctx.wash(i % 2 ? '#f6f2e6' : '#e8c84a'); ctx.pencil(.2, .5); }
    ctx.restore(); // fin cabeza
    item2(l, hx, ny, skin);
    if (l.bird) { const x = hx + sw * .7, y = ny + 4; P(() => { ctx.moveTo(x - 6, y); ctx.quadraticCurveTo(x - 2, y - 7, x + 4, y - 6); ctx.lineTo(x + 7, y - 5); ctx.lineTo(x + 4, y - 4); ctx.quadraticCurveTo(x + 2, y + 2, x - 6, y); ctx.closePath(); }); ctx.wash('#8a6a4a'); ctx.pencil(.4); }
  }
  function hand(x, y, skin, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    P(() => { ctx.moveTo(-4, -5); ctx.quadraticCurveTo(-6, 2, -3, 6); ctx.quadraticCurveTo(2, 8, 5, 4); ctx.quadraticCurveTo(6, -2, 4, -6); ctx.quadraticCurveTo(0, -8, -4, -5); ctx.closePath(); });
    ctx.wash(skin); ctx.pencil(.45, .75); P(() => { for (let i = 0; i < 3; i++) { ctx.moveTo(-3, -2 + i * 2.6); ctx.lineTo(3.5, -2.6 + i * 2.6); } }); ctx.pencil(.3, .5);
    ctx.restore();
  }
  function item2(l, hx, ny, skin) {
    const it = l.item;
    const pole = (x0, y0, x1, y1, col, w) => { P(() => { ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + 2, (y0 + y1) / 2, x1, y1); }); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); P(() => { ctx.moveTo(x0 - w / 2, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + 2 - w / 2, (y0 + y1) / 2, x1 - w / 2, y1); }); ctx.pencil(.35, .6); };
    if (it === 'staff') { const c = l.staffCol ? '#3a3430' : '#8a6a44'; pole(hx + 58, H + 5, hx + 62, ny - 70, c, 3.4); P(() => { ctx.moveTo(hx + 62, ny - 70); ctx.quadraticCurveTo(hx + 70, ny - 82, hx + 62, ny - 88); ctx.quadraticCurveTo(hx + 56, ny - 80, hx + 62, ny - 70); }); ctx.wash(c); ctx.pencil(.45); hand(hx + 61, ny + 34, skin, .1); }
    else if (it === 'sword') { const b = l.blade || '#cfd4d8'; P(() => { ctx.moveTo(hx - 56, H + 5); ctx.lineTo(hx - 56.5, ny + 22); ctx.lineTo(hx - 51.5, ny + 22); ctx.lineTo(hx - 52, H + 5); ctx.closePath(); }); ctx.wash(b); ctx.pencil(.45); P(() => { ctx.moveTo(hx - 54, ny + 24); ctx.lineTo(hx - 54, H); }); ctx.pencil(.3, .4); P(() => ctx.rect(hx - 64, ny + 18, 20, 3.2)); ctx.wash('#a8873a'); ctx.pencil(.4); P(() => ctx.rect(hx - 55.6, ny + 4, 3.2, 14)); ctx.wash('#5a3a24'); ctx.pencil(.35); P(() => ctx.arc(hx - 54, ny + 3, 2.6, 0, Math.PI * 2)); ctx.wash('#a8873a'); ctx.pencil(.35); hand(hx - 54, ny + 11, skin, 0); }
    else if (it === 'bow') { P(() => { ctx.moveTo(hx - 30, ny - 58); ctx.quadraticCurveTo(hx - 92, ny + 30, hx - 40, H + 10); }); ctx.strokeStyle = '#7a5a36'; ctx.lineWidth = 2.6; ctx.stroke(); ctx.pencil(.35, .6); P(() => { ctx.moveTo(hx - 30, ny - 58); ctx.lineTo(hx - 40, H + 10); }); ctx.pencil(.25, .6); }
    else if (it === 'axe') { pole(hx - 64, H + 5, hx - 44, ny - 20, '#6a4a2a', 3); const ax = hx - 47, ay = ny - 12; P(() => { ctx.moveTo(ax + 2, ay - 6); ctx.lineTo(ax + 14, ay - 14); ctx.quadraticCurveTo(ax + 24, ay + 2, ax + 18, ay + 20); ctx.lineTo(ax + 4, ay + 6); ctx.closePath(); }); ctx.wash('#b8bcc0'); ctx.pencil(.5); P(() => { ctx.moveTo(ax + 14, ay - 12); ctx.quadraticCurveTo(ax + 21, ay + 2, ax + 17, ay + 17); }); ctx.pencil(.35, .5); hand(hx - 53, ny + 30, skin, -.4); }
    else if (it === 'hammer') { pole(hx - 70, H + 5, hx - 44, ny + 6, '#6a4a2a', 3); P(() => { ctx.save(); ctx.translate(hx - 44, ny + 4); ctx.rotate(-.55); ctx.rect(-12, -5, 24, 10); ctx.restore(); }); ctx.wash('#8a8e92'); ctx.pencil(.5); hand(hx - 54, ny + 38, skin, -.5); }
    else if (it === 'spear') { pole(hx + 62, H + 5, hx + 66, ny - 92, '#6a4a2a', 2.4); P(() => { ctx.moveTo(hx + 66, ny - 114); ctx.quadraticCurveTo(hx + 72, ny - 100, hx + 66, ny - 90); ctx.quadraticCurveTo(hx + 60, ny - 100, hx + 66, ny - 114); }); ctx.wash('#d8dcde'); ctx.pencil(.4); hand(hx + 64, ny + 30, skin, .1); }
    else if (it === 'shield') { P(() => ctx.ellipse(hx - 56, ny + 74, 26, 32, -.1, 0, Math.PI * 2)); ctx.wash('#3e5e86'); ctx.pencil(.6); P(() => star(hx - 56, ny + 74, 12)); ctx.wash('#e8e8e4'); ctx.pencil(.3); }
    else if (it === 'harp') { P(() => { ctx.moveTo(hx + 30, ny + 92); ctx.quadraticCurveTo(hx + 18, ny + 40, hx + 44, ny + 34); ctx.lineTo(hx + 52, ny + 92); }); ctx.strokeStyle = '#b8923a'; ctx.lineWidth = 2.6; ctx.stroke(); ctx.pencil(.35); P(() => { for (let i = 0; i < 6; i++) { ctx.moveTo(hx + 33 + i * 3, ny + 92); ctx.lineTo(hx + 30 + i * 3.6, ny + 46 + i * 1.5); } }); ctx.pencil(.2, .6); hand(hx + 40, ny + 66, skin, .3); }
    else if (it === 'horn') { P(() => { ctx.moveTo(hx + 26, ny + 80); ctx.quadraticCurveTo(hx + 50, ny + 98, hx + 66, ny + 70); ctx.lineTo(hx + 74, ny + 74); ctx.quadraticCurveTo(hx + 56, ny + 110, hx + 24, ny + 88); ctx.closePath(); }); ctx.wash('#e6dcc0'); ctx.pencil(.5); P(() => { ctx.moveTo(hx + 40, ny + 86); ctx.lineTo(hx + 42, ny + 96); ctx.moveTo(hx + 56, ny + 82); ctx.lineTo(hx + 60, ny + 92); }); ctx.strokeStyle = '#b8923a'; ctx.lineWidth = 1.6; ctx.stroke(); }
    else if (it === 'palantir') { glow(hx + 34, ny + 80, 30, 'rgba(255,130,50,.45)'); P(() => ctx.arc(hx + 34, ny + 80, 12, 0, Math.PI * 2)); ctx.wash('#2a2a32'); ctx.pencil(.5); P(() => ctx.arc(hx + 30, ny + 76, 3, 0, Math.PI * 2)); ctx.wash('rgba(255,255,255,.4)'); hand(hx + 22, ny + 86, skin, .6); hand(hx + 46, ny + 86, skin, -.6); }
    else if (it === 'silmaril') { glow(hx + 34, ny + 74, 34, 'rgba(255,255,248,.95)'); P(() => star(hx + 34, ny + 74, 7)); ctx.wash('#ffffff'); ctx.pencil(.3); hand(hx + 34, ny + 84, skin, 0); }
    else if (it === 'mug') { P(() => ctx.rect(hx + 30, ny + 70, 20, 26)); ctx.wash('#9a7448'); ctx.pencil(.5); P(() => ctx.ellipse(hx + 40, ny + 70, 11, 4, 0, 0, Math.PI * 2)); ctx.wash('#f6f0e0'); ctx.pencil(.4); hand(hx + 50, ny + 84, skin, .2); }
    else if (it === 'mushrooms') { P(() => { ctx.moveTo(hx + 22, ny + 80); ctx.lineTo(hx + 66, ny + 80); ctx.lineTo(hx + 60, ny + 100); ctx.lineTo(hx + 28, ny + 100); ctx.closePath(); }); ctx.wash('#b8955c'); ctx.pencil(.5); for (let i = 0; i < 4; i++) { P(() => ctx.arc(hx + 30 + i * 10, ny + 80, 5, Math.PI, 0)); ctx.wash(i % 2 ? '#e6dac0' : '#b89470'); ctx.pencil(.3); } }
    if (it === 'ring' || l.ring) { const x = it === 'ring' ? hx + 34 : hx - 34, y = ny + 76; hand(x, y + 8, skin, 0); glow(x, y - 2, 16, l.ring === '#e2b62f' || !l.ring ? 'rgba(255,205,90,.6)' : 'rgba(225,235,255,.75)'); P(() => ctx.ellipse(x, y - 2, 4.4, 2, 0, 0, Math.PI * 2)); ctx.strokeStyle = l.ring && l.ring !== '#e2b62f' ? (l.ring === '#ffffff' ? '#e8eaee' : '#d8b04a') : '#d8b04a'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.pencil(.25); if (l.ring && l.ring !== '#e2b62f') { P(() => ctx.arc(x, y - 4.2, 1.2, 0, Math.PI * 2)); ctx.wash(l.ring === '#ffffff' ? '#ffffff' : '#3f6fd0'); } }
  }

  // ---------- criaturas y señores oscuros, a lápiz y acuarela ----------
  let DPR = 1;
  function figAt(l, fx, S, ty) { const hy = l.dwarf ? 88 : l.hobbit ? 92 : 72; ctx.save(); ctx.translate(fx, ty); ctx.scale(S, S); ctx.translate(-fx, -hy); ctx.fs = S * DPR; figure2(l, fx); ctx.fs = DPR; ctx.restore(); }
  function darkSky(fire) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a302c'); g.addColorStop(.7, fire ? '#8a5034' : '#5a4a40'); g.addColorStop(1, '#4a3a30'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let k = 0; k < 7; k++) { P(() => ctx.ellipse(R() * W, R() * 120, 40 + R() * 50, 10 + R() * 14, 0, 0, Math.PI * 2)); ctx.soft(R() < .5 ? 'rgba(20,16,14,.45)' : 'rgba(150,90,60,.35)', 6); }
  }
  function cave() {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2c2c30'); g.addColorStop(1, '#4a4a48'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let k = 0; k < 12; k++) { P(() => ctx.ellipse(R() * W, R() * H, 20 + R() * 40, 14 + R() * 30, R() * 3, 0, Math.PI * 2)); ctx.soft(R() < .5 ? 'rgba(10,10,14,.5)' : 'rgba(110,110,105,.25)', 7); }
  }
  function strands(n, f, w, a) { P(() => { for (let i = 0; i < n; i++) f(i / Math.max(1, n - 1), i); }); ctx.pencil(w ?? .3, a ?? .5); }
  function bark(x0, x1, y0, y1, n) { strands(n, (t) => { const x = x0 + (x1 - x0) * t + (R() - .5) * 4; ctx.moveTo(x, y1); ctx.bezierCurveTo(x + (R() - .5) * 8, (y0 + y1) * .6, x + (R() - .5) * 8, y0 + 20, x + (R() - .5) * 6, y0); }, .4, .55); }
  function orcAt(l, sky) {
    if (sky === 'cave') { cave(); glow(50, 60, 60, 'rgba(255,140,40,.55)'); glow(310, 70, 50, 'rgba(255,140,40,.45)'); }
    else if (sky === 'dusk') bg2('dusk', 1); else { darkSky(1); ridge(150, 40, '#3a302c', 4, .9); }
    if (l.weapon) { P(() => { ctx.moveTo(248, H + 5); ctx.lineTo(262, 30); }); ctx.strokeStyle = '#4a3a2a'; ctx.lineWidth = 3; ctx.stroke(); ctx.pencil(.4, .7); P(() => { ctx.moveTo(260, 40); ctx.quadraticCurveTo(292, 30, 300, 62); ctx.quadraticCurveTo(282, 56, 258, 70); ctx.closePath(); }); ctx.wash('#8a8a86'); ctx.pencil(.5); P(() => { ctx.moveTo(263, 44); ctx.quadraticCurveTo(286, 40, 296, 58); }); ctx.pencil(.3, .5); }
    figAt(Object.assign({ orc: 1, ears: 'orc', cloak: '#3a3430', vest: '#4a3a30', armor: '#3e3c3a' }, l), 160, 1.72, 82);
  }
  function ent(o) {
    bg2(o.bg || 'dusk', 1);
    for (const x of [30, 70, 300, 340]) trunk(x, 0, H + 5, 6 + R() * 4, '#6a6a4a', '#5a6a3a');
    mist(160, 20, .5);
    const cx = 180, bark1 = o.bark, dk = darker(bark1, .7);
    // brazos-rama
    for (const d of [-1, 1]) { P(() => { ctx.moveTo(cx + d * 30, 110); ctx.bezierCurveTo(cx + d * 60, 100, cx + d * 80, 70, cx + d * 100, 40); ctx.lineTo(cx + d * 104, 46); ctx.bezierCurveTo(cx + d * 86, 84, cx + d * 66, 118, cx + d * 34, 130); ctx.closePath(); }); ctx.wash(bark1); ctx.pencil(.5); for (let k = 0; k < 5; k++) { const bx = cx + d * (100 + (R() - .5) * 6), by = 42; P(() => { ctx.moveTo(bx, by); ctx.lineTo(bx + d * (6 + R() * 10), by - 8 - R() * 16); }); ctx.pencil(.6, .7); } if (o.berries) for (let k = 0; k < 8; k++) { P(() => ctx.arc(cx + d * (94 + R() * 16), 30 + R() * 16, 2, 0, Math.PI * 2)); ctx.wash('#c0392b'); } P(() => ctx.ellipse(cx + d * 100, 32, 22, 14, 0, 0, Math.PI * 2)); ctx.globalAlpha = .5; ctx.soft(o.leaf, 3); ctx.globalAlpha = 1; }
    // tronco y cuerpo
    P(() => { ctx.moveTo(cx - 60, H + 5); ctx.bezierCurveTo(cx - 44, 150, cx - 40, 110, cx - 22, 84); ctx.lineTo(cx + 26, 84); ctx.bezierCurveTo(cx + 40, 110, cx + 46, 150, cx + 64, H + 5); ctx.closePath(); }); ctx.wash(bark1); ctx.save(); ctx.clip(); P(() => ctx.rect(cx - 70, 80, 40, 130)); ctx.soft('rgba(20,16,10,.4)', 6); ctx.restore(); bark(cx - 50, cx + 54, 84, H + 5, 22);
    // cabeza alargada, con ramas por cabello
    const hp = () => { ctx.moveTo(cx - 20, 92); ctx.bezierCurveTo(cx - 28, 60, cx - 24, 24, cx - 4, 14); ctx.bezierCurveTo(cx + 14, 8, cx + 28, 22, cx + 26, 50); ctx.quadraticCurveTo(cx + 30, 70, cx + 22, 92); ctx.closePath(); };
    for (let k = 0; k < 9; k++) { const a = -2.6 + k * .28; P(() => { ctx.moveTo(cx + Math.cos(a) * 14, 26 + Math.sin(a) * 10); ctx.lineTo(cx + Math.cos(a) * 34, 26 + Math.sin(a) * 30); }); ctx.pencil(.7, .7); P(() => ctx.ellipse(cx + Math.cos(a) * 36, 26 + Math.sin(a) * 30, 10, 7, 0, 0, Math.PI * 2)); ctx.globalAlpha = .55; ctx.soft(o.leaf, 2.5); ctx.globalAlpha = 1; }
    P(hp); ctx.wash(bark1); ctx.save(); ctx.clip(); P(() => ctx.ellipse(cx - 18, 50, 10, 40, 0, 0, Math.PI * 2)); ctx.soft('rgba(20,16,10,.35)', 4); ctx.restore(); P(hp); ctx.pencil(.6); bark(cx - 18, cx + 20, 16, 90, 10);
    // ojos hondos, cejas de ramitas
    for (const [x, r] of [[cx - 8, 4.2], [cx + 12, 3.6]]) { P(() => ctx.ellipse(x, 46, r + 2, r, 0, 0, Math.PI * 2)); ctx.soft('rgba(25,18,10,.7)', 1.5); P(() => ctx.arc(x + 1, 46, r * .55, 0, Math.PI * 2)); ctx.wash('#5a4a20'); glow(x + 1.5, 45, r, 'rgba(190,230,140,.75)'); P(() => ctx.arc(x + 1.2, 46, r * .2, 0, Math.PI * 2)); ctx.wash('#0e0a06'); }
    strands(8, (t) => { ctx.moveTo(cx - 16 + t * 14, 38 - t * 2); ctx.lineTo(cx - 20 + t * 14, 32 - t * 4); ctx.moveTo(cx + 6 + t * 12, 38); ctx.lineTo(cx + 10 + t * 14, 33 - t * 3); }, .45, .8);
    P(() => { ctx.moveTo(cx + 2, 48); ctx.quadraticCurveTo(cx + 6, 62, cx + 1, 66); }); ctx.pencil(.6, .8);
    // barba de musgo
    const bp = () => { ctx.moveTo(cx - 18, 70); ctx.quadraticCurveTo(cx + 2, 76, cx + 24, 70); ctx.bezierCurveTo(cx + 26, 110, cx + 14, 150, cx + 2, o.beardL); ctx.bezierCurveTo(cx - 10, 150, cx - 24, 110, cx - 18, 70); ctx.closePath(); };
    if (o.beard) { P(bp); ctx.wash(o.beard); ctx.save(); ctx.clip(); P(() => ctx.ellipse(cx - 12, 120, 10, 50, 0, 0, Math.PI * 2)); ctx.soft('rgba(20,30,10,.3)', 4); ctx.restore(); strands(26, (t) => { const x = cx - 16 + t * 38; ctx.moveTo(x, 72); ctx.bezierCurveTo(x - 4, 100, x + 4, 130, cx + 2 + (x - cx) * .3 + (R() - .5) * 8, o.beardL - 10 - R() * 20); }, .3, .55); }
    P(() => { ctx.moveTo(cx - 6, 70); ctx.quadraticCurveTo(cx + 4, 72, cx + 14, 69); }); ctx.pencil(.7, .8);
  }
  function hoard() { for (let i = 0; i < 160; i++) { const x = R() * W, y = 168 + R() * 34; P(() => ctx.ellipse(x, y, 2 + R() * 2.5, 1.2 + R(), 0, 0, Math.PI * 2)); ctx.wash(R() < .7 ? '#d8b04a' : '#b89030'); } strands(40, () => { const x = R() * W, y = 170 + R() * 30; ctx.moveTo(x, y); ctx.arc(x, y, 1.8, 0, Math.PI); }, .25, .5); glow(200, 190, 140, 'rgba(255,210,110,.35)'); }
  function dragon(o) {
    if (o.hoard) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a2c24'); g.addColorStop(1, '#8a6034'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); for (let k = 0; k < 10; k++) { P(() => ctx.ellipse(R() * W, R() * 120, 40, 20, 0, 0, Math.PI * 2)); ctx.soft('rgba(15,10,8,.4)', 8); } }
    else { darkSky(1); ridge(160, 30, '#3a2a22', 3, .9); glow(40, 180, 120, 'rgba(255,120,40,.5)'); }
    const b = o.body, belly = o.belly;
    if (o.wings) { P(() => { ctx.moveTo(120, 140); ctx.lineTo(60, 10); ctx.lineTo(20, 60); ctx.lineTo(10, 20); ctx.quadraticCurveTo(0, 90, 30, 130); ctx.quadraticCurveTo(60, 120, 70, 150); ctx.closePath(); }); ctx.wash(darker(b, .6)); ctx.save(); ctx.clip(); P(() => ctx.ellipse(50, 80, 40, 60, 0, 0, Math.PI * 2)); ctx.soft('rgba(255,150,80,.25)', 8); ctx.restore(); P(() => { ctx.moveTo(120, 140); ctx.lineTo(60, 10); ctx.moveTo(60, 10); ctx.quadraticCurveTo(40, 70, 30, 130); ctx.moveTo(60, 10); ctx.quadraticCurveTo(60, 90, 70, 150); }); ctx.pencil(.6, .8); }
    // cuello
    const np = () => { ctx.moveTo(20, H + 10); ctx.bezierCurveTo(60, 130, 120, 70, 182, 56); ctx.lineTo(196, 104); ctx.bezierCurveTo(150, 118, 110, 160, 110, H + 10); ctx.closePath(); };
    P(np); ctx.wash(b); ctx.save(); ctx.clip(); P(() => ctx.ellipse(120, 160, 50, 40, -.6, 0, Math.PI * 2)); ctx.soft('rgba(15,10,8,.4)', 6); ctx.restore();
    P(() => { ctx.moveTo(110, H + 10); ctx.bezierCurveTo(110, 160, 150, 118, 196, 104); ctx.lineTo(188, 96); ctx.bezierCurveTo(146, 110, 104, 150, 96, H + 10); ctx.closePath(); }); ctx.wash(belly); strands(14, (t) => { const x = 100 + t * 90, y = 196 - t * 96; ctx.moveTo(x, y); ctx.lineTo(x + 12, y + 3); }, .4, .7);
    strands(60, () => { const t = R(), x = 30 + t * 150 + (R() - .5) * 16, y = 200 - t * 130 + (R() - .5) * 20; ctx.moveTo(x - 3, y); ctx.arc(x, y, 3, Math.PI, 0); }, .3, .5);
    P(np); ctx.pencil(.6);
    // espinas del lomo
    P(() => { for (let i = 0; i < 9; i++) { const t = i / 8, x = 30 + t * 150, y = 190 - t * 136 - Math.sin(t * 3) * 8; ctx.moveTo(x - 5, y + 4); ctx.lineTo(x - 8, y - 12); ctx.lineTo(x + 4, y); } }); ctx.wash(darker(b, .7)); ctx.pencil(.4);
    // cabeza
    const hp = () => { ctx.moveTo(176, 54); ctx.quadraticCurveTo(212, 44, 240, 60); ctx.lineTo(286, 78); ctx.quadraticCurveTo(300, 84, 294, 96); ctx.lineTo(252, 102); ctx.lineTo(280, 110); ctx.quadraticCurveTo(272, 118, 244, 114); ctx.quadraticCurveTo(212, 120, 192, 106); ctx.closePath(); };
    P(hp); ctx.wash(b); ctx.save(); ctx.clip(); P(() => ctx.ellipse(200, 100, 30, 14, 0, 0, Math.PI * 2)); ctx.soft('rgba(15,10,8,.45)', 4); P(() => ctx.ellipse(240, 62, 26, 6, .3, 0, Math.PI * 2)); ctx.soft('rgba(255,230,180,.3)', 3); ctx.restore(); P(hp); ctx.pencil(.7);
    P(() => { ctx.moveTo(252, 102); ctx.lineTo(282, 98); }); ctx.pencil(.5, .8);
    P(() => { for (let i = 0; i < 7; i++) { const x = 256 + i * 4; ctx.moveTo(x, 101 - i * .5); ctx.lineTo(x + 1, 105 - i * .5); } }); ctx.pencil(.4, .8);
    for (const [x0, y0, x1, y1] of [[190, 56, 140, 26], [200, 52, 160, 14]]) { P(() => { ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, y1 + 18, x1, y1); ctx.quadraticCurveTo((x0 + x1) / 2 + 6, y1 + 26, x0 + 12, y0 + 2); ctx.closePath(); }); ctx.wash('#d8ccb0'); ctx.pencil(.45); }
    P(() => { ctx.moveTo(214, 66); ctx.quadraticCurveTo(230, 58, 244, 68); }); ctx.pencil(1, .85);
    glow(232, 72, 12, 'rgba(255,190,60,.9)'); P(() => ctx.ellipse(232, 72, 5, 3, 0, 0, Math.PI * 2)); ctx.wash('#f2c040'); P(() => ctx.ellipse(232, 72, 1, 2.8, 0, 0, Math.PI * 2)); ctx.wash('#140c06');
    P(() => ctx.ellipse(290, 84, 2, 1.4, 0, 0, Math.PI * 2)); ctx.wash('#1a1008');
    strands(20, () => { const x = 200 + R() * 70, y = 70 + R() * 36; ctx.moveTo(x - 3, y); ctx.arc(x, y, 2.4, Math.PI, 0); }, .25, .5);
    for (let k = 0; k < 6; k++) { P(() => ctx.ellipse(300 + k * 10, 80 - k * 8, 8 + k * 3, 5 + k * 2, 0, 0, Math.PI * 2)); ctx.soft(o.fire ? 'rgba(255,140,40,.35)' : 'rgba(200,200,200,.3)', 4); }
    if (o.hoard) hoard();
  }
  const OLD_WILLOW = CREATURE_X.hombresauce; SPECIAL.willow = () => OLD_WILLOW();
  Object.assign(CREATURE_X, {
    gollum() {
      cave(); P(() => ctx.rect(0, 150, W, 60)); ctx.wash('#4a5660'); strands(30, () => { const x = R() * W, y = 156 + R() * 40; ctx.moveTo(x, y); ctx.lineTo(x + 6 + R() * 14, y); }, .3, .4); glow(260, 165, 60, 'rgba(200,220,230,.25)');
      P(() => { ctx.moveTo(90, 210); ctx.quadraticCurveTo(110, 150, 170, 146); ctx.quadraticCurveTo(240, 142, 270, 210); ctx.closePath(); }); ctx.wash('#3e3c3a'); ctx.pencil(.6); strands(10, () => { const x = 120 + R() * 130, y = 160 + R() * 30; ctx.moveTo(x, y); ctx.lineTo(x + 10, y + 4); }, .35, .5);
      const sk = '#cdc8b0';
      const limb = (pts, w) => { P(() => { ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); const q = pts[pts.length - 1]; ctx.lineTo(q[0], q[1]); }); const L = ctx.L; L.save(); L.lineCap = 'round'; L.lineJoin = 'round'; L.strokeStyle = '#4a4436'; L.lineWidth = w + 1.6; L.stroke(); L.strokeStyle = sk; L.lineWidth = w; L.stroke(); L.restore(); };
      // brazo lejano
      limb([[186, 92], [206, 118], [222, 112]], 6);
      // torso flaco y encorvado
      const tp = () => { ctx.moveTo(182, 74); ctx.bezierCurveTo(152, 80, 136, 118, 144, 152); ctx.lineTo(172, 154); ctx.bezierCurveTo(170, 128, 186, 104, 196, 88); ctx.closePath(); };
      P(tp); ctx.wash(sk); ctx.save(); ctx.clip(); P(() => ctx.ellipse(146, 120, 10, 34, .2, 0, Math.PI * 2)); ctx.soft('rgba(50,48,36,.5)', 4); ctx.restore(); P(tp); ctx.pencil(.6);
      strands(6, (t) => { const y = 100 + t * 34; ctx.moveTo(156 + t * 2, y); ctx.quadraticCurveTo(166, y - 4, 178 - t * 6, y - 1); }, .35, .6);
      P(() => { for (let i = 0; i < 7; i++) { const t = i / 6; ctx.moveTo(150 - t * 4 + 1.5, 92 + t * 52); ctx.arc(150 - t * 4, 92 + t * 52, 1.5, 0, Math.PI * 2); } }); ctx.pencil(.3, .5);
      // pierna agazapada
      limb([[160, 148], [196, 134], [216, 112]], 12); limb([[216, 112], [222, 140], [218, 162]], 8); limb([[216, 162], [234, 164], [246, 166]], 5);
      strands(4, (t) => { ctx.moveTo(240, 164 + t); ctx.lineTo(252, 166 + t * 2); }, .35, .7);
      // brazo cercano, mano tendida hacia el anillo
      limb([[180, 90], [190, 128], [214, 136], [232, 130]], 6.5);
      strands(4, (t) => { ctx.moveTo(232, 128 + t * 1.5); ctx.quadraticCurveTo(240, 124 + t * 2, 242, 130 + t * 2); }, .4, .75);
      // cabeza
      P(() => { ctx.moveTo(182, 80); ctx.quadraticCurveTo(186, 76, 190, 72); }); ctx.pencil(.5);
      const hp = () => { ctx.moveTo(180, 62); ctx.bezierCurveTo(176, 36, 208, 30, 216, 46); ctx.quadraticCurveTo(222, 58, 216, 68); ctx.quadraticCurveTo(208, 80, 194, 78); ctx.quadraticCurveTo(182, 76, 180, 62); ctx.closePath(); };
      P(hp); ctx.wash(sk); ctx.save(); ctx.clip(); P(() => ctx.ellipse(180, 56, 9, 18, 0, 0, Math.PI * 2)); ctx.soft('rgba(50,48,36,.5)', 3); P(() => ctx.ellipse(206, 56, 10, 6, 0, 0, Math.PI * 2)); ctx.soft('rgba(50,48,36,.4)', 2); ctx.restore(); P(hp); ctx.pencil(.6);
      P(() => { ctx.moveTo(184, 58); ctx.quadraticCurveTo(172, 50, 166, 44); ctx.quadraticCurveTo(174, 60, 182, 64); ctx.closePath(); }); ctx.wash(sk); ctx.pencil(.45);
      for (const [x, rx] of [[204, 5.4], [214, 3]]) { glow(x, 55, rx + 6, 'rgba(210,240,220,.6)'); P(() => ctx.ellipse(x, 55, rx, 4.2, 0, 0, Math.PI * 2)); ctx.wash('#e8eee0'); ctx.pencil(.4, .8); P(() => ctx.arc(x + rx * .3, 55, 2.2, 0, Math.PI * 2)); ctx.wash('#3a5a50'); P(() => ctx.arc(x + rx * .35, 55, 1, 0, Math.PI * 2)); ctx.wash('#0e0e0c'); }
      P(() => { ctx.moveTo(202, 72); ctx.quadraticCurveTo(209, 74, 216, 68); }); ctx.pencil(.5, .8); P(() => { ctx.moveTo(205, 72.5); ctx.lineTo(205.6, 74.6); ctx.moveTo(210, 72); ctx.lineTo(210.4, 74); }); ctx.pencil(.35, .8);
      strands(6, (t) => { ctx.moveTo(186 + t * 16, 40 - t * 2); ctx.bezierCurveTo(182 + t * 10, 32, 176 + t * 6, 36, 170 + t * 4, 48 + t * 4); }, .25, .6);
      glow(240, 132, 16, 'rgba(255,205,90,.8)'); P(() => ctx.ellipse(246, 134, 4, 1.8, 0, 0, Math.PI * 2)); ctx.strokeStyle = '#d8b04a'; ctx.lineWidth = 1.3; ctx.stroke();
    },
    treebeard() { ent({ bark: '#7a6a50', leaf: '#6a8040', beard: '#8a9a6a', beardL: 176 }); },
    bregalad() { ent({ bark: '#8a8a72', leaf: '#7a9a50', beard: '#9aa880', beardL: 120, berries: 1, bg: 'day' }); },
    hombresauce() {
      bg2('day', 1); P(() => ctx.rect(0, 160, W, 50)); ctx.wash('#8a9a8a'); strands(30, () => { const x = R() * W, y = 166 + R() * 34; ctx.moveTo(x, y); ctx.lineTo(x + 8 + R() * 10, y); }, .3, .4);
      const cx = 180, tp = () => { ctx.moveTo(cx - 70, 180); ctx.bezierCurveTo(cx - 40, 150, cx - 50, 90, cx - 30, 40); ctx.quadraticCurveTo(cx, 20, cx + 34, 40); ctx.bezierCurveTo(cx + 50, 90, cx + 40, 150, cx + 80, 180); ctx.closePath(); };
      P(tp); ctx.wash('#6e6450'); ctx.save(); ctx.clip(); P(() => ctx.ellipse(cx - 40, 110, 24, 80, 0, 0, Math.PI * 2)); ctx.soft('rgba(20,16,10,.45)', 6); ctx.restore(); P(tp); ctx.pencil(.7); bark(cx - 50, cx + 50, 40, 180, 24);
      for (const [x, y, rx, ry] of [[cx - 14, 84, 7, 5], [cx + 16, 82, 6, 4.5], [cx + 2, 122, 12, 16]]) { P(() => ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)); ctx.wash('#2a2218'); ctx.soft('rgba(0,0,0,.4)', 2); ctx.pencil(.5); }
      P(() => { ctx.moveTo(cx - 22, 74); ctx.quadraticCurveTo(cx - 12, 68, cx - 4, 76); ctx.moveTo(cx + 8, 74); ctx.quadraticCurveTo(cx + 18, 68, cx + 26, 74); }); ctx.pencil(.8, .8);
      for (let k = 0; k < 7; k++) { const a = -2.8 + k * .45; P(() => { ctx.moveTo(cx + Math.cos(a) * 20, 40 + Math.sin(a) * 10); ctx.quadraticCurveTo(cx + Math.cos(a) * 60, 10 + Math.sin(a) * 30, cx + Math.cos(a) * 110, 30); }); ctx.pencil(1, .7); }
      for (let i = 0; i < 70; i++) { const x = 30 + R() * 300, y0 = 10 + R() * 40; P(() => { ctx.moveTo(x, y0); ctx.bezierCurveTo(x + 3, y0 + 40, x - 3, y0 + 80, x + (R() - .5) * 10, y0 + 70 + R() * 70); }); ctx.strokeStyle = R() < .5 ? 'rgba(120,150,70,.55)' : 'rgba(160,170,90,.5)'; ctx.lineWidth = 1.4; ctx.stroke(); if (i % 3 === 0) ctx.pencil(.25, .4); }
    },
    huan() {
      bg2('day', 1); const cx = 170, fur = '#d8d4c8';
      const bp = () => { ctx.moveTo(cx - 80, H + 5); ctx.bezierCurveTo(cx - 70, 130, cx - 30, 100, cx - 6, 90); ctx.lineTo(cx + 40, 96); ctx.bezierCurveTo(cx + 50, 130, cx + 60, 170, cx + 70, H + 5); ctx.closePath(); };
      P(bp); ctx.wash(fur); ctx.save(); ctx.clip(); P(() => ctx.ellipse(cx - 50, 160, 40, 60, 0, 0, Math.PI * 2)); ctx.soft('rgba(60,60,60,.4)', 6); ctx.restore(); strands(40, () => { const x = cx - 70 + R() * 130, y = 100 + R() * 100; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 2, y + 6, x - 1, y + 12); }, .3, .5); P(bp); ctx.pencil(.6);
      const hp = () => { ctx.moveTo(cx - 20, 92); ctx.bezierCurveTo(cx - 34, 60, cx - 14, 36, cx + 10, 38); ctx.quadraticCurveTo(cx + 30, 40, cx + 40, 54); ctx.lineTo(cx + 78, 70); ctx.quadraticCurveTo(cx + 86, 76, cx + 80, 84); ctx.lineTo(cx + 46, 94); ctx.quadraticCurveTo(cx + 30, 104, cx + 10, 102); ctx.closePath(); };
      P(hp); ctx.wash(fur); ctx.save(); ctx.clip(); P(() => ctx.ellipse(cx - 10, 80, 18, 20, 0, 0, Math.PI * 2)); ctx.soft('rgba(60,60,60,.4)', 4); P(() => ctx.ellipse(cx + 40, 60, 24, 6, .35, 0, Math.PI * 2)); ctx.soft('rgba(255,255,255,.5)', 3); ctx.restore(); P(hp); ctx.pencil(.6);
      P(() => { ctx.moveTo(cx - 2, 44); ctx.quadraticCurveTo(cx - 14, 42, cx - 18, 58); ctx.quadraticCurveTo(cx - 8, 56, cx + 2, 54); ctx.closePath(); }); ctx.wash('#a8a094'); ctx.pencil(.5);
      P(() => ctx.ellipse(cx + 82, 76, 4, 3, 0, 0, Math.PI * 2)); ctx.wash('#1a1614'); P(() => { ctx.moveTo(cx + 78, 84); ctx.quadraticCurveTo(cx + 60, 92, cx + 48, 90); }); ctx.pencil(.5, .8);
      P(() => ctx.ellipse(cx + 30, 56, 3.2, 2.2, -.2, 0, Math.PI * 2)); ctx.wash('#b8862a'); P(() => ctx.arc(cx + 31, 56, 1, 0, Math.PI * 2)); ctx.wash('#100c08'); P(() => { ctx.moveTo(cx + 24, 52); ctx.quadraticCurveTo(cx + 30, 49, cx + 36, 53); }); ctx.pencil(.6, .8);
      strands(30, () => { const x = cx - 20 + R() * 60, y = 44 + R() * 56; ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 4); }, .25, .45);
      P(() => ctx.rect(cx - 30, 104, 70, 7)); ctx.wash('#7a5a3a'); ctx.pencil(.4);
    },
    sombragris() {
      bg2('dusk', 1); const c = '#e8e6e0';
      const np = () => { ctx.moveTo(90, H + 5); ctx.bezierCurveTo(110, 130, 150, 70, 190, 44); ctx.lineTo(210, 40); ctx.quadraticCurveTo(232, 60, 262, 110); ctx.quadraticCurveTo(272, 126, 262, 132); ctx.quadraticCurveTo(248, 136, 236, 126); ctx.quadraticCurveTo(220, 110, 206, 104); ctx.bezierCurveTo(200, 140, 220, 180, 240, H + 5); ctx.closePath(); };
      P(np); ctx.wash(c); ctx.save(); ctx.clip(); P(() => ctx.ellipse(150, 150, 40, 70, -.4, 0, Math.PI * 2)); ctx.soft('rgba(90,95,110,.4)', 6); P(() => ctx.ellipse(236, 90, 20, 8, .9, 0, Math.PI * 2)); ctx.soft('rgba(90,95,110,.35)', 3); ctx.restore(); P(np); ctx.pencil(.6);
      P(() => { ctx.moveTo(198, 44); ctx.lineTo(196, 24); ctx.lineTo(206, 40); ctx.moveTo(206, 42); ctx.lineTo(210, 24); ctx.lineTo(214, 42); }); ctx.wash(c); ctx.pencil(.5);
      P(() => ctx.ellipse(222, 66, 3, 2, .5, 0, Math.PI * 2)); ctx.wash('#2a2a30'); P(() => ctx.ellipse(256, 124, 3, 2, .6, 0, Math.PI * 2)); ctx.wash('#5a5a60'); P(() => { ctx.moveTo(242, 130); ctx.quadraticCurveTo(250, 132, 258, 130); }); ctx.pencil(.4, .7);
      for (let i = 0; i < 26; i++) { const t = i / 25, x0 = 196 - t * 90, y0 = 42 + t * 80; P(() => { ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0 - 30, y0 - 4, x0 - 50, y0 + 10 + R() * 10, x0 - 70 - R() * 30, y0 + R() * 30); }); ctx.strokeStyle = 'rgba(250,250,248,.9)'; ctx.lineWidth = 2.2; ctx.stroke(); ctx.pencil(.25, .45); }
      strands(10, () => { const x = 130 + R() * 100, y = 100 + R() * 90; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 6, y + 10, x + 2, y + 20); }, .3, .4);
    },
  });
  function eagle(cx, cy, s, gold) {
    const br = '#6a4a2a', hd = gold ? '#d8b04a' : '#c9a46a';
    for (const d of [-1, 1]) {
      const wp = () => { ctx.moveTo(cx + d * 10 * s, cy - 4 * s); ctx.bezierCurveTo(cx + d * 50 * s, cy - 40 * s, cx + d * 100 * s, cy - 40 * s, cx + d * 140 * s, cy - 30 * s); for (let f = 0; f < 7; f++) { const fx = cx + d * (140 - f * 12) * s, fy = cy + (-30 + f * 6) * s; ctx.lineTo(fx + d * 6 * s, fy + 10 * s); ctx.lineTo(fx - d * 4 * s, fy + 4 * s); } ctx.quadraticCurveTo(cx + d * 40 * s, cy + 10 * s, cx + d * 10 * s, cy + 12 * s); ctx.closePath(); };
      P(wp); ctx.wash(br); ctx.save(); ctx.clip(); P(() => ctx.ellipse(cx + d * 60 * s, cy - 24 * s, 50 * s, 10 * s, 0, 0, Math.PI * 2)); ctx.soft('rgba(255,230,180,.3)', 3); P(() => ctx.ellipse(cx + d * 80 * s, cy + 6 * s, 60 * s, 12 * s, 0, 0, Math.PI * 2)); ctx.soft('rgba(20,10,5,.35)', 3); ctx.restore(); P(wp); ctx.pencil(.5);
      strands(14, (t) => { const x = cx + d * (20 + t * 110) * s, y = cy + (-20 + t * -6) * s; ctx.moveTo(x, y); ctx.lineTo(x + d * 4 * s, y + 18 * s); }, .3, .5);
    }
    P(() => { ctx.moveTo(cx - 12 * s, cy - 6 * s); ctx.quadraticCurveTo(cx - 14 * s, cy + 30 * s, cx, cy + 46 * s); ctx.quadraticCurveTo(cx + 14 * s, cy + 30 * s, cx + 12 * s, cy - 6 * s); ctx.closePath(); }); ctx.wash(br); ctx.pencil(.5);
    P(() => { ctx.moveTo(cx - 9 * s, cy + 40 * s); ctx.lineTo(cx, cy + 62 * s); ctx.lineTo(cx + 9 * s, cy + 40 * s); ctx.closePath(); }); ctx.wash(darker(br, .8)); ctx.pencil(.4);
    P(() => ctx.ellipse(cx + 2 * s, cy - 12 * s, 9 * s, 10 * s, 0, 0, Math.PI * 2)); ctx.wash(hd); ctx.pencil(.5);
    P(() => { ctx.moveTo(cx + 8 * s, cy - 14 * s); ctx.quadraticCurveTo(cx + 18 * s, cy - 14 * s, cx + 15 * s, cy - 6 * s); ctx.lineTo(cx + 8 * s, cy - 8 * s); ctx.closePath(); }); ctx.wash('#e2b62f'); ctx.pencil(.4);
    P(() => ctx.arc(cx + 6 * s, cy - 14 * s, 1.2 * s, 0, Math.PI * 2)); ctx.wash('#1a1008');
  }
  function peaks() { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#c8d0d4'); g.addColorStop(1, '#efe8d6'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ridge(150, 70, '#a8b0b8', 2, .8); mist(140, 20, .6); ridge(185, 50, '#8a949c', 4, .9); P(() => { for (let i = 0; i < 6; i++) { const x = 30 + i * 60; ctx.moveTo(x - 8, 110 + R() * 30); ctx.lineTo(x, 100); ctx.lineTo(x + 8, 112); } }); ctx.pencil(.3, .4); }
  Object.assign(CREATURE_X, {
    thorondor() { peaks(); eagle(180, 80, 1.15, 1); },
    gwaihir() { peaks(); eagle(70, 40, .3); eagle(290, 50, .26); eagle(180, 96, .85, 1); },
    azog() { orcAt({ skin: '#e6e2d6', scar: 1, weapon: 1, cloak: '#2a2624', armor: '#4a4644' }); },
    bolg() { orcAt({ skin: '#7a8456', helm: 1, weapon: 1, armorSpikes: 1 }); },
    grantrasgo() { orcAt({ skin: '#9aa06a', fat: 1, crown: 'gold', armor: null, cloak: '#6a5a40', vest: '#8a7a50' }, 'cave'); },
    shagrat() { orcAt({ skin: '#6a7448', helm: 1, weapon: 1 }); },
    ugluk() { orcAt({ skin: '#5a6440', helm: 1, weapon: 1, hairL: 1, hand: 1 }, 'dusk'); },
    witchking() { darkSky(); glow(180, 60, 120, 'rgba(200,210,230,.25)'); figAt({ skin: '#1c1a1e', hood: '#1e1c22', faceless: 1, crown: 'silver', cloak: '#1a181c', vest: '#2a2830', armor: '#2e2c32', item: 'sword', blade: '#c8d0dc' }, 170, 1.72, 84); },
    sauron() { darkSky(1); glow(180, 80, 140, 'rgba(255,120,40,.35)'); figAt({ skin: '#2c2a2e', visor2: 'full', slitGlow: 1, spikes: '#2c2a2e', cloak: '#1c1a1c', vest: '#2a2628', armor: '#2c2a2e', armorSpikes: 1, ring: '#e2b62f' }, 170, 1.66, 88); },
    morgoth() { darkSky(1); ridge(170, 60, '#2a2020', 2, .9); glow(180, 60, 140, 'rgba(255,90,30,.35)'); figAt({ skin: '#1e1c1e', visor2: 'full', spikes: '#1e1c1e', sils: 1, cloak: '#141214', vest: '#221e20', armor: '#262224', armorSpikes: 1, item: 'hammer', fat: 1 }, 170, 1.66, 92); },
    bocasauron() { darkSky(); ridge(160, 40, '#3a302c', 3, .9); figAt({ visor2: 'half', helm: null, skin: '#d8ccbc', cloak: '#1a181a', vest: '#2a2628', armor: '#2c2a2e', item: 'spear' }, 160, 1.72, 82); },
  });
  function balrog(axe) {
    darkSky(1); glow(180, 120, 160, 'rgba(255,110,30,.45)');
    for (const d of [-1, 1]) for (let k = 0; k < 8; k++) { P(() => ctx.ellipse(180 + d * (50 + k * 16), 60 + k * 6 - R() * 20, 30, 50, d * .5, 0, Math.PI * 2)); ctx.globalAlpha = .6; ctx.soft('rgba(20,14,12,.85)', 8); ctx.globalAlpha = 1; }
    const bp = () => { ctx.moveTo(110, H + 5); ctx.bezierCurveTo(120, 140, 130, 100, 160, 84); ctx.lineTo(200, 84); ctx.bezierCurveTo(230, 100, 240, 140, 250, H + 5); ctx.closePath(); };
    P(bp); ctx.wash('#1e1614'); ctx.save(); ctx.clip(); for (let k = 0; k < 14; k++) { P(() => { const x = 120 + R() * 120, y = 100 + R() * 100; ctx.moveTo(x, y); ctx.lineTo(x + (R() - .5) * 20, y + 10 + R() * 20); }); ctx.strokeStyle = 'rgba(255,120,40,.6)'; ctx.lineWidth = 1.2; ctx.stroke(); } ctx.restore(); P(bp); ctx.pencil(.6);
    const hp = () => { ctx.moveTo(164, 90); ctx.bezierCurveTo(160, 60, 170, 44, 182, 44); ctx.bezierCurveTo(196, 44, 204, 60, 198, 90); ctx.closePath(); };
    for (let k = 0; k < 14; k++) { P(() => ctx.ellipse(180 + (R() - .5) * 60, 40 - R() * 40, 8 + R() * 10, 16 + R() * 16, (R() - .5), 0, Math.PI * 2)); ctx.globalAlpha = .55; ctx.soft(R() < .5 ? 'rgba(255,170,60,.9)' : 'rgba(255,90,30,.8)', 4); ctx.globalAlpha = 1; }
    P(hp); ctx.wash('#141010'); ctx.pencil(.6);
    for (const d of [-1, 1]) { P(() => { ctx.moveTo(180 + d * 10, 50); ctx.quadraticCurveTo(180 + d * 30, 30, 180 + d * 24, 10); ctx.quadraticCurveTo(180 + d * 22, 34, 180 + d * 4, 46); ctx.closePath(); }); ctx.wash('#2a2422'); ctx.pencil(.5); }
    for (const x of [174, 188]) { glow(x, 64, 6, 'rgba(255,200,60,.95)'); P(() => ctx.ellipse(x, 64, 2.4, 1.2, 0, 0, Math.PI * 2)); ctx.wash('#ffe08a'); }
    P(() => { ctx.moveTo(240, 140); ctx.bezierCurveTo(300, 120, 260, 190, 340, 170); }); ctx.strokeStyle = 'rgba(255,170,60,.85)'; ctx.lineWidth = 2.4; ctx.stroke(); glow(300, 160, 40, 'rgba(255,140,40,.4)');
    if (axe) { P(() => { ctx.moveTo(100, H + 5); ctx.lineTo(126, 60); }); ctx.strokeStyle = '#1a1414'; ctx.lineWidth = 3.4; ctx.stroke(); P(() => { ctx.moveTo(124, 62); ctx.quadraticCurveTo(90, 40, 96, 90); ctx.quadraticCurveTo(106, 76, 120, 80); ctx.closePath(); }); ctx.wash('#2a2626'); ctx.pencil(.5); }
  }
  function spider(o) {
    cave(); ctx.fillStyle = o.unlight ? 'rgba(0,0,0,.45)' : 'rgba(10,10,14,.25)'; ctx.fillRect(0, 0, W, H);
    strands(26, (t) => { const a = t * Math.PI * 2; ctx.moveTo(180, 60); ctx.lineTo(180 + Math.cos(a) * 300, 60 + Math.sin(a) * 200); }, .3, .35);
    strands(8, (t) => { ctx.moveTo(180 + 20 + t * 140, 60); ctx.arc(180, 60, 20 + t * 140, 0, Math.PI * 2); }, .25, .3);
    for (const d of [-1, 1]) for (let k = 0; k < 4; k++) { const kx = 180 + d * (70 + k * 24), ky = 60 + k * 10; P(() => { ctx.moveTo(180 + d * 20, 130); ctx.quadraticCurveTo(kx - d * 10, ky - 20, kx, ky); ctx.quadraticCurveTo(kx + d * 20, ky + 60, kx + d * (14 + k * 6), H + 5); }); ctx.strokeStyle = '#1c1a18'; ctx.lineWidth = 5 - k * .6; ctx.stroke(); ctx.pencil(.4, .7); strands(6, () => { const t = R(), x = kx + d * t * 16, y = ky + t * 80; ctx.moveTo(x, y); ctx.lineTo(x + d * 4, y - 3); }, .3, .6); }
    P(() => ctx.ellipse(180, 150, 70, 46, 0, 0, Math.PI * 2)); ctx.wash('#181614'); ctx.save(); ctx.clip(); P(() => ctx.ellipse(160, 130, 30, 14, -.3, 0, Math.PI * 2)); ctx.soft('rgba(160,150,140,.3)', 6); ctx.restore(); ctx.pencil(.6);
    P(() => ctx.ellipse(180, 104, 26, 20, 0, 0, Math.PI * 2)); ctx.wash('#201c1a'); ctx.pencil(.5);
    for (let k = 0; k < 8; k++) { const x = 168 + (k % 4) * 8, y = 98 + Math.floor(k / 4) * 7; glow(x, y, 5, o.eye); P(() => ctx.arc(x, y, 2.2, 0, Math.PI * 2)); ctx.wash(o.eyeCol); }
    for (const d of [-1, 1]) { P(() => { ctx.moveTo(180 + d * 6, 118); ctx.quadraticCurveTo(180 + d * 10, 130, 180 + d * 2, 138); }); ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 3; ctx.stroke(); }
  }
  Object.assign(CREATURE_X, {
    balrog() { balrog(0); },
    gothmog() { balrog(1); },
    shelob() { spider({ eye: 'rgba(160,230,120,.6)', eyeCol: '#b8e080' }); },
    ungoliant() { spider({ eye: 'rgba(255,90,60,.6)', eyeCol: '#ff7050', unlight: 1 }); },
    smaug() { dragon({ body: '#9a3a22', belly: '#d8a84a', wings: 1, hoard: 1 }); },
    glaurung() { dragon({ body: '#7a7a3a', belly: '#c8b870', fire: 1 }); },
  });

  // ---------- API ----------
  function prep(canvas) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const c0 = ctx; c0.fs = 1; c0.wash = (col) => { c0.fillStyle = col; c0.fill(); }; c0.pencil = (w, a) => { c0.strokeStyle = `rgba(42,31,20,${a ?? .85})`; c0.lineWidth = w; c0.stroke(); }; c0.soft = (col, b) => { c0.save(); c0.filter = `blur(${b}px)`; c0.fillStyle = col; c0.fill(); c0.restore(); };
  }
  const CACHE = {};
  const CREATURES = new Set(['glaurung', 'smaug', 'balrog', 'shelob', 'treebeard', 'gollum', 'witchking', 'sauron', 'morgoth']);
  return {
    setEnv(e) { E = e; },
    char(canvas, c) {
      prep(canvas);
      const main = ctx, dpr = canvas.width / W, key = c.id + '@' + canvas.width;
      if (CACHE[key]) { main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.drawImage(CACHE[key], 0, 0); main.restore(); return; }
      const mk = () => { const cv = document.createElement('canvas'); cv.width = canvas.width; cv.height = canvas.height; const x = cv.getContext('2d', { willReadFrequently: true }); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.lineJoin = 'round'; x.lineCap = 'round'; return cv; };
      const Lc = mk(), Kc = mk();
      seed(c.id); watercolorPaper(main);
      DPR = dpr; ctx = makeDual(Lc.getContext('2d'), Kc.getContext('2d')); ctx.fs = dpr;
      try {
        if (c.obj) objectArt(c);
        else if (CREATURES.has(c.id) || CREATURE_X[c.id]) creature(c.id, c);
        else {
          const l = lookFor(c), kind = l.bg || (c.raza === 'mal' ? 'dark' : l.hobbit ? 'shire' : l.dwarf ? 'dusk' : 'day');
          bg2(kind, 1);
          if (l.glow) glow(150, 74, 110, 'rgba(255,252,236,.85)');
          const S = l.twin ? 1.3 : 1.72, ty = l.twin ? 82 : l.hobbit || l.dwarf ? 84 : 80;
          const fig = (ll, fx) => figAt(ll, fx, S, ty);
          if (l.twin) { fig(Object.assign({}, l, { item: null }), 112); fig(l, 236); } else fig(l, 150);
        }
      } finally { ctx = main; }
      let h = 7; for (const ch of c.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
      watercolorFinish(main, Lc, Kc, dpr, h % 100000);
      try { const cv = document.createElement('canvas'); cv.width = canvas.width; cv.height = canvas.height; cv.getContext('2d').drawImage(canvas, 0, 0); CACHE[key] = cv; } catch (e) { /* sin caché */ }
    },
    place(canvas, p, t) {
      prep(canvas); seed(p.id); paper();
      const st = E.placeState(p, t);
      const sp = SPECIAL[p.id];
      if (sp) sp(p, t); else genericPlace(p, t, st);
      frame();
    },
  };
})();
