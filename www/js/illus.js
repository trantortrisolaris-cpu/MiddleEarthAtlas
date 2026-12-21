/* Ilustraciones a plumilla, generadas en un lienzo: retratos de personajes, objetos y vistas de lugares. */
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
    if (CREATURE_X[id]) { CREATURE_X[id](c); return; }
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
  // ---------- API ----------
  function prep(canvas) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  }
  const CREATURES = new Set(['glaurung', 'smaug', 'balrog', 'shelob', 'treebeard', 'gollum', 'witchking', 'sauron', 'morgoth']);
  return {
    setEnv(e) { E = e; },
    char(canvas, c) {
      prep(canvas); seed(c.id); paper();
      if (c.obj) objectArt(c);
      else if (CREATURES.has(c.id) || CREATURE_X[c.id]) creature(c.id, c);
      else { const l = lookFor(c); bustBg(l, c); if (l.twin) { ctx.save(); ctx.translate(-62, 8); bust(Object.assign({}, l, { item: null })); ctx.restore(); ctx.save(); ctx.translate(58, 0); bust(l); ctx.restore(); } else bust(l); }
      frame();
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
