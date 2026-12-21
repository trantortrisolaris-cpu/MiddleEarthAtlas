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
        const dk = 1 - lumA[i], dens = Math.min(1.5, (.8 + .32 * nb[i]) * (1 + .9 * e) * (.93 + .13 * nf[i] * (1 - dk * .5)) * (.95 + .1 * ng[i]) * (1 + (ng[i] - .5) * .32 * dk * (1 - dk * .7)));
        let r = PAPER_RGB[0] + (out[o] - PAPER_RGB[0]) * dens, g = PAPER_RGB[1] + (out[o + 1] - PAPER_RGB[1]) * dens, b = PAPER_RGB[2] + (out[o + 2] - PAPER_RGB[2]) * dens;
        const l = .3 * r + .59 * g + .11 * b; r += (l - r) * .16; g += (l - g) * .16; b += (l - b) * .16;
        out[o] = r; out[o + 1] = g; out[o + 2] = b; out[o + 3] = a * 255 * v * (.9 + .1 * nf[i]);
      }
      if (kd[o + 3]) kd[o + 3] = kd[o + 3] * (.35 + .8 * nf[(i + 7919) % (w * h)]) * Math.min(1, v * 1.7 + .15);
    }
    Li.data.set(out); Lx.putImageData(Li, 0, 0); Kx.putImageData(Ki, 0, 0);
    main.save(); main.setTransform(1, 0, 0, 1, 0, 0);
    main.drawImage(Lc, 0, 0);
    main.globalCompositeOperation = 'multiply'; main.drawImage(Kc, 0, 0); main.drawImage(paperTex(w, h, dpr), 0, 0);
    main.restore();
  }
  const PAPERTEX = {};
  function paperTex(w, h, dpr) {
    const k = w + 'x' + h; if (PAPERTEX[k]) return PAPERTEX[k];
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'), id = x.createImageData(w, h);
    const a = noiseField(w, h, 1.1 * dpr, 77), b = noiseField(w, h, 5 * dpr, 78), c = noiseField(w, h, 26 * dpr, 79);
    for (let i = 0; i < w * h; i++) { const v = 255 * (1 - .075 * a[i] - .05 * b[i] - .035 * c[i]); id.data[i * 4] = v; id.data[i * 4 + 1] = v * .996; id.data[i * 4 + 2] = v * .985; id.data[i * 4 + 3] = 255; }
    x.putImageData(id, 0, 0); PAPERTEX[k] = cv; return cv;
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
  const clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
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
    if (!l.orc && !l.faceless) {
      const tc = l.trim || (l.circlet || l.crown ? '#d2b257' : l.ears === 'elf' ? '#dfe2e4' : mixC(cloak[0] === '#' ? cloak : '#7a6a4a', '#d8c690', .5));
      if (l.armor) { P(() => { for (let r = 0; r < 14; r++) for (let q = 0; q < 6; q++) { const mx = hx - 10 + q * 6 + (r % 2) * 3, my = ny + 6 + r * 5; ctx.moveTo(mx + 3, my); ctx.arc(mx, my, 3, 0, Math.PI); } }); ctx.pencil(.3, .45); P(() => ctx.rect(hx - 12, ny, 40, H)); ctx.soft('rgba(150,156,166,.18)', 2); }
      for (const e of [[[hx - 8, ny], [hx - 12, ny + 50], [hx - 18, H + 10]], [[hx + 11, ny], [hx + 20, ny + 50], [hx + 28, H + 10]]]) {
        const bz = (t, i) => (1 - t) * (1 - t) * e[0][i] + 2 * (1 - t) * t * e[1][i] + t * t * e[2][i];
        P(() => { ctx.moveTo(e[0][0], e[0][1]); ctx.quadraticCurveTo(e[1][0], e[1][1], e[2][0], e[2][1]); }); brush(tc, 3.4); ctx.pencil(.3, .45);
        P(() => { for (let t = .06; t < 1; t += .075) { const x = bz(t, 0), y = bz(t, 1); ctx.moveTo(x, y - 1.3); ctx.lineTo(x + 1, y); ctx.lineTo(x, y + 1.3); ctx.lineTo(x - 1, y); ctx.closePath(); } }); ctx.globalAlpha = .6; ctx.wash(mixC(tc, '#3a2a1a', .5)); ctx.globalAlpha = 1;
      }
      // cinturón
      P(() => { ctx.moveTo(hx - 13, ny + 64); ctx.quadraticCurveTo(hx + 6, ny + 69, hx + 25, ny + 64); ctx.lineTo(hx + 25.5, ny + 70); ctx.quadraticCurveTo(hx + 6, ny + 75, hx - 13.5, ny + 70); ctx.closePath(); }); ctx.wash('#5a4030'); ctx.pencil(.35, .7);
      P(() => ctx.rect(hx + 3, ny + 65.5, 6, 6)); ctx.wash(l.ears === 'elf' ? '#d8dce0' : '#c8a24a'); ctx.pencil(.3, .8);
    }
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
    // cabeza (vista de tres cuartos, mirando a la derecha; luz de frente y arriba)
    const sx = hob ? 1.08 : fem ? .95 : dwarf ? 1.06 : 1;
    const J = fem ? -1.3 : dwarf ? .6 : hob ? -.8 : 0, NS = dwarf ? 1.18 : hob ? .82 : fem ? .86 : 1;
    const nx = (v) => 12.8 + (v - 12.8) * NS;
    ctx.save(); ctx.scale(sx, 1);
    const head = () => { ctx.moveTo(-9.5, 10); ctx.bezierCurveTo(-17, 2, -18.5, -22, -2, -25.5); ctx.bezierCurveTo(8, -26, 13.5, -19, 13, -10.5); ctx.quadraticCurveTo(12.6, -7.6, 13.3, -6.2); ctx.quadraticCurveTo(12.3, -4.4, nx(13.1), -2.6); ctx.quadraticCurveTo(nx(15.2), 1.6, nx(16.2), 4.4); ctx.quadraticCurveTo(nx(16.6), 6.4, nx(14.6), 6.9); ctx.quadraticCurveTo(13.4, 7.1, 13.2, 7.9); ctx.quadraticCurveTo(14.1, 9.4, 13.7, 10.8); ctx.quadraticCurveTo(13.1, 11.5, 13.5, 12.3); ctx.quadraticCurveTo(13.9, 13.6, 12.8, 14.6); ctx.quadraticCurveTo(11.9, 15.4, 12.3, 16.6 + J * .4); ctx.quadraticCurveTo(12.7, 19.8 + J, 9.4, 21 + J); ctx.quadraticCurveTo(3, 23 + J, -3, 18 + J * .5); ctx.quadraticCurveTo(-7.5, 14, -9.5, 10); ctx.closePath(); };
    const SH = 'rgba(100,58,38,', LI = 'rgba(255,248,236,';
    P(head); ctx.wash(skin);
    ctx.save(); ctx.clip();
    { const g = ctx.createLinearGradient(-17, 0, 14, 0); g.addColorStop(0, 'rgba(88,50,32,.55)'); g.addColorStop(.42, 'rgba(88,50,32,.12)'); g.addColorStop(.72, 'rgba(255,240,220,0)'); g.addColorStop(1, 'rgba(255,246,232,.2)'); ctx.fillStyle = g; ctx.fillRect(-20, -30, 40, 60); }
    P(() => ctx.ellipse(-4, -1, 4.5, 12, .1, 0, Math.PI * 2)); ctx.soft(SH + '.16)', 3);
    P(() => ctx.ellipse(6, 5.5, 5.5, 4.5, 0, 0, Math.PI * 2)); ctx.soft(fem || hob ? 'rgba(206,112,92,.3)' : 'rgba(196,112,90,.17)', 2.5);
    P(() => ctx.ellipse(5, -4.2, 5.6, 2.9, -.05, 0, Math.PI * 2)); ctx.soft(SH + '.3)', 1.6);
    P(() => ctx.ellipse(11.4, -4.3, 1.9, 2.3, 0, 0, Math.PI * 2)); ctx.soft(SH + '.3)', 1);
    P(() => ctx.ellipse(7, -7.9, 5, 1.1, -.05, 0, Math.PI * 2)); ctx.soft(LI + '.3)', 1);
    P(() => ctx.ellipse(6, -15.5, 5.5, 3.6, 0, 0, Math.PI * 2)); ctx.soft(LI + '.26)', 2);
    P(() => { ctx.moveTo(11.6, -3); ctx.quadraticCurveTo(10.5, 2, 11, 6.5); ctx.quadraticCurveTo(12.7, 6.2, 12.7, 4); ctx.quadraticCurveTo(12.3, 0, 11.6, -3); ctx.closePath(); }); ctx.soft(SH + '.34)', 1);
    P(() => ctx.ellipse(nx(14.4), 1.2, .7, 2.6, -.4, 0, Math.PI * 2)); ctx.soft(LI + '.5)', .7);
    P(() => ctx.ellipse(nx(15.2), 4.3, .9, .7, 0, 0, Math.PI * 2)); ctx.soft(LI + '.45)', .5);
    P(() => ctx.ellipse(12.6, 8.1, 2.3, .9, 0, 0, Math.PI * 2)); ctx.soft(SH + '.34)', .8);
    P(() => ctx.ellipse(3, 6.8, 5, 1.8, -.4, 0, Math.PI * 2)); ctx.soft(SH + '.2)', 1.8);
    P(() => ctx.ellipse(9.4, 8.6, .8, 3, -.5, 0, Math.PI * 2)); ctx.soft(SH + (old ? '.34)' : '.2)'), .9);
    P(() => ctx.ellipse(11.4, 14.7, 2.2, .8, 0, 0, Math.PI * 2)); ctx.soft(SH + '.32)', .8);
    P(() => ctx.ellipse(10.6, 18.2 + J * .6, 2.4, 1.6, 0, 0, Math.PI * 2)); ctx.soft(LI + '.24)', 1);
    P(() => ctx.ellipse(3, 20.6 + J, 10, 3.2, .2, 0, Math.PI * 2)); ctx.soft(SH + '.38)', 1.8);
    P(() => ctx.ellipse(-6.2, 2, 2, 5, 0, 0, Math.PI * 2)); ctx.soft(SH + '.25)', 1.5);
    ctx.restore();
    P(head); ctx.pencil(.42, .62);
    if (!l.faceless && !l.visor2) {
    // rasgos
    const eyeC = l.eyeCol || (l.ears === 'elf' ? '#56738a' : l.orc ? '#e0b83a' : '#4e3a28'), brow = old ? '#9a958c' : darker(hair[0] === '#' ? hair : '#3a2a1a', .72);
    // ojo cercano
    const al = () => { ctx.moveTo(1.3, -3); ctx.quadraticCurveTo(4.1, -5.3, 6.9, -3.3); ctx.quadraticCurveTo(4.3, -1.5, 1.3, -3); ctx.closePath(); };
    P(al); ctx.wash('rgba(244,238,228,.92)');
    ctx.save(); P(al); ctx.clip();
    P(() => ctx.arc(4.4, -3.25, 1.45, 0, Math.PI * 2)); ctx.wash(eyeC);
    P(() => ctx.arc(4.4, -3.25, 1.45, 0, Math.PI * 2)); ctx.pencil(.3, .7);
    P(() => ctx.arc(4.4, -3.25, .62, 0, Math.PI * 2)); ctx.wash('#140f0c');
    P(() => ctx.ellipse(4.1, -4.5, 3.4, 1.05, 0, 0, Math.PI * 2)); ctx.soft('rgba(55,35,25,.5)', .5);
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.92)'; P(() => ctx.arc(4.9, -3.8, .33, 0, Math.PI * 2)); ctx.fill();
    P(() => { ctx.moveTo(1, -2.9); ctx.quadraticCurveTo(3.9, -5.75, 7.15, -3.3); }); ctx.pencil(.8, .95);
    P(() => { ctx.moveTo(5.8, -4.15); ctx.lineTo(7.5, -3); }); ctx.pencil(.55, .85);
    P(() => { ctx.moveTo(1.8, -4.75); ctx.quadraticCurveTo(4.2, -6.75, 6.8, -4.95); }); ctx.pencil(.28, .42);
    P(() => { ctx.moveTo(2.2, -2.25); ctx.quadraticCurveTo(4.4, -1.35, 6.5, -2.8); }); ctx.pencil(.22, .35);
    // ojo lejano, escorzado
    const al2 = () => { ctx.moveTo(10.1, -3.5); ctx.quadraticCurveTo(11.4, -5, 12.7, -3.9); ctx.quadraticCurveTo(11.6, -2.65, 10.1, -3.5); ctx.closePath(); };
    P(al2); ctx.wash('rgba(240,232,222,.9)');
    ctx.save(); P(al2); ctx.clip();
    P(() => ctx.arc(11.8, -3.75, 1.02, 0, Math.PI * 2)); ctx.wash(eyeC);
    P(() => ctx.arc(11.8, -3.75, .44, 0, Math.PI * 2)); ctx.wash('#140f0c');
    P(() => ctx.ellipse(11.4, -4.7, 1.8, .8, 0, 0, Math.PI * 2)); ctx.soft('rgba(55,35,25,.5)', .4);
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.9)'; P(() => ctx.arc(12.05, -4.1, .24, 0, Math.PI * 2)); ctx.fill();
    P(() => { ctx.moveTo(9.9, -3.4); ctx.quadraticCurveTo(11.3, -5.45, 12.85, -3.9); }); ctx.pencil(.68, .9);
    P(() => { ctx.moveTo(10.3, -4.95); ctx.quadraticCurveTo(11.5, -6.2, 12.6, -5.05); }); ctx.pencil(.24, .34);
    // cejas
    const bw = fem ? .55 : dwarf ? 1.25 : .9;
    P(() => { ctx.moveTo(.1, -6.2); ctx.quadraticCurveTo(3.8, -8.4 - bw, 7.7, -7.1); ctx.quadraticCurveTo(3.8, -8.2 + bw * .4, .1, -6.2); ctx.closePath(); }); ctx.wash(brow);
    P(() => { ctx.moveTo(9.6, -7.1); ctx.quadraticCurveTo(11.3, -8.4 - bw * .6, 12.9, -7.2); ctx.quadraticCurveTo(11.3, -7.9 + bw * .3, 9.6, -7.1); ctx.closePath(); }); ctx.wash(brow);
    P(() => { for (let i = 0; i < 11; i++) { const t = i / 10, x = .4 + t * 7, y = -6.4 - Math.sin(t * Math.PI * .9) * 1.8 - t * .5; ctx.moveTo(x, y + .4); ctx.lineTo(x + 1.1, y - .35); } }); ctx.pencil(.2, .5);
    // nariz
    P(() => { ctx.moveTo(11.4, 4.3); ctx.quadraticCurveTo(10.4, 6.6, 12.4, 7.35); }); ctx.pencil(.4, .62);
    P(() => ctx.ellipse(nx(13.9), 6.75, .95, .42, -.2, 0, Math.PI * 2)); ctx.wash('rgba(80,45,32,.72)');
    P(() => { ctx.moveTo(11.3, -1.2); ctx.quadraticCurveTo(11, 2, 11.4, 4.1); }); ctx.pencil(.2, .25);
    // boca
    P(() => { ctx.moveTo(8.8, 11.6); ctx.quadraticCurveTo(10.6, 10.1, 12.2, 10.6); ctx.quadraticCurveTo(12.9, 10.3, 13.7, 10.8); ctx.lineTo(13.4, 11.95); ctx.quadraticCurveTo(11, 11.5, 8.8, 11.6); ctx.closePath(); }); ctx.wash(fem ? 'rgba(176,78,70,.6)' : 'rgba(156,88,72,.45)');
    P(() => { ctx.moveTo(9.2, 11.95); ctx.quadraticCurveTo(11.2, 11.75, 13.4, 11.95); ctx.quadraticCurveTo(13.6, 13.4, 12.4, 13.8); ctx.quadraticCurveTo(10.4, 13.9, 9.2, 11.95); ctx.closePath(); }); ctx.wash(fem ? 'rgba(192,98,88,.48)' : 'rgba(172,104,88,.32)');
    P(() => ctx.ellipse(12, 12.75, 1, .4, 0, 0, Math.PI * 2)); ctx.soft(LI + '.45)', .4);
    P(() => { ctx.moveTo(8.6, 11.7); ctx.quadraticCurveTo(11, 12.25, 13.45, 11.95); }); ctx.pencil(.55, .85);
    P(() => { ctx.moveTo(8.6, 11.7); ctx.quadraticCurveTo(8.1, 11.5, 7.9, 10.9); ctx.moveTo(13.3, 8.3); ctx.lineTo(13.5, 10.3); }); ctx.pencil(.22, .4);
    if (old) {
      P(() => { ctx.moveTo(1, -10.8); ctx.quadraticCurveTo(6, -11.8, 11, -10.6); ctx.moveTo(2, -12.8); ctx.quadraticCurveTo(6, -13.8, 10.5, -12.7); ctx.moveTo(.6, -3.2); ctx.lineTo(-1.4, -4.2); ctx.moveTo(.8, -2.4); ctx.lineTo(-1.3, -2.2); ctx.moveTo(.9, -1.6); ctx.lineTo(-.8, -.6); ctx.moveTo(2.4, -1.1); ctx.quadraticCurveTo(4.6, .2, 6.7, -1.5); ctx.moveTo(11, 6.9); ctx.quadraticCurveTo(8.6, 9.4, 8.4, 12.6); ctx.moveTo(2, 14); ctx.quadraticCurveTo(4, 17, 7, 17.6); }); ctx.pencil(.26, .42);
    }
    if (l.patch) { P(() => ctx.ellipse(4, -3.2, 3.8, 2.9, 0, 0, Math.PI * 2)); ctx.wash('#2a2420'); P(() => { ctx.moveTo(-14, -9); ctx.lineTo(13, -9.5); }); ctx.pencil(.7); }
    if (l.stubble) { ctx.fillStyle = 'rgba(40,30,22,.3)'; for (let i = 0; i < 90; i++) { const t = R(), x = -6 + t * 19, y = 9 + Math.sin(t * Math.PI) * 9 + R() * 3; P(() => ctx.arc(x, y, .28, 0, Math.PI * 2)); ctx.fill(); } }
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
      const Lb = [5, 18, 34, 58][l.blen || 0], bc = l.beard, bd = darker(bc, .62), bl = OLD_HAIR.has(bc) || lum(bc).l > .6;
      const bp = () => { ctx.moveTo(-5.6, 0); ctx.quadraticCurveTo(-8.2, 9 + Lb * .25, -2.6, 16 + Lb * .5); ctx.quadraticCurveTo(3, 21 + Lb, 8.5, 21 + Lb * .95); ctx.quadraticCurveTo(14.8, 16.5 + Lb * .55, 13.9, 13.2); ctx.quadraticCurveTo(12, 14.6, 9.6, 13.9); ctx.quadraticCurveTo(7.6, 12.8, 7.3, 11.2); ctx.quadraticCurveTo(5.6, 7.8, 1.2, 6.8); ctx.quadraticCurveTo(-3, 5.4, -5.6, 0); ctx.closePath(); };
      const yb = (x) => { const t = clamp01((x + 4) / 18); return 16 + Lb * .5 + (21 + Lb - 16 - Lb * .5) * Math.sin(t * Math.PI * .8) * 1.05 - (t > .8 ? (t - .8) * 5 * (6 + Lb * .4) : 0); };
      const yt = (x) => x < 1.2 ? 0 + (x + 5.6) / 6.8 * 6.8 : x < 7.3 ? 6.8 + (x - 1.2) / 6.1 * 4.4 : 11.2 + (x - 7.3) / 6.6 * 2.6;
      P(bp); ctx.wash(bc);
      ctx.save(); P(bp); ctx.clip();
      P(() => ctx.ellipse(-3.5, 11 + Lb * .5, 6.5, 8 + Lb * .45, 0, 0, Math.PI * 2)); ctx.soft('rgba(28,20,14,.32)', 3);
      P(() => ctx.ellipse(5, 23 + Lb * .9, 10, 4 + Lb * .15, 0, 0, Math.PI * 2)); ctx.soft('rgba(28,20,14,.28)', 2.5);
      P(() => ctx.ellipse(10.4, 16 + Lb * .32, 2.6, 4 + Lb * .22, -.1, 0, Math.PI * 2)); ctx.soft(bl ? 'rgba(255,255,252,.45)' : 'rgba(255,248,236,.25)', 1.6);
      P(() => { for (let i = 0; i < 40; i++) { const x = -5 + R() * 18.5, y0 = yt(x) + R() * 2, y1 = yb(x) * (.8 + R() * .22), xe = x + (5 - x) * .25 + (R() - .5) * 2; ctx.moveTo(x, y0); ctx.bezierCurveTo(x + (R() - .5) * 2, y0 + (y1 - y0) * .4, xe + (R() - .5) * 2, y0 + (y1 - y0) * .7, xe, y1); } }); ctx.strokeStyle = bd; ctx.lineWidth = .32; ctx.stroke();
      P(() => { for (let i = 0; i < 16; i++) { const x = 2 + R() * 11, y0 = yt(x) + 1 + R() * 3, y1 = yb(x) * (.75 + R() * .2); ctx.moveTo(x, y0); ctx.quadraticCurveTo(x + (R() - .5) * 2, (y0 + y1) / 2, x + (5 - x) * .2, y1); } }); ctx.strokeStyle = bl ? 'rgba(255,255,255,.6)' : 'rgba(255,246,228,.3)'; ctx.lineWidth = .3; ctx.stroke();
      ctx.restore();
      P(() => { for (let i = 0; i < 9; i++) { const x = -1 + R() * 13, y = yb(x) * (.97 + R() * .03); ctx.moveTo(x, y - 2); ctx.quadraticCurveTo(x + (R() - .5) * 2, y, x + (5 - x) * .1 + (R() - .5) * 2, y + 1.5 + R() * 2.5); } }); ctx.pencil(.22, .5);
      P(bp); ctx.pencil(.3, .4);
      const mp = () => { ctx.moveTo(13.7, 8.4); ctx.quadraticCurveTo(11, 8.2, 8.6, 10.6); ctx.quadraticCurveTo(7, 12.8, 6.3, 15.6); ctx.quadraticCurveTo(8.6, 12.4, 10.8, 11.6); ctx.quadraticCurveTo(12.6, 11.1, 13.9, 11.1); ctx.closePath(); };
      P(mp); ctx.wash(darker(bc, .9));
      ctx.save(); P(mp); ctx.clip(); P(() => ctx.ellipse(9, 12.5, 3, 2, 0, 0, Math.PI * 2)); ctx.soft('rgba(28,20,14,.3)', 1); ctx.restore();
      P(() => { for (let i = 0; i < 9; i++) { const t = i / 8; ctx.moveTo(13.4 - t * 3.4, 8.6 + t * .8); ctx.quadraticCurveTo(10.6 - t * 3, 10.4 + t, 8.4 - t * 1.6, 12.6 + t * 2.6); } }); ctx.pencil(.2, .45);
      P(mp); ctx.pencil(.3, .5);
    }
    ctx.restore(); // fin escala de cabeza
    // pelo sobre el cráneo
    ctx.save(); ctx.scale(sx, 1);
    if (!l.hood) {
      const hl = OLD_HAIR.has(hair) || lum(hair).l > .6, hd = darker(hair[0] === '#' ? hair : '#3a2a1a', hl ? .74 : .6);
      const cap = () => { ctx.moveTo(12.2, -12.6); ctx.quadraticCurveTo(13.8, -22.4, 3.5, -27.4); ctx.bezierCurveTo(-9, -29.6, -19.8, -22, -19, -8); ctx.quadraticCurveTo(-18.8, 1, longH ? -14.5 : -13.4, longH ? 14 : 8.5); ctx.quadraticCurveTo(-12, 1, -10.6, -4.6); ctx.quadraticCurveTo(-8.4, -6.8, -6, -6.2); ctx.quadraticCurveTo(-5.2, -2, -5.4, 2.4); ctx.lineTo(-3.9, 1.8); ctx.quadraticCurveTo(-4.4, -6.5, -1.2, -10.6); ctx.quadraticCurveTo(4.5, -14.6, 12.2, -12.6); ctx.closePath(); };
      const earPath = () => {
        ctx.beginPath();
        if (l.ears === 'orc') (() => { ctx.moveTo(-5.8, -3); ctx.quadraticCurveTo(-16, -6, -25, -14); ctx.quadraticCurveTo(-17, 0, -10, 6.5); ctx.quadraticCurveTo(-8, 8.6, -6, 7); ctx.closePath(); })();
        else if (l.ears === 'elf') (() => { ctx.moveTo(-6.4, -2.6); ctx.quadraticCurveTo(-9.6, -6.4, -13, -12.2); ctx.quadraticCurveTo(-12.2, -4.5, -10.4, 5.4); ctx.quadraticCurveTo(-8.8, 8.4, -6.6, 7); ctx.closePath(); })();
        else if (l.ears === 'hobbit') (() => { ctx.moveTo(-6.3, -3); ctx.quadraticCurveTo(-10, -6, -11.8, -8.6); ctx.quadraticCurveTo(-12.2, 0, -10.3, 6); ctx.quadraticCurveTo(-8.7, 8.6, -6.6, 7.2); ctx.closePath(); })();
        else (() => { ctx.moveTo(-6.4, -3.2); ctx.bezierCurveTo(-11, -6, -12.4, 1.2, -10.1, 6.1); ctx.quadraticCurveTo(-8.6, 8.7, -6.6, 7.2); ctx.closePath(); })();
      };
      const ear = () => {
        earPath();
        ctx.wash(skin);
        ctx.save(); ctx.clip(); P(() => ctx.ellipse(-8.5, 2, 1.6, 3.4, 0, 0, Math.PI * 2)); ctx.soft('rgba(110,60,42,.42)', 1); P(() => ctx.ellipse(-11.5, -2, 1.6, 7, .25, 0, Math.PI * 2)); ctx.soft('rgba(110,60,42,.28)', 1); P(() => ctx.ellipse(-6.6, 0, 1, 5, 0, 0, Math.PI * 2)); ctx.soft('rgba(90,50,32,.3)', .8); P(() => ctx.rect(-26, -20, 22, 30)); ctx.soft('rgba(96,56,36,.22)', 1); ctx.restore();
        earPath(); ctx.pencil(.34, .55);
        P(() => { ctx.moveTo(-9.2, -2); ctx.quadraticCurveTo(-10.8, 1.4, -9.1, 5.2); if (l.ears === 'elf') { ctx.moveTo(-9.2, -2); ctx.quadraticCurveTo(-10.6, -6.4, -12.2, -10.6); } ctx.moveTo(-7.4, 4.6); ctx.quadraticCurveTo(-8.3, 5.9, -7.4, 6.7); }); ctx.pencil(.25, .42);
      };
      if (l.ears !== 'elf' && !(l.helm && l.ears !== 'orc')) ear();
      const shadeCap = (pth) => {
        ctx.save(); P(pth); ctx.clip();
        P(() => ctx.ellipse(-15, -2, 7, 17, .1, 0, Math.PI * 2)); ctx.soft('rgba(18,12,8,.4)', 3);
        P(() => ctx.ellipse(-6, -4, 3, 6, 0, 0, Math.PI * 2)); ctx.soft('rgba(18,12,8,.3)', 1.5);
        P(() => ctx.ellipse(-1, -23, 11, 2.6, -.12, 0, Math.PI * 2)); ctx.soft(hl ? 'rgba(255,255,252,.5)' : 'rgba(255,250,238,.32)', 1.6);
        ctx.restore();
      };
      if (hob || l.bushy) {
        const big = l.bushy ? 1.12 : 1;
        P(cap); ctx.wash(hair); shadeCap(cap);
        const curl = (cx, cy, rr) => {
          P(() => ctx.ellipse(cx, cy, rr, rr * .86, 0, 0, Math.PI * 2)); ctx.wash(hair);
          ctx.save(); P(() => ctx.ellipse(cx, cy, rr, rr * .86, 0, 0, Math.PI * 2)); ctx.clip();
          P(() => ctx.ellipse(cx + rr * .25, cy + rr * .55, rr * 1.05, rr * .6, 0, 0, Math.PI * 2)); ctx.soft('rgba(18,12,8,.38)', rr * .3);
          P(() => ctx.ellipse(cx - rr * .2, cy - rr * .4, rr * .5, rr * .3, -.3, 0, Math.PI * 2)); ctx.soft(hl ? 'rgba(255,255,252,.5)' : 'rgba(255,250,236,.34)', rr * .2);
          ctx.restore();
          P(() => { ctx.moveTo(cx + rr * .62, cy - rr * .1); ctx.arc(cx, cy - rr * .05, rr * .62, -.15, Math.PI * 1.25); ctx.moveTo(cx + rr * .3, cy + rr * .05); ctx.arc(cx + rr * .02, cy, rr * .3, 0, Math.PI * 1.4); }); ctx.pencil(.22, .5);
          P(() => ctx.arc(cx, cy, rr * .98, Math.PI * .1, Math.PI * .95)); ctx.pencil(.28, .55);
        };
        const pts = [];
        for (let i = 0; i < 24; i++) { const a = Math.PI * (.74 + i * .052), r = 18.5 * big + (R() - .5) * 2; pts.push([-2 + Math.cos(a) * r * .97, -8.5 + Math.sin(a) * r * .97, 3.7 * big * (.8 + R() * .4)]); }
        for (let i = 0; i < 9; i++) pts.push([-12 + R() * 18, -24 + R() * 9, 3.4 * big * (.8 + R() * .3)]);
        for (let i = 0; i < 4; i++) pts.push([4 + i * 2.3, -14.6 + (R() - .5) * 2, 2.6 * (.85 + R() * .3)]);
        for (const [x, y, r] of pts) curl(x, y, r);
      } else if (!l.hat) {
        P(cap); ctx.wash(hair); shadeCap(cap);
        ctx.save(); P(cap); ctx.clip();
        const bz = (p0, p1, p2, p3, t) => { const u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; };
        const Bk = (t) => t < .62 ? bz([3.5, -27.4], [-9, -29.6], [-19.8, -22], [-19, -8], t / .62) : [-19 + (t - .62) / .38 * 5.6, -8 + (t - .62) / .38 * (longH ? 22 : 16.5)];
        const Hl = (t) => t < .55 ? [12.2 - t / .55 * 13.4, -12.6 + t / .55 * 2] : [-1.2 - (t - .55) / .45 * 3.4, -10.6 + (t - .55) / .45 * 12.6];
        const part = fem || longH;
        const strands = (n, col, w, jit) => { P(() => { for (let i = 0; i < n; i++) { const t = (i + R() * .8) / n, e = Bk(Math.min(1, .05 + t * .97)), s0 = part ? [4 + (R() - .5) * 3, -26.6 + R()] : Hl(t), m = [(s0[0] + e[0]) / 2, (s0[1] + e[1]) / 2], nrm = part ? [-3, -2] : [-2.5 - (1 - t) * 3, -5 * (1 - t) - 1]; ctx.moveTo(s0[0], s0[1]); ctx.bezierCurveTo(s0[0] + nrm[0] * .6 + (R() - .5) * jit, s0[1] + nrm[1] + (R() - .5) * jit, m[0] + nrm[0] + (R() - .5) * jit, m[1] + nrm[1] * .5, e[0] + (R() - .5) * 1.5, e[1] + (R() - .5) * 1.5); } }); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); };
        strands(part ? 26 : 34, hd, .3, part ? .8 : 1.6);
        if (part) { P(() => { for (let i = 0; i < 8; i++) { const t = i / 7, e = Hl(.08 + t * .84), s0 = [4 + (R() - .5) * 2, -26.4]; ctx.moveTo(s0[0], s0[1]); ctx.quadraticCurveTo((s0[0] + e[0]) / 2 + 2, (s0[1] + e[1]) / 2 - 2, e[0], e[1]); } }); ctx.strokeStyle = hd; ctx.lineWidth = .28; ctx.stroke(); }
        strands(12, hl ? 'rgba(255,255,255,.55)' : 'rgba(255,248,232,.34)', .3, 1);
        ctx.restore();
        P(cap); ctx.pencil(.32, .4);
        if (!l.helm) for (let i = 0; i < 7; i++) { const t = .55 + i * .062, p = Bk(t), q = Bk(t + .04), dx = -(q[1] - p[1]), dy = q[0] - p[0], ln = Math.hypot(dx, dy) || 1, o = 1.6 + R() * 2; P(() => { ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(p[0] + dx / ln * o * .4 + (q[0] - p[0]) * .8, p[1] + dy / ln * o * .4 + (q[1] - p[1]) * .8, q[0] + dx / ln * o + (q[0] - p[0]) * .6, q[1] + dy / ln * o * .6 + 1.5); ctx.quadraticCurveTo(q[0], q[1] + .5, q[0] - (q[0] - p[0]) * .2, q[1] - (q[1] - p[1]) * .2); ctx.closePath(); }); ctx.wash(hair); ctx.pencil(.2, .4); }
        if (!fem && !old) for (let i = 0; i < 3; i++) { const x = 6.5 + i * 2.2 + R(), y = -13.2 + i * .2; P(() => { ctx.moveTo(x - 1.4, y); ctx.quadraticCurveTo(x + 1.6, y + 1.2, x + 1.4 + R(), y + 3 + R() * 1.5); ctx.quadraticCurveTo(x + .6, y + 1.4, x - .2, y - .4); ctx.closePath(); }); ctx.wash(hair); ctx.pencil(.22, .45); }
      }
      if (l.ears === 'elf') ear();
    } else {
      P(() => { ctx.moveTo(14.5, -12); ctx.quadraticCurveTo(12, -28, -2, -30); ctx.quadraticCurveTo(-21, -29, -22, -8); ctx.quadraticCurveTo(-22, 10, -15, 22); ctx.lineTo(-9, 12); ctx.quadraticCurveTo(-11, -4, -4, -11); ctx.quadraticCurveTo(4, -16, 14.5, -12); ctx.closePath(); }); ctx.wash(l.hood); ctx.pencil(.6);
      P(() => { ctx.moveTo(13, -14); ctx.quadraticCurveTo(0, -18, -8, -6); ctx.moveTo(-6, -24); ctx.quadraticCurveTo(-16, -16, -18, 4); }); ctx.pencil(.35, .5);
      ctx.save(); P(() => { ctx.moveTo(14.5, -12); ctx.quadraticCurveTo(4, -17, -4, -11); ctx.lineTo(-4, 0); ctx.lineTo(15, 0); ctx.closePath(); }); ctx.clip(); P(() => ctx.rect(-4, -12, 20, 8)); ctx.soft('rgba(40,28,20,.25)', 2); ctx.restore();
    }
    ctx.restore(); // fin escala del pelo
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
  function eagleW(cx, cy, s, gold) {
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
    thorondor() { peaks(); eagleW(180, 80, 1.15, 1); },
    gwaihir() { peaks(); eagleW(70, 40, .3); eagleW(290, 50, .26); eagleW(180, 96, .85, 1); },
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

  // ================= paisaje a lápiz y acuarela =================
  // Sustituye a los elementos a plumilla: todas las escenas de lugares los usan, así que mejoran a la vez.
  let PA = 1; // multiplicador del lápiz (bruma)
  const lerp = (a, b, t) => a + (b - a) * t;
  function fracLine(x0, y0, x1, y1, rough, depth) {
    let pts = [[x0, y0], [x1, y1]], amp = rough;
    for (let d = 0; d < depth; d++) {
      const np = [pts[0]];
      for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len, off = (R() - .5) * amp * len; np.push([(a[0] + b[0]) / 2 + nx * off, (a[1] + b[1]) / 2 + ny * off], b); }
      pts = np; amp *= .58;
    }
    return pts;
  }
  const poly = (pts) => { ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); };
  function smooth(pts) { ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); const l = pts[pts.length - 1]; ctx.lineTo(l[0], l[1]); }
  function pline(pts, w, a, gap) { P(() => { let pen = false; for (let i = 1; i < pts.length; i++) { if (R() > (gap ?? .12)) { if (!pen) ctx.moveTo(pts[i - 1][0], pts[i - 1][1]); ctx.lineTo(pts[i][0], pts[i][1]); pen = true; } else pen = false; } }); ctx.pencil(w, (a ?? .8) * PA); }
  const pen = (w, a) => ctx.pencil(w, (a ?? .8) * PA);
  function brush(col, w, blur) { const L = ctx.L; if (!L) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); return; } L.save(); if (blur) L.filter = `blur(${(blur * ctx.fs).toFixed(2)}px)`; L.lineCap = 'round'; L.lineJoin = 'round'; L.strokeStyle = col; L.lineWidth = w; L.stroke(); L.restore(); }
  function shadeRect(x0, y0, x1, y1, c0, c1, horiz) { const g = horiz ? ctx.createLinearGradient(x0, 0, x1, 0) : ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); }

  // ---------- cielo ----------
  const SKY = {
    day: ['#a9bccb', '#d9e0dd', '#efe9da'], dusk: ['#a6a2b4', '#e4c49c', '#f2e2c4'], night: ['#222b44', '#46506a', '#757b8c'],
    dark: ['#2a201c', '#5e3424', '#a65a34'], gold: ['#cdbb88', '#ead7a4', '#f6ecd0'], sea: ['#a3b8c4', '#dbe3e0', '#f0ece0'],
  };
  function cloudW(x, y, w, kind) {
    const n = 5 + Math.floor(R() * 4), puffs = [];
    for (let i = 0; i < n; i++) { const t = i / (n - 1), r = w * (.1 + R() * .1) * (1 - Math.abs(t - .5) * .9); puffs.push([x - w / 2 + t * w + (R() - .5) * w * .06, y - r * (.5 + R() * .5), r]); }
    const shape = (dy) => P(() => { for (const [px, py, r] of puffs) { ctx.moveTo(px + r, py + dy); ctx.arc(px, py + dy, r, 0, Math.PI * 2); } ctx.rect(x - w / 2, y - 3 + dy, w, 5); });
    const dark = kind === 'dark' || kind === 'night';
    shape(3); ctx.soft(dark ? 'rgba(15,10,10,.45)' : kind === 'dusk' ? 'rgba(150,110,120,.4)' : 'rgba(118,128,150,.38)', 3);
    shape(0); ctx.soft(dark ? 'rgba(90,60,50,.35)' : kind === 'dusk' ? 'rgba(250,226,190,.9)' : 'rgba(252,251,246,.92)', 1.6);
    P(() => { for (const [px, py, r] of puffs) { ctx.moveTo(px + r * .5, py - r * .3); ctx.arc(px - r * .2, py - r * .3, r * .55, 0, Math.PI * 2); } }); ctx.soft('rgba(255,255,255,.55)', 2);
    if (!dark && R() < .7) { P(() => { for (const [px, py, r] of puffs) if (R() < .6) ctx.arc(px, py, r, Math.PI * 1.1, Math.PI * 1.9); }); pen(.3, .22); }
  }
  let SKYB = null;
  function skyW(kind, horizon) {
    const c = SKY[kind] || SKY.day, hz = Math.min(H, horizon + 4); SKYB = { hz: horizon, col: c[2], kind };
    const g = ctx.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, c[0]); g.addColorStop(.6, c[1]); g.addColorStop(1, c[2]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, hz); P(() => ctx.rect(0, hz - 1, W, H - hz + 3)); ctx.wash(c[2]);
    for (let k = 0; k < 6; k++) { P(() => ctx.ellipse(R() * W, R() * hz * .8, 40 + R() * 60, 14 + R() * 20, 0, 0, Math.PI * 2)); ctx.globalAlpha = .35; ctx.soft(R() < .5 ? c[0] : c[2], 10); ctx.globalAlpha = 1; }
    if (kind !== 'dark' && kind !== 'night') {
      for (let k = 0; k < 3; k++) { P(() => ctx.ellipse(R() * W, R() * hz * .3, 90 + R() * 90, 16 + R() * 14, (R() - .5) * .15, 0, Math.PI * 2)); ctx.globalAlpha = .3; ctx.soft(c[0], 12); ctx.globalAlpha = 1; }
      for (let k = 0; k < 2; k++) { const yy = hz * (.68 + R() * .22); P(() => ctx.ellipse(R() * W, yy, 70 + R() * 110, 1.6 + R() * 1.6, 0, 0, Math.PI * 2)); ctx.soft(kind === 'dusk' || kind === 'gold' ? 'rgba(210,160,160,.22)' : 'rgba(160,170,186,.22)', 2); }
    }
    if (kind === 'night') {
      for (let i = 0; i < 70; i++) { const x = R() * W, y = R() * hz * .85, r = R() < .1 ? 1.1 : .35 + R() * .45; P(() => ctx.arc(x, y, r, 0, Math.PI * 2)); ctx.wash(`rgba(255,252,238,${.5 + R() * .5})`); if (r > 1) glow(x, y, 5, 'rgba(255,250,230,.5)'); }
      if (R() < .6) { const mx = 40 + R() * 280, my = 22 + R() * 30; glow(mx, my, 40, 'rgba(230,236,255,.35)'); P(() => ctx.arc(mx, my, 7, 0, Math.PI * 2)); ctx.wash('#f4f2e6'); P(() => ctx.arc(mx + 2, my - 1, 6, 0, Math.PI * 2)); ctx.soft('rgba(200,200,190,.35)', 1); }
      for (let k = 0; k < 3; k++) cloudW(R() * W, 30 + R() * hz * .4, 60 + R() * 60, 'night');
    } else if (kind === 'dark') {
      glow(W / 2, hz, W * .75, 'rgba(255,120,50,.32)');
      for (let k = 0; k < 8; k++) { const yy = R() * hz * .8; P(() => ctx.ellipse(R() * W, yy, 120 + R() * 140, 7 + R() * 12, (R() - .5) * .08, 0, Math.PI * 2)); ctx.globalAlpha = .55; ctx.soft(k % 3 === 2 ? 'rgba(160,74,36,.45)' : 'rgba(24,16,14,.6)', 9); ctx.globalAlpha = 1; }
      for (let k = 0; k < 5; k++) { const yy = hz * (.25 + R() * .6); P(() => ctx.ellipse(R() * W, yy, 80 + R() * 100, 1.6 + R() * 2, 0, 0, Math.PI * 2)); ctx.soft('rgba(255,150,80,.3)', 2.5); }
      for (let i = 0; i < 12; i++) { P(() => ctx.arc(R() * W, hz * (.4 + R() * .6), .6, 0, Math.PI * 2)); ctx.wash('rgba(255,190,120,.7)'); }
    } else {
      const n = kind === 'gold' ? 2 : 3 + Math.floor(R() * 2);
      for (let k = 0; k < n; k++) cloudW(30 + R() * (W - 60), 26 + R() * hz * .4, 80 + R() * 90, kind);
      if (kind === 'gold' || kind === 'dusk') { const sx = 60 + R() * 240; for (let k = 0; k < 5; k++) { const a = .3 + k * .25; P(() => { ctx.moveTo(sx, -10); ctx.lineTo(sx + Math.cos(a) * 400 - 6, Math.sin(a) * 400); ctx.lineTo(sx + Math.cos(a) * 400 + 6, Math.sin(a) * 400); ctx.closePath(); }); ctx.soft('rgba(255,248,220,.18)', 6); } }
      if (kind === 'day' && R() < .5) { P(() => { for (let i = 0; i < 4; i++) { const bx = 40 + R() * 280, by = 20 + R() * 40, s = 2 + R() * 2; ctx.moveTo(bx - s, by - s * .4); ctx.quadraticCurveTo(bx - s * .4, by - s * .7, bx, by); ctx.quadraticCurveTo(bx + s * .4, by - s * .7, bx + s, by - s * .4); } }); pen(.35, .6); }
    }
  }
  function sunW(x, y, r, col) { glow(x, y, r * 7, col || 'rgba(255,236,180,.55)'); glow(x, y, r * 2.4, 'rgba(255,250,230,.8)'); P(() => ctx.arc(x, y, r, 0, Math.PI * 2)); ctx.wash('#fff8e4'); }

  // ---------- suelo, colinas ----------
  function tufts(x, y, s, a) { P(() => { const n = 4 + Math.floor(R() * 4); for (let i = 0; i < n; i++) { const ang = -Math.PI / 2 + (i / (n - 1) - .5) * 1.4 + (R() - .5) * .2; ctx.moveTo(x + (i - n / 2) * s * .15, y); ctx.quadraticCurveTo(x + Math.cos(ang) * s * .4, y + Math.sin(ang) * s * .6, x + Math.cos(ang) * s, y + Math.sin(ang) * s); } }); pen(.3, a ?? .55); }
  function groundW(y, col) {
    const c = col || '#c9bf98';
    // si entre el horizonte y este suelo solo queda el color del cielo, pinta campiña lejana
    if (SKYB && y > SKYB.hz + 6 && ctx.L) { try { const fs = ctx.fs || 1, sc = hex3(SKYB.col); let bare = 0; for (const fx of [.08, .3, .5, .7, .92]) { const d = ctx.L.getImageData(Math.floor(W * fx * fs), Math.floor((SKYB.hz + y) / 2 * fs), 1, 1).data; if (d[3] > 200 && Math.abs(d[0] - sc[0]) + Math.abs(d[1] - sc[1]) + Math.abs(d[2] - sc[2]) < 30) bare++; } if (bare >= 4) vale(SKYB.hz + 1, { until: y + 14, layers: 2, grass: false, tone: SKYB.kind === 'dark' ? 'dark' : SKYB.kind === 'night' ? 'night' : 'green', T: { mid: c, near: darker(c, .82) }, roll: .6 }); } catch (e) { /* sin lectura */ } }
    P(() => ctx.rect(0, y, W, H - y + 2)); ctx.wash(c);
    shadeRect(0, y, W, H, 'rgba(255,252,240,.25)', 'rgba(60,50,30,.22)');
    for (let k = 0; k < 16; k++) { const yy = y + R() * (H - y); P(() => ctx.ellipse(R() * W, yy, 20 + R() * 50, 3 + (yy - y) * .12 + R() * 4, 0, 0, Math.PI * 2)); ctx.globalAlpha = .3; ctx.soft(['rgba(90,100,60,.6)', 'rgba(150,120,70,.5)', 'rgba(255,250,230,.6)', 'rgba(60,60,40,.45)'][k % 4], 3); ctx.globalAlpha = 1; }
    mist(y + 1, 4, .45);
    P(() => { for (let i = 0; i < 26; i++) { const xx = R() * W, yy = y + 2 + R() * (H - y) * .5; ctx.moveTo(xx, yy); ctx.lineTo(xx + 3 + R() * 8, yy); } }); pen(.25, .3);
    for (let i = 0; i < 26; i++) { const f = R(), yy = y + (H - y) * (.35 + f * .65); tufts(R() * W, yy, 2 + f * 6, .35 + f * .3); }
    for (let i = 0; i < 5; i++) { const sx = R() * W, sy = y + (H - y) * (.5 + R() * .5), r = 1.5 + R() * 3; P(() => ctx.ellipse(sx, sy, r * 1.4, r, 0, Math.PI, 0)); ctx.wash('#b8b0a0'); P(() => ctx.ellipse(sx + r * .3, sy, r, r * .6, 0, Math.PI, 0)); ctx.soft('rgba(40,36,30,.3)', .6); P(() => ctx.ellipse(sx, sy, r * 1.4, r, 0, Math.PI, 0)); pen(.3, .5); }
  }
  function hillsW(base, n, h, col) {
    const c = col || '#c2c08e';
    for (let i = 0; i < n; i++) {
      const x = (i + .5) * W / n + (R() - .5) * 30, w = W / n * (.9 + R() * .3), hh = h * (.6 + R() * .5);
      const sh = () => { ctx.moveTo(x - w, base + 2); ctx.bezierCurveTo(x - w * .5, base - hh * 1.6, x + w * .3, base - hh * 1.7, x + w, base + 2); ctx.closePath(); };
      P(sh); ctx.wash(c); ctx.save(); P(sh); ctx.clip();
      shadeRect(x - w, base - hh * 2, x + w, base, 'rgba(255,250,225,.18)', 'rgba(50,60,30,.3)', true);
      for (let r = 0; r < 2; r++) { const yy = base - hh * (.25 + r * .35); P(() => { ctx.moveTo(x - w, yy + 6); ctx.quadraticCurveTo(x, yy - 4, x + w, yy + 8); }); brush('rgba(70,84,48,.4)', 2, 1); P(() => { for (let k = 0; k < 10; k++) { if (R() < .3) continue; const t = k / 9, xx = x - w + t * 2 * w, y0 = yy + 5 - Math.sin(t * Math.PI) * 9; ctx.moveTo(xx + 3, y0); ctx.ellipse(xx, y0, 3 + R() * 2, 2, 0, 0, Math.PI * 2); } }); ctx.soft('rgba(70,86,50,.55)', .8); }
      ctx.restore();
      P(() => { ctx.moveTo(x - w * .6, base - hh * .55); ctx.bezierCurveTo(x - w * .3, base - hh * 1.35, x + w * .25, base - hh * 1.4, x + w * .6, base - hh * .5); }); pen(.4, .55);
    }
    mist(base, 6, .35);
  }

  // ---------- montañas ----------
  function mountainW(x, base, w, h, opts = {}) {
    const px = x + (R() - .5) * w * .2, top = base - h, dark = opts.dark;
    const cps = [[x - w, base], [x - w * (.5 + R() * .15), base - h * (.12 + R() * .12)], [lerp(x - w, px, .72 + R() * .1), base - h * (.55 + R() * .2)], [px, top], [lerp(px, x + w, .2 + R() * .15), base - h * (.6 + R() * .25)], [x + w * (.45 + R() * .2), base - h * (.15 + R() * .15)], [x + w, base]];
    const segs = (a, b) => { let out = []; for (let i = a; i < b; i++) { const f = fracLine(cps[i][0], cps[i][1], cps[i + 1][0], cps[i + 1][1], .28, 4); out = out.concat(i === a ? f : f.slice(1)); } return out; };
    const left = segs(0, 3), right = segs(3, 6), sil = left.concat(right.slice(1));
    let lit = opts.fill || (dark ? '#56483e' : '#bab3a2'); if (lit === '#efe3c2') lit = '#c3bba8';
    const body = () => { poly(sil); ctx.closePath(); };
    P(body); ctx.wash(lit);
    ctx.save(); P(body); ctx.clip();
    shadeRect(x - w, top, x + w, base, 'rgba(255,255,255,0)', dark ? 'rgba(20,12,8,.35)' : 'rgba(84,92,64,.3)');
    for (let k = 0; k < 7; k++) { P(() => ctx.ellipse(x - w + R() * 2 * w, top + R() * h, w * (.15 + R() * .25), h * (.06 + R() * .1), (R() - .5) * .6, 0, Math.PI * 2)); ctx.globalAlpha = .3; ctx.soft(dark ? 'rgba(90,40,20,.6)' : ['rgba(150,120,80,.6)', 'rgba(120,110,90,.6)', 'rgba(110,120,90,.5)', 'rgba(170,150,120,.5)'][k % 4], 3); ctx.globalAlpha = 1; }
    P(() => { for (let k = 0; k < Math.round(h / 7); k++) { const yy = top + h * (.2 + R() * .75), xx = x - w * .8 + R() * w * 1.6, l = w * (.1 + R() * .2); ctx.moveTo(xx, yy); ctx.lineTo(xx + l, yy - l * (.15 + R() * .2)); } }); pen(.25, .3);
    const spine = fracLine(px, top, x + w * (.15 + R() * .2), base, .32, 4);
    if (opts.snow) {
      const sl = top + h * (.32 + R() * .12), pts = [];
      for (let k = 0; k <= 24; k++) { const xx = x - w + k / 24 * 2 * w, fing = R() < .3 ? R() * h * .25 : R() * h * .07; pts.push([xx, sl + fing + Math.abs(xx - px) / w * h * .12]); }
      P(() => { ctx.moveTo(x - w, top - 5); ctx.lineTo(x + w, top - 5); for (let k = pts.length - 1; k >= 0; k--) ctx.lineTo(pts[k][0], pts[k][1]); ctx.closePath(); }); ctx.wash('#f6f4ee');
    }
    P(() => { poly(spine); ctx.lineTo(x + w + 6, base + 2); ctx.lineTo(x + w + 6, top - 6); ctx.closePath(); }); ctx.soft(dark ? 'rgba(8,4,2,.42)' : opts.snow ? 'rgba(80,92,128,.36)' : 'rgba(62,64,86,.34)', 1.2);
    P(() => { poly(spine); ctx.lineTo(px - w * .25, base); ctx.lineTo(px - w * .1, top + h * .3); ctx.closePath(); }); ctx.soft('rgba(255,248,230,.18)', 3);
    const ng = Math.round(4 + w / 16);
    for (let k = 0; k < ng; k++) {
      const side = R() < .55 ? left : right, s = side[Math.floor((.12 + R() * .8) * (side.length - 1))], len = (base - s[1]) * (.35 + R() * .5);
      const gl = fracLine(s[0], s[1] + 1, s[0] + (side === left ? 1 : -1) * len * (.05 + R() * .15), s[1] + len, .3, 3);
      P(() => smooth(gl)); brush(dark ? 'rgba(10,6,4,.35)' : 'rgba(60,60,80,.28)', 1.6 + R() * 1.5, .5); pline(gl, .35, .55, .25);
    }
    P(() => { for (let k = 0; k < Math.round(w / 3); k++) { const t = R(), sp = spine[Math.floor(t * (spine.length - 1))], dx = R() * w * .7; if (sp[0] + dx > x + w) continue; const yy = sp[1] + dx * .4; if (yy > base) continue; ctx.moveTo(sp[0] + dx, yy); ctx.lineTo(sp[0] + dx - 3 - R() * 5, yy + 4 + R() * 7); } }); pen(.28, .42);
    ctx.restore();
    pline(sil.filter((q) => q[1] < base - h * .08), opts.lw ? opts.lw * .5 : .55, .85, .08);
    pline(spine.slice(0, Math.ceil(spine.length * .7)), .35, .5, .3);
    return px;
  }
  function rangeW(base, n, hmin, hmax, opts = {}) {
    const x0 = opts.x0 ?? -20, x1 = opts.x1 ?? W + 20, step = (x1 - x0) / n, list = [];
    for (let i = 0; i < n; i++) list.push([x0 + (i + .5) * step + (R() - .5) * step * .4, hmin + R() * (hmax - hmin)]);
    list.sort((a, b) => b[1] - a[1]);
    // más alta = más lejana: se pinta primero y queda envuelta en bruma
    list.forEach(([x, h], i) => { const hz = n > 1 ? .55 * (1 - i / (n - 1)) : 0; PA = 1 - hz * .7; mountainW(x, base, step * .85 + h * .2, h, opts); PA = 1; if (hz > .05) mist(base - h * .2, h * .45, hz * (opts.dark ? .35 : .6)); });
    mist(base - 2, 7, opts.dark ? .2 : .5);
  }

  // ---------- árboles ----------
  const FOL = { round: ['#7b8a58', '#4a5638', '#a9b27c'], gold: ['#cda748', '#8f6c2c', '#ecd690'], mallorn: ['#d4b24a', '#9c7a2c', '#f2df98'], pine: ['#52654a', '#2f3e30', '#7a8c66'] };
  function boughs(x, y, ang, len, w, depth, tips, col) {
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
    P(() => { ctx.moveTo(x, y); ctx.quadraticCurveTo((x + x2) / 2 + (R() - .5) * len * .2, (y + y2) / 2 + (R() - .5) * len * .2, x2, y2); }); brush(col, w); if (w > .9) pen(.3, .55);
    if (depth <= 0) { tips.push([x2, y2]); return; }
    const k = 2 + (R() < .3 ? 1 : 0);
    for (let i = 0; i < k; i++) boughs(x2, y2, ang + (i - (k - 1) / 2) * (.55 + R() * .3) + (R() - .5) * .2, len * (.62 + R() * .16), w * .62, depth - 1, tips, col);
  }
  function foliage(clumps, pal, s) {
    P(() => { for (const [cx, cy, r] of clumps) { ctx.moveTo(cx + r * .85, cy + r * .2); ctx.ellipse(cx, cy + r * .2, r * .85, r * .65, 0, 0, Math.PI * 2); } }); if (s < 5) { ctx.globalAlpha = .8; ctx.wash(pal[1]); ctx.globalAlpha = 1; } else ctx.soft(pal[1], Math.max(.6, s * .08));
    const D = [[], [], []];
    for (const [cx, cy, r] of clumps) { const n = Math.min(26, 7 + Math.round(r * 1.2)); for (let i = 0; i < n; i++) { const a = R() * Math.PI * 2, d = Math.sqrt(R()) * r, dx = Math.cos(a) * d, dy = Math.sin(a) * d * .8, lit = -dx - dy; D[lit > r * .35 ? 2 : lit < -r * .45 ? 1 : 0].push([cx + dx, cy + dy, r * (.22 + R() * .16), R() * 3]); } }
    for (const [cx, cy, r] of clumps) { const n = Math.min(16, 4 + Math.round(r * .8)); for (let i = 0; i < n; i++) { const a = -Math.PI * (.1 + R() * 1.1) + (R() < .3 ? Math.PI : 0), d = r * (.85 + R() * .4), lit = -Math.cos(a) - Math.sin(a); D[lit > .4 ? 2 : lit < -.5 ? 1 : 0].push([cx + Math.cos(a) * d, cy + Math.sin(a) * d * .8, r * (.1 + R() * .1), R() * 3]); } }
    D.forEach((list, k) => { P(() => { for (const [x, y, rr, rot] of list) { ctx.moveTo(x + rr, y); ctx.ellipse(x, y, rr, rr * .7, rot, 0, Math.PI * 2); } }); ctx.globalAlpha = k === 2 ? .85 : .95; ctx.wash(pal[k]); ctx.globalAlpha = 1; });
    if (s > 3) P(() => { for (const [x, y, rr] of D[2].concat(D[0]).filter(() => R() < .35)) { ctx.moveTo(x - rr * .8, y); ctx.quadraticCurveTo(x - rr * .3, y - rr * .9, x + rr * .4, y - rr * .5); } });
    if (s > 3) pen(.25, .42);
  }
  function treeW(x, y, s, kind) {
    const k = kind || 'round';
    if (s > 4) { P(() => ctx.ellipse(x + s * .4, y, s * 1.2, s * .22, 0, 0, Math.PI * 2)); ctx.soft('rgba(40,40,25,.3)', 1.5); }
    if (k === 'pine') {
      const pal = FOL.pine, top = y - s * 3.2, L = 7;
      P(() => { ctx.moveTo(x, y); ctx.lineTo(x, top + s * .3); }); brush('#4a3a2a', Math.max(.6, s * .12));
      for (let i = 0; i < L; i++) {
        const t = (i + 1) / L, yy = top + t * s * 2.7, hw = s * (.12 + t * .78);
        const bp = () => { ctx.moveTo(x, yy - s * .55); ctx.quadraticCurveTo(x - hw * .4, yy - s * .3, x - hw, yy + s * .08); for (let z = 0; z < 4; z++) ctx.lineTo(x - hw + (z + .5) * hw * .5, yy + s * (z % 2 ? .1 : -.02)); ctx.lineTo(x + hw, yy + s * .06); ctx.quadraticCurveTo(x + hw * .4, yy - s * .3, x, yy - s * .55); ctx.closePath(); };
        P(bp); ctx.wash(pal[0]); ctx.save(); P(bp); ctx.clip(); P(() => ctx.rect(x, yy - s, hw * 2, s * 2)); ctx.wash('rgba(25,35,28,.35)'); P(() => ctx.rect(x - hw, yy - s * .6, hw * 2, s * .15)); ctx.wash('rgba(170,185,140,.3)'); ctx.restore();
        if (s > 2.5) { P(() => { ctx.moveTo(x - hw, yy + s * .08); for (let z = 0; z < 4; z++) ctx.lineTo(x - hw + (z + .5) * hw * .5, yy + s * (z % 2 ? .1 : -.02)); ctx.lineTo(x + hw, yy + s * .06); }); pen(.3, .55); }
      }
      return;
    }
    if (k === 'dead') {
      const tips = []; P(() => { ctx.moveTo(x - s * .18, y); ctx.quadraticCurveTo(x - s * .1, y - s, x - s * .05, y - s * 1.4); ctx.lineTo(x + s * .05, y - s * 1.4); ctx.quadraticCurveTo(x + s * .1, y - s, x + s * .2, y); ctx.closePath(); }); ctx.wash('#6a5a4a'); pen(.4, .7);
      boughs(x, y - s * 1.35, -Math.PI / 2 - .5, s * .7, s * .12, 3, tips, '#5a4a3c'); boughs(x, y - s * 1.35, -Math.PI / 2 + .45, s * .75, s * .12, 3, tips, '#5a4a3c');
      return;
    }
    const pal = FOL[k === 'mallorn' ? 'mallorn' : k === 'gold' ? 'gold' : 'round'], tall = k === 'mallorn';
    const th = s * (tall ? 2.8 : 1.15), tw = s * (tall ? .2 : .16), bark = tall ? '#d8d4c6' : '#5e4a36', tips = [];
    P(() => { ctx.moveTo(x - tw * 1.4, y); ctx.quadraticCurveTo(x - tw * .8, y - th * .4, x - tw * .6, y - th); ctx.lineTo(x + tw * .6, y - th); ctx.quadraticCurveTo(x + tw * .8, y - th * .4, x + tw * 1.4, y); ctx.closePath(); }); ctx.wash(bark);
    ctx.save(); ctx.clip(); P(() => ctx.rect(x + tw * .1, y - th, tw * 2, th)); ctx.wash(tall ? 'rgba(110,110,120,.35)' : 'rgba(20,14,8,.35)'); ctx.restore();
    if (s > 4) { P(() => { ctx.moveTo(x - tw * 1.4, y); ctx.quadraticCurveTo(x - tw * .8, y - th * .4, x - tw * .6, y - th); ctx.moveTo(x + tw * 1.4, y); ctx.quadraticCurveTo(x + tw * .8, y - th * .4, x + tw * .6, y - th); }); pen(.35, .7); }
    const by = y - th, n = tall ? 4 : 3;
    for (let i = 0; i < n; i++) boughs(x, by + s * .1, -Math.PI / 2 + (i - (n - 1) / 2) * (tall ? .45 : .7), s * (tall ? .7 : .75), tw * 1.1, 2, tips, bark);
    const clumps = tips.map(([tx, ty]) => [tx, ty, s * (tall ? .42 : .46) * (.8 + R() * .4)]);
    clumps.push([x, by - s * (tall ? .5 : .55), s * (tall ? .75 : .85)]);
    clumps.sort((a, b) => a[1] - b[1]);
    foliage(clumps, pal, s);
    if (s > 5) for (let i = 0; i < 3; i++) { const [tx, ty] = tips[Math.floor(R() * tips.length)]; P(() => { ctx.moveTo(x, by); ctx.quadraticCurveTo((x + tx) / 2, (by + ty) / 2 + s * .1, tx, ty + s * .2); }); brush(bark, tw * .5); }
  }
  function forestW(y, n, s, kind, x0 = 0, x1 = W) {
    const list = []; for (let i = 0; i < n; i++) list.push([x0 + R() * (x1 - x0), y + R() * 6, s * (.8 + R() * .4)]);
    list.sort((a, b) => a[1] - b[1]);
    P(() => ctx.ellipse((x0 + x1) / 2, y + 2, (x1 - x0) / 2, s * .9, 0, 0, Math.PI * 2)); ctx.soft(kind === 'mallorn' || kind === 'gold' ? 'rgba(150,120,50,.25)' : 'rgba(40,52,32,.3)', 3);
    list.forEach(([xx, yy, ss], i) => { PA = .6 + .4 * i / n; treeW(xx, yy, ss, kind); PA = 1; });
  }

  // ---------- agua y barcos ----------
  function seaW(y, col) {
    const c = col || '#b2c2c2';
    const g = ctx.createLinearGradient(0, y, 0, H); g.addColorStop(0, '#e2e6e0'); g.addColorStop(.25, c); g.addColorStop(1, darker(c[0] === '#' ? c : '#b2c2c2', .78)); ctx.fillStyle = g; ctx.fillRect(0, y, W, H - y + 2);
    for (let i = 0; i < 70; i++) { const f = Math.pow(R(), 1.3), yy = y + 2 + f * (H - y), len = 8 + f * 50, xx = R() * W; P(() => { ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + len / 2, yy + (R() - .5) * 1.5, xx + len, yy); }); brush(R() < .3 ? 'rgba(255,255,250,.5)' : 'rgba(60,84,96,.2)', .5 + f * 2.5); }
    P(() => { for (let i = 0; i < 30; i++) { const f = .3 + R() * .7, yy = y + f * (H - y), xx = R() * W, w = 3 + f * 8; ctx.moveTo(xx - w, yy); ctx.quadraticCurveTo(xx - w / 2, yy - 1.5 * f, xx, yy); ctx.quadraticCurveTo(xx + w / 2, yy + 1.5 * f, xx + w, yy); } }); pen(.3, .45);
    P(() => ctx.rect(0, y - .6, W, 1.4)); ctx.wash('rgba(250,250,244,.8)');
  }
  function shipW(x, y, s, white, sail) {
    const hull = white ? '#efece2' : '#7a5838';
    P(() => { ctx.moveTo(x - s * 1.7, y + s * .5); ctx.quadraticCurveTo(x, y + s * 1.1, x + s * 1.6, y + s * .5); ctx.lineTo(x + s * 1.6, y + s * .9); ctx.quadraticCurveTo(x, y + s * 1.5, x - s * 1.7, y + s * .9); ctx.closePath(); }); ctx.soft(white ? 'rgba(220,225,220,.5)' : 'rgba(60,44,30,.35)', 1.5);
    const hp = () => { ctx.moveTo(x - s * 1.9, y - s * .7); ctx.quadraticCurveTo(x - s * 1.6, y - s * .1, x - s * 1.4, y - s * .2); ctx.quadraticCurveTo(x, y + s * .6, x + s * 1.5, y - s * .25); ctx.quadraticCurveTo(x + s * 1.9, y - s * .6, x + s * 1.9, y - s * 1.2); if (white) { ctx.quadraticCurveTo(x + s * 2.3, y - s * 1.9, x + s * 2.0, y - s * 2.1); ctx.quadraticCurveTo(x + s * 1.8, y - s * 1.6, x + s * 1.75, y - s * 1.1); } ctx.quadraticCurveTo(x + s * 1.4, y - s * .35, x, y - s * .25); ctx.quadraticCurveTo(x - s * 1.2, y - s * .3, x - s * 1.9, y - s * .7); ctx.closePath(); };
    P(hp); ctx.wash(hull); ctx.save(); P(hp); ctx.clip(); P(() => ctx.rect(x - s * 2, y - s * .05, s * 4.4, s)); ctx.wash(white ? 'rgba(90,100,120,.25)' : 'rgba(20,12,6,.35)'); ctx.restore(); P(hp); pen(.45, .85);
    if (s > 4) { P(() => { ctx.moveTo(x - s * 1.5, y - s * .35); ctx.quadraticCurveTo(x, y + s * .25, x + s * 1.5, y - s * .45); }); pen(.25, .5); }
    P(() => { ctx.moveTo(x, y - s * .2); ctx.lineTo(x, y - s * 3.2); }); brush('#6a5236', Math.max(.6, s * .1)); pen(.3, .7);
    const sp = () => { ctx.moveTo(x + s * .1, y - s * 3.0); ctx.quadraticCurveTo(x + s * 1.5, y - s * 2.1, x + s * .15, y - s * .55); ctx.lineTo(x + s * .1, y - s * 3.0); ctx.moveTo(x - s * .1, y - s * 2.7); ctx.quadraticCurveTo(x - s * 1.15, y - s * 1.9, x - s * .1, y - s * .75); ctx.closePath(); };
    P(sp); ctx.wash(sail || '#f8f5ec'); ctx.save(); P(sp); ctx.clip(); P(() => ctx.ellipse(x + s * .9, y - s * 1.6, s * .6, s * 1.3, 0, 0, Math.PI * 2)); ctx.soft('rgba(120,120,140,.3)', 2); ctx.restore(); P(sp); pen(.35, .7);
    P(() => { ctx.moveTo(x, y - s * 3.2); ctx.lineTo(x + s * 1.85, y - s * 1.1); ctx.moveTo(x, y - s * 3.2); ctx.lineTo(x - s * 1.8, y - s * .7); }); pen(.2, .45);
  }

  // ---------- arquitectura ----------
  function stoneBlocks(x0, y0, x1, y1, bh, a) { P(() => { let row = 0; for (let yy = y0 + bh; yy < y1; yy += bh, row++) { if (R() < .85) { ctx.moveTo(x0, yy); ctx.lineTo(x1, yy + (R() - .5) * .4); } for (let xx = x0 + (row % 2 ? bh : bh * 2); xx < x1; xx += bh * 2.6 + R() * bh) if (R() < .7) { ctx.moveTo(xx, yy - bh); ctx.lineTo(xx, yy); } } }); pen(.25, a ?? .35); }
  function houseW(x, y, w, h, roof, opts = {}) {
    const form = opts.form || (w < 12 ? 'side' : R() < .58 ? 'side' : R() < .8 ? 'gable' : 'hip');
    const wallC = opts.wall || '#d6cab0', d = w * (.28 + R() * .12), rc = roof || '#9a5a3a';
    const rh = w * (form === 'side' ? .32 + R() * .2 : .42 + R() * .2);
    P(() => ctx.ellipse(x + d * .6, y + 1, w * .75, 2.5, 0, 0, Math.PI * 2)); ctx.soft('rgba(30,24,16,.35)', 1.2);
    const side = () => { ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2 + d, y - d * .35); ctx.lineTo(x + w / 2 + d, y - h - d * .35); if (form === 'side') ctx.lineTo(x + w / 2 + d * .5, y - h - rh - d * .17); ctx.lineTo(x + w / 2, y - h); ctx.closePath(); };
    P(side); ctx.wash(wallC); P(side); ctx.wash('rgba(40,34,30,.34)'); P(side); pen(.4, .8);
    const front = () => { ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w / 2, y - h); if (form === 'gable') ctx.lineTo(x, y - h - rh); ctx.lineTo(x - w / 2, y - h); ctx.closePath(); };
    P(front); ctx.wash(wallC); ctx.save(); P(front); ctx.clip(); shadeRect(x - w / 2, y - h - rh, x + w / 2, y, 'rgba(255,250,235,.22)', 'rgba(50,40,30,.2)');
    if (w > 13) { if (opts.timber) { P(() => { ctx.moveTo(x - w / 2, y - h * .5); ctx.lineTo(x + w / 2, y - h * .5); for (let k = 1; k < 4; k++) { ctx.moveTo(x - w / 2 + k * w / 4, y); ctx.lineTo(x - w / 2 + k * w / 4, y - h); } ctx.moveTo(x - w / 2, y - h * .5); ctx.lineTo(x - w / 4, y - h); }); brush('rgba(70,50,34,.7)', Math.max(.6, w * .04)); } else stoneBlocks(x - w / 2, y - h - rh, x + w / 2, y, Math.max(2, w / 8), .28); }
    ctx.restore(); P(front); pen(.45, .85);
    if (form === 'side') {
      const rs = () => { ctx.moveTo(x - w / 2 - 2, y - h + 1.2); ctx.lineTo(x + w / 2 + 1, y - h + 1.2); ctx.lineTo(x + w / 2 + d * .5, y - h - rh - d * .17); ctx.lineTo(x - w / 2 + d * .5 - 1, y - h - rh - d * .17); ctx.closePath(); };
      P(rs); ctx.wash(rc); ctx.save(); P(rs); ctx.clip(); shadeRect(x - w, y - h - rh - d, x + w, y - h, 'rgba(255,240,210,.22)', 'rgba(30,20,10,.25)'); P(() => { const n = Math.max(3, Math.round(w / 2)); for (let i = 0; i <= n; i++) { const t = i / n, bx = lerp(x - w / 2 - 2, x + w / 2 + 1, t); ctx.moveTo(bx, y - h + 1.2); ctx.lineTo(bx + d * .5 + 1, y - h - rh - d * .17); } }); pen(.2, .4); ctx.restore(); P(rs); pen(.45, .85);
      P(() => { ctx.moveTo(x + w / 2 + 1, y - h + 1.2); ctx.lineTo(x + w / 2 + d * .5, y - h - rh - d * .17); ctx.lineTo(x + w / 2 + d + 1, y - h - d * .35 + 1); }); pen(.45, .85);
    } else {
      const top = form === 'hip' ? [x + d * .2, y - h - rh] : [x, y - h - rh];
      const rs = () => { ctx.moveTo(top[0] - 1, top[1] - 1); ctx.lineTo(top[0] + d - 1, top[1] - d * .35 - 1); ctx.lineTo(x + w / 2 + d + 2.5, y - h - d * .35 + 1.5); ctx.lineTo(x + w / 2 + 2.5, y - h + 1.5); ctx.closePath(); };
      if (form === 'hip') { P(() => { ctx.moveTo(x - w / 2 - 2, y - h + 1); ctx.lineTo(top[0], top[1]); ctx.lineTo(x + w / 2 + 2, y - h + 1); ctx.closePath(); }); ctx.wash(rc); pen(.45, .85); }
      P(rs); ctx.wash(rc); ctx.save(); P(rs); ctx.clip(); shadeRect(x, y - h - rh - d, x + w / 2 + d, y - h, 'rgba(255,240,210,.12)', 'rgba(30,20,10,.32)'); P(() => { const n = Math.max(3, Math.round(w / 2.2)); for (let i = 0; i <= n; i++) { const t = i / n; ctx.moveTo(lerp(top[0], top[0] + d, t), lerp(top[1], top[1] - d * .35, t)); ctx.lineTo(lerp(x + w / 2 + 2.5, x + w / 2 + d + 2.5, t), lerp(y - h + 1.5, y - h - d * .35 + 1.5, t)); } }); pen(.2, .42); ctx.restore(); P(rs); pen(.45, .85);
    }
    if (w > 10) { const dx = form === 'side' ? x - w * .2 : x, dw = Math.max(2, w * .15), dh = h * .6; P(() => { ctx.moveTo(dx - dw / 2, y); ctx.lineTo(dx - dw / 2, y - dh + dw / 2); ctx.arc(dx, y - dh + dw / 2, dw / 2, Math.PI, 0); ctx.lineTo(dx + dw / 2, y); ctx.closePath(); }); ctx.wash('#4a3626'); pen(.3, .8);
      const wins = form === 'side' ? [x + w * .15, x + w * .35] : [x - w * .32, x + w * .3];
      for (const wx of wins) if (w > 16 && R() < .8) { P(() => ctx.rect(wx - 1.5, y - h * .75, 3, h * .28)); ctx.wash(opts.lit ? '#e2b868' : '#4a4644'); pen(.25, .7); } }
    if (opts.chimney !== false && w > 12 && R() < .55) { const cx = form === 'side' ? x + w * .3 : x + w * .35 + d * .5, cy = form === 'side' ? y - h - rh * .7 : y - h - d * .3 - 1; P(() => ctx.rect(cx - 1.6, cy - rh * .5, 3.2, rh * .55)); ctx.wash('#8a7a6a'); pen(.3, .7); if (R() < .5) smokeW(cx, cy - rh * .55, 24, 'rgba(150,150,150,.2)'); }
  }
  function towerW(x, y, w, h, opts = {}) {
    const f = opts.fill || '#e6dfcc', tp = () => { ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w * .42, y - h); ctx.lineTo(x + w * .42, y - h); ctx.lineTo(x + w / 2, y); ctx.closePath(); };
    P(() => ctx.ellipse(x + w * .3, y + 1, w * .9, 2.5, 0, 0, Math.PI * 2)); ctx.soft('rgba(30,24,16,.35)', 1.2);
    P(tp); ctx.wash(f); ctx.save(); P(tp); ctx.clip();
    { const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, 'rgba(60,50,40,.12)'); g.addColorStop(.25, 'rgba(255,252,240,.25)'); g.addColorStop(.6, 'rgba(60,50,40,.12)'); g.addColorStop(1, 'rgba(40,34,30,.45)'); ctx.fillStyle = g; ctx.fillRect(x - w / 2, y - h, w, h); }
    shadeRect(x - w / 2, y - h, x + w / 2, y, 'rgba(0,0,0,0)', 'rgba(80,70,50,.18)');
    if (h > 25) stoneBlocks(x - w / 2, y - h, x + w / 2, y, Math.max(2.2, w / 6), .28);
    for (let k = 0; k < 4; k++) { const sx = x - w * .3 + R() * w * .6; P(() => ctx.rect(sx, y - h + R() * h * .3, 1.5, h * (.3 + R() * .4))); ctx.soft('rgba(70,70,50,.15)', 1.5); }
    ctx.restore(); P(tp); pen(.5, .9);
    const nwin = Math.floor(h / 16);
    for (let k = 1; k <= nwin; k++) { const wy = y - h + k * 16 - 4, ww = Math.max(1.4, w * .1); P(() => { ctx.moveTo(x - ww / 2, wy + 5); ctx.lineTo(x - ww / 2, wy + ww / 2); ctx.arc(x, wy + ww / 2, ww / 2, Math.PI, 0); ctx.lineTo(x + ww / 2, wy + 5); ctx.closePath(); }); ctx.wash(opts.win && opts.win !== INK ? opts.win : '#2e2a28'); }
    if (opts.cren !== false && !opts.roof) {
      const mw = w * .84, n = Math.max(3, Math.round(mw / 3.6));
      P(() => ctx.rect(x - w * .48, y - h - 2.2, w * .96, 2.4)); ctx.wash(f); pen(.35, .7);
      for (let k = 0; k < n; k++) { if (k % 2) continue; const mx = x - w * .48 + k * (w * .96) / n; P(() => ctx.rect(mx, y - h - 5, (w * .96) / n, 3)); ctx.wash(f); P(() => ctx.rect(mx + (w * .96) / n * .6, y - h - 5, (w * .96) / n * .4, 3)); ctx.wash('rgba(40,34,30,.3)'); P(() => ctx.rect(mx, y - h - 5, (w * .96) / n, 3)); pen(.3, .7); }
    }
    if (opts.roof) {
      const rp = () => { ctx.moveTo(x - w * .58, y - h + 1); ctx.lineTo(x, y - h - w * 1.3); ctx.lineTo(x + w * .58, y - h + 1); ctx.quadraticCurveTo(x, y - h + 3, x - w * .58, y - h + 1); ctx.closePath(); };
      P(rp); ctx.wash(opts.roof); ctx.save(); P(rp); ctx.clip(); const g = ctx.createLinearGradient(x - w * .6, 0, x + w * .6, 0); g.addColorStop(0, 'rgba(255,245,220,.2)'); g.addColorStop(1, 'rgba(20,16,20,.4)'); ctx.fillStyle = g; ctx.fillRect(x - w, y - h - w * 1.4, w * 2, w * 1.5); P(() => { for (let k = -3; k <= 3; k++) { ctx.moveTo(x, y - h - w * 1.3); ctx.lineTo(x + k * w * .17, y - h + 2); } }); pen(.22, .4); ctx.restore(); P(rp); pen(.45, .85);
      if (w > 8) { P(() => { ctx.moveTo(x, y - h - w * 1.3); ctx.lineTo(x, y - h - w * 1.3 - 6); ctx.lineTo(x + 5, y - h - w * 1.3 - 4.5); ctx.lineTo(x, y - h - w * 1.3 - 3); }); ctx.wash('#f2eee2'); pen(.3, .7); }
    }
  }
  function wallW(x0, x1, y, h, fill) {
    const f = fill || '#d4cbb4';
    P(() => ctx.rect(x0, y - 1, x1 - x0, 3)); ctx.soft('rgba(30,24,16,.3)', 1.2);
    P(() => ctx.rect(x0, y - h, x1 - x0, h)); ctx.wash(f); ctx.save(); P(() => ctx.rect(x0, y - h, x1 - x0, h)); ctx.clip();
    shadeRect(x0, y - h, x1, y, 'rgba(255,252,240,.2)', 'rgba(60,50,36,.3)');
    stoneBlocks(x0, y - h, x1, y, Math.max(2, h / 6), .3);
    for (let k = 0; k < (x1 - x0) / 14; k++) { const sx = x0 + R() * (x1 - x0); P(() => ctx.rect(sx, y - h, 1.6 + R() * 2, h * (.4 + R() * .6))); ctx.soft('rgba(70,70,50,.14)', 1.5); }
    ctx.restore(); P(() => ctx.rect(x0, y - h, x1 - x0, h)); pen(.45, .85);
    for (let xx = x0; xx < x1 - 3; xx += 6) { P(() => ctx.rect(xx, y - h - 3, 3.5, 3)); ctx.wash(f); P(() => ctx.rect(xx + 2.2, y - h - 3, 1.3, 3)); ctx.wash('rgba(40,34,30,.3)'); P(() => ctx.rect(xx, y - h - 3, 3.5, 3)); pen(.25, .7); }
  }
  function smokeW(x, y, h, col) { for (let i = 0; i < 10; i++) { const t = i / 9, yy = y - t * h, xx = x + Math.sin(i * .9) * 6 + t * h * .25, r = 3 + t * h * .22; P(() => ctx.arc(xx, yy, r, 0, Math.PI * 2)); ctx.soft(col || 'rgba(60,48,40,.3)', 2 + t * 4); } }
  function smialW(x, y, s) {
    const hill = () => { ctx.moveTo(x - s * 4.4, y + 1); ctx.bezierCurveTo(x - s * 2.6, y - s * 3.2, x + s * 2.4, y - s * 3.4, x + s * 4.4, y + 1); ctx.closePath(); };
    P(hill); ctx.wash('#9fae6e'); ctx.save(); P(hill); ctx.clip(); shadeRect(x - s * 4.4, y - s * 3, x + s * 4.4, y, 'rgba(255,250,220,.2)', 'rgba(40,60,20,.25)'); P(() => ctx.ellipse(x + s * 2.5, y - s * 1.2, s * 2.4, s * 2, 0, 0, Math.PI * 2)); ctx.soft('rgba(40,56,30,.25)', 3); ctx.restore();
    P(() => { ctx.moveTo(x - s * 3.4, y - s * 1.1); ctx.bezierCurveTo(x - s * 2, y - s * 2.7, x + s * 2, y - s * 2.85, x + s * 3.4, y - s * 1.1); }); pen(.4, .6);
    for (let i = 0; i < 16; i++) tufts(x - s * 3.5 + R() * s * 7, y - s * (1.4 + R() * 1.1), s * .3, .4);
    const ring = () => { ctx.moveTo(x - s * 1.25, y); ctx.lineTo(x - s * 1.25, y - s * .2); ctx.arc(x, y - s * .2, s * 1.25, Math.PI, 0); ctx.lineTo(x + s * 1.25, y); ctx.closePath(); };
    P(ring); ctx.wash('#8a7458'); stoneBlocks(x - s * 1.25, y - s * 1.45, x + s * 1.25, y, s * .3, .3);
    const door = () => { ctx.moveTo(x - s * .92, y); ctx.lineTo(x - s * .92, y - s * .2); ctx.arc(x, y - s * .2, s * .92, Math.PI, 0); ctx.lineTo(x + s * .92, y); ctx.closePath(); };
    P(door); ctx.wash('#3f6b42'); ctx.save(); P(door); ctx.clip(); P(() => { for (let k = -3; k <= 3; k++) { ctx.moveTo(x + k * s * .26, y); ctx.lineTo(x + k * s * .26, y - s * 1.2); } }); pen(.25, .45); P(() => ctx.rect(x + s * .1, y - s * 1.2, s, s * 1.2)); ctx.wash('rgba(20,30,20,.3)'); ctx.restore(); P(door); pen(.5, .85); P(ring); pen(.45, .85);
    glow(x, y - s * .45, s * .35, 'rgba(255,220,120,.7)'); P(() => ctx.arc(x, y - s * .45, s * .1, 0, Math.PI * 2)); ctx.wash('#d8b04a'); pen(.2, .7);
    for (const dx of [-2.2, 2.2]) { P(() => ctx.arc(x + dx * s, y - s * .75, s * .42, 0, Math.PI * 2)); ctx.wash('#7a6450'); P(() => ctx.arc(x + dx * s, y - s * .75, s * .32, 0, Math.PI * 2)); ctx.wash('#e8d49a'); P(() => { ctx.moveTo(x + dx * s - s * .32, y - s * .75); ctx.lineTo(x + dx * s + s * .32, y - s * .75); ctx.moveTo(x + dx * s, y - s * 1.07); ctx.lineTo(x + dx * s, y - s * .43); ctx.arc(x + dx * s, y - s * .75, s * .32, Math.PI / 2, Math.PI * 2.5); }); pen(.35, .8); }
    P(() => { ctx.moveTo(x - s * .5, y + .5); ctx.quadraticCurveTo(x - s * .9, y + s * .7, x - s * 1.7, y + s * 1.3); ctx.lineTo(x - s * .7, y + s * 1.3); ctx.quadraticCurveTo(x - s * .1, y + s * .7, x + s * .5, y + .5); ctx.closePath(); }); ctx.globalAlpha = .7; ctx.wash('#a89870'); ctx.globalAlpha = 1;
    const flc = ['#b8433a', '#e2b62f', '#d98cb3', '#f4eee0', '#8a5ab0', '#e07a3a'];
    for (let i = 0; i < 40; i++) { const fx = x - s * 3.6 + R() * s * 7.2; if (Math.abs(fx - x) < s * 1.3) continue; const fy = y - R() * s * .4; P(() => ctx.arc(fx, fy, s * (.07 + R() * .07), 0, Math.PI * 2)); ctx.wash(flc[i % flc.length]); }
    P(() => { for (let i = 0; i < 18; i++) { const fx = x - s * 3.6 + R() * s * 7.2; if (Math.abs(fx - x) < s * 1.3) continue; ctx.moveTo(fx, y + .5); ctx.lineTo(fx + (R() - .5), y - s * .35); } }); pen(.25, .5);
    P(() => { ctx.moveTo(x + s * 1.5, y + .5); ctx.lineTo(x + s * 3.8, y + .5); for (let k = 0; k < 6; k++) { const px = x + s * 1.6 + k * s * .42; ctx.moveTo(px, y + .5); ctx.lineTo(px, y - s * .45); } ctx.moveTo(x + s * 1.5, y - s * .3); ctx.lineTo(x + s * 3.8, y - s * .32); }); pen(.35, .7);
  }
  function figureW(x, y, s, col) {
    const c = col && col !== INK ? col : '#4a4036';
    P(() => ctx.ellipse(x + s * .3, y, s * .9, s * .18, 0, 0, Math.PI * 2)); ctx.soft('rgba(30,24,16,.35)', 1);
    const fp = () => { ctx.moveTo(x - s * .75, y); ctx.quadraticCurveTo(x - s * .6, y - s * 1.4, x - s * .42, y - s * 2.3); ctx.quadraticCurveTo(x - s * .45, y - s * 3.05, x, y - s * 3.1); ctx.quadraticCurveTo(x + s * .45, y - s * 3.05, x + s * .42, y - s * 2.3); ctx.quadraticCurveTo(x + s * .6, y - s * 1.4, x + s * .75, y); ctx.closePath(); };
    P(fp); ctx.wash(c); ctx.save(); P(fp); ctx.clip(); P(() => ctx.rect(x + s * .05, y - s * 3.2, s, s * 3.3)); ctx.wash('rgba(20,14,10,.35)'); ctx.restore(); P(fp); pen(.35, .85);
    P(() => ctx.ellipse(x + s * .12, y - s * 2.55, s * .18, s * .22, 0, 0, Math.PI * 2)); ctx.wash('rgba(30,20,14,.6)');
  }
  function statueW(x, y, s, dir) {
    const st = '#b4ad9c', sh = 'rgba(40,40,52,.35)';
    const ped = () => ctx.rect(x - s * 1.4, y - s * 1.2, s * 2.8, s * 1.2);
    P(ped); ctx.wash(st); P(() => ctx.rect(x + s * .2 * -dir, y - s * 1.2, s * 1.2, s * 1.2)); ctx.wash(sh); stoneBlocks(x - s * 1.4, y - s * 1.2, x + s * 1.4, y, s * .4, .35); P(ped); pen(.45, .85);
    const body = () => { ctx.moveTo(x - s * .95, y - s * 1.2); ctx.quadraticCurveTo(x - s * .8, y - s * 3.4, x - s * .62, y - s * 5.1); ctx.lineTo(x + s * .62, y - s * 5.1); ctx.quadraticCurveTo(x + s * .8, y - s * 3.4, x + s * .95, y - s * 1.2); ctx.closePath(); };
    P(body); ctx.wash(st); ctx.save(); P(body); ctx.clip(); P(() => ctx.rect(dir > 0 ? x - s * 1.2 : x + s * .1, y - s * 5.2, s * 1.1, s * 4.2)); ctx.wash(sh); P(() => { for (let k = 0; k < 7; k++) { const fx = x - s * .7 + k * s * .23; ctx.moveTo(fx, y - s * 1.2); ctx.quadraticCurveTo(fx + s * .05, y - s * 3, fx + (k - 3) * s * .02, y - s * 4.6); } }); pen(.3, .55); for (let k = 0; k < 5; k++) { P(() => ctx.rect(x - s * .8 + R() * s * 1.6, y - s * 5, s * .08, s * (1.5 + R() * 2))); ctx.soft('rgba(70,80,60,.2)', 1.5); } ctx.restore(); P(body); pen(.5, .9);
    P(() => { ctx.moveTo(x - s * .62, y - s * 5.1); ctx.quadraticCurveTo(x, y - s * 5.4, x + s * .62, y - s * 5.1); }); pen(.4, .7);
    const head = () => { ctx.moveTo(x - s * .42, y - s * 5.15); ctx.lineTo(x - s * .46, y - s * 5.9); ctx.quadraticCurveTo(x, y - s * 6.5, x + s * .46, y - s * 5.9); ctx.lineTo(x + s * .42, y - s * 5.15); ctx.closePath(); };
    P(head); ctx.wash(st); P(() => ctx.rect(dir > 0 ? x - s * .5 : x, y - s * 6.4, s * .5, s * 1.3)); ctx.soft(sh, 1); P(head); pen(.45, .85);
    P(() => { ctx.moveTo(x - s * .5, y - s * 6); for (let k = 0; k < 5; k++) { ctx.lineTo(x - s * .5 + (k + .5) * s * .2, y - s * (6.55 + (k % 2 ? 0 : .2))); ctx.lineTo(x - s * .5 + (k + 1) * s * .2, y - s * 6.25); } }); ctx.wash(st); pen(.35, .8);
    P(() => { ctx.moveTo(x - s * .3, y - s * 5.65); ctx.lineTo(x + s * .3, y - s * 5.65); ctx.moveTo(x, y - s * 5.65); ctx.lineTo(x, y - s * 5.3); }); pen(.4, .8);
    const arm = () => { ctx.moveTo(x + dir * s * .5, y - s * 4.7); ctx.quadraticCurveTo(x + dir * s * 1.1, y - s * 5.2, x + dir * s * 1.5, y - s * 6.5); ctx.lineTo(x + dir * s * 1.85, y - s * 6.35); ctx.quadraticCurveTo(x + dir * s * 1.4, y - s * 5, x + dir * s * .7, y - s * 4.2); ctx.closePath(); };
    P(arm); ctx.wash(st); P(arm); pen(.45, .85);
    P(() => { ctx.moveTo(x + dir * s * 1.45, y - s * 6.5); ctx.lineTo(x + dir * s * 1.4, y - s * 7.1); ctx.lineTo(x + dir * s * 1.65, y - s * 7.2); ctx.lineTo(x + dir * s * 1.9, y - s * 7.05); ctx.lineTo(x + dir * s * 1.85, y - s * 6.35); ctx.closePath(); }); ctx.wash(st); pen(.4, .85);
    P(() => { ctx.moveTo(x - dir * s * .75, y - s * 1.2); ctx.lineTo(x - dir * s * .9, y - s * 6.8); }); brush('#a49e90', s * .18); pen(.4, .8);
    P(() => { ctx.moveTo(x - dir * s * .9, y - s * 6.8); ctx.quadraticCurveTo(x - dir * s * 1.6, y - s * 6.9, x - dir * s * 1.5, y - s * 6.1); ctx.quadraticCurveTo(x - dir * s * 1.2, y - s * 6.4, x - dir * s * .88, y - s * 6.3); ctx.closePath(); }); ctx.wash('#a49e90'); pen(.4, .8);
    for (let k = 0; k < 6; k++) { const cx = x + (R() - .5) * s * 1.6, cy = y - s * (1.5 + R() * 3.5); P(() => { ctx.moveTo(cx, cy); ctx.lineTo(cx + (R() - .5) * s * .4, cy + s * (.2 + R() * .4)); }); pen(.25, .5); }
  }
  function doorDwarfW(x, y, w, h, light) {
    const r = w / 2;
    for (let k = 0; k < 3; k++) { P(() => ctx.rect(x - r - 10 + k * 2, y + k * 2 - 4, (r + 10 - k * 2) * 2, 2.4)); ctx.wash('#b4ac9c'); pen(.3, .6); }
    const frame = () => { ctx.moveTo(x - r - 7, y); ctx.lineTo(x - r - 7, y - h + r); ctx.arc(x, y - h + r, r + 7, Math.PI, 0); ctx.lineTo(x + r + 7, y); ctx.closePath(); };
    P(frame); ctx.wash('#a8a090'); ctx.save(); P(frame); ctx.clip(); P(() => ctx.rect(x + r * .2, y - h - 10, r + 10, h + 10)); ctx.wash('rgba(40,38,48,.3)'); ctx.restore();
    P(() => { for (let k = 0; k <= 10; k++) { const a = Math.PI + k / 10 * Math.PI; ctx.moveTo(x + Math.cos(a) * r, y - h + r + Math.sin(a) * r); ctx.lineTo(x + Math.cos(a) * (r + 7), y - h + r + Math.sin(a) * (r + 7)); } }); pen(.3, .7);
    for (const sx of [-1, 1]) { const px = x + sx * (r + 3.5); P(() => ctx.rect(px - 3.5, y - h + r, 7, h - r)); ctx.wash('#b8b0a0'); P(() => ctx.rect(px + (sx > 0 ? 0 : -3.5), y - h + r, 3.5, h - r)); ctx.wash('rgba(40,38,48,.25)'); P(() => { ctx.rect(px - 3.5, y - h + r, 7, h - r); ctx.rect(px - 4.5, y - h + r - 2, 9, 2.5); ctx.rect(px - 4.5, y - 3, 9, 3); }); pen(.35, .75); }
    P(frame); pen(.55, .9);
    const hole = () => { ctx.moveTo(x - r, y); ctx.lineTo(x - r, y - h + r); ctx.arc(x, y - h + r, r, Math.PI, 0); ctx.lineTo(x + r, y); ctx.closePath(); };
    P(hole); ctx.wash(light ? '#2c2a30' : '#1a1614'); ctx.save(); P(hole); ctx.clip(); P(() => ctx.ellipse(x, y, r * 1.2, h * .5, 0, 0, Math.PI * 2)); ctx.soft('rgba(0,0,0,.5)', 4); ctx.restore(); P(hole); pen(.5, .9);
    P(() => { for (let k = 0; k < 5; k++) { const a = Math.PI * (1.15 + k * .17); ctx.moveTo(x + Math.cos(a) * (r + 2) - 1, y - h + r + Math.sin(a) * (r + 2)); ctx.lineTo(x + Math.cos(a) * (r + 2) + 1, y - h + r + Math.sin(a) * (r + 2) - 2); ctx.lineTo(x + Math.cos(a) * (r + 2) + 1, y - h + r + Math.sin(a) * (r + 2) + 1); } }); pen(.25, .7);
    if (light) {
      const c = 'rgba(225,235,255,.85)';
      P(() => { ctx.moveTo(x, y - h * .12); ctx.lineTo(x, y - h * .62); for (let k = 0; k < 4; k++) { const yy = y - h * (.3 + k * .09); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x - r * .4, yy - 4, x - r * .6, yy - 8); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + r * .4, yy - 4, x + r * .6, yy - 8); } ctx.moveTo(x - r * .8, y - h * .1); ctx.lineTo(x - r * .8, y - h + r * 1.2); ctx.moveTo(x + r * .8, y - h * .1); ctx.lineTo(x + r * .8, y - h + r * 1.2); ctx.moveTo(x - r * .8, y - h + r * 1.2); ctx.arc(x, y - h + r * 1.2, r * .8, Math.PI, 0); }); brush(c, .9); glow(x, y - h * .5, r, 'rgba(200,215,255,.18)');
      for (let k = 0; k < 7; k++) { const a = Math.PI * (1.1 + k * .13), sx = x + Math.cos(a) * r * .55, sy = y - h + r * 1.2 + Math.sin(a) * r * .55; glow(sx, sy, 3, 'rgba(230,240,255,.9)'); }
      glow(x, y - h * .7, 4, 'rgba(240,245,255,.95)');
    }
  }
  function beaconW(x, y, lit) {
    const hp = () => { ctx.moveTo(x - 80, y + 2); ctx.bezierCurveTo(x - 40, y - 56, x + 30, y - 64, x + 80, y + 2); ctx.closePath(); };
    P(hp); ctx.wash('#a49c80'); ctx.save(); P(hp); ctx.clip(); shadeRect(x - 80, y - 60, x + 80, y, 'rgba(255,250,230,.15)', 'rgba(40,40,30,.35)', true); ctx.restore(); P(hp); pen(.5, .8);
    for (let i = 0; i < 10; i++) tufts(x - 60 + R() * 120, y - 10 - R() * 30, 3, .45);
    P(() => { for (let k = 0; k < 7; k++) { const yy = y - 36 - k * 1.6; ctx.moveTo(x - 11 + k, yy); ctx.lineTo(x + 11 - k, yy - 1); } }); brush('#6a4a2e', 1.6); pen(.35, .8);
    P(() => ctx.rect(x - 13, y - 36, 26, 4)); ctx.wash('#9a9080'); pen(.35, .8);
    if (lit) {
      glow(x, y - 58, 60, 'rgba(255,140,40,.45)'); glow(x, y - 52, 22, 'rgba(255,200,90,.7)');
      for (const [c, sc] of [['rgba(200,60,20,.8)', 1], ['rgba(240,130,40,.85)', .75], ['rgba(255,220,120,.9)', .45]]) { P(() => { ctx.moveTo(x - 12 * sc, y - 46); ctx.quadraticCurveTo(x - 16 * sc, y - 64 * sc - 14, x - 2, y - 92 * sc); ctx.quadraticCurveTo(x + 2, y - 70 * sc, x + 7 * sc, y - 78 * sc); ctx.quadraticCurveTo(x + 14 * sc, y - 60 * sc, x + 12 * sc, y - 46); ctx.closePath(); }); ctx.soft(c, 1); }
      smokeW(x + 4, y - 90, 70, 'rgba(70,60,56,.3)');
    }
  }
  function riverW(pts, w, col) {
    P(() => smooth(pts)); brush('rgba(90,100,90,.55)', w + 2.4); brush(col || '#a9bcc0', w); brush('rgba(255,255,255,.4)', Math.max(.6, w * .25), .4);
    P(() => smooth(pts.map(([a, b]) => [a - w * .5, b]))); pen(.3, .5);
  }
  function waterfallW(x0, x1, y0, y1, tint) {
    const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#8ea4aa'); g.addColorStop(.12, tint || '#c4d4d6'); g.addColorStop(.7, '#e6ecea'); g.addColorStop(1, '#f6f6f2');
    P(() => ctx.rect(x0, y0, x1 - x0, y1 - y0)); ctx.fillStyle = g; ctx.fill();
    const wd = x1 - x0, n = Math.max(3, wd / 2.6);
    P(() => { for (let i = 0; i < n * .6; i++) { const x = x0 + R() * wd, ya = y0 + R() * (y1 - y0) * .3; ctx.moveTo(x, ya); ctx.bezierCurveTo(x + .4, ya + (y1 - ya) * .3, x - .4, ya + (y1 - ya) * .7, x + (R() - .5) * 2, ya + (y1 - ya) * (.4 + R() * .5)); } }); brush('rgba(60,84,96,.3)', .7);
    P(() => { for (let i = 0; i < n; i++) { const x = x0 + R() * wd, ya = y0 + R() * (y1 - y0) * .5; ctx.moveTo(x, ya); ctx.bezierCurveTo(x + .5, ya + (y1 - ya) * .3, x - .5, ya + (y1 - ya) * .7, x + (R() - .5) * 2, y1); } }); brush('rgba(255,255,255,.8)', .9);
    P(() => ctx.rect(x0, y0 - .5, wd, 2)); ctx.wash('rgba(250,252,250,.85)'); P(() => { ctx.moveTo(x0, y0); ctx.lineTo(x1, y0); }); pen(.35, .6);
    P(() => { for (let x = x0 + 4; x < x1; x += 9) { ctx.moveTo(x, y0 + 2); ctx.lineTo(x + .5, y0 + (y1 - y0) * (.3 + R() * .4)); } }); pen(.2, .3);
    for (let k = 0; k < 6 + wd / 12; k++) { P(() => ctx.ellipse(lerp(x0, x1, R()), y1 - 2 - R() * 4, Math.max(4, wd * .25), 4 + R() * 4, 0, 0, Math.PI * 2)); ctx.soft('rgba(255,255,255,.7)', 3); }
    mist(y1 - 4, 8 + wd * .05, .45);
  }
  function stonesW(list, col) {
    for (const [x, y, s] of list) {
      const sp = () => { ctx.moveTo(x - s, y); ctx.lineTo(x - s * .85, y - s * 2.6); ctx.quadraticCurveTo(x - s * .4, y - s * 3.5, x + s * .3, y - s * 3.3); ctx.lineTo(x + s * .85, y - s * 2.8); ctx.lineTo(x + s, y); ctx.closePath(); };
      P(() => ctx.ellipse(x + s * .6, y, s * 1.6, s * .3, 0, 0, Math.PI * 2)); ctx.soft('rgba(30,24,16,.35)', 1);
      P(sp); ctx.wash(col || '#bab2a0'); ctx.save(); P(sp); ctx.clip(); P(() => ctx.rect(x + s * .1, y - s * 4, s, s * 4)); ctx.wash('rgba(40,40,52,.32)'); for (let k = 0; k < 3; k++) { P(() => ctx.ellipse(x + (R() - .5) * s, y - R() * s * 3, s * .3, s * .2, 0, 0, Math.PI * 2)); ctx.soft('rgba(120,140,70,.35)', .8); } ctx.restore(); P(sp); pen(.45, .85);
      P(() => { for (let k = 0; k < 3; k++) { const cx = x + (R() - .5) * s, cy = y - s * (.6 + R() * 2); ctx.moveTo(cx, cy); ctx.lineTo(cx + (R() - .5) * s * .5, cy + s * .5); } }); pen(.25, .55);
    }
  }
  function moundW(x, y, w, h, col) {
    const mp = () => { ctx.moveTo(x - w, y); ctx.bezierCurveTo(x - w * .5, y - h * 1.5, x + w * .5, y - h * 1.5, x + w, y); ctx.closePath(); };
    P(mp); ctx.wash(col || '#a9b07a'); ctx.save(); P(mp); ctx.clip(); shadeRect(x - w, y - h * 1.5, x + w, y, 'rgba(255,250,230,.2)', 'rgba(40,50,25,.35)', true); ctx.restore(); P(mp); pen(.45, .75);
    for (let k = 0; k < 8; k++) tufts(x - w * .7 + R() * w * 1.4, y - R() * h * .8, Math.max(2, w * .06), .45);
  }
  // la Torre Oscura conserva su silueta, con más detalle encima
  const darkTower0 = darkTower;
  function darkTowerW(x, y, s, eye) {
    darkTower0(x, y, s, eye);
    P(() => { for (let k = -2; k <= 2; k++) { ctx.moveTo(x + k * s * .5, y); ctx.lineTo(x + k * s * .35, y - s * 11); } for (let k = 1; k < 10; k++) { ctx.moveTo(x - s * (1.6 - k * .06), y - k * s * 1.1); ctx.lineTo(x + s * (1.6 - k * .06), y - k * s * 1.1); } }); pen(.25, .35);
    for (let k = 0; k < 12; k++) { const wx = x + (R() - .5) * s * 2, wy = y - s * (1 + R() * 9); glow(wx, wy, 2, 'rgba(255,120,40,.8)'); }
    P(() => ctx.ellipse(x, y, s * 4, s * .8, 0, 0, Math.PI * 2)); ctx.soft('rgba(20,10,6,.45)', 3);
  }
  sky = skyW; sun = sunW; ground = groundW; hills = hillsW; mountain = mountainW; range = rangeW; tree = treeW; forest = forestW; sea = seaW; ship = shipW;
  house = houseW; towerB = towerW; wall = wallW; smoke = smokeW; smialScene = smialW; figure = figureW; statue = statueW; doorDwarf = doorDwarfW; beacon = beaconW;
  river = riverW; waterfall = waterfallW; stones = stonesW; mound = moundW; darkTower = darkTowerW;

  // ================= escenas de lugares: composición por planos =================
  // Cada lugar se compone con fondo, plano medio, tema y primer plano. La luz viene de la izquierda.
  const STONE = { gondor: ['#e2ded2', '#5a606c'], north: ['#bdb6a6', '#6a5a4a'], elf: ['#ebe5d6', '#6f86a0'], rohan: ['#b49470', '#c9a24a'], dark: ['#4a403a', '#2a2422'], dwarf: ['#b0a898', '#5a524a'], shire: ['#d8ccae', '#8a6a3a'], bree: ['#c8bca0', '#7a5a3a'], numenor: ['#e8e4da', '#3f5a7a'], lake: ['#9a7a58', '#6a4a30'] };
  function glaze(col) { P(() => ctx.rect(0, 0, W, H)); ctx.L.save(); ctx.L.globalCompositeOperation = 'source-atop'; ctx.L.fillStyle = col; ctx.L.fill(); ctx.L.restore(); }
  function reflect(wy, fn, a) { ctx.save(); P(() => ctx.rect(0, wy, W, H)); ctx.clip(); ctx.translate(0, wy * 2); ctx.scale(1, -1); const ga = ctx.globalAlpha; ctx.globalAlpha = a ?? .45; PA = .25; fn(); PA = 1; ctx.globalAlpha = ga; ctx.restore(); P(() => { for (let i = 0; i < 40; i++) { const yy = wy + 2 + Math.pow(R(), 1.4) * (H - wy), xx = R() * W, l = 6 + R() * 26; ctx.moveTo(xx, yy); ctx.lineTo(xx + l, yy); } }); brush('rgba(240,244,240,.55)', .7); }
  function water(y0, col, y1) {
    const c = col || '#9fb4b8', y2 = y1 ?? H + 2;
    const g = ctx.createLinearGradient(0, y0, 0, y2); g.addColorStop(0, '#dde3dc'); g.addColorStop(.3, c); g.addColorStop(1, darker(c, .8)); ctx.fillStyle = g; ctx.fillRect(0, y0, W, y2 - y0);
    for (let i = 0; i < 50; i++) { const f = Math.pow(R(), 1.3), yy = y0 + 2 + f * (y2 - y0), len = 8 + f * 40, xx = R() * W; P(() => { ctx.moveTo(xx, yy); ctx.lineTo(xx + len, yy + (R() - .5)); }); brush(R() < .35 ? 'rgba(255,255,250,.45)' : 'rgba(50,74,86,.18)', .5 + f * 2); }
    P(() => ctx.rect(0, y0 - .5, W, 1.2)); ctx.wash('rgba(250,250,244,.7)');
  }
  // relieve rocoso con caras verticales
  function crag(x, base, w, h, o = {}) {
    const top = base - h, pts = [[x - w, base]];
    const n = 7; for (let i = 1; i < n; i++) { const t = i / n; pts.push([x - w + t * 2 * w + (R() - .5) * w * .12, top + h * (.1 + .5 * Math.pow(Math.abs(t - (o.peak ?? .5)) * 2, 1.6)) + (R() - .5) * h * .12]); }
    pts.push([x + w, base]);
    const sil = []; for (let i = 0; i < pts.length - 1; i++) { const f = fracLine(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], .25, 3); sil.push(...(i ? f.slice(1) : f)); }
    const body = () => { poly(sil); ctx.closePath(); };
    const col = o.col || '#a8a090';
    P(body); ctx.wash(col); ctx.save(); P(body); ctx.clip();
    shadeRect(x - w, top, x + w, base, 'rgba(255,250,235,.15)', 'rgba(30,26,24,.35)');
    for (let i = 0; i < Math.round(w / 5); i++) { const fx = x - w + R() * 2 * w, fy = top + R() * h * .6, fh = h * (.2 + R() * .5); P(() => { ctx.moveTo(fx, fy); ctx.lineTo(fx + 1 + R() * 2, fy + fh); ctx.lineTo(fx + 4 + R() * 6, fy + fh); ctx.lineTo(fx + 3 + R() * 4, fy); ctx.closePath(); }); ctx.wash(R() < .5 ? 'rgba(30,28,34,.3)' : 'rgba(255,250,235,.18)'); }
    P(() => { for (let i = 0; i < Math.round(w / 2.2); i++) { const fx = x - w + R() * 2 * w, fy = top + R() * h; ctx.moveTo(fx, fy); ctx.lineTo(fx + (R() - .5) * 2, fy + 3 + R() * h * .25); } }); pen(.3, .5);
    P(() => { for (let i = 0; i < Math.round(h / 8); i++) { const yy = top + R() * h, xx = x - w + R() * 2 * w; ctx.moveTo(xx, yy); ctx.lineTo(xx + 5 + R() * 12, yy + (R() - .5) * 2); } }); pen(.3, .45);
    if (o.moss) for (let i = 0; i < 12; i++) { P(() => ctx.ellipse(x - w + R() * 2 * w, top + R() * h, 4 + R() * 6, 1.5 + R() * 2, 0, 0, Math.PI * 2)); ctx.soft('rgba(110,130,70,.4)', 1); }
    ctx.restore(); pline(sil, .55, .9, .05);
    return sil;
  }
  function path(pts, w0, w1, col) {
    const L = pts.length, l = [], r = [];
    for (let i = 0; i < L; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(L - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ww = lerp(w0, w1, i / (L - 1)) / 2; l.push([pts[i][0] - dy / d * ww, pts[i][1] + dx / d * ww]); r.push([pts[i][0] + dy / d * ww, pts[i][1] - dx / d * ww]); }
    P(() => { smooth(l); for (let i = L - 1; i >= 0; i--) ctx.lineTo(r[i][0], r[i][1]); ctx.closePath(); }); ctx.wash(col || '#d6caa8');
    P(() => smooth(l)); pen(.3, .5); P(() => smooth(r)); pen(.3, .4);
  }
  // marco de primer plano
  function framing(kind, side) {
    const sides = side === 'both' ? [-1, 1] : [side === 'r' ? 1 : -1];
    for (const sd of sides) {
      const x0 = sd < 0 ? 0 : W;
      if (kind === 'rocks' || kind === 'darkrocks') {
        const dk = kind === 'darkrocks';
        const pts = [[x0, H + 4], [x0, 150 + R() * 20], [x0 - sd * (20 + R() * 15), 160 + R() * 10], [x0 - sd * (45 + R() * 20), 178 + R() * 8], [x0 - sd * (80 + R() * 20), H + 4]];
        P(() => { smooth(pts); ctx.closePath(); }); ctx.wash(dk ? '#2e2824' : '#8a8274'); ctx.save(); P(() => { smooth(pts); ctx.closePath(); }); ctx.clip(); shadeRect(x0 - sd * 100, 140, x0, H, 'rgba(255,250,235,.12)', 'rgba(20,16,12,.4)', true); P(() => { for (let i = 0; i < 16; i++) { const xx = x0 - sd * R() * 70, yy = 160 + R() * 40; ctx.moveTo(xx, yy); ctx.lineTo(xx - sd * (4 + R() * 10), yy + (R() - .3) * 6); } }); pen(.35, .6); ctx.restore(); P(() => smooth(pts)); pen(.6, .9);
        if (!dk) for (let i = 0; i < 6; i++) tufts(x0 - sd * (10 + R() * 60), 168 + R() * 20, 5 + R() * 4, .6);
      } else if (kind === 'reeds') {
        P(() => { for (let i = 0; i < 40; i++) { const xx = x0 - sd * R() * 60, h = 20 + R() * 40; ctx.moveTo(xx, H + 2); ctx.quadraticCurveTo(xx - sd * 2, H - h * .5, xx - sd * (2 + R() * 6), H - h); } }); brush('rgba(110,120,70,.7)', 1.2); pen(.3, .55);
        for (let i = 0; i < 6; i++) { const xx = x0 - sd * R() * 50, yy = H - 30 - R() * 30; P(() => ctx.ellipse(xx, yy, 1.4, 4, 0, 0, Math.PI * 2)); ctx.wash('#6a4a2a'); }
      } else if (kind === 'dead') {
        treeW(x0 - sd * 22, H + 4, 26, 'dead'); P(() => ctx.rect(x0 - (sd < 0 ? 0 : 60), 180, 60, 24)); ctx.soft('rgba(30,24,20,.5)', 4);
      } else {
        // árbol grande cortado por el borde
        const k = kind === 'mallorn' ? 'mallorn' : kind === 'pine' ? 'pine' : kind === 'gold' ? 'gold' : 'round';
        if (k === 'pine') { treeW(x0 - sd * 26, H + 6, 34, 'pine'); }
        else frameTree(sd, k);
      }
    }
  }
  // torre cuadrada en perspectiva
  function towerSq(x, y, w, h, o = {}) {
    const st = o.stone || STONE.north, d = w * .38, f = st[0];
    P(() => ctx.ellipse(x + w * .4, y + 1, w * .9, 2.4, 0, 0, Math.PI * 2)); ctx.soft('rgba(30,24,16,.35)', 1.2);
    const side = () => { ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2 + d, y - d * .4); ctx.lineTo(x + w / 2 + d, y - h - d * .4); ctx.lineTo(x + w / 2, y - h); ctx.closePath(); };
    const front = () => ctx.rect(x - w / 2, y - h, w, h);
    P(side); ctx.wash(f); P(side); ctx.wash('rgba(40,36,40,.36)'); P(side); pen(.45, .85);
    P(front); ctx.wash(f); ctx.save(); P(front); ctx.clip(); shadeRect(x - w / 2, y - h, x + w / 2, y, 'rgba(255,252,240,.25)', 'rgba(60,50,40,.22)'); if (h > 20) stoneBlocks(x - w / 2, y - h, x + w / 2, y, Math.max(2, w / 7), .26); for (let k = 0; k < 3; k++) { P(() => ctx.rect(x - w / 2 + R() * w, y - h, 1.4, h * (.3 + R() * .5))); ctx.soft('rgba(70,70,50,.14)', 1.4); } ctx.restore(); P(front); pen(.5, .9);
    const nw = Math.max(1, Math.floor(h / 18));
    for (let k = 0; k < nw; k++) { const wy = y - h + 8 + k * 18, ww = Math.max(1.6, w * .14); P(() => { ctx.moveTo(x - ww / 2, wy + ww * 2.4); ctx.lineTo(x - ww / 2, wy + ww / 2); ctx.arc(x, wy + ww / 2, ww / 2, Math.PI, 0); ctx.lineTo(x + ww / 2, wy + ww * 2.4); ctx.closePath(); }); ctx.wash(o.lit && k === 0 ? '#e8c070' : '#2c2826'); pen(.25, .6); }
    if (o.roof) {
      const rp = () => { ctx.moveTo(x - w / 2 - 1.5, y - h); ctx.lineTo(x + d * .5, y - h - w * (o.roofH || 1.1)); ctx.lineTo(x + w / 2 + d + 1, y - h - d * .4); ctx.lineTo(x + w / 2 + 1, y - h + .5); ctx.closePath(); };
      P(rp); ctx.wash(o.roof); P(() => { ctx.moveTo(x + d * .5, y - h - w * (o.roofH || 1.1)); ctx.lineTo(x + w / 2 + d + 1, y - h - d * .4); ctx.lineTo(x + w / 2 + 1, y - h + .5); ctx.closePath(); }); ctx.wash('rgba(20,16,20,.35)'); P(rp); pen(.45, .85);
    } else {
      const n = Math.max(3, Math.round(w / 4)); P(() => { ctx.moveTo(x - w / 2, y - h); ctx.lineTo(x + w / 2, y - h); ctx.lineTo(x + w / 2 + d, y - h - d * .4); }); pen(.4, .8);
      for (let k = 0; k < n; k += 2) { const mx = x - w / 2 + k * w / n; P(() => ctx.rect(mx, y - h - 3.4, w / n, 3.4)); ctx.wash(f); pen(.3, .8); }
      for (let k = 0; k < 3; k++) { const mx = x + w / 2 + k * d / 3; P(() => { ctx.moveTo(mx, y - h - k * d * .4 / 3); ctx.lineTo(mx, y - h - 3.4 - k * d * .4 / 3); ctx.lineTo(mx + d / 6, y - h - 3.4 - (k + .5) * d * .4 / 3); ctx.lineTo(mx + d / 6, y - h - (k + .5) * d * .4 / 3); ctx.closePath(); }); ctx.wash('rgba(80,74,70,.6)'); pen(.25, .7); }
    }
    if (o.banner) { const bx = x + d * .3, by = y - h - (o.roof ? w * (o.roofH || 1.1) : 4); P(() => { ctx.moveTo(bx, by); ctx.lineTo(bx, by - 12); }); pen(.4, .9); P(() => { ctx.moveTo(bx, by - 12); ctx.quadraticCurveTo(bx + 6, by - 13, bx + 11, by - 10); ctx.quadraticCurveTo(bx + 6, by - 9, bx, by - 8); ctx.closePath(); }); ctx.wash(o.banner); pen(.25, .7); }
  }
  // muralla que sigue el terreno
  function wallPath(pts, h, st, o = {}) {
    const f = (st || STONE.north)[0];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], face = () => { ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x1, y1 - h); ctx.lineTo(x0, y0 - h); ctx.closePath(); };
      P(face); ctx.wash(f); ctx.save(); P(face); ctx.clip(); shadeRect(Math.min(x0, x1), Math.min(y0, y1) - h, Math.max(x0, x1), Math.max(y0, y1), 'rgba(255,252,240,.2)', 'rgba(50,44,36,.3)'); if (x1 < x0 || y1 < y0 - 4) { P(face); ctx.wash('rgba(40,36,40,.2)'); } P(() => { for (let k = 1; k < h / 3; k++) { ctx.moveTo(x0, y0 - k * 3); ctx.lineTo(x1, y1 - k * 3); } }); pen(.22, .3); ctx.restore(); P(face); pen(.4, .85);
      const len = Math.hypot(x1 - x0, y1 - y0), n = Math.floor(len / 5);
      for (let k = 0; k < n; k += 2) { const t = k / n, t2 = (k + 1) / n, ax = lerp(x0, x1, t), ay = lerp(y0, y1, t) - h, bx = lerp(x0, x1, t2), by = lerp(y0, y1, t2) - h; P(() => { ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(bx, by - 2.6); ctx.lineTo(ax, ay - 2.6); ctx.closePath(); }); ctx.wash(f); pen(.25, .7); }
    }
    if (o.towers) for (const i of o.towers) { const [tx, ty] = pts[i]; towerW(tx, ty + 1, h * .7, h * 1.8, { fill: f, roof: o.troof }); }
  }
  // grupo de casas sobre el terreno
  function cluster(cx, w, rows, o) {
    const gy = o.gy || ((x) => 170), st = o.stone || STONE.north, list = [];
    for (let r = 0; r < rows; r++) { const n = Math.round(w / (o.size || 16) * (1 - r * .12)); for (let i = 0; i < n; i++) { if (R() < (o.gaps ?? .22)) continue; const x = cx - w / 2 + (i + .5) * w / n + (R() - .5) * w / n * .7; list.push([x, r + (R() - .5) * .5]); } }
    list.sort((a, b) => b[1] - a[1] || a[0] - b[0]);
    const tp = o.trees ?? .3, tk = o.treeKind || 'round';
    for (const [x, r] of list) { const s = (o.size || 16) * 1.15 * (1 - r * .1) * (.8 + R() * .4), y = gy(x) - r * (o.rowH || 9); if (o.skip && o.skip(x, y)) continue; PA = 1 - r * .12; if (R() < tp) treeW(x + (R() - .5) * s * 1.4, y - 2 - R() * 3, s * (.35 + R() * .2), tk); houseW(x, y, s, s * (.55 + R() * .25), (o.roofs || [st[1]])[Math.floor(R() * (o.roofs || [st[1]]).length)], { wall: st[0], timber: o.timber, lit: o.lit && R() < .3, chimney: o.chimney }); PA = 1; }
  }
  function castle(x, y, s, o = {}) {
    const st = o.stone || STONE.north, f = st[0];
    wallPath([[x - 48 * s, y - 16 * s], [x + 48 * s, y - 18 * s]], 12 * s, st);
    towerSq(x + (o.keepX || 0) * s, y - 14 * s, 24 * s, 62 * s, { stone: st, roof: o.keepRoof, banner: o.banner, lit: o.lit });
    for (const sx of [-1, 1]) towerW(x + sx * 48 * s, y - 15 * s, 12 * s, 38 * s, { fill: f, roof: o.troof });
    wallPath([[x - 56 * s, y], [x - 14 * s, y - 1 * s]], 18 * s, st); wallPath([[x + 14 * s, y - 1 * s], [x + 56 * s, y]], 18 * s, st);
    // puerta
    const gw = 28 * s, gp = () => { ctx.moveTo(x - gw / 2, y); ctx.lineTo(x - gw / 2, y - 26 * s); ctx.lineTo(x + gw / 2, y - 26 * s); ctx.lineTo(x + gw / 2, y); ctx.closePath(); };
    P(gp); ctx.wash(f); ctx.save(); P(gp); ctx.clip(); stoneBlocks(x - gw / 2, y - 26 * s, x + gw / 2, y, 2.5 * s, .3); ctx.restore(); P(gp); pen(.5, .9);
    P(() => { ctx.moveTo(x - 6 * s, y); ctx.lineTo(x - 6 * s, y - 10 * s); ctx.arc(x, y - 10 * s, 6 * s, Math.PI, 0); ctx.lineTo(x + 6 * s, y); ctx.closePath(); }); ctx.wash('#2a2420'); P(() => { for (let k = -2; k <= 2; k++) { ctx.moveTo(x + k * 2.4 * s, y); ctx.lineTo(x + k * 2.4 * s, y - 14 * s); } for (let k = 1; k < 4; k++) { ctx.moveTo(x - 6 * s, y - k * 3.4 * s); ctx.lineTo(x + 6 * s, y - k * 3.4 * s); } }); pen(.3, .75);
    for (let k = 0; k < 6; k += 2) { P(() => ctx.rect(x - gw / 2 + k * gw / 6, y - 29 * s, gw / 6, 3 * s)); ctx.wash(f); pen(.3, .8); }
    for (const sx of [-1, 1]) towerW(x + sx * 56 * s, y + 1, 15 * s, 34 * s, { fill: f, roof: o.troof });
  }
  // fondo común: cielo, cordillera lejana y terreno
  function stage(o) {
    const hz = o.hz ?? 128;
    skyW(o.sky || 'day', hz);
    if (o.sun) sunW(o.sun[0], o.sun[1], o.sun[2] || 7, o.sunCol);
    if (o.far) rangeW(hz + 2, o.farN || 7, o.farH ? o.farH[0] : 25, o.farH ? o.farH[1] : 60, { snow: o.far === 'snow', dark: o.far === 'dark', fill: o.far === 'dark' ? '#4a3e38' : o.farFill });
    if (o.sea) { water(hz, o.seaCol); }
    else if (o.mid === 'hills') vale(hz + 2, { tone: toneFor(o), T: o.ground ? { near: darker(o.ground, .78), mid: o.ground } : null });
    else groundW(hz, o.ground);
    return hz;
  }

  function baradTower(x, base, h) {
    const tiers = 6, th = h / tiers;
    smokeW(x + 10, base - h * .4, 90, 'rgba(26,20,18,.4)');
    for (let i = 0; i < tiers; i++) {
      const y0 = base - i * th, y1 = y0 - th, w0 = 30 * (1 - i * .13), w1 = w0 * .86;
      const sh = () => { ctx.moveTo(x - w0, y0); ctx.lineTo(x - w0 - 5, y0 + 2); ctx.lineTo(x - w0 + 1, y0 - th * .4); ctx.lineTo(x - w1, y1); for (let k = 0; k <= 8; k++) { const xx = lerp(x - w1, x + w1, k / 8); ctx.lineTo(xx, y1 - (k % 2 ? 4 : 0) - (k === 4 ? 6 : 0)); } ctx.lineTo(x + w1, y1); ctx.lineTo(x + w0 - 1, y0 - th * .4); ctx.lineTo(x + w0 + 5, y0 + 2); ctx.lineTo(x + w0, y0); ctx.closePath(); };
      P(sh); ctx.wash('#231e1c'); ctx.save(); P(sh); ctx.clip();
      shadeRect(x - w0, y1, x + w0, y0, 'rgba(255,120,60,.12)', 'rgba(255,150,70,.32)', true);
      P(() => { for (let k = -3; k <= 3; k++) { ctx.moveTo(x + k * w0 / 4, y0); ctx.lineTo(x + k * w1 / 4, y1); } }); brush('rgba(0,0,0,.45)', 1.2); P(() => { for (let k = -3; k <= 3; k++) { ctx.moveTo(x + k * w0 / 4 + 1, y0); ctx.lineTo(x + k * w1 / 4 + 1, y1); } }); brush('rgba(255,130,70,.18)', .5);
      ctx.restore(); P(sh); pen(.45, .9);
      for (let k = 0; k < 3 + i % 2; k++) { const wx = x - w1 * .7 + R() * w1 * 1.4, wy = y1 + th * (.3 + R() * .5); glow(wx, wy, 3, 'rgba(255,130,40,.8)'); P(() => ctx.rect(wx - .6, wy - 1.2, 1.2, 2.4)); ctx.wash('#ffb050'); }
    }
    const ty = base - h - 4;
    for (const sd of [-1, 1]) { P(() => { ctx.moveTo(x + sd * 4, ty + 6); ctx.quadraticCurveTo(x + sd * 14, ty - 6, x + sd * 9, ty - 26); ctx.quadraticCurveTo(x + sd * 8, ty - 8, x + sd * 1, ty + 2); ctx.closePath(); }); ctx.wash('#1c1816'); pen(.45, .9); }
    glow(x, ty - 12, 46, 'rgba(255,110,30,.4)'); glow(x, ty - 12, 14, 'rgba(255,200,80,.9)');
    P(() => ctx.ellipse(x, ty - 12, 7, 4.5, 0, 0, Math.PI * 2)); ctx.wash('#ffcf60'); P(() => ctx.ellipse(x, ty - 12, 4.5, 3, 0, 0, Math.PI * 2)); ctx.wash('#ff7a20'); P(() => ctx.ellipse(x, ty - 12, .9, 3.6, 0, 0, Math.PI * 2)); ctx.wash('#120806');
  }
  function elfHall(x, y, s, o = {}) {
    const st = o.stone || STONE.elf, f = st[0], w = 60 * s, h = 22 * s, d = 18 * s;
    P(() => ctx.ellipse(x + d, y + 1, w * .7, 3, 0, 0, Math.PI * 2)); ctx.soft('rgba(30,24,16,.3)', 1.5);
    const side = () => { ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2 + d, y - d * .45); ctx.lineTo(x + w / 2 + d, y - h - d * .45); ctx.lineTo(x + w / 2, y - h); ctx.closePath(); };
    P(side); ctx.wash(f); P(side); ctx.wash('rgba(50,50,70,.3)'); P(side); pen(.4, .8);
    P(() => ctx.rect(x - w / 2, y - h, w, h)); ctx.wash(f); ctx.save(); P(() => ctx.rect(x - w / 2, y - h, w, h)); ctx.clip(); shadeRect(x - w / 2, y - h, x + w / 2, y, 'rgba(255,255,250,.3)', 'rgba(70,70,80,.2)'); ctx.restore();
    const n = 6;
    for (let i = 0; i < n; i++) { const wx = x - w / 2 + (i + .5) * w / n, ww = w / n * .42; P(() => { ctx.moveTo(wx - ww / 2, y - 2 * s); ctx.lineTo(wx - ww / 2, y - h + ww); ctx.quadraticCurveTo(wx, y - h - ww * .3, wx + ww / 2, y - h + ww); ctx.lineTo(wx + ww / 2, y - 2 * s); ctx.closePath(); }); ctx.wash(o.lit ? '#d8b870' : '#4a5260'); pen(.3, .7); }
    P(() => { for (let i = 0; i <= n; i++) { const cx = x - w / 2 + i * w / n; ctx.moveTo(cx, y); ctx.lineTo(cx, y - h); } }); pen(.35, .7);
    P(() => ctx.rect(x - w / 2, y - h, w, h)); pen(.5, .9);
    const roof = () => { ctx.moveTo(x - w / 2 - 6 * s, y - h + 2 * s); ctx.quadraticCurveTo(x - w * .3, y - h - 4 * s, x - w * .1, y - h - 14 * s); ctx.lineTo(x + w * .1 + d, y - h - 14 * s - d * .45); ctx.quadraticCurveTo(x + w * .3 + d, y - h - 4 * s - d * .45, x + w / 2 + d + 6 * s, y - h + 2 * s - d * .45); ctx.lineTo(x + w / 2 + 6 * s, y - h + 2 * s); ctx.closePath(); };
    P(roof); ctx.wash(st[1]); ctx.save(); P(roof); ctx.clip(); shadeRect(x - w, y - h - 20 * s, x + w, y - h, 'rgba(255,255,255,.2)', 'rgba(20,24,40,.3)'); P(() => { for (let i = 0; i < 14; i++) { const t = i / 13; ctx.moveTo(lerp(x - w / 2 - 6 * s, x + w / 2 + 6 * s, t), y - h + 2 * s); ctx.lineTo(lerp(x - w * .1, x + w * .1 + d, t), y - h - 14 * s - t * d * .45); } }); pen(.22, .4); ctx.restore(); P(roof); pen(.5, .9);
  }
  function gondorTiers(cx, base, o = {}) {
    const st = STONE.gondor;
    const arc = (i) => { const rx = 128 - i * 15, ry = 10 - i * .8, cy = base - i * 16.5, pts = []; for (let k = 0; k <= 14; k++) { const a = k / 14 * Math.PI; pts.push([cx - Math.cos(a) * rx, cy + Math.sin(a) * ry - (k === 0 || k === 14 ? 0 : 0)]); } return pts; };
    for (let i = 6; i >= 0; i--) {
      const pts = arc(i), up = arc(i + 1);
      if (i < 6) { const xs = pts.slice(1, -1); for (let k = 0; k < xs.length; k++) { if (R() < .2) continue; const [hx, hy] = xs[k], s = 10 - i * .6; if (Math.abs(hx - cx - 12) < 12 && i < 5) continue; PA = .75 + i * .02; houseW(hx + (R() - .5) * 4, hy - 13, s, s * .7, R() < .3 ? '#7a6a5a' : st[1], { wall: st[0], chimney: false, lit: R() < .15 }); PA = 1; } }
      wallPath(pts, 13 - i * .6, st, i === 0 ? { towers: [0, 4, 10, 14], troof: st[1] } : {});
    }
    // la proa de roca que divide la ciudad
    const prow = () => { ctx.moveTo(cx + 4, base - 108); ctx.lineTo(cx + 22, base - 108); ctx.lineTo(cx + 30, base - 34); ctx.lineTo(cx + 14, base - 10); ctx.lineTo(cx + 2, base - 32); ctx.closePath(); };
    P(prow); ctx.wash('#cfc8b8'); P(() => { ctx.moveTo(cx + 13, base - 108); ctx.lineTo(cx + 22, base - 108); ctx.lineTo(cx + 30, base - 34); ctx.lineTo(cx + 14, base - 10); ctx.closePath(); }); ctx.wash('rgba(50,50,70,.32)');
    P(() => { for (let k = 0; k < 14; k++) { const t = R(), yy = lerp(base - 106, base - 20, t); ctx.moveTo(cx + 6 + t * 6, yy); ctx.lineTo(cx + 12 + t * 6, yy + 4); } }); pen(.3, .5); P(prow); pen(.55, .9);
    // ciudadela y Torre Blanca
    const ty = base - 6 * 16.5 - 12;
    towerW(cx + 12, ty, 9, 78, { fill: '#f6f3ea', cren: false });
    P(() => { ctx.moveTo(cx + 8, ty - 78); ctx.lineTo(cx + 12, ty - 92); ctx.lineTo(cx + 16, ty - 78); ctx.closePath(); }); ctx.wash('#f6f3ea'); pen(.4, .9);
    P(() => { ctx.moveTo(cx + 12, ty - 92); ctx.lineTo(cx + 12, ty - 102); }); pen(.35, .9); P(() => { ctx.moveTo(cx + 12, ty - 102); ctx.quadraticCurveTo(cx + 20, ty - 104, cx + 26, ty - 100); ctx.quadraticCurveTo(cx + 19, ty - 98, cx + 12, ty - 97); ctx.closePath(); }); ctx.wash('#f2f0ea'); pen(.25, .7);
    glow(cx + 12, ty - 60, 40, 'rgba(255,250,230,.35)');
  }
  Object.assign(SPECIAL, {
    minastirith(p, t) {
      skyW('dusk', 150); sunW(40, 60, 6, 'rgba(255,230,180,.6)');
      rangeW(150, 6, 40, 80, { snow: 1, x0: 200, x1: W + 40 });
      mountainW(200, 158, 250, 128, { fill: '#6e6a64' });
      mist(150, 10, .35);
      groundW(168, '#b8b48a');
      gondorTiers(160, 168);
      P(() => { ctx.moveTo(-10, 192); ctx.quadraticCurveTo(160, 182, W + 10, 194); ctx.lineTo(W + 10, 197); ctx.quadraticCurveTo(160, 186, -10, 196); ctx.closePath(); }); ctx.wash('#cfc8b4'); pen(.35, .6);
      path([[160, 172], [150, 182], [128, 194], [100, H + 4]], 6, 14, '#d8ccaa');
      framing('rocks', 'l');
      glaze('rgba(255,215,160,.08)');
    },
    erebor(p, t) {
      const smaug = t >= TA(2770) && t < TA(2941, 11);
      skyW(smaug ? 'dark' : 'dusk', 160);
      if (!smaug) sunW(310, 70, 6);
      mountainW(180, 162, 175, 145, { lone: 1, fill: smaug ? '#6a5a50' : '#a8a092' });
      mountainW(70, 170, 70, 60, {}); mountainW(300, 172, 80, 58, {});
      mist(160, 12, .5);
      groundW(170, smaug ? '#8a7a60' : '#b4ac80');
      crag(180, 168, 30, 30, { col: '#9a9284' });
      doorDwarfW(180, 166, 22, 36, !smaug);
      path([[180, 166], [190, 176], [170, 186], [196, H + 4]], 4, 16, '#9fb4b8');
      if (smaug) { smokeW(220, 40, 60, 'rgba(40,30,26,.35)'); glow(180, 150, 40, 'rgba(255,120,40,.4)'); }
      else { cluster(285, 60, 2, { stone: STONE.lake, roofs: ['#6a4a30', '#8a5a3a'], gy: (x) => 182 - (x - 255) * .1, size: 12, timber: 1, lit: 1 }); }
      framing('rocks', 'l');
      glaze(smaug ? 'rgba(160,60,30,.1)' : 'rgba(255,210,150,.07)');
    },
    imladris() {
      skyW('dusk', 110); sunW(60, 50, 5);
      rangeW(112, 6, 35, 65, { snow: 1 });
      vale(113, { tone: 'green', fields: false, layers: 3, groves: 5, grass: false });
      forestW(146, 22, 5, 'round', 60, 300);
      crag(30, 205, 100, 120, { col: '#8a8678', moss: 1, peak: .2 }); forestW(118, 7, 6, 'pine', 0, 90);
      crag(335, 205, 100, 132, { col: '#8a8678', moss: 1, peak: .8 }); forestW(112, 6, 6, 'pine', 280, W);
      waterfallW(282, 287, 92, 168); waterfallW(300, 303, 110, 172);
      mist(150, 14, .55);
      forestW(170, 6, 7, 'gold', 100, 140); elfHall(180, 166, .9, { lit: 1 }); towerW(232, 160, 9, 46, { fill: STONE.elf[0], roof: STONE.elf[1] });
      forestW(178, 7, 8, 'round', 200, 290);
      water(184, '#9fb8bc'); P(() => ctx.rect(150, 182, 70, 3)); ctx.wash('#d8d0bc'); pen(.4, .8); P(() => { ctx.moveTo(150, 184); ctx.quadraticCurveTo(185, 172, 220, 184); }); pen(.5, .8);
      framing('round', 'l');
      glaze('rgba(255,220,160,.07)');
    },
    bagend() {
      skyW('day', 120);
      hillsW(124, 4, 14, '#a9b874'); groundW(132, '#a9b874');
      treeW(300, 132, 16, 'round');
      smialW(170, 182, 22);
      for (let i = 0; i < 10; i++) tufts(R() * W, 188 + R() * 10, 6, .6);
      framing('round', 'r');
      glaze('rgba(255,236,170,.06)');
    },
    hobbiton() {
      skyW('day', 112);
      vale(112, { tone: 'shire', layers: 3, grass: false });
      const hill = () => { ctx.moveTo(30, 170); ctx.bezierCurveTo(90, 90, 210, 90, 290, 168); ctx.closePath(); };
      P(hill); ctx.wash('#a3b46e'); ctx.save(); P(hill); ctx.clip(); shadeRect(30, 90, 290, 170, 'rgba(255,250,220,.2)', 'rgba(40,60,20,.3)', true); ctx.restore(); P(() => { ctx.moveTo(30, 170); ctx.bezierCurveTo(90, 90, 210, 90, 290, 168); }); pen(.45, .7);
      treeW(196, 108, 9, 'round');
      smialW(150, 118, 6); smialW(100, 148, 7); smialW(214, 146, 7);
      groundW(166, '#a9b874');
      water(176, '#9fb4b0', 190);
      houseW(300, 178, 26, 16, '#8a6a3a', { wall: '#c8b898', timber: 1 }); P(() => ctx.arc(318, 170, 10, 0, Math.PI * 2)); ctx.wash('rgba(120,96,70,.3)'); P(() => { for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; ctx.moveTo(318, 170); ctx.lineTo(318 + Math.cos(a) * 10, 170 + Math.sin(a) * 10); } ctx.moveTo(328, 170); ctx.arc(318, 170, 10, 0, Math.PI * 2); }); pen(.4, .8);
      path([[0, 196], [90, 186], [180, 190], [W, 186]], 6, 6, '#d6caa4');
      framing('round', 'l');
      glaze('rgba(255,236,170,.06)');
    },
    bree() {
      skyW('dusk', 120);
      hillsW(126, 3, 30, '#8e9868');
      const hill = () => { ctx.moveTo(0, 175); ctx.bezierCurveTo(60, 100, 200, 96, 300, 150); ctx.lineTo(W, 175); ctx.closePath(); };
      P(hill); ctx.wash('#93a06a'); ctx.save(); P(hill); ctx.clip(); shadeRect(0, 96, W, 175, 'rgba(255,250,220,.2)', 'rgba(40,50,20,.3)', true); ctx.restore();
      cluster(150, 220, 3, { stone: STONE.bree, roofs: ['#6a5a40', '#7a5a3a', '#5a5048'], gy: (x) => 170 - Math.max(0, 80 - Math.abs(x - 130) * .5) * .5, size: 15, lit: 1, rowH: 12 });
      houseW(206, 178, 46, 30, '#5a4a3a', { wall: '#c8bca0', lit: 1, timber: 1 }); P(() => { ctx.moveTo(234, 156); ctx.lineTo(248, 156); ctx.moveTo(244, 156); ctx.lineTo(244, 160); }); pen(.5, .9); P(() => ctx.rect(240, 160, 10, 8)); ctx.wash('#e8dcc0'); pen(.35, .8); P(() => { ctx.moveTo(242, 166); ctx.quadraticCurveTo(245, 161, 248, 166); }); pen(.35, .7);
      groundW(182, '#9aa070');
      P(() => { ctx.moveTo(-10, 188); ctx.quadraticCurveTo(120, 176, 300, 186); ctx.lineTo(300, 192); ctx.quadraticCurveTo(120, 182, -10, 196); ctx.closePath(); }); ctx.wash('#4e6040'); P(() => { for (let i = 0; i < 40; i++) { const xx = R() * 300, yy = 182 + R() * 10; ctx.moveTo(xx + 2, yy); ctx.arc(xx, yy, 2, 0, Math.PI * 2); } }); pen(.25, .5);
      towerSq(312, 192, 10, 18, { stone: STONE.bree, roof: '#5a4a3a', roofH: .8 }); towerSq(342, 194, 10, 18, { stone: STONE.bree, roof: '#5a4a3a', roofH: .8 });
      path([[327, 196], [300, H + 4]], 10, 18, '#c9bc98');
      glaze('rgba(200,170,140,.08)');
    },
    mithlond() {
      skyW('dusk', 120); sunW(250, 112, 9, 'rgba(255,220,160,.7)');
      P(() => { ctx.moveTo(180, 116); ctx.lineTo(320, 116); ctx.lineTo(250, 200); ctx.closePath(); }); ctx.soft('rgba(255,236,190,.35)', 6);
      water(120, '#a9b8bc');
      rangeW(122, 4, 20, 46, { x0: -30, x1: 150 }); rangeW(122, 3, 16, 30, { x0: 300, x1: W + 40 });
      reflect(122, () => { shipW(250, 132, 6, true); });
      shipW(250, 132, 6, true);
      const quay = () => { ctx.moveTo(-10, 150); ctx.lineTo(150, 156); ctx.lineTo(170, 168); ctx.lineTo(160, H + 6); ctx.lineTo(-10, H + 6); ctx.closePath(); };
      P(quay); ctx.wash('#d4ceba'); ctx.save(); P(quay); ctx.clip(); stoneBlocks(-10, 150, 170, H, 4, .3); ctx.restore(); P(quay); pen(.5, .9);
      towerW(46, 156, 14, 92, { fill: '#efebe0', roof: STONE.elf[1] }); towerW(98, 160, 10, 60, { fill: '#efebe0', roof: STONE.elf[1] });
      elfHall(40, 186, .7); shipW(150, 176, 7, true);
      figureW(120, 172, 4, '#8a8a92'); figureW(128, 173, 4, '#6a7a6a'); figureW(112, 173, 3.6, '#7a6a5a');
      glaze('rgba(255,210,170,.08)');
    },
    hornburg() {
      skyW('night', 110);
      crag(10, 205, 120, 190, { col: '#7a7670', peak: .7 }); crag(355, 205, 110, 180, { col: '#7a7670', peak: .3 });
      groundW(176, '#6a7258');
      wallPath([[120, 172], [300, 168]], 18, STONE.north);
      crag(110, 186, 50, 50, { col: '#8a8478' });
      castle(108, 140, .6, { stone: STONE.north, banner: '#2e6a3a' });
      for (let i = 0; i < 12; i++) { const tx = 130 + i * 14, ty = 152 - i * .2; glow(tx, ty, 6, 'rgba(255,170,60,.7)'); }
      for (let i = 0; i < 10; i++) glow(120 + R() * 200, 186 + R() * 12, 3, 'rgba(255,150,60,.6)');
      P(() => { for (let i = 0; i < 90; i++) { const x = R() * W, y = R() * 160; ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 10); } }); brush('rgba(200,210,230,.25)', .5);
      glaze('rgba(60,70,110,.12)');
    },
    baraddur() {
      skyW('dark', 160); glow(260, 60, 140, 'rgba(255,90,30,.25)');
      mountainW(80, 165, 70, 60, { dark: 1 }); mountainW(300, 165, 80, 70, { dark: 1 });
      const px = mountainW(330, 150, 50, 70, { dark: 1, fill: '#3a2e2a' }); glow(px, 84, 30, 'rgba(255,110,30,.6)'); smokeW(px, 70, 60, 'rgba(30,22,20,.4)');
      groundW(165, '#3e342e');
      crag(180, 186, 70, 50, { col: '#2e2826' });
      baradTower(180, 160, 112);
      smokeW(240, 100, 90, 'rgba(30,24,22,.35)');
      framing('darkrocks', 'l');
      glaze('rgba(150,50,20,.1)');
    },
    baraddur2() { SPECIAL.baraddur(); },
    annuminas() {
      skyW('day', 120);
      hillsW(124, 4, 18, '#9aa874');
      water(146, '#9fb4bc');
      const hill = () => { ctx.moveTo(60, 148); ctx.bezierCurveTo(110, 88, 220, 84, 300, 148); ctx.closePath(); };
      const draw = () => { P(hill); ctx.wash('#a4ac80'); cluster(180, 150, 3, { stone: STONE.numenor, roofs: ['#4a5a7a', '#5a6070', '#6a5a50'], gy: (x) => 146 - Math.max(0, 1 - Math.abs(x - 180) / 120) * 40, size: 13, rowH: 10 }); towerW(180, 104, 12, 60, { fill: '#ece8dc', roof: '#3f5a7a' }); wallPath([[90, 146], [180, 150], [272, 146]], 8, STONE.numenor, { towers: [0, 2], troof: '#3f5a7a' }); };
      draw(); reflect(148, draw, .35);
      framing('reeds', 'r');
      glaze('rgba(230,236,255,.06)');
    },
    amonsul() {
      skyW('dusk', 140); sunW(316, 118, 8, 'rgba(255,210,150,.6)');
      rangeW(142, 6, 8, 18, {});
      vale(140, { tone: 'moor', layers: 3, fields: false, groves: 2 });
      // colina ancha, cima aplanada; hombro largo a la izquierda
      const top = 76, sil = []; for (let x = -6; x <= 366; x += 4) { const t = (x - 196) / 175; sil.push([x, top + 128 * Math.pow(Math.abs(t), 1.9) * (t < 0 ? .85 : 1.05) + (R() - .5) * 1.5]); }
      const hill = () => { poly(sil); ctx.lineTo(366, H + 6); ctx.lineTo(-6, H + 6); ctx.closePath(); };
      P(hill); ctx.wash('#8a8a62'); ctx.save(); P(hill); ctx.clip();
      shadeRect(0, top, W, H, 'rgba(255,226,180,.3)', 'rgba(30,30,24,.42)', true);
      for (let k = 0; k < 22; k++) { P(() => ctx.ellipse(R() * W, top + 20 + R() * 110, 14 + R() * 26, 3 + R() * 5, (R() - .5) * .3, 0, Math.PI * 2)); ctx.globalAlpha = .4; ctx.soft(['rgba(140,110,70,.6)', 'rgba(90,100,60,.6)', 'rgba(180,160,120,.5)', 'rgba(60,60,44,.5)'][k % 4], 3); ctx.globalAlpha = 1; }
      // estratos de roca a ras de la ladera
      for (let k = 0; k < 7; k++) { const x0 = 100 + R() * 180, y0 = top + 14 + R() * 70, l = 14 + R() * 30; P(() => { ctx.moveTo(x0, y0); ctx.lineTo(x0 + l, y0 + l * .12); ctx.lineTo(x0 + l - 2, y0 + 3); ctx.lineTo(x0 + 2, y0 + 2.5); ctx.closePath(); }); ctx.wash('#a8a294'); P(() => ctx.rect(x0 + 1, y0 + 2, l - 2, 2)); ctx.wash('rgba(40,36,30,.4)'); P(() => { ctx.moveTo(x0, y0); ctx.lineTo(x0 + l, y0 + l * .12); }); pen(.35, .7); }
      for (let i = 0; i < 50; i++) { const f = R(); tufts(R() * W, top + 20 + f * 120, 2 + f * 6, .4); }
      ctx.restore(); pline(sil, .6, .85, .06);
      // corona: muros rotos de la torre contra el cielo
      const ring = []; for (let k = 0; k <= 9; k++) { const t = k / 9; ring.push([166 + t * 70, top + 3 - Math.sin(t * Math.PI) * 3]); }
      RUIN = true; wallPath(ring, 14, STONE.north); RUIN = false;
      for (const [sx, sh, sw] of [[172, 26, 9], [204, 36, 12], [230, 20, 8]]) ruinBlock(sx, top + 4, sw, sh, '#b6ae9c');
      stonesW([[152, top + 14, 3], [248, top + 8, 3.5], [190, top + 10, 2.2]], '#b0a898');
      // sendero en zigzag
      P(() => { ctx.moveTo(118, 200); ctx.quadraticCurveTo(140, 180, 120, 160); ctx.quadraticCurveTo(110, 146, 140, 132); ctx.quadraticCurveTo(170, 118, 150, 104); ctx.quadraticCurveTo(140, 94, 168, 84); }); brush('rgba(214,200,160,.7)', 2.2); pen(.25, .5);
      // viajeros en el camino al pie
      figureW(286, 194, 5.5, '#3e3a34'); figureW(298, 196, 4.6, '#4e463a');
      glaze('rgba(255,200,150,.1)');
    },
    argonath() {
      skyW('day', 100);
      rangeW(100, 4, 20, 40, {});
      water(150, '#9fb0b4');
      crag(20, 160, 70, 120, { col: '#8a8476' }); crag(340, 160, 70, 124, { col: '#8a8476' });
      statueW(100, 150, 14, 1); statueW(262, 150, 14, -1);
      reflect(150, () => { statueW(100, 150, 14, 1); statueW(262, 150, 14, -1); }, .3);
      waterfallW(170, 192, 142, 150, '#d8e0e0');
      for (const [bx, by, bs] of [[150, 180, 4], [210, 190, 3.5]]) { P(() => { ctx.moveTo(bx - bs * 3, by); ctx.quadraticCurveTo(bx, by + bs, bx + bs * 3, by - bs * .3); ctx.quadraticCurveTo(bx, by - bs * .4, bx - bs * 3, by); ctx.closePath(); }); ctx.wash('#6a5a44'); pen(.4, .8); figureW(bx, by - 1, bs * .7, '#5a6050'); }
      glaze('rgba(220,230,240,.06)');
    },
    edoras() {
      skyW('day', 124);
      rangeW(126, 7, 40, 85, { snow: 1 });
      groundW(150, '#b4b080');
      const hill = () => { ctx.moveTo(70, 182); ctx.bezierCurveTo(120, 110, 230, 104, 300, 180); ctx.closePath(); };
      P(hill); ctx.wash('#a8ac74'); ctx.save(); P(hill); ctx.clip(); shadeRect(70, 104, 300, 182, 'rgba(255,250,220,.25)', 'rgba(50,60,20,.3)', true); ctx.restore(); P(() => { ctx.moveTo(70, 182); ctx.bezierCurveTo(120, 110, 230, 104, 300, 180); }); pen(.5, .8);
      cluster(180, 170, 3, { stone: STONE.rohan, roofs: ['#c9a24a', '#b89040', '#a07a3a'], gy: (x) => 178 - Math.max(0, 1 - Math.abs(x - 184) / 110) * 46, size: 11, rowH: 9, timber: 1 });
      houseW(184, 128, 46, 16, '#d8b040', { wall: '#a88a64', timber: 1, chimney: false }); glow(184, 112, 26, 'rgba(255,220,120,.35)');
      P(() => { for (let x = 74; x < 296; x += 3.2) { const y = 182 - Math.sin((x - 70) / 230 * Math.PI) * 4; ctx.moveTo(x, y); ctx.lineTo(x, y - 7); } }); brush('rgba(110,80,50,.8)', 1.1); pen(.25, .6);
      P(() => { ctx.moveTo(200, 120); ctx.lineTo(200, 100); }); pen(.4, .9); P(() => { ctx.moveTo(200, 100); ctx.quadraticCurveTo(208, 99, 214, 103); ctx.quadraticCurveTo(207, 105, 200, 106); ctx.closePath(); }); ctx.wash('#3e7a3e'); pen(.25, .7);
      for (let i = 0; i < 30; i++) tufts(R() * W, 186 + R() * 14, 7, .6);
      glaze('rgba(255,230,160,.07)');
    },
  });

  function toneFor(o) { return o.tone || (o.sky === 'dark' ? 'dark' : o.sky === 'night' ? 'night' : o.sky === 'gold' ? 'gold' : 'green'); }
  // ---------- ruinas: los edificios se dibujan rotos cuando el lugar está en ruinas ----------
  let RUIN = false;
  function jagTop(x0, x1, yTop, h) { const pts = []; for (let k = 0; k <= 6; k++) pts.push([lerp(x0, x1, k / 6), yTop + h * (R() * .6)]); return pts; }
  function ruinBlock(x, y, w, h, f) {
    const top = jagTop(x - w / 2, x + w / 2, y - h, h), sh = () => { ctx.moveTo(x - w / 2, y); poly(top); ctx.lineTo(x + w / 2, y); ctx.closePath(); };
    P(sh); ctx.wash(f); ctx.save(); P(sh); ctx.clip(); shadeRect(x - w / 2, y - h, x + w / 2, y, 'rgba(255,250,235,.15)', 'rgba(40,36,30,.35)'); stoneBlocks(x - w / 2, y - h, x + w / 2, y, Math.max(2, w / 7), .3); if (w > 8) { P(() => ctx.rect(x - w * .15, y - h * .7, w * .3, h * .45)); ctx.wash('rgba(30,26,24,.7)'); } ctx.restore(); P(sh); pen(.45, .85);
    for (let k = 0; k < 4; k++) { P(() => ctx.ellipse(x - w / 2 + R() * w, y - R() * h * .8, 2 + R() * 3, 1.5 + R() * 2, 0, 0, Math.PI * 2)); ctx.soft('rgba(90,110,60,.5)', .6); }
    for (let k = 0; k < 4; k++) { const rx = x - w * .7 + R() * w * 1.4; P(() => ctx.ellipse(rx, y, 1.5 + R() * 2, 1 + R(), 0, Math.PI, 0)); ctx.wash(f); pen(.25, .6); }
  }
  {
    const h0 = houseW, t0 = towerW, s0 = towerSq, w0 = wallPath;
    houseW = function (x, y, w, h, roof, opts = {}) { if (!RUIN) return h0(x, y, w, h, roof, opts); ruinBlock(x, y, w, h * (.6 + R() * .5), opts.wall || '#c8bca4'); };
    towerW = function (x, y, w, h, opts = {}) { if (!RUIN) return t0(x, y, w, h, opts); ruinBlock(x, y, w, h * (.35 + R() * .35), opts.fill || '#cfc6b0'); };
    towerSq = function (x, y, w, h, o = {}) { if (!RUIN) return s0(x, y, w, h, o); ruinBlock(x, y, w, h * (.35 + R() * .3), (o.stone || STONE.north)[0]); };
    wallPath = function (pts, h, st, o = {}) { if (!RUIN) return w0(pts, h, st, o); for (let i = 0; i < pts.length - 1; i++) { if (R() < .3) continue; const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; ruinBlock((x0 + x1) / 2, (y0 + y1) / 2, Math.abs(x1 - x0) + 2, h * (.5 + R() * .6), (st || STONE.north)[0]); } };
  }
  // ---------- texturas del terreno ----------
  function slopeTex(shape, x0, y0, x1, y1, o = {}) {
    ctx.save(); P(shape); ctx.clip();
    shadeRect(x0, y0, x1, y1, 'rgba(255,248,225,.22)', 'rgba(36,44,24,.32)', true);
    for (let k = 0; k < 12; k++) { P(() => ctx.ellipse(lerp(x0, x1, R()), lerp(y0, y1, R()), 10 + R() * 26, 3 + R() * 7, (R() - .5) * .5, 0, Math.PI * 2)); ctx.globalAlpha = .35; ctx.soft(o.patch ? o.patch[k % o.patch.length] : ['rgba(90,104,60,.6)', 'rgba(160,140,90,.5)', 'rgba(120,100,70,.4)', 'rgba(230,226,190,.5)'][k % 4], 3); ctx.globalAlpha = 1; }
    for (let k = 0; k < (o.tufts ?? 26); k++) { const f = R(); tufts(lerp(x0, x1, R()), lerp(y0, y1, .2 + f * .8), 2 + f * 3, .4); }
    if (o.rocks) for (let k = 0; k < o.rocks; k++) { const rx = lerp(x0, x1, R()), ry = lerp(y0, y1, .3 + R() * .6), r = 2 + R() * 4; P(() => ctx.ellipse(rx, ry, r * 1.5, r, 0, Math.PI, 0)); ctx.wash('#a49c8c'); P(() => ctx.ellipse(rx + r * .4, ry, r, r * .6, 0, Math.PI, 0)); ctx.wash('rgba(40,36,40,.3)'); P(() => ctx.ellipse(rx, ry, r * 1.5, r, 0, Math.PI, 0)); pen(.3, .7); }
    ctx.restore();
  }
  function hillShape(hx, hw, hh, by) { return () => { ctx.moveTo(hx - hw * 1.25, by + 4); for (let k = 0; k <= 24; k++) { const t = -1.25 + k / 24 * 2.5, x = hx + t * hw; ctx.lineTo(x, by - hh * Math.max(0, 1 - t * t * .64) * (1 + Math.sin(k * 1.7) * .02)); } ctx.lineTo(hx + hw * 1.25, by + 4); ctx.closePath(); }; }
  const hillY = (hx, hw, hh, by) => (x) => { const t = (x - hx) / hw; return by - hh * Math.max(0, 1 - t * t * .64); };
  function drawHill(hx, hw, hh, by, col, o = {}) { const sh = hillShape(hx, hw, hh, by); P(sh); ctx.wash(col); slopeTex(sh, hx - hw * 1.3, by - hh, hx + hw * 1.3, by, o); P(() => { ctx.moveTo(hx - hw * 1.1, by - hh * .2); for (let k = 0; k <= 20; k++) { const t = -1.1 + k / 20 * 2.2; ctx.lineTo(hx + t * hw, by - hh * Math.max(0, 1 - t * t * .64)); } }); pen(.45, .7); }
  // ---------- asentamientos ----------
  function settle(o) {
    const st = STONE[o.style || 'north'], hz = o.hz ?? 124;
    skyW(o.sky || 'day', hz); if (o.sun) sunW(o.sun[0], o.sun[1], 7);
    if (o.far === 'snow' || o.far === 'rock') rangeW(hz + 2, 7, 28, o.farMax || 70, { snow: o.far === 'snow' }); else if (o.far === 'low') rangeW(hz + 2, 6, 10, 26, {});
    const wy = o.water ? (o.waterY ?? 168) : 0;
    vale(hz + 2, { tone: toneFor(o), T: o.ground ? { near: darker(o.ground, .78), mid: o.ground } : null });
    if (o.mid === 'forest') forestW(hz + 8, 18, 5, o.trees || 'round');
    const hx = o.hx ?? 180, flat = !o.hill && !o.water, hw = o.hw ?? (o.hill ? 110 : flat ? 150 : 120), hh = o.hill ? (o.hh ?? 50) : flat ? 22 : 0, by = o.by ?? (o.water ? wy - 2 : flat ? 192 : 176);
    const gy = (o.hill || flat) ? hillY(hx, hw, hh, by) : (() => by);
    const town = () => {
      if (o.hill) drawHill(hx, hw, hh, by, o.hillCol || '#a2ac74', { rocks: 3 }); else if (flat) drawHill(hx, hw, hh, by, o.hillCol || '#93a660', { rocks: 1, tufts: 14 });
      if (o.walls) { const pts = []; for (let k = 0; k <= 8; k++) { const x = hx - hw * .95 + k / 8 * hw * 1.9; pts.push([x, gy(x) + (o.hill ? 8 : 0)]); } RUIN || (o.hill && true); wallPath(pts, o.wallH || 10, st, { towers: [0, 8], troof: o.troof }); }
      cluster(hx, hw * (o.hill ? 1.5 : 1.7), o.rows || 3, { stone: st, roofs: o.roofs || [st[1]], gy: (x) => gy(x) + (o.walls ? 6 : 2), size: o.size || 14, rowH: o.rowH || (o.hill ? 10 : 8), timber: o.timber, lit: o.lit, skip: o.keep ? (x) => Math.abs(x - (hx + (o.keepX || 0))) < 14 : null });
      if (o.keep === 'tower') towerW(hx + (o.keepX || 0), gy(hx) + 4, 13, o.keepH || 64, { fill: st[0], roof: o.troof });
      else if (o.keep === 'sq') towerSq(hx + (o.keepX || 0), gy(hx) + 4, 18, o.keepH || 50, { stone: st, roof: o.troof, banner: o.banner });
      else if (o.keep === 'hall') houseW(hx + (o.keepX || 0), gy(hx) + 2, 42, 16, o.hallRoof || st[1], { wall: st[0], timber: o.timber, form: 'side', chimney: false, lit: 1 });
      if (o.extra) o.extra(gy);
    };
    town();
    if (o.water) { water(wy, o.waterCol); reflect(wy, town, .35); }
    if (o.road) path(o.road, 3, 14, o.roadCol || '#d0c4a0');
    if (o.frame) framing(o.frame, o.frameSide || 'l');
    glaze(o.glaze || 'rgba(255,230,170,.06)');
  }
  // ---------- puertos ----------
  function haven(o) {
    const st = STONE[o.style || 'elf'], hz = o.hz ?? 118, sd = o.side === 'r' ? 1 : -1, kind = o.sky || 'dusk';
    skyW(kind, hz); if (o.sun !== false) { const sx = o.sun ? o.sun[0] : (sd < 0 ? 270 : 90); sunW(sx, hz - 8, 8, 'rgba(255,225,170,.6)'); P(() => { ctx.moveTo(sx - 40, hz); ctx.lineTo(sx + 40, hz); ctx.lineTo(sx + 10, H); ctx.lineTo(sx - 10, H); ctx.closePath(); }); ctx.soft('rgba(255,240,200,.25)', 6); }
    if (o.river) { water(hz + 2, o.waterCol); groundW(hz + 4, '#9ea478'); P(() => ctx.rect(0, hz + 10, W, H)); ctx.wash('rgba(0,0,0,0)'); water(hz + 12, o.waterCol); forestW(hz + 8, 14, 4, 'round'); }
    else { if (o.headland !== false) rangeW(hz + 2, 4, 14, 40, { x0: sd < 0 ? 200 : -40, x1: sd < 0 ? W + 40 : 160 }); water(hz + 2, o.waterCol); }
    const ships = o.ships ?? 2;
    for (let i = 0; i < ships; i++) { const sx = sd < 0 ? 200 + i * 60 + R() * 20 : 160 - i * 60 - R() * 20, sy = hz + 14 + i * 10, ss = 4 + i * 1.5; reflect(sy + ss * .3, () => shipW(sx, sy, ss, o.white !== false, o.sail), .3); shipW(sx, sy, ss, o.white !== false, o.sail); if (o.burning) { glow(sx, sy - ss * 2, ss * 6, 'rgba(255,120,40,.6)'); smokeW(sx, sy - ss * 3, 60, 'rgba(40,30,26,.35)'); } }
    const qx = sd < 0 ? 0 : W, land = () => { ctx.moveTo(qx, hz + 8); ctx.lineTo(qx - sd * 150, hz + 16); ctx.lineTo(qx - sd * 175, hz + 34); ctx.lineTo(qx - sd * 165, H + 6); ctx.lineTo(qx, H + 6); ctx.closePath(); };
    if (o.cliff) { crag(qx - sd * 60, H + 4, 110, H - hz + 30, { col: '#9a9282', moss: 1 }); }
    else { P(land); ctx.wash('#b8ad96'); ctx.save(); P(land); ctx.clip(); shadeRect(qx - 200, hz, qx + 200, H, 'rgba(255,246,225,.25)', 'rgba(40,36,30,.4)'); stoneBlocks(qx - 200, hz + 10, qx + 200, H, 4, .32); for (let k = 0; k < 8; k++) { P(() => ctx.ellipse(qx - sd * R() * 160, hz + 20 + R() * 70, 10 + R() * 20, 3 + R() * 4, 0, 0, Math.PI * 2)); ctx.soft(R() < .5 ? 'rgba(90,100,70,.35)' : 'rgba(60,50,40,.3)', 2); } P(() => ctx.rect(qx - sd * 200 - 200, hz + 8, 400, 3)); ctx.wash('rgba(60,50,40,.35)'); ctx.restore(); P(land); pen(.5, .9); }
    const bx = qx - sd * 70, by = o.cliff ? hz + 4 : hz + 14;
    if (o.towers !== 0) towerW(qx - sd * 30, by + 2, 13, o.towerH || 80, { fill: st[0], roof: o.troof ?? st[1] });
    cluster(qx - sd * 95, 110, 2, { stone: st, roofs: o.roofs || [st[1]], gy: (x) => by + 8, size: 14, rowH: 8, timber: o.timber, lit: 1 });
    if ((o.towers ?? 1) > 1) towerW(qx - sd * 130, by + 6, 9, 50, { fill: st[0], roof: o.troof ?? st[1] });
    if (!o.cliff) { shipW(qx - sd * 168, H - 14, 6, o.white !== false, o.sail); for (let i = 0; i < 4; i++) { const bx = qx - sd * (100 + i * 12), by = H - 26 + i * 3; P(() => ctx.rect(bx - 3, by - 4, 6, 4)); ctx.wash(['#8a6a48', '#7a5a3a'][i % 2]); pen(.3, .7); } P(() => { ctx.moveTo(qx - sd * 150, H - 20); ctx.lineTo(qx - sd * 150, H - 40); }); brush('#5a4a3a', 1.5); pen(.3, .7); }
    glaze(o.glaze || 'rgba(255,215,170,.07)');
  }
  // ---------- fortalezas ----------
  function fort(o) {
    const st = STONE[o.style || 'north'], hz = o.hz ?? 124;
    skyW(o.sky || 'day', hz);
    if (o.far) rangeW(hz + 2, 7, 26, 64, { snow: o.far === 'snow', dark: o.far === 'dark', fill: o.far === 'dark' ? '#4a3e38' : undefined });
    if (o.water) water(hz + 4, o.waterCol); else hillsW(hz + 8, 4, 12, o.midCol), groundW(hz + 14, o.ground || '#aaa878');
    const draw = () => {
      if (o.base === 'hill') drawHill(180, 120, 56, 186, o.hillCol || '#9ea472', { rocks: 6 });
      else crag(180, o.water ? 176 : 188, o.cragW || 96, o.cragH || 50, { col: o.dark ? '#3e3632' : '#9a9282', moss: !o.dark });
      castle(180, o.base === 'hill' ? 136 : (o.water ? 132 : 142), o.scale || .8, { stone: st, troof: o.troof, banner: o.banner, keepRoof: o.keepRoof, lit: o.lit });
    };
    draw(); if (o.water) reflect(o.water === true ? 176 : o.water, draw, .3);
    if (o.dark) { for (let k = 0; k < 8; k++) glow(150 + R() * 60, 90 + R() * 40, 3, 'rgba(255,120,40,.8)'); }
    if (o.frame) framing(o.frame, o.frameSide || 'l');
    glaze(o.glaze || (o.dark ? 'rgba(150,50,20,.1)' : 'rgba(255,230,170,.06)'));
  }
  // ---------- puertas en la montaña ----------
  function mountainGate(o) {
    const hz = o.hz ?? 150;
    skyW(o.sky || 'day', hz);
    rangeW(hz - 10, 5, 40, 80, { snow: o.snow, dark: o.dark });
    mountainW(180, hz + 20, 170, o.mh || 150, { snow: o.snow, dark: o.dark, fill: o.fill });
    groundW(hz + 18, o.ground || '#a4a07c');
    crag(180, 184, 64, 66, { col: o.cliffCol || (o.dark ? '#3e3632' : '#a09888') });
    if (o.statues) { statueW(126, 182, 6, 1); statueW(234, 182, 6, -1); }
    if (o.dark) { P(() => { ctx.moveTo(160, 184); ctx.lineTo(160, 150); ctx.quadraticCurveTo(180, 130, 200, 150); ctx.lineTo(200, 184); ctx.closePath(); }); ctx.wash('#141010'); glow(180, 170, 24, 'rgba(255,120,40,.5)'); pen(.5, .9); }
    else doorDwarfW(180, 182, o.gw || 26, o.gh || 46, o.light);
    if (o.stair) { for (let k = 0; k < 6; k++) { P(() => ctx.rect(160 - k * 3, 182 + k * 2.4, 40 + k * 6, 2.4)); ctx.wash('#b8b0a0'); pen(.3, .6); } }
    if (o.lake) { water(186, '#4a5a66'); reflect(186, () => { crag(180, 184, 64, 66, { col: '#a09888' }); }, .25); treeW(122, 186, 15, 'round'); treeW(240, 186, 14, 'round'); }
    else if (o.river) path([[186, 184], [200, 192], [180, H + 4]], 4, 16, '#9fb4b8');
    if (o.frame) framing(o.frame, o.frameSide || 'r');
    glaze(o.glaze || 'rgba(230,220,200,.06)');
  }
  // ---------- tierras oscuras ----------
  function darkLand(o) {
    skyW('dark', o.hz ?? 150); glow(o.gx ?? 260, 70, 160, 'rgba(255,90,30,.22)');
    rangeW((o.hz ?? 150) + 4, 8, 30, 80, { dark: 1, fill: '#3e322c' });
    groundW((o.hz ?? 150) + 10, '#3a302a');
    if (o.subject) o.subject();
    for (let k = 0; k < 40; k++) { P(() => ctx.arc(R() * W, R() * 150, .6, 0, Math.PI * 2)); ctx.wash('rgba(180,150,130,.5)'); }
    framing('darkrocks', o.frameSide || 'l');
    glaze('rgba(150,50,20,.1)');
  }
  // ---------- bosques (interior) ----------
  function woods(o) {
    const k = o.trees || 'round', dark = o.dark;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, dark ? '#2e3428' : k === 'mallorn' ? '#e8d8a0' : '#b8c4a4'); g.addColorStop(1, dark ? '#3a3a2c' : k === 'mallorn' ? '#cfc08a' : '#8a9a6a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let layer = 0; layer < 3; layer++) {
      const n = 6 + layer * 2, a = .35 + layer * .3;
      for (let i = 0; i < n; i++) { const x = R() * W, w = (3 + layer * 4) * (.8 + R() * .5), bark = k === 'mallorn' ? '#d8d4c6' : dark ? '#2a2620' : '#5e5240'; ctx.globalAlpha = a; P(() => { ctx.moveTo(x - w, H + 4); ctx.bezierCurveTo(x - w * .6, 120, x - w * .5, 60, x - w * .4, -10); ctx.lineTo(x + w * .4, -10); ctx.bezierCurveTo(x + w * .5, 60, x + w * .6, 120, x + w, H + 4); ctx.closePath(); }); ctx.wash(bark); ctx.save(); ctx.clip(); P(() => ctx.rect(x, -10, w, H + 20)); ctx.wash('rgba(20,16,10,.3)'); ctx.restore(); ctx.globalAlpha = 1; if (layer === 2) { P(() => { for (let j = 0; j < 10; j++) { const yy = R() * H; ctx.moveTo(x - w * .5, yy); ctx.quadraticCurveTo(x - w * .3, yy + 8, x - w * .4, yy + 16); } }); pen(.3, .5); } }
      mist(150 - layer * 10, 30, .25 - layer * .06);
    }
    const pal = FOL[k === 'mallorn' ? 'mallorn' : k === 'gold' ? 'gold' : 'round'];
    const cl = []; for (let i = 0; i < 26; i++) cl.push([R() * W, R() * 40 - 6, 16 + R() * 16]); foliage(cl, dark ? ['#3a4630', '#1e2618', '#4e5a3a'] : pal, 6);
    if (!dark) for (let i = 0; i < 4; i++) { const x = 40 + R() * 280; P(() => { ctx.moveTo(x, 0); ctx.lineTo(x + 18, 0); ctx.lineTo(x + 60, H); ctx.lineTo(x + 30, H); ctx.closePath(); }); ctx.soft('rgba(255,250,220,.22)', 5); }
    P(() => ctx.rect(0, 172, W, 30)); ctx.wash(dark ? '#2a2a20' : k === 'mallorn' ? '#c8b878' : '#7a8a54'); for (let i = 0; i < 30; i++) tufts(R() * W, 176 + R() * 24, 6, .55);
    if (o.subject) o.subject();
    glaze(o.glaze || (dark ? 'rgba(40,60,40,.12)' : 'rgba(255,240,190,.06)'));
  }
  // ---------- ríos, vados y puentes ----------
  function riverScene(o) {
    const hz = o.hz ?? 120;
    skyW(o.sky || 'day', hz); if (o.far) rangeW(hz + 2, 6, 20, o.farMax || 50, { snow: o.far === 'snow' });
    vale(hz + 2, { tone: toneFor(o), T: o.ground ? { near: darker(o.ground, .78), mid: o.ground } : null, layers: 3 });
    if (o.banks === 'forest') { forestW(hz + 14, 10, 6, o.trees || 'round', 0, 140); forestW(hz + 14, 10, 6, o.trees || 'round', 220, W); }
    const rv = () => { ctx.moveTo(170, hz + 10); ctx.bezierCurveTo(150, hz + 40, 230, hz + 60, 120, H + 4); ctx.lineTo(300, H + 4); ctx.bezierCurveTo(300, hz + 60, 200, hz + 40, 190, hz + 10); ctx.closePath(); };
    P(rv); ctx.wash(o.waterCol || '#9fb4b8'); ctx.save(); P(rv); ctx.clip(); shadeRect(0, hz, W, H, 'rgba(255,255,250,.3)', 'rgba(30,50,60,.2)'); P(() => { for (let i = 0; i < 40; i++) { const yy = hz + 12 + Math.pow(R(), .8) * (H - hz), xx = 120 + R() * 180; ctx.moveTo(xx, yy); ctx.lineTo(xx + 6 + R() * 16, yy); } }); brush('rgba(255,255,255,.5)', .8); ctx.restore(); P(rv); pen(.4, .6);
    if (o.rapids) { P(() => { for (let i = 0; i < 30; i++) { const yy = hz + 40 + R() * 60, xx = 150 + R() * 120; ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + 4, yy - 3, xx + 9, yy); } }); brush('rgba(255,255,255,.85)', 1.2); stonesW([[180, 170, 3], [230, 160, 2.5], [160, 186, 3.5]], '#8a8478'); }
    if (o.ford) { for (let i = 0; i < 9; i++) { const t = i / 8, x = lerp(150, 290, t), y = lerp(158, 150, t) + Math.sin(i) * 2; P(() => ctx.ellipse(x, y, 4, 2, 0, 0, Math.PI * 2)); ctx.wash('#b4ac98'); pen(.3, .7); } }
    if (o.bridge) { const ruin = o.bridge === 'ruin', y = hz + 34; const was = RUIN; RUIN = RUIN || ruin; if (RUIN) { ruinBlock(170, y + 10, 30, 24, '#c8bca4'); ruinBlock(250, y + 12, 26, 20, '#c8bca4'); } else { const bp = () => { ctx.moveTo(110, y); ctx.lineTo(300, y - 3); ctx.lineTo(300, y + 14); for (let k = 3; k >= 0; k--) { const ax = 140 + k * 45; ctx.lineTo(ax + 20, y + 14); ctx.quadraticCurveTo(ax, y + 1, ax - 20, y + 14); } ctx.lineTo(110, y + 14); ctx.closePath(); }; P(bp); ctx.wash('#c8c0ac'); ctx.save(); P(bp); ctx.clip(); stoneBlocks(110, y - 4, 300, y + 16, 3, .3); shadeRect(110, y, 300, y + 16, 'rgba(255,255,240,.2)', 'rgba(40,36,30,.3)'); ctx.restore(); P(bp); pen(.5, .9); P(() => ctx.rect(108, y - 3.5, 194, 3)); ctx.wash('#d4ccb8'); pen(.35, .8); } RUIN = was; }
    if (o.subject) o.subject();
    framing(o.frame || 'reeds', o.frameSide || 'l');
    glaze(o.glaze || 'rgba(255,235,190,.06)');
  }
  // ---------- hitos y paisajes abiertos ----------
  function landmark(o) {
    const hz = o.hz ?? 128;
    skyW(o.sky || 'day', hz); if (o.sun) sunW(o.sun[0], o.sun[1], 7);
    if (o.far) rangeW(hz + 2, 7, 20, o.farMax || 56, { snow: o.far === 'snow', dark: o.far === 'dark', fill: o.far === 'dark' ? '#4a3e38' : undefined });
    if (o.sea) water(hz + 4, o.waterCol); else vale(hz + 2, { tone: toneFor(o), T: o.ground ? { near: darker(o.ground, .78), mid: o.ground } : null, roll: 1.3 });
    if (o.hill) drawHill(o.hx ?? 180, o.hw ?? 110, o.hh ?? 60, o.by ?? 188, o.hillCol || '#9ea472', { rocks: o.rocks ?? 4 });
    if (o.subject) o.subject();
    if (o.frame !== false) framing(o.frame || 'rocks', o.frameSide || 'r');
    glaze(o.glaze || 'rgba(255,235,190,.06)');
  }
  function marsh(o) {
    skyW(o.sky || 'day', 126); if (o.far) rangeW(128, 6, 12, 30, {}); groundW(130, o.ground || '#8a8e66');
    for (let i = 0; i < 14; i++) { const y = 136 + i * 5 + R() * 4, x = R() * W, w = 20 + R() * 40 + i * 4; P(() => ctx.ellipse(x, y, w, 2 + i * .3, 0, 0, Math.PI * 2)); ctx.wash(o.waterCol || '#a4b0a8'); P(() => ctx.ellipse(x, y - .5, w * .9, 1 + i * .2, 0, 0, Math.PI * 2)); ctx.soft('rgba(255,255,250,.35)', 1); }
    P(() => { for (let i = 0; i < 160; i++) { const x = R() * W, y = 136 + R() * 64, h = 3 + (y - 130) * .12; ctx.moveTo(x, y); ctx.lineTo(x + (R() - .5) * 2, y - h); } }); brush('rgba(110,110,60,.6)', .8); pen(.25, .5);
    mist(150, 20, .4);
    if (o.lights) for (let i = 0; i < 9; i++) { const x = R() * W, y = 145 + R() * 40; glow(x, y, 8, 'rgba(200,240,200,.6)'); P(() => ctx.arc(x, y, 1, 0, Math.PI * 2)); ctx.wash('#f0fff0'); }
    if (o.lilies) for (let i = 0; i < 20; i++) { const x = R() * W, y = 150 + R() * 45; P(() => ctx.ellipse(x, y, 3, 1.2, 0, 0, Math.PI * 2)); ctx.wash('#6a8a4a'); P(() => ctx.arc(x, y - 1.5, 1.3, 0, Math.PI * 2)); ctx.wash('#f2e070'); }
    if (o.dead) { treeW(60, 170, 12, 'dead'); treeW(290, 160, 9, 'dead'); }
    if (o.subject) o.subject();
    framing('reeds', 'r');
    glaze(o.glaze || 'rgba(200,210,190,.08)');
  }
  function peakScene(o) {
    skyW(o.sky || 'day', 140); rangeW(150, 6, 30, 60, { snow: o.snow, dark: o.dark });
    mountainW(o.px ?? 180, 190, o.pw ?? 140, o.ph ?? 170, { snow: o.snow, dark: o.dark, fill: o.fill });
    if (o.pass) { crag(30, 205, 90, 120, { col: '#8a8478' }); crag(330, 205, 90, 130, { col: '#8a8478' }); path([[180, 140], [170, 160], [196, 180], [150, H + 4]], 2, 12, o.snow ? '#f2f0ea' : '#c8bca0'); }
    if (o.subject) o.subject();
    if (o.storm) { P(() => { for (let i = 0; i < 160; i++) { const x = R() * W, y = R() * H; ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 6); } }); brush('rgba(255,255,255,.7)', 1); }
    glaze(o.glaze || 'rgba(220,230,245,.07)');
  }
  function shire(o) {
    skyW(o.sky || 'day', 100);
    vale(102, { tone: 'shire', flowers: ['#f2e6a0', '#f4f0e6', '#d88a6a'], groves: 3 });
    if (o.lane !== false) { const lx = 60 + R() * 240; path([[lx, 150], [lx + (R() - .5) * 60, 172], [lx + (R() - .5) * 120, H + 6]], 2, 26, '#c4b488'); P(() => { for (let k = 0; k < 14; k++) { const yy = 172 + k * 2.2; ctx.moveTo(lx - 30 - k * 5, yy); ctx.lineTo(lx - 34 - k * 5, yy - 5 - k * .3); } }); brush('rgba(90,70,48,.7)', .8); }
    if (o.hill) { drawHill(o.hx ?? 170, o.hw ?? 120, o.hh ?? 46, 168, '#a2b46c', { rocks: 0, tufts: 30 }); }
    const gy = o.hill ? hillY(o.hx ?? 170, o.hw ?? 120, o.hh ?? 46, 168) : () => 172;
    for (const [x, s] of o.smials || []) smialW(x, gy(x) + 6, s * 1.45);
    if (!o.hill) { for (let k = 0; k < 2 + Math.floor(R() * 2); k++) { const tx = 40 + R() * 280; treeW(tx, 166 + R() * 6, 9 + R() * 5, 'round'); } }
    for (const [x, y, w, r] of o.houses || []) houseW(x, y, w, w * .6, r || '#8a6a3a', { wall: '#d0c4a6', timber: 1, lit: 1 });
    if (o.water) { water(184, '#9fb4b0', 196); }
    if (o.subject) o.subject();
    // seto de primer plano con flores
    P(() => { for (let k = 0; k < 40; k++) { const x = k * 9.5 + R() * 4, y = 186 + R() * 4, r = 4 + R() * 4; ctx.moveTo(x + r, y); ctx.ellipse(x, y, r, r * .8, 0, 0, Math.PI * 2); } }); ctx.wash('#5a6e3a');
    P(() => { for (let k = 0; k < 40; k++) { const x = k * 9.5 + R() * 4 - 2, y = 183 + R() * 4, r = 2 + R() * 2.4; ctx.moveTo(x + r, y); ctx.ellipse(x, y, r, r * .8, 0, 0, Math.PI * 2); } }); ctx.wash('#8a9c5c');
    for (let i = 0; i < 26; i++) { P(() => ctx.arc(R() * W, 182 + R() * 8, .9, 0, Math.PI * 2)); ctx.wash(['#f4eedc', '#f0d878', '#d88a6a'][i % 3]); }
    for (let i = 0; i < 14; i++) tufts(R() * W, 194 + R() * 8, 6, .55);
    if (o.frame !== false && (o.frame || R() < .5)) framing(o.frame || 'round', o.frameSide || (R() < .5 ? 'l' : 'r'));
    glaze('rgba(255,236,170,.06)');
  }

  house = houseW; towerB = towerW;
  // ---------- pequeños motivos ----------
  function banner(x, y, col, h) { P(() => { ctx.moveTo(x, y); ctx.lineTo(x, y - (h || 26)); }); pen(.45, .9); P(() => { const t = y - (h || 26); ctx.moveTo(x, t); ctx.quadraticCurveTo(x + 7, t + 1, x + 12, t - 1); ctx.lineTo(x + 11, t + 9); ctx.quadraticCurveTo(x + 6, t + 10, x, t + 9); ctx.closePath(); }); ctx.wash(col); pen(.3, .7); }
  function tent(x, y, s, col) { P(() => { ctx.moveTo(x - s, y); ctx.lineTo(x, y - s * 1.2); ctx.lineTo(x + s, y); ctx.closePath(); }); ctx.wash(col || '#e8e0cc'); P(() => { ctx.moveTo(x, y - s * 1.2); ctx.lineTo(x + s, y); ctx.lineTo(x + s * .2, y); ctx.closePath(); }); ctx.wash('rgba(40,36,30,.25)'); P(() => { ctx.moveTo(x - s, y); ctx.lineTo(x, y - s * 1.2); ctx.lineTo(x + s, y); ctx.moveTo(x, y - s * 1.2); ctx.lineTo(x, y - s * 1.6); }); pen(.35, .8); }
  function troll(x, y, s, pose) {
    const st = '#8e887a', body = () => { ctx.moveTo(x - s * 1.4, y); ctx.bezierCurveTo(x - s * 1.6, y - s * 1.6, x - s * 1.1, y - s * 2.7, x - s * .2, y - s * 2.9); ctx.quadraticCurveTo(x + s * .9, y - s * 3, x + s * 1.2, y - s * 2.2); ctx.bezierCurveTo(x + s * 1.6, y - s * 1.4, x + s * 1.5, y - s * .6, x + s * 1.3, y); ctx.closePath(); };
    P(body); ctx.wash(st); ctx.save(); P(body); ctx.clip(); P(() => ctx.rect(x + s * .2, y - s * 3, s * 2, s * 3)); ctx.wash('rgba(40,40,50,.3)'); for (let k = 0; k < 8; k++) { P(() => ctx.ellipse(x + (R() - .5) * s * 2.4, y - R() * s * 2.6, s * .3, s * .15, 0, 0, Math.PI * 2)); ctx.soft('rgba(110,130,70,.5)', 1); } P(() => { for (let k = 0; k < 10; k++) { const cx = x + (R() - .5) * s * 2.4, cy = y - R() * s * 2.6; ctx.moveTo(cx, cy); ctx.lineTo(cx + (R() - .5) * s * .4, cy + s * .3); } }); pen(.3, .55); ctx.restore(); P(body); pen(.55, .9);
    const hx = x + s * (pose || .5), hy = y - s * 2.85; P(() => ctx.ellipse(hx, hy, s * .55, s * .45, 0, 0, Math.PI * 2)); ctx.wash(st); P(() => { ctx.moveTo(hx + s * .4, hy - s * .05); ctx.quadraticCurveTo(hx + s * .7, hy + s * .1, hx + s * .45, hy + s * .25); }); pen(.4, .8); P(() => ctx.ellipse(hx, hy, s * .55, s * .45, 0, 0, Math.PI * 2)); pen(.45, .85); P(() => ctx.arc(hx + s * .2, hy - s * .1, s * .06, 0, Math.PI * 2)); ctx.wash('#2a2622');
    P(() => { ctx.moveTo(x - s * 1.1, y - s * 1.8); ctx.quadraticCurveTo(x - s * 1.9, y - s * 1.2, x - s * 1.6, y - s * .3); }); brush(st, s * .5); pen(.45, .85);
  }
  function pukel(x, y, s) { const b = () => { ctx.moveTo(x - s, y); ctx.lineTo(x - s * .9, y - s * 1.4); ctx.quadraticCurveTo(x - s * 1.1, y - s * 2.5, x, y - s * 2.6); ctx.quadraticCurveTo(x + s * 1.1, y - s * 2.5, x + s * .9, y - s * 1.4); ctx.lineTo(x + s, y); ctx.closePath(); }; P(b); ctx.wash('#a49c8a'); P(() => ctx.rect(x + s * .1, y - s * 2.6, s, s * 2.6)); ctx.soft('rgba(40,40,50,.3)', .6); P(b); pen(.45, .85); P(() => { ctx.moveTo(x - s * .4, y - s * 1.9); ctx.lineTo(x - s * .1, y - s * 1.9); ctx.moveTo(x + s * .15, y - s * 1.9); ctx.lineTo(x + s * .45, y - s * 1.9); ctx.moveTo(x - s * .6, y - s * 1.2); ctx.quadraticCurveTo(x, y - s * .8, x + s * .6, y - s * 1.2); }); pen(.4, .8); }
  function sheep(x, y) { P(() => ctx.ellipse(x, y - 2, 3.4, 2.2, 0, 0, Math.PI * 2)); ctx.wash('#f2eee2'); pen(.3, .7); P(() => ctx.ellipse(x + 3.4, y - 2.6, 1.2, 1, 0, 0, Math.PI * 2)); ctx.wash('#3a3430'); P(() => { ctx.moveTo(x - 2, y - 1); ctx.lineTo(x - 2, y + .8); ctx.moveTo(x + 2, y - 1); ctx.lineTo(x + 2, y + .8); }); pen(.3, .8); }
  function caveMouth(cx, cy, w, h, col) { const cp = () => { ctx.moveTo(cx - w, cy); ctx.bezierCurveTo(cx - w * 1.05, cy - h * .9, cx - w * .3, cy - h, cx, cy - h); ctx.bezierCurveTo(cx + w * .4, cy - h, cx + w * 1.05, cy - h * .8, cx + w, cy); ctx.closePath(); }; P(cp); ctx.wash(col || '#1c1816'); ctx.save(); P(cp); ctx.clip(); P(() => ctx.ellipse(cx, cy, w * .8, h * .6, 0, 0, Math.PI * 2)); ctx.soft('rgba(0,0,0,.45)', 4); ctx.restore(); P(cp); pen(.55, .9); }
  function beaconScene(p, t, o = {}) { const lit = t >= TA(3019, 3, 8) && t < TA(3019, 4); landmark({ sky: lit ? 'night' : 'dusk', far: 'snow', farMax: 70, hz: 140, frame: false, subject: () => { beaconW(o.x ?? 180, 192, lit); if (lit) for (let k = 0; k < 2; k++) glow(40 + k * 250, 128, 10, 'rgba(255,150,60,.6)'); } }); }
  function islandTower(o) { skyW(o.sky || 'day', 120); rangeW(122, 6, 20, 46, {}); water(130, o.waterCol); const draw = () => { crag(180, 168, 60, 40, { col: '#9a9282', moss: 1 }); wallPath([[140, 134], [220, 132]], 8, STONE[o.style || 'elf']); towerW(180, 134, 16, o.h || 86, { fill: STONE[o.style || 'elf'][0], roof: o.troof || STONE.elf[1] }); }; draw(); reflect(168, draw, .3); framing('reeds', 'l'); glaze('rgba(230,235,255,.06)'); }
  function caveGate(o) {
    skyW(o.sky || 'day', 120); forestW(124, 18, 6, o.trees || 'round'); groundW(140, '#90a06a');
    const hill = () => { ctx.moveTo(50, 176); ctx.bezierCurveTo(80, 70, 280, 64, 320, 176); ctx.closePath(); };
    P(hill); ctx.wash('#8a9264'); slopeTex(hill, 50, 66, 320, 176, { rocks: 4 }); forestW(96, 10, 6, o.trees || 'round', 90, 280);
    crag(185, 176, 58, 44, { col: '#a8a090', moss: 1 }); doorDwarfW(185, 170, 28, 40, o.light);
    water(176, '#8aa0a4', 198); P(() => ctx.rect(150, 174, 70, 4)); ctx.wash('#c8c0ac'); pen(.45, .85); P(() => { ctx.moveTo(150, 178); ctx.quadraticCurveTo(185, 166, 220, 178); }); pen(.5, .85);
    framing(o.frame || 'round', 'l'); glaze(o.glaze || 'rgba(255,240,200,.06)');
  }
  Object.assign(SPECIAL, {
    // ----- Primera Edad -----
    angband() { darkLand({ hz: 150, gx: 180, subject: () => { mountainW(110, 170, 70, 120, { dark: 1, fill: '#2e2624' }); mountainW(260, 170, 80, 130, { dark: 1, fill: '#2e2624' }); mountainW(185, 170, 90, 165, { dark: 1, fill: '#2a2220' }); for (const x of [110, 185, 260]) { smokeW(x, 40, 60, 'rgba(20,14,12,.45)'); glow(x, 30, 24, 'rgba(255,100,30,.45)'); } P(() => { ctx.moveTo(165, 172); ctx.lineTo(165, 140); ctx.lineTo(205, 140); ctx.lineTo(205, 172); ctx.closePath(); }); ctx.wash('#141010'); glow(185, 160, 26, 'rgba(255,110,30,.6)'); pen(.5, .9); } }); },
    menegroth() { caveGate({ sky: 'day', light: false }); },
    nargothrond() { skyW('day', 110); rangeW(112, 6, 20, 46, {}); vale(112, { tone: 'green', layers: 3, grass: false, groves: 3 }); riverW([[200, 118], [188, 140], [214, 160], [196, 182]], 10, '#8aa4a8'); crag(60, 205, 110, 130, { col: '#9a9282', moss: 1 }); crag(320, 205, 90, 150, { col: '#a09888', moss: 1, peak: .3 }); forestW(80, 6, 5, 'round', 250, W); doorDwarfW(282, 160, 26, 42, false); for (let k = 0; k < 5; k++) { P(() => ctx.rect(262 - k * 3, 160 + k * 3, 40 + k * 6, 3)); ctx.wash('#b8b0a0'); pen(.3, .6); } water(178, '#8aa4a8'); P(() => ctx.rect(170, 174, 130, 4)); ctx.wash('#c8c0ac'); pen(.45, .85); framing('round', 'l'); glaze('rgba(255,240,200,.06)'); },
    gondolin() { settle({ sky: 'day', far: 'snow', farMax: 95, hill: true, hh: 44, hw: 100, style: 'elf', roofs: ['#c9a24a', '#e8e4da', '#6f86a0'], walls: 1, keep: 'tower', keepH: 90, troof: '#c9a24a', size: 13, ground: '#a8b27a', frame: 'rocks', frameSide: 'r' }); },
    himring() { fort({ base: 'hill', style: 'north', banner: '#9a2a1a', sky: 'dusk', far: 'rock', frame: 'rocks' }); },
    tolsirion(p, t) { islandTower({ h: 90 }); },
    baradeithel() { fort({ style: 'north', banner: '#2f5d8a', far: 'snow', sky: 'day', frame: 'pine', frameSide: 'r' }); },
    mithrim() { settle({ sky: 'day', far: 'rock', style: 'elf', roofs: ['#6f86a0', '#e8e4da'], water: 1, waterY: 170, size: 13, rows: 2, keep: 'tower', keepH: 50, troof: '#6f86a0', mid: 'hills', frame: 'reeds', frameSide: 'r' }); },
    nogrod() { mountainGate({ sky: 'dusk', light: true, statues: true, stair: true, river: true }); },
    belegost() { mountainGate({ sky: 'day', light: true, statues: true, stair: true, snow: true, frame: 'pine' }); },
    brithombar() { haven({ layout: 'bay', side: 'l', style: 'elf', sky: 'day', ships: 2 }); },
    eglarest() { haven({ layout: 'bay', side: 'r', style: 'elf', sky: 'dusk', ships: 3, towers: 2 }); },
    vinyamar() { haven({ side: 'r', style: 'elf', sky: 'day', cliff: true, towers: 2, ships: 1 }); },
    sirionhavens() { haven({ side: 'l', style: 'elf', sky: 'day', ships: 3, towers: 1, glaze: 'rgba(230,240,255,.07)' }); },
    losgar() { haven({ side: 'l', style: 'elf', sky: 'night', ships: 3, burning: true, towers: 0, bare: true, sun: false, glaze: 'rgba(200,90,40,.12)' }); },
    balar_h() { haven({ side: 'r', style: 'elf', sky: 'day', ships: 2, headland: false }); },
    ivrin() { landmark({ sky: 'day', far: 'snow', frame: 'round', frameSide: 'l', subject: () => { crag(220, 160, 70, 40, { col: '#a09888', moss: 1 }); waterfallW(214, 228, 124, 162); water(160, '#9fbcc0', 190); forestW(158, 6, 7, 'round', 260, 350); for (let k = 0; k < 12; k++) tufts(R() * W, 192 + R() * 8, 6, .6); } }); },
    amonrudh() { landmark({ sky: 'dusk', hill: true, hh: 80, hw: 100, rocks: 12, hillCol: '#9a9470', subject: () => { crag(180, 112, 40, 20, { col: '#8a8478' }); for (let k = 0; k < 60; k++) { P(() => ctx.arc(110 + R() * 140, 120 + R() * 60, .9, 0, Math.PI * 2)); ctx.wash('#b8322a'); } caveMouth(176, 112, 6, 8); } }); },
    cabed() { skyW('dusk', 110); vale(110, { tone: 'green', layers: 2, grass: false, fields: false, groves: 4 }); forestW(110, 14, 6, 'round'); { const ch = () => { ctx.moveTo(140, 112); ctx.lineTo(232, 112); ctx.lineTo(200, 204); ctx.lineTo(170, 204); ctx.closePath(); }; const g = ctx.createLinearGradient(0, 112, 0, 204); g.addColorStop(0, '#5a5248'); g.addColorStop(1, '#141210'); P(ch); ctx.fillStyle = g; ctx.fill(); } crag(70, 205, 120, 100, { col: '#8a8476', moss: 1, peak: .9 }); crag(300, 205, 110, 96, { col: '#8a8476', moss: 1, peak: .1 }); P(() => { ctx.moveTo(176, 204); ctx.lineTo(186, 120); ctx.lineTo(196, 204); ctx.closePath(); }); ctx.wash('#2c2826'); waterfallW(182, 190, 150, 204, '#c8d4d8'); forestW(106, 6, 6, 'round', 0, 120); forestW(110, 5, 6, 'round', 250, W); glaze('rgba(200,180,160,.08)'); },
    ephelbrandir() { settle({ sky: 'day', mid: 'forest', hill: true, hh: 42, style: 'rohan', roofs: ['#8a6a3a', '#6a5030'], timber: 1, keep: 'hall', hallRoof: '#6a5030', size: 13, frame: 'round' }); },
    tolgalen() { riverScene({ sky: 'day', far: 'low', banks: 'forest', subject: () => { const isl = () => { ctx.moveTo(150, 164); ctx.bezierCurveTo(170, 146, 240, 144, 270, 166); ctx.closePath(); }; P(isl); ctx.wash('#8eae64'); slopeTex(isl, 150, 144, 270, 166, {}); forestW(158, 5, 6, 'round', 170, 250); houseW(210, 162, 16, 10, '#6a7a5a', { wall: '#e8e2d0' }); } }); },
    haudh() { landmark({ sky: 'dusk', ground: '#9a8e6a', tone: 'moor', sun: [70, 104], subject: () => { drawHill(180, 120, 58, 200, '#7ea25a', { rocks: 3, tufts: 40 }); stonesW([[180, 140, 5]], '#c8c0ac'); P(() => ctx.rect(178, 124, 4, 16)); ctx.wash('#bab2a0'); pen(.4, .85); for (let k = 0; k < 14; k++) { P(() => ctx.ellipse(80 + R() * 200, 150 + R() * 40, 1.2, 1.2, 0, 0, Math.PI * 2)); ctx.wash('#e8e0c8'); } figureW(300, 194, 5, '#3a3630'); for (let k = 0; k < 20; k++) tufts(R() * W, 190 + R() * 10, 5, .5); } }); },
    helevorn() { fort({ style: 'north', water: true, sky: 'dusk', far: 'rock', banner: '#7a2a2a', glaze: 'rgba(120,120,160,.08)' }); },
    arvernien() { landmark({ sky: 'dusk', sea: true, sun: [280, 120], frame: 'reeds', frameSide: 'l', subject: () => { P(() => { ctx.moveTo(-10, 160); ctx.quadraticCurveTo(180, 150, W + 10, 172); ctx.lineTo(W + 10, H + 6); ctx.lineTo(-10, H + 6); ctx.closePath(); }); ctx.wash('#b8a67a'); shadeRect(0, 150, W, H, 'rgba(255,240,210,.25)', 'rgba(90,70,40,.45)'); for (let k = 0; k < 10; k++) { P(() => ctx.ellipse(R() * W, 170 + R() * 30, 20 + R() * 30, 2 + R() * 3, 0, 0, Math.PI * 2)); ctx.soft(R() < .5 ? 'rgba(120,100,60,.4)' : 'rgba(255,246,220,.4)', 2); } P(() => { for (let k = 0; k < 5; k++) { const y = 162 + k * 7; ctx.moveTo(-10, y); ctx.quadraticCurveTo(180, y - 6, W + 10, y + 8); } }); brush('rgba(250,250,240,.5)', .8); P(() => { for (let k = 0; k < 60; k++) { const x = R() * W, y = 178 + R() * 22; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 1, y - 4, x + (R() - .5) * 4, y - 6 - R() * 6); } }); brush('rgba(120,124,70,.7)', .7); shipW(190, 168, 9, true); P(() => { for (let k = 0; k < 6; k++) { ctx.moveTo(160 + k * 12, 178); ctx.lineTo(166 + k * 12, 150); } }); pen(.4, .8); houseW(80, 176, 22, 13, '#6a7f9a', { wall: '#e8e2d0' }); figureW(240, 184, 4.5); } }); },
    // ----- Eriador -----
    harlond() { haven({ layout: 'bay', side: 'r', style: 'elf', sky: 'dusk', ships: 2 }); },
    forlond() { haven({ side: 'l', style: 'elf', sky: 'day', ships: 2, towers: 2 }); },
    elostirion() { landmark({ sky: 'dusk', sun: [300, 118], subject: () => { drawHill(110, 80, 50, 190, '#9eaa72'); drawHill(260, 90, 64, 194, '#a4ae76'); towerW(110, 142, 10, 70, { fill: '#f2efe6', cren: false, roof: '#e8e4da' }); towerW(262, 132, 14, 104, { fill: '#f4f1e8', cren: false, roof: '#e8e4da' }); towerW(320, 150, 8, 50, { fill: '#f2efe6', cren: false, roof: '#e8e4da' }); } }); },
    fornost() { settle({ sky: 'day', far: 'low', hill: true, hh: 50, style: 'north', roofs: ['#5a5048', '#6a5a4a'], walls: 1, keep: 'sq', keepH: 56, troof: '#4a4440', frame: 'rocks', frameSide: 'r' }); },
    tharbad() { riverScene({ sky: 'dusk', bridge: 'stone', ground: '#9aa070', frame: 'reeds', subject: () => { cluster(70, 90, 2, { stone: STONE.north, roofs: ['#6a5a4a'], gy: () => 146, size: 13 }); } }); },
    entibo() { settle({ sky: 'day', hill: true, hh: 36, style: 'bree', roofs: ['#6a5a40', '#7a5a3a'], size: 13, rows: 2, frame: 'round', extra: (gy) => { smialW(110, gy(110) + 4, 5); smialW(250, gy(250) + 4, 5); } }); },
    combe() { settle({ sky: 'dusk', mid: 'hills', style: 'bree', roofs: ['#6a5a40', '#5a5048'], size: 14, rows: 3, by: 180, frame: 'round', frameSide: 'r' }); },
    archet() { settle({ sky: 'day', mid: 'forest', style: 'bree', roofs: ['#6a5a40', '#5a5048'], size: 13, rows: 2, frame: 'round', timber: 1 }); },
    lastbridge() { riverScene({ sky: 'day', far: 'low', bridge: 'stone', ground: '#a0a070', frame: 'round', frameSide: 'r' }); },
    ford(p, t) { riverScene({ sky: 'dusk', far: 'snow', ford: true, rapids: true, banks: 'forest', trees: 'pine', subject: () => { for (let k = 0; k < 6; k++) { const x = 150 + k * 22, y = 168 + (k % 2) * 6; P(() => { ctx.moveTo(x - 10, y + 8); ctx.quadraticCurveTo(x - 6, y - 10, x + 6, y - 12); ctx.quadraticCurveTo(x + 12, y - 8, x + 8, y - 4); ctx.quadraticCurveTo(x + 4, y, x + 8, y + 8); ctx.closePath(); }); ctx.soft('rgba(255,255,255,.9)', 1.2); pen(.25, .4); } for (let k = 0; k < 5; k++) figureW(120 + k * 10, 150, 3.6, '#1c1a1c'); } }); },
    trolls() { woods({ trees: 'round', subject: () => { troll(110, 188, 13, .5); troll(190, 190, 15, -.2); troll(270, 188, 12, .7); } }); },
    ostinedhil() { settle({ sky: 'dusk', far: 'snow', hill: true, hh: 40, style: 'elf', roofs: ['#6f86a0', '#8a9ab0'], walls: 1, keep: 'tower', keepH: 74, troof: '#6f86a0', frame: 'round', size: 13 }); },
    londdaer() { haven({ layout: 'bay', side: 'r', style: 'numenor', sky: 'day', ships: 3, towers: 2, white: false }); },
    sarn() { riverScene({ sky: 'day', ford: true, rapids: true, ground: '#a8b078' }); },
    bywater() { shire({ water: true, houses: [[90, 178, 22], [130, 182, 26], [250, 180, 30, '#6a5a3a'], [300, 184, 20]], smials: [], subject: () => { treeW(200, 176, 12, 'round'); } }); },
    micheldelving() { shire({ hill: true, hh: 54, smials: [[110, 6], [160, 7], [210, 6], [250, 5]], houses: [[300, 186, 24]] }); },
    tuckborough() { shire({ hill: true, hh: 60, hw: 140, smials: [[90, 5], [130, 6], [170, 7], [210, 6], [250, 5]], frame: 'round', frameSide: 'r' }); },
    frogmorton() { shire({ houses: [[80, 180, 22], [130, 184, 30, '#6a5a3a'], [190, 182, 20], [250, 184, 24]], subject: () => path([[0, 196], [180, 190], [W, 194]], 6, 6, '#d6caa4') }); },
    stock() { shire({ houses: [[100, 182, 24], [170, 186, 34, '#5a4a3a'], [250, 182, 20]], subject: () => { P(() => ctx.rect(186, 160, 10, 7)); ctx.wash('#e8dcc0'); pen(.3, .8); } }); },
    brandybridge() { riverScene({ sky: 'day', bridge: 'stone', ground: '#a9b874', midCol: '#a8b878', frame: 'round' }); },
    brandyhall() { shire({ hill: true, hh: 50, hx: 200, smials: [[170, 7], [210, 8], [250, 6]], water: true, frame: 'round' }); },
    crickhollow() { shire({ houses: [[190, 182, 30, '#7a6a4a']], subject: () => { P(() => { ctx.moveTo(110, 188); ctx.lineTo(280, 188); }); brush('rgba(70,90,50,.7)', 6, .8); for (let k = 0; k < 4; k++) treeW(90 + k * 60, 180, 8, 'round'); } }); },
    greenfields() { shire({ subject: () => { for (let k = 0; k < 4; k++) banner(120 + k * 40, 180, ['#c9a24a', '#2e6a3a'][k % 2], 22); } }); },
    bombadil() { landmark({ sky: 'day', midCol: '#9ab070', frame: 'round', frameSide: 'l', subject: () => { water(176, '#9fb8b0', 198); houseW(200, 170, 40, 16, '#7a8a5a', { wall: '#e8e0cc', form: 'side', lit: 1 }); for (let k = 0; k < 16; k++) { P(() => ctx.ellipse(120 + R() * 200, 184 + R() * 12, 3, 1.2, 0, 0, Math.PI * 2)); ctx.wash('#6a8a4a'); P(() => ctx.arc(120 + R() * 200, 184 + R() * 12, 1.2, 0, Math.PI * 2)); ctx.wash('#f4eeda'); } } }); },
    barrows() { landmark({ sky: 'dusk', ground: '#8a9068', midCol: '#8a9068', frame: false, subject: () => { moundW(90, 170, 50, 22, '#8a9a66'); moundW(260, 166, 60, 26, '#8a9a66'); moundW(180, 186, 70, 30, '#8a9a66'); stonesW([[140, 186, 4], [230, 182, 3.5], [60, 182, 3]], '#b0a894'); mist(150, 30, .5); mist(185, 20, .35); } }); },
    // ----- Rhovanion -----
    gundabad() { mountainGate({ sky: 'dusk', snow: true, light: false, statues: false, stair: true }); },
    carndum() { fort({ style: 'dark', sky: 'night', far: 'snow', dark: true, troof: '#2a2422' }); },
    goblintown() { mountainGate({ sky: 'night', snow: true, dark: true }); },
    eyrie() { peakScene({ sky: 'dusk', ph: 120, subject: () => { crag(180, 110, 50, 30, { col: '#a09888' }); eagleW(180, 60, .4, 1); eagleW(90, 40, .2); } }); },
    carrock() { riverScene({ sky: 'day', far: 'snow', banks: 'forest', subject: () => { crag(210, 160, 30, 46, { col: '#8a8478', moss: 1 }); for (let k = 0; k < 6; k++) { P(() => ctx.rect(196 + k * 2, 156 - k * 6, 8, 2)); ctx.wash('#b4ac98'); pen(.3, .7); } } }); },
    beorn() { settle({ sky: 'day', mid: 'forest', far: 'snow', style: 'rohan', rows: 1, size: 14, keep: 'hall', hallRoof: '#7a6a3a', timber: 1, frame: 'round', extra: () => { for (let k = 0; k < 30; k++) { P(() => ctx.arc(80 + R() * 200, 180 + R() * 14, 1, 0, Math.PI * 2)); ctx.wash(['#e2b62f', '#d98cb3', '#f4eeda'][k % 3]); } } }); },
    oldford() { riverScene({ sky: 'day', ford: true, banks: 'forest', far: 'snow' }); },
    gladden() { marsh({ lilies: true, far: true }); },
    rhosgobel() { woods({ trees: 'round', subject: () => { houseW(190, 184, 30, 16, '#6a7a4a', { wall: '#b8a888', timber: 1, form: 'side', lit: 1 }); for (let k = 0; k < 6; k++) { P(() => { const x = 140 + R() * 100, y = 120 + R() * 30; ctx.moveTo(x - 2, y); ctx.lineTo(x, y - 1); ctx.lineTo(x + 2, y); }); pen(.3, .7); } } }); },
    moria() { mountainGate({ sky: 'night', snow: true, light: true, lake: true, gw: 30, gh: 50 }); },
    moriagate() { SPECIAL.moria(); },
    dimrill() { mountainGate({ sky: 'dusk', snow: true, light: false, river: true, frame: 'pine' }); },
    carasgaladhon() { woods({ trees: 'mallorn', subject: () => { for (const [x, y, w] of [[120, 90, 46], [230, 70, 56], [180, 130, 40], [300, 116, 36]]) { P(() => ctx.ellipse(x, y, w / 2, 4, 0, 0, Math.PI * 2)); ctx.wash('#ece6d6'); pen(.4, .8); P(() => { ctx.moveTo(x - w / 2, y); ctx.quadraticCurveTo(x, y - 18, x + w / 2, y); }); pen(.3, .6); glow(x, y - 4, 14, 'rgba(255,250,220,.6)'); P(() => { ctx.moveTo(x + w / 2 - 4, y + 3); ctx.lineTo(x + w / 2 - 2, y + 50); }); pen(.25, .6); } for (let k = 0; k < 20; k++) glow(R() * W, 40 + R() * 120, 3, 'rgba(255,250,220,.8)'); } }); },
    cerinamroth() { landmark({ sky: 'gold', hill: true, hh: 60, hillCol: '#a8b46e', frame: 'mallorn', frameSide: 'l', subject: () => { for (let k = 0; k < 7; k++) treeW(120 + k * 22, 134 + Math.abs(k - 3) * 6, 8, 'mallorn'); for (let k = 0; k < 80; k++) { P(() => ctx.arc(100 + R() * 180, 150 + R() * 40, .9, 0, Math.PI * 2)); ctx.wash(k % 2 ? '#f2d24a' : '#f8f4e8'); } } }); },
    amonlanc(p, t) { if (t >= TA(1050)) return SPECIAL.dolguldur(); landmark({ sky: 'day', hill: true, hh: 64, frame: 'round', subject: () => { forestW(170, 14, 6, 'round', 0, 120); forestW(170, 14, 6, 'round', 240, W); elfHall(180, 128, .6); } }); },
    dolguldur() { woods({ trees: 'round', dark: true, subject: () => { const hill = () => { ctx.moveTo(60, 190); ctx.bezierCurveTo(110, 100, 250, 96, 300, 190); ctx.closePath(); }; P(hill); ctx.wash('#2e2a24'); slopeTex(hill, 60, 96, 300, 190, { tufts: 0, rocks: 4 }); darkTowerW(180, 116, 4, false); glow(180, 80, 40, 'rgba(160,255,140,.15)'); mist(120, 30, .3); } }); },
    elvenking() { caveGate({ sky: 'day', light: false, trees: 'round', glaze: 'rgba(200,230,190,.07)' }); },
    esgaroth(p, t) {
      skyW('dusk', 118); mountainW(260, 126, 80, 70, { fill: '#a8a092' }); rangeW(122, 5, 14, 30, {});
      water(124, '#93a8ae');
      const town = () => { P(() => { for (let k = 0; k < 40; k++) { const x = 90 + k * 4.6; ctx.moveTo(x, 160); ctx.lineTo(x + .5, 178); } }); brush('#5a4632', 1.3); pen(.25, .6); P(() => ctx.rect(84, 156, 190, 5)); ctx.wash('#7a5e40'); pen(.4, .85); cluster(180, 170, 2, { stone: STONE.lake, roofs: ['#6a4a30', '#8a5a3a', '#5a4a3a'], gy: () => 156, size: 14, rowH: 8, timber: 1, lit: 1 }); houseW(180, 140, 36, 18, '#6a4a30', { wall: '#9a7a58', timber: 1, form: 'side', lit: 1 }); P(() => { ctx.moveTo(-10, 170); ctx.lineTo(86, 160); ctx.lineTo(86, 163); ctx.lineTo(-10, 173); ctx.closePath(); }); ctx.wash('#7a5e40'); pen(.35, .8); };
      town(); reflect(176, town, .35); framing('reeds', 'r'); glaze('rgba(230,200,170,.08)');
    },
    dale() { settle({ sky: 'dusk', hill: true, hh: 34, style: 'north', roofs: ['#8a5a3a', '#6a4a30', '#5a5048'], walls: 1, keep: 'sq', keepH: 46, troof: '#5a4a3a', size: 13, hz: 140, mid: 'none', far: 'none', ground: '#a8a07a', frame: 'rocks', extra: () => {} }); },
    ravenhill() { landmark({ sky: 'dusk', far: 'rock', farMax: 90, frame: false, subject: () => { crag(200, 196, 110, 90, { col: '#9a9282', peak: .4 }); towerSq(180, 112, 22, 26, { stone: STONE.north }); for (let k = 0; k < 6; k++) { const x = 70 + R() * 220, y = 30 + R() * 40; P(() => { ctx.moveTo(x - 4, y); ctx.quadraticCurveTo(x - 2, y - 2, x, y); ctx.quadraticCurveTo(x + 2, y - 2, x + 4, y); }); pen(.5, .9); } } }); },
    ironhills() { mountainGate({ sky: 'dusk', light: true, stair: true, fill: '#8a8070' }); },
    orthanc(p, t) {
      const dark = t >= TA(2990) && t < TA(3019, 3, 3), flood = t >= TA(3019, 3, 3);
      skyW(dark ? 'dark' : 'day', 130); rangeW(132, 7, 40, 90, { snow: 1 }); groundW(140, dark ? '#6a6058' : '#a8b078');
      P(() => ctx.ellipse(180, 172, 170, 26, 0, 0, Math.PI * 2)); ctx.wash(flood ? '#9fb4b8' : dark ? '#4e4640' : '#a6b07a'); if (dark) for (let k = 0; k < 10; k++) { glow(60 + R() * 240, 160 + R() * 20, 8, 'rgba(255,120,40,.6)'); smokeW(60 + R() * 240, 160, 50, 'rgba(40,34,30,.3)'); } else if (!flood) forestW(170, 14, 5, 'round', 40, 320);
      const ring = () => { ctx.ellipse(180, 172, 170, 26, 0, Math.PI * .02, Math.PI * .98); }; P(ring); brush('#4a4440', 6); pen(.5, .9);
      const tw = () => { ctx.moveTo(166, 176); ctx.lineTo(169, 44); ctx.lineTo(160, 22); ctx.lineTo(173, 34); ctx.lineTo(180, 10); ctx.lineTo(187, 34); ctx.lineTo(200, 22); ctx.lineTo(191, 44); ctx.lineTo(194, 176); ctx.closePath(); };
      P(tw); ctx.wash('#1e1a1c'); ctx.save(); P(tw); ctx.clip(); P(() => ctx.rect(166, 0, 12, 180)); ctx.wash('rgba(200,200,220,.18)'); P(() => { for (let k = 0; k < 5; k++) { ctx.moveTo(171 + k * 4.5, 176); ctx.lineTo(172 + k * 4, 44); } }); pen(.3, .5); ctx.restore(); P(tw); pen(.6, .95);
      if (flood) { water(176, '#9fb4b8'); reflect(176, () => { P(tw); ctx.wash('#1e1a1c'); }, .3); }
      framing(flood ? 'round' : dark ? 'darkrocks' : 'rocks', 'l'); glaze(dark ? 'rgba(150,60,30,.1)' : 'rgba(230,230,240,.06)');
    },
    fordsisen() { riverScene({ sky: 'dusk', ford: true, ground: '#a8a070', subject: () => { moundW(230, 164, 20, 10, '#8aa060'); for (let k = 0; k < 5; k++) { P(() => { ctx.moveTo(224 + k * 3, 152); ctx.lineTo(225 + k * 3, 138); }); pen(.4, .8); } } }); },
    wellinghall() { woods({ trees: 'round', subject: () => { crag(180, 180, 90, 110, { col: '#8a8476', moss: 1 }); waterfallW(172, 188, 80, 176); P(() => { ctx.moveTo(130, 180); ctx.lineTo(130, 120); ctx.quadraticCurveTo(180, 80, 230, 120); ctx.lineTo(230, 180); }); pen(.6, .8); glow(150, 150, 10, 'rgba(160,255,160,.6)'); glow(210, 150, 10, 'rgba(160,255,160,.6)'); } }); },
    dunharrow() { peakScene({ sky: 'dusk', snow: true, ph: 160, subject: () => { P(() => { ctx.moveTo(150, H + 4); ctx.lineTo(220, 176); ctx.lineTo(140, 160); ctx.lineTo(210, 146); ctx.lineTo(160, 132); }); brush('#c8bca0', 4); pen(.4, .7); for (let k = 0; k < 5; k++) pukel(224 - (k % 2) * 80, 178 - k * 14, 3); for (let k = 0; k < 6; k++) tent(60 + k * 14, 186, 5, '#d8ccae'); } }); },
    aldburg() { settle({ sky: 'day', far: 'snow', hill: true, hh: 40, style: 'rohan', roofs: ['#c9a24a', '#b89040'], timber: 1, keep: 'hall', hallRoof: '#c9a24a', size: 12, frame: 'rocks', frameSide: 'r' }); },
    osgiliath(p, t) {
      skyW('dusk', 124); rangeW(126, 6, 16, 40, {}); groundW(132, '#a4a478');
      water(150, '#9fb0b4');
      const city = () => { cluster(70, 140, 2, { stone: STONE.gondor, roofs: ['#5a606c'], gy: () => 148, size: 15 }); cluster(290, 140, 2, { stone: STONE.gondor, roofs: ['#5a606c'], gy: () => 148, size: 15 }); if (!RUIN) { P(() => { ctx.moveTo(150, 152); ctx.lineTo(150, 128); ctx.quadraticCurveTo(180, 102, 210, 128); ctx.lineTo(210, 152); ctx.closePath(); }); ctx.wash('#e2ded2'); ctx.save(); P(() => ctx.rect(180, 100, 40, 60)); ctx.clip(); P(() => { ctx.moveTo(150, 152); ctx.lineTo(150, 128); ctx.quadraticCurveTo(180, 102, 210, 128); ctx.lineTo(210, 152); ctx.closePath(); }); ctx.wash('rgba(50,50,70,.3)'); ctx.restore(); P(() => { ctx.moveTo(150, 152); ctx.lineTo(150, 128); ctx.quadraticCurveTo(180, 102, 210, 128); ctx.lineTo(210, 152); }); pen(.5, .9); } else ruinBlock(180, 152, 50, 30, '#d8d2c4'); const bp = () => { ctx.moveTo(110, 150); ctx.lineTo(250, 150); ctx.lineTo(250, 160); for (let k = 3; k >= 0; k--) { const ax = 128 + k * 35; ctx.lineTo(ax + 15, 160); ctx.quadraticCurveTo(ax, 152, ax - 15, 160); } ctx.lineTo(110, 160); ctx.closePath(); }; if (!RUIN) { P(bp); ctx.wash('#d8d2c2'); pen(.45, .85); } else { ruinBlock(130, 160, 20, 10, '#d8d2c4'); ruinBlock(232, 160, 20, 10, '#d8d2c4'); } };
      city(); reflect(160, city, .3); framing('reeds', 'l'); glaze('rgba(255,220,170,.07)');
    },
    minasmorgul(p, t) {
      const ithil = t < TA(2002);
      skyW('night', 130); crag(40, 205, 110, 140, { col: ithil ? '#8a8a90' : '#4a4a50' }); crag(330, 205, 100, 150, { col: ithil ? '#8a8a90' : '#4a4a50' }); groundW(176, ithil ? '#7a8a6a' : '#4a5048');
      crag(180, 180, 60, 50, { col: ithil ? '#9a9aa0' : '#5a5a60' });
      wallPath([[130, 134], [230, 134]], 12, ithil ? STONE.gondor : ['#9aa8a0', '#3a4440']);
      towerW(180, 134, 18, 104, { fill: ithil ? '#f0f0ea' : '#b8c8c0', cren: false, roof: ithil ? '#dcdcd6' : '#7a8a84' });
      if (!ithil) { glow(180, 80, 70, 'rgba(150,255,190,.3)'); for (let k = 0; k < 8; k++) glow(170 + R() * 20, 50 + R() * 80, 3, 'rgba(180,255,200,.9)'); } else glow(180, 30, 40, 'rgba(240,245,255,.4)');
      path([[180, 180], [200, 190], [170, H + 4]], 4, 14, ithil ? '#c8c4b8' : '#6a6a60');
      glaze(ithil ? 'rgba(200,210,240,.08)' : 'rgba(100,150,130,.12)');
    },
    cirithungol() { darkLand({ subject: () => { crag(220, 190, 90, 130, { col: '#3a3230', peak: .6 }); towerSq(232, 84, 18, 22, { stone: STONE.dark }); towerSq(238, 64, 13, 22, { stone: STONE.dark }); towerSq(242, 44, 9, 22, { stone: STONE.dark }); glow(242, 30, 12, 'rgba(255,120,40,.6)'); path([[150, H + 4], [170, 170], [210, 130], [226, 96]], 6, 2, '#5a4e46'); } }); },
    shelob() {
      P(() => ctx.rect(0, 0, W, H)); ctx.wash('#2a2420');
      // túnel en perspectiva: paredes que convergen a un punto oscuro
      const vx = 210, vy = 96;
      for (let k = 0; k < 7; k++) { const t = k / 6, s = 1 - t * .85; const arch = () => { ctx.moveTo(vx - 190 * s, vy + 120 * s); ctx.bezierCurveTo(vx - 200 * s, vy - 40 * s, vx - 120 * s, vy - 110 * s, vx, vy - 110 * s); ctx.bezierCurveTo(vx + 120 * s, vy - 110 * s, vx + 200 * s, vy - 40 * s, vx + 190 * s, vy + 120 * s); ctx.closePath(); }; P(arch); ctx.wash(mixC('#3e3630', '#0e0c0a', t)); P(arch); pen(.4, .5 - t * .3); }
      glow(vx, vy + 10, 30, 'rgba(0,0,0,.6)');
      // telarañas
      P(() => { for (let k = 0; k < 22; k++) { const a = Math.PI * (.95 + R() * 1.1), r = 60 + R() * 120; ctx.moveTo(vx + Math.cos(a) * 14, vy + Math.sin(a) * 10); ctx.quadraticCurveTo(vx + Math.cos(a) * r * .5, vy + Math.sin(a) * r * .5 + 8, vx + Math.cos(a) * r, vy + Math.sin(a) * r * .8); } for (let r = 20; r < 120; r += 14) { ctx.moveTo(vx - r, vy - r * .2); ctx.quadraticCurveTo(vx, vy - r * .7 + 10, vx + r, vy - r * .2); } }); brush('rgba(210,214,220,.32)', .5);
      // ojos de Ella-Laraña en la oscuridad
      for (let k = 0; k < 8; k++) { const x = vx - 12 + (k % 4) * 8, y = vy + 2 + Math.floor(k / 4) * 6 + (k % 2) * 2; glow(x, y, 6, 'rgba(160,230,120,.55)'); P(() => ctx.arc(x, y, 1.5, 0, Math.PI * 2)); ctx.wash('#c8f090'); }
      // la luz de Eärendil: ilumina paredes y suelo
      glow(70, 150, 150, 'rgba(225,236,255,.35)'); glow(70, 150, 50, 'rgba(240,246,255,.65)');
      P(() => { ctx.moveTo(0, 200); ctx.quadraticCurveTo(140, 168, W, 182); ctx.lineTo(W, 204); ctx.lineTo(0, 204); ctx.closePath(); }); ctx.wash('rgba(70,62,54,.9)'); ctx.save(); P(() => ctx.rect(0, 160, W, 50)); ctx.clip(); glow(70, 190, 120, 'rgba(220,230,250,.3)'); ctx.restore();
      figureW(62, 192, 7.5, '#1e1c1a'); P(() => ctx.arc(70, 160, 2.4, 0, Math.PI * 2)); ctx.wash('#ffffff'); glow(70, 160, 14, 'rgba(255,255,255,.9)');
      figureW(40, 196, 6.5, '#26221e');
    },
    crossroads() { landmark({ sky: 'dusk', sun: [180, 110], frame: 'round', frameSide: 'both', subject: () => { for (let k = 0; k < 4; k++) { treeW(60 + k * 20, 150 + k * 6, 14 - k * 2, 'round'); treeW(300 - k * 20, 150 + k * 6, 14 - k * 2, 'round'); } path([[180, 132], [170, 160], [180, H + 4]], 3, 30, '#c8bc98'); const s = 10; P(() => ctx.rect(194 - s, 182 - s * 1.2, s * 2, s * 1.2)); ctx.wash('#b4ad9c'); pen(.45, .8); P(() => { ctx.moveTo(194 - s * .9, 182 - s * 1.2); ctx.lineTo(194 - s * .7, 182 - s * 4.6); ctx.lineTo(194 + s * .7, 182 - s * 4.6); ctx.lineTo(194 + s * .9, 182 - s * 1.2); ctx.closePath(); }); ctx.wash('#b4ad9c'); pen(.45, .85); P(() => ctx.ellipse(150, 186, 7, 6, 0, 0, Math.PI * 2)); ctx.wash('#b4ad9c'); pen(.45, .85); for (let k = 0; k < 10; k++) { const a = Math.PI * (1.1 + k * .08); P(() => ctx.arc(150 + Math.cos(a) * 7, 186 + Math.sin(a) * 6, 1.4, 0, Math.PI * 2)); ctx.wash(k % 2 ? '#f4eeda' : '#e8c84a'); } } }); },
    hennethannun() {
      P(() => ctx.rect(0, 0, W, H)); ctx.wash('#2c2622');
      const win = () => { ctx.moveTo(56, 192); ctx.bezierCurveTo(46, 60, 120, 18, 180, 18); ctx.bezierCurveTo(250, 18, 314, 60, 304, 192); ctx.closePath(); };
      ctx.save(); P(win); ctx.clip();
      skyW('dusk', 150); sunW(222, 116, 12, 'rgba(255,190,110,.75)'); rangeW(150, 6, 20, 40, {}); vale(150, { tone: 'green', layers: 2, grass: false });
      // cortina de agua dorada por el sol poniente
      shadeRect(0, 0, W, H, 'rgba(255,170,80,.18)', 'rgba(140,60,40,.22)');
      P(() => { for (let x = 50; x < 310; x += 1.8) { ctx.moveTo(x, 18); ctx.bezierCurveTo(x + 1, 80, x - 1, 140, x + (R() - .5) * 3, 200); } }); brush('rgba(255,236,200,.35)', .9);
      P(() => { for (let x = 52; x < 310; x += 5.5) { const y0 = 18 + R() * 60; ctx.moveTo(x, y0); ctx.bezierCurveTo(x + 1, y0 + 40, x - 1, y0 + 90, x + (R() - .5) * 3, 200); } }); brush('rgba(120,70,50,.28)', .8);
      for (let k = 0; k < 70; k++) { const x = 56 + R() * 250, y = 24 + R() * 170, c = ['rgba(255,220,120,.9)', 'rgba(255,140,90,.85)', 'rgba(255,250,220,.9)'][k % 3]; glow(x, y, 3, c); P(() => ctx.arc(x, y, .6, 0, Math.PI * 2)); ctx.wash('#fff8e0'); }
      glow(222, 116, 90, 'rgba(255,200,120,.35)');
      ctx.restore(); P(win); pen(.8, .95);
      crag(26, 205, 62, 210, { col: '#3e3732' }); crag(334, 205, 62, 210, { col: '#3e3732' });
      P(() => ctx.rect(0, 188, W, 20)); ctx.wash('#2a2420'); glow(180, 192, 120, 'rgba(255,170,90,.2)');
      figureW(112, 196, 7, '#1e1c18'); figureW(134, 197, 6.2, '#2a2620');
    },
    cormallen() { landmark({ sky: 'day', far: 'low', frame: 'round', frameSide: 'l', subject: () => { forestW(150, 12, 6, 'round', 200, W); for (let k = 0; k < 5; k++) tent(110 + k * 30, 176, 9, k % 2 ? '#e8e0cc' : '#d8c8a0'); for (let k = 0; k < 6; k++) banner(100 + k * 30, 170, ['#1d1d1d', '#2e6a3a', '#2f5d8a'][k % 3], 30); for (let k = 0; k < 12; k++) figureW(90 + R() * 200, 190 + R() * 6, 3.5); } }); },
    cairandros() { fort({ style: 'gondor', water: true, sky: 'day', far: 'low', banner: '#f2efe6', scale: .7 }); },
    emynarnen() { settle({ sky: 'day', far: 'low', mid: 'forest', hill: true, hh: 46, style: 'gondor', roofs: ['#5a606c'], rows: 1, keep: 'sq', keepH: 40, troof: '#5a606c', frame: 'round' }); },
    rauros() { skyW('day', 100); rangeW(102, 5, 16, 36, {}); mountainW(180, 108, 30, 60, { fill: '#8a8478' }); water(108, '#9fb0b4', 130); crag(30, 205, 100, 110, { col: '#8a8476', moss: 1 }); crag(330, 205, 100, 116, { col: '#8a8476', moss: 1 }); waterfallW(92, 268, 128, 196, '#d8e2e2'); for (let k = 0; k < 10; k++) { P(() => ctx.ellipse(90 + R() * 180, 190, 30, 10, 0, 0, Math.PI * 2)); ctx.soft('rgba(255,255,255,.6)', 4); } for (let k = 0; k < 5; k++) { P(() => ctx.arc(180, 220, 80 + k * 3, Math.PI * 1.15, Math.PI * 1.85)); ctx.L.save(); ctx.L.filter = `blur(${1.5 * ctx.fs}px)`; ctx.L.strokeStyle = ['rgba(255,80,80,.2)', 'rgba(255,200,80,.2)', 'rgba(120,220,120,.2)', 'rgba(80,140,255,.2)', 'rgba(160,90,220,.2)'][k]; ctx.L.lineWidth = 3; ctx.L.stroke(); ctx.L.restore(); } glaze('rgba(220,235,245,.07)'); },
    amonhen() { landmark({ sky: 'day', far: 'low', hill: true, hh: 90, hw: 90, rocks: 8, frame: 'round', subject: () => { crag(180, 104, 34, 16, { col: '#a09888' }); for (const dx of [-6, 6]) { P(() => ctx.rect(180 + dx - 1.5, 76, 3, 14)); ctx.wash('#c8c0ac'); pen(.3, .8); } P(() => { ctx.moveTo(170, 76); ctx.lineTo(190, 76); ctx.lineTo(188, 72); ctx.lineTo(186, 64); ctx.lineTo(174, 64); ctx.lineTo(172, 72); ctx.closePath(); }); ctx.wash('#d0c8b4'); pen(.4, .85); for (let k = 0; k < 6; k++) { P(() => ctx.rect(176, 90 + k * 2, 8, 2)); ctx.wash('#b8b0a0'); } } }); },
    erech() { landmark({ sky: 'night', far: 'snow', hill: true, hh: 50, hillCol: '#6a7258', subject: () => { P(() => ctx.arc(180, 120, 18, 0, Math.PI * 2)); ctx.wash('#1a1818'); ctx.save(); P(() => ctx.arc(180, 120, 18, 0, Math.PI * 2)); ctx.clip(); P(() => ctx.arc(172, 112, 8, 0, Math.PI * 2)); ctx.soft('rgba(200,200,220,.25)', 3); ctx.restore(); P(() => ctx.arc(180, 120, 18, 0, Math.PI * 2)); pen(.6, .9); for (let k = 0; k < 14; k++) glow(60 + R() * 240, 140 + R() * 50, 4, 'rgba(200,230,255,.5)'); } }); },
    pelargir() { haven({ side: 'l', style: 'gondor', sky: 'day', river: true, ships: 3, towers: 2, roofs: ['#5a606c'] }); },
    linhir() { settle({ sky: 'day', far: 'low', style: 'gondor', roofs: ['#5a606c', '#6a5a50'], water: 1, waterY: 172, rows: 2, keep: 'sq', keepH: 40, troof: '#5a606c' }); },
    dolamroth() { fort({ style: 'gondor', water: true, sky: 'dusk', banner: '#2f5d8a', troof: '#3f5a7a', keepRoof: '#3f5a7a', glaze: 'rgba(220,230,255,.07)' }); },
    edhellond() { haven({ side: 'l', style: 'elf', sky: 'dusk', ships: 1, towers: 1 }); },
    amondin(p, t) { beaconScene(p, t, { x: 180 }); }, eilenach(p, t) { beaconScene(p, t, { x: 150 }); }, nardol(p, t) { beaconScene(p, t, { x: 210 }); }, erelas(p, t) { beaconScene(p, t, { x: 170 }); }, minrimmon(p, t) { beaconScene(p, t, { x: 200 }); }, calenhad(p, t) { beaconScene(p, t, { x: 160 }); },
    halifirien(p, t) { beaconScene(p, t, { x: 190 }); },
    morannon() { darkLand({ subject: () => { crag(50, 200, 90, 150, { col: '#2e2826' }); crag(310, 200, 90, 150, { col: '#2e2826' }); towerSq(80, 120, 20, 70, { stone: STONE.dark }); towerSq(286, 120, 20, 70, { stone: STONE.dark }); P(() => ctx.rect(110, 120, 150, 66)); ctx.wash('#262022'); ctx.save(); P(() => ctx.rect(110, 120, 150, 66)); ctx.clip(); P(() => { for (let k = 0; k < 14; k++) { ctx.moveTo(110 + k * 11, 120); ctx.lineTo(110 + k * 11, 186); } for (let k = 0; k < 6; k++) { ctx.moveTo(110, 120 + k * 11); ctx.lineTo(260, 120 + k * 11); } }); pen(.3, .55); ctx.restore(); P(() => ctx.rect(110, 120, 150, 66)); pen(.6, .9); for (let k = 0; k < 10; k++) glow(120 + k * 14, 116, 3, 'rgba(255,130,50,.7)'); } }); },
    durthang() { fort({ style: 'dark', sky: 'dark', far: 'dark', dark: true, troof: '#2a2422' }); },
    isenmouthe() { darkLand({ subject: () => { crag(40, 196, 80, 110, { col: '#2e2826' }); crag(320, 196, 80, 110, { col: '#2e2826' }); wallPath([[100, 176], [260, 176]], 26, STONE.dark); for (const x of [120, 180, 240]) towerSq(x, 178, 14, 52, { stone: STONE.dark }); for (let k = 0; k < 8; k++) glow(110 + R() * 140, 150 + R() * 20, 3, 'rgba(255,130,50,.7)'); } }); },
    mountdoom() { skyW('dark', 160); glow(180, 40, 160, 'rgba(255,90,30,.3)'); rangeW(165, 8, 20, 50, { dark: 1, fill: '#3a2e2a' }); const px = mountainW(180, 175, 150, 140, { dark: 1, fill: '#3a302c' }); glow(px, 40, 40, 'rgba(255,120,30,.8)'); smokeW(px, 30, 50, 'rgba(30,22,20,.5)'); for (const [dx, len] of [[-10, 110], [14, 90], [-30, 70]]) { P(() => { ctx.moveTo(px + dx * .3, 42); ctx.bezierCurveTo(px + dx, 80, px + dx * 2, 110, px + dx * 3, 42 + len); }); brush('rgba(255,110,30,.85)', 2.4); glow(px + dx * 2, 42 + len * .7, 12, 'rgba(255,110,30,.45)'); } groundW(176, '#3a302a'); framing('darkrocks', 'l'); glaze('rgba(150,50,20,.12)'); },
    umbar() { haven({ layout: 'bay', side: 'l', style: 'numenor', sky: 'dusk', ships: 3, white: false, sail: '#2a2224', towers: 2, roofs: ['#8a4a3a', '#6a5a4a'], glaze: 'rgba(200,140,100,.1)' }); },
    // ----- La Comarca -----
    gamoburgo() { shire({ water: true, houses: [[80, 180, 24], [140, 182, 20]], hill: true, hx: 240, hw: 90, hh: 40, smials: [[220, 6], [260, 6]] }); },
    greatsmials() { shire({ hill: true, hh: 60, hw: 150, smials: [[100, 6], [140, 7], [180, 8], [220, 7], [260, 6]] }); },
    overhill() { shire({ hill: true, hh: 40, hw: 120, smials: [[150, 6], [200, 6]], houses: [[290, 184, 22]] }); },
    woodhall() { shire({ smials: [], houses: [[150, 182, 22], [200, 184, 20]], subject: () => forestW(170, 14, 9, 'round', 0, 120), frame: 'round', frameSide: 'r' }); },
    longbottom() { shire({ houses: [[260, 178, 26]], subject: () => { P(() => { for (let r = 0; r < 6; r++) for (let k = 0; k < 24; k++) { const x = 20 + k * 9 + r * 2, y = 172 + r * 5; ctx.moveTo(x, y); ctx.lineTo(x - 2, y - 4); ctx.moveTo(x, y); ctx.lineTo(x + 2, y - 4); ctx.moveTo(x, y); ctx.lineTo(x, y - 5); } }); brush('rgba(80,110,50,.8)', 1.2); pen(.25, .5); } }); },
    greendragon() { shire({ water: true, houses: [[190, 180, 46, '#5a7a4a']], subject: () => { P(() => { ctx.moveTo(220, 160); ctx.lineTo(236, 160); ctx.moveTo(232, 160); ctx.lineTo(232, 164); }); pen(.5, .9); P(() => ctx.rect(226, 164, 12, 9)); ctx.wash('#e8dcc0'); pen(.35, .8); P(() => { ctx.moveTo(228, 170); ctx.quadraticCurveTo(232, 164, 236, 169); }); brush('#3e7a3e', 1.4); } }); },
    threefarthing() { shire({ subject: () => { stonesW([[180, 186, 6]], '#c8c0ac'); } }); },
    maggot() { shire({ houses: [[170, 180, 36, '#6a5a3a'], [240, 184, 22, '#7a6a4a']], subject: () => { for (let k = 0; k < 20; k++) { const x = 60 + R() * 260, y = 186 + R() * 10; P(() => ctx.arc(x, y, 2, Math.PI, 0)); ctx.wash('#e6dac0'); pen(.25, .6); } P(() => { ctx.moveTo(40, 190); ctx.lineTo(320, 190); for (let k = 0; k < 20; k++) { ctx.moveTo(40 + k * 14, 190); ctx.lineTo(40 + k * 14, 183); } }); pen(.4, .8); } }); },
    // ----- Montañas y pasos -----
    thorinhalls() { mountainGate({ sky: 'dusk', light: true, stair: true }); },
    andrath() { peakScene({ sky: 'day', ph: 80, pass: true, fill: '#9a9a80' }); },
    mountgram() { fort({ style: 'dark', sky: 'dusk', far: 'rock', dark: true, troof: '#2a2422' }); },
    pasoalto() { peakScene({ sky: 'day', snow: true, pass: true, ph: 150 }); },
    redhorn() { peakScene({ sky: 'day', snow: true, ph: 180, fill: '#9a6a5a', storm: true, pass: true }); },
    bridgekd() { P(() => ctx.rect(0, 0, W, H)); ctx.wash('#1a1614'); for (let k = 0; k < 8; k++) { const x = 20 + k * 46, w = 8; P(() => ctx.rect(x - w / 2, 0, w, 150)); ctx.wash('#3a3230'); P(() => ctx.rect(x, 0, w / 2, 150)); ctx.wash('rgba(0,0,0,.3)'); P(() => ctx.rect(x - w / 2, 0, w, 150)); pen(.4, .6); } glow(280, 170, 140, 'rgba(255,110,30,.4)'); P(() => ctx.rect(0, 150, W, 60)); ctx.wash('#0c0a08'); P(() => { ctx.moveTo(-10, 152); ctx.quadraticCurveTo(180, 130, W + 10, 152); ctx.lineTo(W + 10, 156); ctx.quadraticCurveTo(180, 134, -10, 156); ctx.closePath(); }); ctx.wash('#5a4e46'); pen(.5, .9); figureW(176, 140, 4.4, '#d8d8d8'); glow(176, 126, 6, 'rgba(255,255,255,.7)'); P(() => { ctx.moveTo(300, 150); ctx.bezierCurveTo(280, 100, 320, 60, 300, 30); ctx.bezierCurveTo(330, 60, 350, 100, 330, 150); ctx.closePath(); }); ctx.soft('rgba(20,10,8,.85)', 3); glow(312, 90, 50, 'rgba(255,120,30,.6)'); for (let k = 0; k < 12; k++) { P(() => ctx.ellipse(300 + R() * 40, 40 + R() * 100, 6, 14, 0, 0, Math.PI * 2)); ctx.soft('rgba(255,150,50,.6)', 3); } },
    mirrormere() { landmark({ sky: 'dusk', far: 'snow', farMax: 90, frame: 'pine', frameSide: 'l', subject: () => { const peaks = () => { mountainW(120, 150, 70, 90, { snow: 1 }); mountainW(250, 150, 80, 100, { snow: 1 }); }; peaks(); water(150, '#3e5260', 186); reflect(150, peaks, .5); for (let k = 0; k < 7; k++) glow(140 + k * 16, 160 + (k % 3) * 4, 2, 'rgba(255,255,240,.9)'); stonesW([[260, 192, 4]], '#a8a090'); groundW(186, '#8a9068'); } }); },
    zirak() { peakScene({ sky: 'day', snow: true, ph: 185, subject: () => { towerW(180, 14, 6, 10, { fill: '#e8e8e8', cren: false }); for (let k = 0; k < 3; k++) { const x = 90 + k * 100; P(() => { ctx.moveTo(x, 60); ctx.lineTo(x + 6, 50); ctx.lineTo(x + 3, 58); ctx.lineTo(x + 10, 46); }); brush('rgba(255,255,220,.9)', 1.4); } } }); },
    framsburg() { settle({ sky: 'dusk', far: 'snow', hill: true, hh: 44, style: 'rohan', roofs: ['#8a6a3a', '#a07a3a'], timber: 1, keep: 'hall', hallRoof: '#8a6a3a', walls: 1, size: 12, frame: 'pine' }); },
    tolbrandir() { skyW('day', 110); rangeW(112, 6, 20, 46, {}); water(120, '#93a8ae'); const isl = () => { crag(180, 170, 28, 140, { col: '#8a8476', moss: 1 }); forestW(36, 4, 4, 'pine', 160, 200); }; isl(); reflect(170, isl, .35); framing('round', 'l'); glaze('rgba(220,230,240,.07)'); },
    sarngebir() { riverScene({ sky: 'day', rapids: true, frame: 'rocks', subject: () => { crag(40, 180, 70, 60, { col: '#8a8476' }); crag(330, 180, 70, 70, { col: '#8a8476' }); } }); },
    entwade() { riverScene({ sky: 'day', ford: true, ground: '#b4b080', midCol: '#a8a878' }); },
    aglarond() { P(() => ctx.rect(0, 0, W, H)); ctx.wash('#1e1c22'); for (let k = 0; k < 40; k++) { const x = R() * W, w = 3 + R() * 8, top = R() < .5; P(() => { if (top) { ctx.moveTo(x - w, 0); ctx.lineTo(x, 20 + R() * 80); ctx.lineTo(x + w, 0); } else { ctx.moveTo(x - w, H); ctx.lineTo(x, H - 20 - R() * 80); ctx.lineTo(x + w, H); } ctx.closePath(); }); ctx.wash(['#c8d4e8', '#e8d8f0', '#d8f0e8', '#f0e8d0'][k % 4]); pen(.3, .7); } for (let k = 0; k < 30; k++) glow(R() * W, R() * H, 6 + R() * 8, 'rgba(240,240,255,.4)'); glow(180, 110, 70, 'rgba(255,230,190,.35)'); water(150, '#4a5a7a', 175); },
    teeth() { darkLand({ subject: () => { crag(70, 190, 100, 120, { col: '#2e2826' }); crag(290, 190, 100, 120, { col: '#2e2826' }); towerSq(80, 80, 20, 60, { stone: STONE.dark }); towerSq(280, 80, 20, 60, { stone: STONE.dark }); glow(80, 50, 10, 'rgba(255,120,40,.7)'); glow(280, 50, 10, 'rgba(255,120,40,.7)'); } }); },
    nurn() { landmark({ sky: 'dark', sea: true, far: 'dark', frame: 'darkrocks', frameSide: 'r', waterCol: '#6a6a60', subject: () => { P(() => { ctx.moveTo(-10, 160); ctx.quadraticCurveTo(160, 150, 250, 176); ctx.lineTo(250, H + 4); ctx.lineTo(-10, H + 4); ctx.closePath(); }); ctx.wash('#6a6448'); P(() => { for (let k = 0; k < 14; k++) { ctx.moveTo(0, 166 + k * 3); ctx.lineTo(230, 170 + k * 3); } }); pen(.3, .5); for (let k = 0; k < 6; k++) figureW(40 + k * 30, 190, 3, '#3a3430'); } }); },
    // ----- Beleriand y Gondor (más) -----
    harlond_g() { haven({ side: 'l', style: 'gondor', sky: 'day', river: true, ships: 2, towers: 1 }); },
    calembel() { settle({ sky: 'day', far: 'snow', style: 'gondor', roofs: ['#6a5a50', '#5a606c'], rows: 2, water: 1, waterY: 176, size: 13, frame: 'round' }); },
    ethring() { settle({ sky: 'dusk', far: 'low', style: 'gondor', roofs: ['#6a5a50'], rows: 2, size: 13, road: [[300, H + 4], [260, 180], [220, 176]], frame: 'round', frameSide: 'l' }); },
    sarnathrad() { riverScene({ sky: 'day', far: 'rock', ford: true, rapids: true }); },
    aglon() { peakScene({ sky: 'dusk', ph: 110, pass: true, dark: false }); },
    tumhalad() { landmark({ sky: 'dusk', far: 'low', midCol: '#9a9470', subject: () => { for (let k = 0; k < 5; k++) stonesW([[70 + k * 55, 186 - (k % 2) * 6, 3]], '#a8a090'); for (let k = 0; k < 4; k++) { const x = 90 + k * 60; P(() => { ctx.moveTo(x, 190); ctx.lineTo(x + 2, 168); }); pen(.4, .8); } } }); },
    teiglincross() { riverScene({ sky: 'day', ford: true, banks: 'forest' }); },
    thoronath() { peakScene({ sky: 'day', snow: true, ph: 170, pass: true, subject: () => { eagleW(100, 50, .25); eagleW(260, 40, .2); } }); },
    amonereb() { landmark({ sky: 'dusk', hill: true, hh: 70, hw: 80, rocks: 6, frame: 'rocks', frameSide: 'l' }); },
    ondosto() { settle({ sky: 'day', far: 'rock', hill: true, hh: 36, style: 'numenor', roofs: ['#3f5a7a', '#6a5a50'], rows: 2, size: 13, extra: () => { crag(320, 190, 50, 60, { col: '#c8c0ac' }); } }); },
    meneltarmaS() { peakScene({ sky: 'day', ph: 175, fill: '#8a9a6a', subject: () => { P(() => { ctx.moveTo(160, H); ctx.quadraticCurveTo(230, 160, 150, 120); ctx.quadraticCurveTo(210, 90, 170, 50); ctx.quadraticCurveTo(190, 30, 180, 14); }); brush('rgba(240,234,214,.9)', 2); pen(.3, .6); for (let k = 0; k < 3; k++) eagleW(120 + k * 70, 30 + k * 6, .12); } }); },
    armenelos() { settle({ sky: 'day', far: 'low', hill: true, hh: 50, hw: 120, style: 'numenor', roofs: ['#3f5a7a', '#c9a24a', '#e8e4da'], walls: 1, keep: 'tower', keepH: 84, troof: '#c9a24a', size: 13, frame: 'round', frameSide: 'r' }); },
    lammoth() { landmark({ sky: 'night', sea: true, waterCol: '#5a6470', frame: 'darkrocks', frameSide: 'l', subject: () => { crag(300, 190, 90, 90, { col: '#3e3a38' }); mist(150, 30, .4); } }); },
    nandungortheb() { woods({ trees: 'dead', dark: true, subject: () => { P(() => { for (let w = 0; w < 4; w++) { const cx = 60 + w * 80, cy = 60 + (w % 2) * 30; for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 30, cy + Math.sin(a) * 30); } for (let r = 6; r < 30; r += 6) { ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, Math.PI * 2); } } }); brush('rgba(230,230,230,.4)', .5); } }); },
    druadan() { woods({ trees: 'round', subject: () => { pukel(180, 190, 10); } }); },
    willow() { CREATURE_X.hombresauce(); },
    dolbaran() { landmark({ sky: 'night', hill: true, hh: 50, hillCol: '#5e6a50', far: 'snow', subject: () => { glow(186, 132, 10, 'rgba(255,170,80,.6)'); for (let k = 0; k < 4; k++) figureW(170 + k * 9, 140, 3, '#2a2a28'); } }); },
    midgewater() { marsh({ far: true }); },
    nimrodel() { woods({ trees: 'mallorn', subject: () => { crag(200, 170, 50, 40, { col: '#a8a090', moss: 1 }); waterfallW(194, 206, 130, 172); water(172, '#a8c0c0', 186); } }); },
    deadmarshes() { marsh({ lights: true, dead: true, sky: 'dusk', ground: '#6a6a50', waterCol: '#7a8478', glaze: 'rgba(120,130,110,.12)' }); },
    romenna() { haven({ layout: 'bay', side: 'r', style: 'numenor', sky: 'dusk', ships: 3, towers: 2, sun: [80, 110] }); },
    emerie() { landmark({ sky: 'day', far: 'low', frame: 'round', frameSide: 'r', subject: () => { houseW(120, 166, 26, 14, '#3f5a7a', { wall: '#e8e4da' }); for (let k = 0; k < 18; k++) sheep(60 + R() * 240, 176 + R() * 20); } }); },
    andunie() { haven({ side: 'l', style: 'numenor', sky: 'dusk', ships: 2, towers: 2, cliff: true }); },
    eldalonde() { haven({ layout: 'bay', side: 'r', style: 'numenor', sky: 'day', ships: 2, towers: 1, glaze: 'rgba(200,240,200,.08)' }); },
    nindamos() { haven({ side: 'l', style: 'numenor', sky: 'day', ships: 3, towers: 0, white: false, roofs: ['#6a5a50', '#8a6a4a'] }); },
  });
  {
    // los puertos «desnudos» (Losgar) no llevan edificios
    const h0 = haven; haven = function (o) { if (!o.bare) return h0(o); const c = Object.assign({}, o, { towers: 0 }); const cl = cluster; cluster = () => {}; try { h0(c); } finally { cluster = cl; } };
  }
  // las que aún usan el lugar genérico: composición por tipo
  const genericPlace0 = genericPlace;
  genericPlace = function (p, t, st) {
    const c = placeCtx(p, t), k = p.k;
    if (c.mordor || k === 'dark') return darkLand({ subject: () => darkTowerW(180, 170, 5, false) });
    if (k === 'haven') return haven({ layout: R() < .5 ? 'bay' : 'quay', side: R() < .5 ? 'l' : 'r', style: 'north', sky: 'day' });
    if (k === 'city') return settle({ sky: 'day', far: c.mtn ? (c.snow ? 'snow' : 'rock') : 'low', hill: true, walls: 1, keep: 'sq', style: 'north', roofs: ['#6a5a4a', '#8a5a3a'], frame: 'round' });
    if (k === 'village') return c.shire ? shire({ houses: [[120, 182, 22], [200, 184, 26], [270, 182, 20]] }) : settle({ sky: 'day', style: 'bree', rows: 2, size: 13, frame: 'round' });
    if (k === 'fort') return fort({ style: 'north', far: c.mtn ? 'snow' : null });
    if (k === 'tower') return landmark({ sky: 'day', hill: true, subject: () => towerW(180, 140, 14, 80, { fill: '#e2ded2', roof: '#5a606c' }) });
    if (k === 'dwarf') return mountainGate({ light: true, snow: c.snow });
    if (k === 'elf') return settle({ sky: 'gold', mid: 'forest', trees: c.golden ? 'mallorn' : 'round', style: 'elf', rows: 1, keep: 'tower', troof: '#6f86a0', frame: c.golden ? 'mallorn' : 'round' });
    if (k === 'beacon') return beaconScene(p, t, {});
    if (c.inForest) return woods({ trees: c.golden ? 'mallorn' : 'round' });
    if (c.mtn) return peakScene({ snow: c.snow, pass: true });
    if (c.seaNear) return landmark({ sea: true, frame: 'rocks' });
    return landmark({ sky: 'day', far: 'low', hill: true });
  };
  // ================= paisaje 2: campiña por planos, cielos húmedos, árbol de encuadre =================
  function hex3(c) { if (c[0] === '#') { const n = parseInt(c.slice(1, 7), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; } const m = c.match(/[\d.]+/g); return [+m[0], +m[1], +m[2]]; }
  function mixC(a, b, t, al) { const A = hex3(a), B = hex3(b), f = (i) => Math.round(A[i] + (B[i] - A[i]) * t); return al == null ? `rgb(${f(0)},${f(1)},${f(2)})` : `rgba(${f(0)},${f(1)},${f(2)},${al})`; }
  const VALE = {
    green: { far: '#a7b4a6', mid: '#9aac6c', near: '#6e8443', fields: ['#c2b86e', '#8ea456', '#b3ad62', '#a4b468', '#d0c27c'], hedge: '#3e5030', fol: ['#6f8250', '#3f4e30', '#9aa870'] },
    shire: { far: '#aebaa2', mid: '#a6b86c', near: '#78913e', fields: ['#cfc070', '#97b058', '#bcb664', '#a9bf66', '#dccb7e', '#8aa24c'], hedge: '#40562e', fol: ['#75884e', '#3f502e', '#a5b474'] },
    dry: { far: '#b9b4a2', mid: '#b4a878', near: '#8a8456', fields: ['#cdb987', '#b0a06a', '#c6b37a'], hedge: '#5a5838', fol: ['#7e8058', '#4a4c34', '#a8a678'] },
    rohan: { far: '#b7b6a2', mid: '#b9ac70', near: '#8e8a48', fields: ['#d4be76', '#bba862', '#a9a65c'], hedge: '#5e5a34', fol: ['#7e8656', '#4a5032', '#aaa874'] },
    moor: { far: '#a8a8a0', mid: '#8e9070', near: '#6a6c4c', fields: ['#8c7a5a', '#9a9068', '#7a7c58'], hedge: '#4a4a36', fol: ['#5e6648', '#363c2c', '#8a8e6a'] },
    dark: { far: '#6e6460', mid: '#5a4c44', near: '#3a302a', fields: ['#4a3c34', '#5a4a3c'], hedge: '#2a221e', fol: ['#4a4436', '#2a2620', '#6a6250'] },
    snow: { far: '#c8ced6', mid: '#dfe2e2', near: '#c4c8c4', fields: ['#eef0ee', '#d4d8d6'], hedge: '#6a7068', fol: ['#5a6a5a', '#33403a', '#8a9888'] },
    night: { far: '#4a5262', mid: '#3c4842', near: '#262e24', fields: ['#3a4436', '#465040', '#343c30'], hedge: '#1a2018', fol: ['#34402e', '#1c241a', '#4a5640'] },
    gold: { far: '#c4bc94', mid: '#c2b46e', near: '#9a8c44', fields: ['#dcc27a', '#c9b260', '#b8ac5a'], hedge: '#6a5a2c', fol: ['#cda748', '#8f6c2c', '#ecd690'] },
  };
  // dabs de follaje pequeños (árboles lejanos): sin lápiz
  function dabTree(x, y, r, pal, a) {
    P(() => ctx.ellipse(x, y - r * .7, r, r * 1.05, 0, 0, Math.PI * 2)); ctx.globalAlpha = a ?? 1; ctx.wash(pal[0]);
    P(() => ctx.ellipse(x + r * .35, y - r * .5, r * .7, r * .8, 0, 0, Math.PI * 2)); ctx.wash(pal[1]);
    P(() => ctx.ellipse(x - r * .35, y - r * .95, r * .55, r * .55, 0, 0, Math.PI * 2)); ctx.wash(pal[2]); ctx.globalAlpha = 1;
  }
  // campiña: varios planos ondulados con campos, setos, arboledas y sombras de nube
  function vale(hz, o = {}) {
    const T = Object.assign({}, VALE[o.tone || 'green'], o.T || {}), n = o.layers || 4, y1 = o.until ?? H + 4, ys = [];
    const g = ctx.createLinearGradient(0, hz, 0, H); g.addColorStop(0, T.far); g.addColorStop(.4, T.mid); g.addColorStop(1, T.near); ctx.fillStyle = g; ctx.fillRect(0, hz - 1, W, H - hz + 3);
    for (let li = 0; li < n; li++) {
      const f = li / Math.max(1, n - 1), top = hz + (y1 - hz) * (Math.pow(li / n, 1.35) * .92) + 1, amp = (o.roll ?? 1) * (2 + f * 16), ph = R() * 10, fr = .008 + R() * .012;
      const yAt = (x) => top + amp * (.5 * Math.sin(x * fr + ph) + .3 * Math.sin(x * fr * 2.6 + ph * 3) - .55);
      ys.push(yAt);
      const shape = () => { ctx.moveTo(-6, H + 6); for (let x = -6; x <= W + 6; x += 5) ctx.lineTo(x, yAt(x)); ctx.lineTo(W + 6, H + 6); ctx.closePath(); };
      const base = mixC(li ? T.mid : T.far, T.near, Math.pow(f, 1.2) * (li ? 1 : .3));
      P(shape); ctx.wash(base);
      ctx.save(); P(shape); ctx.clip();
      // luz en la cresta, sombra hacia abajo
      shadeRect(0, top - amp, W, top + 30 + f * 30, 'rgba(255,248,214,.28)', 'rgba(255,248,214,0)');
      // campos en perspectiva
      if (o.fields !== false && f < .99) {
        const rows = 2 + Math.round(f * 2), depth = (y1 - hz) / n * (1.2 + f);
        for (let r = 0; r < rows; r++) {
          let x = -20 - R() * 40; const fh = depth / rows;
          while (x < W + 20) {
            const fw = (30 + R() * 70) * (.5 + f), y0 = top + r * fh, sk = (R() - .5) * 8;
            const fp = () => { ctx.moveTo(x, yAt(x) + r * fh + 1); ctx.lineTo(x + fw, yAt(x + fw) + r * fh + 1); ctx.lineTo(x + fw + sk, yAt(x + fw) + (r + 1) * fh); ctx.lineTo(x + sk, yAt(x) + (r + 1) * fh); ctx.closePath(); };
            ctx.globalAlpha = .45 + R() * .3; P(fp); ctx.wash(T.fields[Math.floor(R() * T.fields.length)]); ctx.globalAlpha = 1;
            if (R() < .35) { P(() => { for (let k = 1; k < 5 + f * 6; k++) { const yy = y0 + k * fh / (6 + f * 6); ctx.moveTo(x + 2, yAt(x) + yy - top); ctx.lineTo(x + fw - 2, yAt(x + fw) + yy - top); } }); brush(mixC(T.hedge, base, .6, .25), .5 + f * .6); }
            // seto: línea de manchas oscuras con algún árbol
            if (o.hedges !== false) {
              P(() => { for (let k = 0; k <= 8; k++) { const xx = x + k / 8 * fw, yy = yAt(xx) + (r + 1) * fh - 1 + (R() - .5); const rr = .6 + f * 1.3 + R() * .5; ctx.moveTo(xx + rr, yy); ctx.ellipse(xx, yy, rr * 1.3, rr, 0, 0, Math.PI * 2); } }); ctx.globalAlpha = .7; ctx.wash(T.hedge); ctx.globalAlpha = 1;
              if (R() < .5) dabTree(x + R() * fw, yAt(x) + (r + 1) * fh, 1.4 + f * 3.6, T.fol, .9);
            }
            x += fw + sk;
          }
        }
      }
      // arboledas
      const groves = o.groves ?? 2;
      for (let k = 0; k < groves; k++) { if (R() < .3) continue; const gx = R() * W, gn = 3 + Math.floor(R() * 6); for (let j = 0; j < gn; j++) { const xx = gx + (j - gn / 2) * (2.5 + f * 6) + (R() - .5) * 4; dabTree(xx, yAt(xx) + 2 + f * 6 + R() * 2, (1.6 + f * 4.5) * (.7 + R() * .6), T.fol); } }
      // sombra de nube
      if (R() < .6) { P(() => ctx.ellipse(R() * W, top + 10 + f * 20, 50 + R() * 70, 6 + f * 14, 0, 0, Math.PI * 2)); ctx.globalAlpha = .5; ctx.soft('rgba(50,60,70,.35)', 8); ctx.globalAlpha = 1; }
      // pinceladas de textura
      P(() => { for (let k = 0; k < 18 + f * 30; k++) { const xx = R() * W, yy = yAt(xx) + 3 + R() * (12 + f * 40); ctx.moveTo(xx, yy); ctx.lineTo(xx + 4 + R() * (6 + f * 18), yy + (R() - .5) * 1.5); } }); brush(mixC(T.hedge, base, .4, .22), .6 + f * 1.4);
      ctx.restore();
      // cresta a lápiz, con huecos
      const cr = []; for (let x = -6; x <= W + 6; x += 6) cr.push([x, yAt(x)]); PA = .35 + f * .6; pline(cr, .35 + f * .2, .55, .25); PA = 1;
      if (li < n - 1) mist(top + 4, 4 + f * 4, .22 * (1 - f));
    }
    // primer plano: hierba
    if (o.grass !== false) {
      const gy = ys[n - 1](W / 2) + 10;
      for (let k = 0; k < 3; k++) { P(() => { for (let i = 0; i < 70; i++) { const x = R() * W, y = gy + R() * (H - gy) + 6, h = 3 + (y - gy) * .14 + R() * 4; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + (R() - .5) * 2, y - h * .5, x + (R() - .5) * 4, y - h); } }); brush([mixC(T.near, '#2a3418', .45, .55), mixC(T.near, '#e8e0a0', .35, .5), mixC(T.near, '#5a6a30', .2, .6)][k], .7); }
      for (let i = 0; i < 18; i++) { const ff = R(); tufts(R() * W, gy + 6 + ff * (H - gy), 3 + ff * 6, .3 + ff * .3); }
      if (o.flowers) for (let i = 0; i < 40; i++) { P(() => ctx.arc(R() * W, gy + 4 + R() * (H - gy), .7 + R() * .8, 0, Math.PI * 2)); ctx.wash(o.flowers[i % o.flowers.length]); }
    }
    return ys;
  }

  // ---------- nubes acuareladas: masas suaves, base gris, cima iluminada ----------
  cloudW = function (x, y, w, kind) {
    const dark = kind === 'dark' || kind === 'night', dusk = kind === 'dusk' || kind === 'gold';
    const puffs = [], n = 6 + Math.floor(R() * 5);
    for (let i = 0; i < n; i++) { const t = R(), hump = 1 - Math.pow(Math.abs(t - .5) * 2, 1.6); const r = w * (.07 + R() * .07) * (.5 + hump); puffs.push([x - w / 2 + t * w, y - r * (.3 + hump * .9) + (R() - .5) * 4, r]); }
    const body = (dy, sc) => P(() => { for (const [px, py, r] of puffs) { ctx.moveTo(px + r * sc, py + dy); ctx.ellipse(px, py + dy, r * sc, r * sc * .82, 0, 0, Math.PI * 2); } ctx.moveTo(x + w * .5, y); ctx.ellipse(x, y, w * .5, w * .045, 0, 0, Math.PI * 2); });
    body(3, 1.04); ctx.soft(dark ? 'rgba(20,14,14,.5)' : dusk ? 'rgba(140,104,120,.42)' : 'rgba(112,124,146,.42)', 4);
    body(-1, .95); ctx.soft(dark ? 'rgba(96,70,60,.35)' : dusk ? 'rgba(252,228,190,.88)' : 'rgba(252,251,246,.9)', 2.2);
    P(() => { for (const [px, py, r] of puffs) { ctx.moveTo(px - r * .2 + r * .5, py - r * .35); ctx.ellipse(px - r * .2, py - r * .35, r * .5, r * .4, 0, 0, Math.PI * 2); } }); ctx.soft(dusk ? 'rgba(255,246,226,.6)' : 'rgba(255,255,255,.6)', 2.5);
    // base horizontal gris, húmeda
    P(() => ctx.ellipse(x, y + 2, w * .46, 3.5, 0, 0, Math.PI * 2)); ctx.soft(dark ? 'rgba(10,8,8,.4)' : dusk ? 'rgba(150,110,120,.35)' : 'rgba(120,130,150,.35)', 2.5);
    // jirones
    for (let k = 0; k < 2; k++) { P(() => ctx.ellipse(x + (R() - .5) * w * .8, y + 6 + R() * 8, w * (.2 + R() * .3), 1.5 + R() * 2, 0, 0, Math.PI * 2)); ctx.soft(dusk ? 'rgba(250,226,200,.5)' : 'rgba(250,250,246,.5)', 2.5); }
  };
  // ---------- árbol de primer plano que enmarca la escena ----------
  function frameTree(sd, k) {
    const pal = k === 'mallorn' ? ['#c9a640', '#8a6a24', '#efd98e'] : k === 'gold' ? ['#c29a3e', '#7e5c24', '#e6cc84'] : ['#5f7044', '#2f3c26', '#8c9c64'];
    const bark = k === 'mallorn' ? '#cfcabc' : '#54443a', x0 = sd < 0 ? 0 : W, tx = x0 - sd * (14 + R() * 6), lean = sd * (4 + R() * 6);
    // tronco con raíces
    const tr = () => { ctx.moveTo(tx - 16, H + 6); ctx.quadraticCurveTo(tx - 9, H - 8, tx - 9 + lean * .3, 140); ctx.bezierCurveTo(tx - 8 + lean * .5, 90, tx - 6 + lean, 50, tx - 6 + lean, -10); ctx.lineTo(tx + 6 + lean, -10); ctx.bezierCurveTo(tx + 6 + lean, 50, tx + 8 + lean * .5, 90, tx + 9 + lean * .3, 140); ctx.quadraticCurveTo(tx + 10, H - 8, tx + 20, H + 6); ctx.closePath(); };
    P(tr); ctx.wash(bark); ctx.save(); P(tr); ctx.clip();
    shadeRect(tx - 16, 0, tx + 20, 0, sd < 0 ? 'rgba(255,246,220,.25)' : 'rgba(10,8,6,.45)', sd < 0 ? 'rgba(10,8,6,.45)' : 'rgba(255,246,220,.25)', true);
    P(() => { for (let i = 0; i < 40; i++) { const yy = R() * H, xx = tx - 9 + R() * 18 + lean * (1 - yy / H); ctx.moveTo(xx, yy); ctx.bezierCurveTo(xx + 1.5, yy + 5, xx - 1.5, yy + 9, xx + (R() - .5) * 2, yy + 8 + R() * 16); } }); pen(.3, .6);
    for (let i = 0; i < 6; i++) { P(() => ctx.ellipse(tx + (R() - .5) * 14, R() * H, 2 + R() * 4, 4 + R() * 7, 0, 0, Math.PI * 2)); ctx.soft(k === 'mallorn' ? 'rgba(120,130,140,.35)' : 'rgba(100,120,70,.4)', 1.5); }
    ctx.restore(); P(tr); pen(.65, .95);
    // ramas principales hacia dentro
    const tips = [];
    const main = [[16, -.25, 150], [44, -.08, 120], [80, -.2, 80]];
    for (const [yy, a, len] of main) { const ang = sd < 0 ? a : Math.PI - a; boughs(tx + lean * (1 - yy / H), yy, ang, len * .42, 5.5 - yy / 30, 3, tips, bark); }
    // dosel: masas siguiendo las ramas y el borde superior, con huecos de cielo
    const cl = [];
    for (const [a, b] of tips) if (R() < .85) cl.push([a, b - 2, 7 + R() * 7]);
    for (let i = 0; i < 9; i++) { const t = i / 8; cl.push([x0 - sd * (t * 170 + R() * 12), -4 + Math.sin(t * Math.PI) * 10 + R() * 12, 12 + R() * 10 - t * 4]); }
    for (let i = 0; i < 2; i++) cl.push([tx - sd * (6 + R() * 20), 20 + R() * 30, 8 + R() * 6]);
    cl.sort((a, b) => a[1] - b[1]);
    foliage(cl, pal, 10);
    // racimos colgantes
    for (let i = 0; i < 5; i++) { const [a, b] = tips[Math.floor(R() * tips.length)] || [tx, 40]; P(() => { ctx.moveTo(a, b); ctx.quadraticCurveTo(a + (R() - .5) * 6, b + 10, a + (R() - .5) * 8, b + 16 + R() * 10); }); brush(bark, .8); foliage([[a + (R() - .5) * 6, b + 18 + R() * 8, 5 + R() * 4]], pal, 6); }
    // raíces y hierba al pie
    P(() => ctx.ellipse(tx, H - 2, 40, 7, 0, 0, Math.PI * 2)); ctx.soft('rgba(30,28,16,.4)', 3);
    for (let i = 0; i < 12; i++) tufts(tx + (R() - .3) * 70 * -sd * -1, H - R() * 8, 7 + R() * 5, .65);
  }
  // ================= bosques, almenaras, marismas y el Sauce =================
  function fern(x, y, s, col) {
    P(() => { for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * .45, ex = x + Math.cos(a) * s, ey = y + Math.sin(a) * s * .8; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a) * s * .5, y + Math.sin(a) * s * .7 - s * .2, ex, ey + s * .15); for (let j = 1; j < 6; j++) { const t = j / 6, px = lerp(x, ex, t), py = lerp(y, ey, t) - Math.sin(t * Math.PI) * s * .15; ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a - 1) * s * .14 * (1 - t), py + Math.sin(a - 1) * s * .14 * (1 - t)); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a + 1) * s * .14 * (1 - t), py + Math.sin(a + 1) * s * .14 * (1 - t)); } } }); brush(col, Math.max(.5, s * .05));
  }
  woods = function (o) {
    const k = o.trees || 'round', dark = !!o.dark, mal = k === 'mallorn', dead = k === 'dead';
    const fog = dark ? '#56604e' : mal ? '#d8bf72' : '#d6ddc4', deep = dark ? '#161a14' : mal ? '#5e4a1c' : '#3e4c2e';
    const g = ctx.createRadialGradient(W * .55, H * .48, 8, W * .55, H * .48, W * .75); g.addColorStop(0, mixC(fog, '#fffbea', dark ? .05 : .45)); g.addColorStop(1, mixC(fog, deep, .5)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // suelo del bosque
    const gr = ctx.createLinearGradient(0, 140, 0, H); gr.addColorStop(0, mixC(fog, dark ? '#3a3a2c' : mal ? '#c8b06a' : '#8a9458', .6)); gr.addColorStop(1, dark ? '#20221a' : mal ? '#9a8444' : '#5a6a36'); ctx.fillStyle = gr; ctx.fillRect(0, 140, W, H - 140);
    const barkBase = mal ? '#cdc8bc' : dark ? '#28241e' : '#56483a';
    const pal = mal ? FOL.mallorn : dark ? ['#3a4630', '#1e2618', '#4e5a3a'] : FOL.round;
    for (let L = 0; L < 5; L++) {
      const f = L / 4, n = [16, 11, 7, 4, 2][L], col = mixC(fog, barkBase, .2 + f * .8), wMul = 1.6 + f * f * 11;
      if (!dead) { const cl = []; for (let i = 0; i < (mal ? 11 + L * 3 : 7 + L * 2); i++) cl.push([R() * W, -8 + R() * (mal ? 40 + (4 - L) * 8 : 16 + (4 - L) * 7), 10 + R() * 10 + f * 8]); foliage(cl, pal.map((c) => mixC(c, fog, (1 - f) * .7)), f > .6 ? 6 : 2); }
      PA = .25 + f * .75;
      for (let i = 0; i < n; i++) {
        let x = R() * W; if (L >= 3) x = R() < .5 ? R() * 80 : W - R() * 80;
        const w = wMul * (.7 + R() * .6), gy = 146 + f * 46 + R() * 5;
        const tr = () => { ctx.moveTo(x - w * 1.9, gy + 2); ctx.quadraticCurveTo(x - w * .9, gy - 3, x - w * .8, gy - 22); ctx.bezierCurveTo(x - w * .7, 80, x - w * .55, 30, x - w * .5, -10); ctx.lineTo(x + w * .5, -10); ctx.bezierCurveTo(x + w * .55, 30, x + w * .7, 80, x + w * .8, gy - 22); ctx.quadraticCurveTo(x + w * .9, gy - 3, x + w * 1.9, gy + 2); ctx.closePath(); };
        P(tr); ctx.wash(col);
        if (f > .2) {
          ctx.save(); P(tr); ctx.clip(); shadeRect(x - w, 0, x + w, 0, mal ? 'rgba(255,252,240,.35)' : 'rgba(255,246,214,.2)', 'rgba(10,8,6,.42)', true);
          P(() => { for (let j = 0; j < 8 + w * 2; j++) { const yy = R() * gy, xx = x + (R() - .5) * w * 1.4; ctx.moveTo(xx, yy); ctx.bezierCurveTo(xx + 1, yy + 6, xx - 1, yy + 12, xx + (R() - .5) * 2, yy + 10 + R() * 18); } }); pen(.3, mal ? .25 : .5);
          if (!mal) for (let j = 0; j < 3 + w * .3; j++) { P(() => ctx.ellipse(x - w * .3 + (R() - .5) * w * .5, gy - R() * gy * .6, 1.5 + R() * w * .2, 3 + R() * 6, 0, 0, Math.PI * 2)); ctx.soft(dark ? 'rgba(70,90,50,.4)' : 'rgba(110,130,70,.45)', 1); }
          if (mal) for (let j = 0; j < 4; j++) { P(() => ctx.ellipse(x + (R() - .5) * w, R() * gy, w * .4, 1, 0, 0, Math.PI * 2)); ctx.soft('rgba(120,120,130,.25)', .8); }
          ctx.restore(); P(tr); pen(.3 + f * .3, .7);
          if (f > .45) { const tips = []; for (let b = 0; b < 2; b++) boughs(x + (b ? w * .5 : -w * .5), 30 + R() * 60, b ? -.4 - R() * .4 : Math.PI + .4 + R() * .4, 14 + f * 18, w * .25, dead ? 2 : 1, tips, col); }
        }
      }
      PA = 1;
      if (L < 4) mist(146 + f * 46 - 12, 16, (dark ? .18 : mal ? .16 : .32) * (1 - f));
    }
    // rayos de luz
    if (!dark) for (let i = 0; i < 4; i++) { const x = 60 + R() * 260; P(() => { ctx.moveTo(x, -4); ctx.lineTo(x + 14 + R() * 8, -4); ctx.lineTo(x + 70, H); ctx.lineTo(x + 36, H); ctx.closePath(); }); ctx.soft(mal ? 'rgba(255,246,200,.28)' : 'rgba(255,250,220,.24)', 6); }
    // helechos, raíces y hojarasca
    for (let i = 0; i < 16; i++) { const x = R() * W, y = 180 + R() * 20; fern(x, y, 6 + R() * 8, dark ? 'rgba(60,76,48,.8)' : mal ? 'rgba(150,140,60,.8)' : ['rgba(70,96,46,.85)', 'rgba(110,130,64,.8)'][i % 2]); }
    for (let i = 0; i < 60; i++) { P(() => ctx.ellipse(R() * W, 170 + R() * 32, 1 + R(), .6, R() * 3, 0, Math.PI * 2)); ctx.wash(dark ? 'rgba(70,64,44,.7)' : mal ? 'rgba(220,180,80,.8)' : 'rgba(150,120,60,.7)'); }
    if (mal) {
      for (let i = 0; i < 70; i++) { const x = R() * W, y = R() * 180, r = .9 + R() * 1.2; P(() => ctx.ellipse(x, y, r, r * .45, R() * 3, 0, Math.PI * 2)); ctx.wash(['#e2b84a', '#c9962e', '#f0d478'][i % 3]); }
      for (let i = 0; i < 40; i++) { const x = R() * W, y = 176 + R() * 24; P(() => { for (let a = 0; a < 5; a++) { const an = a / 5 * Math.PI * 2; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(an) * 1.6, y + Math.sin(an) * 1.2); } }); brush(i % 3 ? '#f2cc40' : '#f8f6ee', .8); }
    }
    // telarañas del Bosque Negro
    if (dark || dead) for (let w = 0; w < 4; w++) { const cx = 40 + R() * 280, cy = 50 + R() * 80, r = 16 + R() * 20; P(() => { for (let a = 0; a < 10; a++) { const an = a / 10 * Math.PI * 2; ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r); } for (let q = 1; q < 5; q++) { ctx.moveTo(cx + r * q / 5, cy); ctx.arc(cx, cy, r * q / 5, 0, Math.PI * 2); } }); brush('rgba(220,224,226,.28)', .45); }
    if (o.subject) o.subject();
    glaze(o.glaze || (dark ? 'rgba(40,60,40,.12)' : mal ? 'rgba(255,230,150,.08)' : 'rgba(255,240,190,.06)'));
  };

  // ---------- almenaras de Gondor ----------
  function bonfire(x, y, lit, s = 1) {
    // plataforma de piedra y pira de troncos
    P(() => ctx.rect(x - 22 * s, y - 6 * s, 44 * s, 6 * s)); ctx.wash('#b4ac9a'); ctx.save(); P(() => ctx.rect(x - 22 * s, y - 6 * s, 44 * s, 6 * s)); ctx.clip(); stoneBlocks(x - 22 * s, y - 6 * s, x + 22 * s, y, 2 * s, .35); ctx.restore(); P(() => ctx.rect(x - 22 * s, y - 6 * s, 44 * s, 6 * s)); pen(.4, .85);
    const pile = () => { ctx.moveTo(x - 16 * s, y - 6 * s); ctx.lineTo(x - 3 * s, y - 30 * s); ctx.lineTo(x + 3 * s, y - 30 * s); ctx.lineTo(x + 16 * s, y - 6 * s); ctx.closePath(); };
    P(pile); ctx.wash(lit ? '#3a2418' : '#6a5038'); ctx.save(); P(pile); ctx.clip(); P(() => { for (let k = 0; k < 16; k++) { const yy = y - 6 * s - R() * 24 * s; ctx.moveTo(x - 16 * s, yy + (R() - .5) * 8); ctx.lineTo(x + 16 * s, yy + (R() - .5) * 8); } }); pen(.3, .7); ctx.restore(); P(pile); pen(.45, .9);
    if (!lit) return;
    glow(x, y - 30 * s, 110 * s, 'rgba(255,120,40,.35)'); glow(x, y - 26 * s, 40 * s, 'rgba(255,190,90,.7)');
    for (let k = 0; k < 3; k++) { const fl = () => { const h = (40 - k * 10) * s, w = (18 - k * 5) * s; ctx.moveTo(x - w, y - 8 * s); ctx.bezierCurveTo(x - w * 1.1, y - h * .5, x - w * .2, y - h * .7, x + (R() - .5) * 6 * s, y - 8 * s - h); ctx.bezierCurveTo(x + w * .3, y - h * .6, x + w * 1.1, y - h * .5, x + w, y - 8 * s); ctx.closePath(); }; P(fl); ctx.wash(['rgba(240,110,30,.9)', 'rgba(255,170,60,.9)', 'rgba(255,236,160,.95)'][k]); }
    for (let k = 0; k < 24; k++) { P(() => ctx.arc(x + (R() - .5) * 40 * s, y - 40 * s - R() * 50 * s, .7, 0, Math.PI * 2)); ctx.wash('rgba(255,210,120,.9)'); }
    for (let k = 0; k < 9; k++) { const t = k / 8; P(() => ctx.ellipse(x + t * 70 * s, y - 56 * s - t * 50 * s, (8 + t * 22) * s, (5 + t * 10) * s, -.3, 0, Math.PI * 2)); ctx.soft('rgba(60,50,46,.3)', 4); }
  }
  beaconScene = function (p, t, o = {}) {
    const lit = t >= TA(3019, 3, 8) && t < TA(3019, 4), sd = R() < .5 ? -1 : 1, cx = 180 + sd * (50 + R() * 40);
    skyW(lit ? 'night' : (R() < .5 ? 'dusk' : 'day'), 132);
    rangeW(134, 6, 36, 86, { snow: 1 });
    vale(134, { tone: lit ? 'night' : 'green', layers: 3, fields: false, groves: 3, grass: false });
    if (lit) { const fx = 180 - sd * 130; glow(fx, 118, 24, 'rgba(255,150,60,.7)'); P(() => ctx.arc(fx, 118, 1.6, 0, Math.PI * 2)); ctx.wash('#ffe0a0'); }
    const hh = 100 + R() * 20; crag(cx, 210, 120, hh, { col: lit ? '#5e5850' : '#9c968a', moss: 1, peak: .5 });
    const top = 210 - hh + hh * .1;
    path([[cx - sd * 120, 210], [cx - sd * 60, 170], [cx - sd * 30, 150], [cx - sd * 8, top + 8]], 8, 2, lit ? '#6e665a' : '#c8bea6');
    bonfire(cx, top + 2, lit, .9);
    // caseta de los guardianes
    houseW(cx + sd * 34, top + 18, 16, 10, '#6a5a48', { wall: '#b8b0a0', form: 'side', chimney: false, lit: lit ? 1 : 0 });
    if (!lit) figureW(cx - sd * 26, top + 6, 3.4, '#3e4250');
    framing('rocks', sd < 0 ? 'r' : 'l');
    glaze(lit ? 'rgba(255,120,60,.06)' : 'rgba(255,225,180,.07)');
  };

  // ---------- marismas ----------
  marsh = function (o) {
    skyW(o.sky || 'day', 124); if (o.far) rangeW(126, 6, 12, 30, {});
    vale(124, { tone: o.tone || 'moor', layers: 3, fields: false, groves: 1, grass: false, T: o.ground ? { mid: o.ground, near: darker(o.ground, .8) } : null });
    const sk = SKY[o.sky || 'day'] || SKY.day;
    for (let i = 0; i < 16; i++) { const f = i / 15, y = 132 + f * 60 + R() * 4, x = R() * W, w = 16 + R() * 40 + f * 30; const pool = () => ctx.ellipse(x, y, w, 1.5 + f * 4, 0, 0, Math.PI * 2); P(pool); ctx.wash(mixC(sk[1], o.waterCol || '#9aa8a4', .4)); P(() => ctx.ellipse(x - w * .2, y - .3, w * .6, .6 + f, 0, 0, Math.PI * 2)); ctx.soft('rgba(255,255,250,.45)', 1); P(pool); pen(.3, .35); }
    for (let c = 0; c < 26; c++) { const f = R(), cx = R() * W, cy = 134 + f * 64, n = 6 + Math.floor(f * 10); P(() => { for (let i = 0; i < n; i++) { const x = cx + (R() - .5) * (4 + f * 14), h = 3 + f * 18 + R() * 6; ctx.moveTo(x, cy); ctx.quadraticCurveTo(x + (R() - .5) * 2, cy - h * .5, x + (R() - .5) * 5, cy - h); } }); brush(['rgba(120,110,60,.75)', 'rgba(90,96,54,.75)', 'rgba(150,130,80,.7)'][c % 3], .6 + f * .7); if (f > .5 && R() < .5) { P(() => ctx.ellipse(cx, cy - 10 - f * 10, 1.2, 3.5, 0, 0, Math.PI * 2)); ctx.wash('#5e4028'); } }
    mist(146, 14, .5); mist(170, 10, .3);
    if (o.lights) for (let i = 0; i < 12; i++) { const x = R() * W, y = 140 + R() * 50; glow(x, y, 10, 'rgba(200,240,200,.6)'); P(() => ctx.arc(x, y, 1, 0, Math.PI * 2)); ctx.wash('#f0fff0'); }
    if (o.lilies) for (let i = 0; i < 20; i++) { const x = R() * W, y = 150 + R() * 45; P(() => ctx.ellipse(x, y, 3, 1.2, 0, 0, Math.PI * 2)); ctx.wash('#6a8a4a'); P(() => ctx.arc(x, y - 1.5, 1.3, 0, Math.PI * 2)); ctx.wash('#f2e070'); }
    if (o.dead) { treeW(60, 170, 14, 'dead'); treeW(290, 158, 10, 'dead'); treeW(200, 146, 6, 'dead'); }
    if (o.subject) o.subject();
    framing('reeds', 'r');
    glaze(o.glaze || 'rgba(200,210,190,.08)');
  };

  // ---------- el Viejo Hombre-Sauce junto al Tornasauce ----------
  SPECIAL.willow = () => {
    skyW('gold', 118); sunW(300, 60, 8, 'rgba(255,230,160,.6)');
    vale(118, { tone: 'gold', layers: 3, fields: false, groves: 4, grass: false });
    forestW(124, 16, 6, 'round', 0, W);
    // el río lento y oscuro
    const rv = () => { ctx.moveTo(-4, 160); ctx.bezierCurveTo(120, 150, 240, 168, W + 4, 156); ctx.lineTo(W + 4, 186); ctx.bezierCurveTo(240, 196, 120, 178, -4, 190); ctx.closePath(); };
    P(rv); ctx.wash('#5e6a58'); ctx.save(); P(rv); ctx.clip(); shadeRect(0, 150, W, 196, 'rgba(255,236,180,.25)', 'rgba(20,30,20,.35)'); P(() => { for (let i = 0; i < 30; i++) { const x = R() * W, y = 158 + R() * 30; ctx.moveTo(x, y); ctx.lineTo(x + 8 + R() * 20, y); } }); brush('rgba(255,240,200,.4)', .7); ctx.restore(); P(rv); pen(.35, .5);
    // tronco enorme, hendido y retorcido
    const x = 130, tr = () => { ctx.moveTo(x - 52, 178); ctx.bezierCurveTo(x - 24, 164, x - 30, 120, x - 18, 84); ctx.bezierCurveTo(x - 30, 56, x - 44, 40, x - 40, 24); ctx.lineTo(x - 26, 22); ctx.bezierCurveTo(x - 20, 40, x - 8, 52, x + 2, 60); ctx.bezierCurveTo(x + 14, 44, x + 30, 30, x + 50, 18); ctx.lineTo(x + 58, 28); ctx.bezierCurveTo(x + 38, 44, x + 24, 64, x + 22, 90); ctx.bezierCurveTo(x + 26, 124, x + 34, 160, x + 66, 180); ctx.closePath(); };
    P(tr); ctx.wash('#6a6048'); ctx.save(); P(tr); ctx.clip(); shadeRect(x - 60, 0, x + 70, 0, 'rgba(255,236,190,.3)', 'rgba(20,16,10,.5)', true);
    P(() => { for (let j = 0; j < 40; j++) { const xx = x - 40 + R() * 80, yy = 30 + R() * 140; ctx.moveTo(xx, yy); ctx.bezierCurveTo(xx + 3, yy + 10, xx - 3, yy + 20, xx + (R() - .5) * 4, yy + 26 + R() * 20); } }); pen(.35, .65);
    // la hendidura (no una cara: solo una grieta que sugiere una boca dormida)
    P(() => { ctx.moveTo(x - 6, 120); ctx.bezierCurveTo(x - 2, 132, x + 6, 140, x + 2, 162); ctx.bezierCurveTo(x + 10, 146, x + 8, 130, x + 2, 118); ctx.closePath(); }); ctx.wash('#1e1a12');
    for (const [ex, ey] of [[x - 12, 96], [x + 12, 98]]) { P(() => ctx.ellipse(ex, ey, 6, 2.2, 0, 0, Math.PI * 2)); ctx.wash('rgba(30,24,14,.6)'); }
    for (let j = 0; j < 8; j++) { P(() => ctx.ellipse(x - 30 + R() * 60, 40 + R() * 130, 3 + R() * 6, 6 + R() * 10, 0, 0, Math.PI * 2)); ctx.soft('rgba(100,120,60,.4)', 1.5); }
    ctx.restore(); P(tr); pen(.7, .95);
    // raíces en el agua
    P(() => { for (let k = 0; k < 6; k++) { const sx = x - 50 + k * 22; ctx.moveTo(sx, 172); ctx.bezierCurveTo(sx + 6, 180, sx + 14, 176, sx + 10 + (R() - .5) * 20, 190); } }); brush('#5a5040', 4); pen(.4, .7);
    // ramas y frondas colgantes
    const tips = []; for (const [a, l] of [[-2.4, 60], [-1.9, 50], [-1.2, 50], [-.7, 70], [-.3, 80]]) boughs(a < -1.5 ? x - 33 : x + 52, a < -1.5 ? 24 : 22, a, l * .55, 6, 2, tips, '#5a5040');
    P(() => { for (const [tx, ty] of tips) for (let k = 0; k < 7; k++) { const sx = tx + (R() - .5) * 20, l = 40 + R() * 70; ctx.moveTo(sx, ty); ctx.bezierCurveTo(sx + 2, ty + l * .3, sx - 2, ty + l * .7, sx + (R() - .5) * 6, ty + l); } }); brush('rgba(120,140,60,.55)', 1.6);
    P(() => { for (const [tx, ty] of tips) for (let k = 0; k < 5; k++) { const sx = tx + (R() - .5) * 20, l = 30 + R() * 60; ctx.moveTo(sx, ty); ctx.bezierCurveTo(sx + 2, ty + l * .3, sx - 2, ty + l * .7, sx + (R() - .5) * 6, ty + l); } }); brush('rgba(200,200,110,.6)', .8);
    foliage(tips.map(([a, b]) => [a, b, 10 + R() * 8]), ['#8a9a50', '#4e5a30', '#c8c878'], 8);
    // motas de polen en la tarde soñolienta
    for (let i = 0; i < 40; i++) { P(() => ctx.arc(R() * W, 40 + R() * 140, .7, 0, Math.PI * 2)); ctx.wash('rgba(255,240,180,.8)'); }
    framing('reeds', 'r');
    glaze('rgba(255,220,140,.1)');
  };
  // ---------- Caras Galadhon: flets entre mallorns y lámparas ----------
  SPECIAL.carasgaladhon = () => woods({ trees: 'mallorn', subject: () => {
    for (const [x, y, w] of [[120, 92, 50], [236, 70, 60], [184, 134, 44], [300, 116, 40]]) {
      // tronco que atraviesa el flet
      P(() => { ctx.moveTo(x - 5, y + 80); ctx.lineTo(x - 4, y - 60); ctx.lineTo(x + 4, y - 60); ctx.lineTo(x + 5, y + 80); ctx.closePath(); }); ctx.wash('#d6d2c6'); ctx.save(); P(() => ctx.rect(x, y - 60, 6, 140)); ctx.clip(); P(() => ctx.rect(x, y - 60, 6, 140)); ctx.wash('rgba(90,90,100,.3)'); ctx.restore(); P(() => { ctx.moveTo(x - 5, y + 80); ctx.lineTo(x - 4, y - 60); ctx.moveTo(x + 5, y + 80); ctx.lineTo(x + 4, y - 60); }); pen(.3, .6);
      // plataforma: canto, cara inferior y barandilla
      const pl = () => ctx.ellipse(x, y, w / 2, 5, 0, 0, Math.PI * 2);
      P(() => ctx.ellipse(x, y + 2.5, w / 2, 5, 0, 0, Math.PI * 2)); ctx.wash('#8a7a5a'); P(pl); ctx.wash('#e4dcc6'); P(pl); pen(.4, .85);
      P(() => { for (let k = 0; k <= 10; k++) { const a = Math.PI * (k / 10), px = x - Math.cos(a) * w / 2, py = y + Math.sin(a) * 4.5; ctx.moveTo(px, py); ctx.lineTo(px, py - 5); } ctx.moveTo(x - w / 2, y - 5); ctx.ellipse(x, y - 5, w / 2, 4.5, 0, Math.PI, 0, true); }); pen(.3, .7);
      // ramas que lo sostienen
      P(() => { ctx.moveTo(x, y + 10); ctx.quadraticCurveTo(x - w * .3, y + 6, x - w * .45, y + 3); ctx.moveTo(x, y + 10); ctx.quadraticCurveTo(x + w * .3, y + 6, x + w * .45, y + 3); }); brush('#c8c2b2', 1.6); pen(.25, .5);
      // escala de cuerda y lámparas
      P(() => { ctx.moveTo(x + w * .35, y + 4); ctx.lineTo(x + w * .38, y + 70); ctx.moveTo(x + w * .35 + 3, y + 4); ctx.lineTo(x + w * .38 + 3, y + 70); for (let k = 1; k < 12; k++) { ctx.moveTo(x + w * .35, y + 4 + k * 6); ctx.lineTo(x + w * .35 + 3, y + 4 + k * 6); } }); pen(.25, .55);
      for (const dx of [-.3, .1, .4]) { const lx = x + dx * w, ly = y - 7; glow(lx, ly, 12, 'rgba(255,250,220,.75)'); P(() => ctx.arc(lx, ly, 1.3, 0, Math.PI * 2)); ctx.wash('#fffbe8'); }
    }
    for (let k = 0; k < 26; k++) { const x = R() * W, y = 30 + R() * 140; glow(x, y, 4, 'rgba(255,250,220,.8)'); }
  } });
  // ---------- Quebradas de los Túmulos ----------
  SPECIAL.barrows = () => {
    skyW('dusk', 122); sunW(300, 112, 7, 'rgba(255,200,150,.6)');
    vale(122, { tone: 'moor', layers: 3, fields: false, groves: 0, grass: false });
    const mounds = [[70, 160, 54, 30], [270, 154, 66, 34], [170, 196, 96, 52]];
    for (const [x, y, w, h] of mounds) {
      const sh = () => { ctx.moveTo(x - w * 1.2, y + 2); ctx.bezierCurveTo(x - w * .8, y - h * 1.25, x + w * .8, y - h * 1.3, x + w * 1.2, y + 2); ctx.closePath(); };
      P(sh); ctx.wash('#78865a'); slopeTex(sh, x - w * 1.2, y - h, x + w * 1.2, y, { tufts: 20, rocks: 1 });
      P(() => { ctx.moveTo(x - w * 1.2, y + 2); ctx.bezierCurveTo(x - w * .8, y - h * 1.25, x + w * .8, y - h * 1.3, x + w * 1.2, y + 2); }); pen(.5, .8);
      // anillo de piedras en la cima
      for (let k = 0; k < 7; k++) { const a = Math.PI * (k / 6), sx = x - Math.cos(a) * w * .35, sy = y - h * .93 + Math.sin(a) * h * .08, sh2 = 3 + R() * h * .12; P(() => { ctx.moveTo(sx - 1.6, sy); ctx.lineTo(sx - 1.2, sy - sh2); ctx.lineTo(sx + 1.2, sy - sh2 - .8); ctx.lineTo(sx + 1.6, sy); ctx.closePath(); }); ctx.wash('#c4bca8'); pen(.35, .8); }
    }
    // puerta del túmulo
    const dx = 170, dy = 186; P(() => { ctx.moveTo(dx - 7, dy); ctx.lineTo(dx - 7, dy - 10); ctx.lineTo(dx + 7, dy - 11); ctx.lineTo(dx + 7, dy); ctx.closePath(); }); ctx.wash('#a8a090'); pen(.45, .9); P(() => ctx.rect(dx - 4, dy - 8, 8, 8)); ctx.wash('#1a1814'); glow(dx, dy - 4, 10, 'rgba(180,220,255,.25)');
    // la niebla de las quebradas
    for (let k = 0; k < 4; k++) { P(() => ctx.ellipse(R() * W, 156 + R() * 40, 70 + R() * 80, 5 + R() * 5, 0, 0, Math.PI * 2)); ctx.soft('rgba(240,240,236,.3)', 6); }
    glaze('rgba(200,190,210,.1)');
  };
  // ---------- lugar emblemático de cada personaje (fondo del retrato) ----------
  const HOME = { thingol: 'menegroth', melian: 'menegroth', cirdan: 'mithlond', feanor: 'losgar', maedhros: 'himring', fingolfin: 'mithrim', fingon: 'baradeithel', turgon: 'gondolin', galadriel: 'carasgaladhon', finrod: 'nargothrond', beren: 'tolsirion', luthien: 'menegroth', hurin: 'haudh', turin: 'amonrudh', tuor: 'vinyamar', idril: 'gondolin', earendil: 'sirionhavens', elwing: 'sirionhavens', glorfindel: 'ford', elrond: 'imladris', elros: 'armenelos', gilgalad: 'forlond', celebrimbor: 'moriagate', arpharazon: 'armenelos', elendil: 'andunie', isildur: 'osgiliath', anarion: 'osgiliath', celeborn: 'carasgaladhon', veantur: 'romenna', aldarion: 'londdaer', erendis: 'emerie', narvi: 'moriagate', oropher: 'elvenking', amdir: 'cerinamroth', tarpalantir: 'meneltarmaS', miriel: 'armenelos', amandil: 'romenna', bilbo: 'bagend', gandalf: 'hobbiton', thorin: 'erebor', balin: 'moria', dain: 'ironhills', thranduil: 'elvenking', bard: 'esgaroth', radagast: 'rhosgobel', saruman: 'orthanc', frodo: 'bagend', sam: 'hobbiton', merry: 'brandyhall', pippin: 'tuckborough', aragorn: 'argonath', arwen: 'imladris', boromir: 'amonhen', legolas: 'elvenking', gimli: 'aglarond', faramir: 'hennethannun', denethor: 'minastirith', theoden: 'edoras', eowyn: 'edoras', eomer: 'hornburg', grima: 'orthanc', bombadil: 'bombadil', ecthelion: 'gondolin', maeglin: 'gondolin', maglor: 'losgar', morwen: 'haudh', nienor: 'ephelbrandir', beleg: 'amonrudh', fili: 'esgaroth', kili: 'erebor', gloin: 'erebor', thror: 'erebor', thrain: 'dolguldur', haldir: 'cerinamroth', elladan: 'imladris', beregond: 'minastirith', imrahil: 'dolamroth', butterbur: 'bree', maggot: 'maggot', rosie: 'greendragon', goldberry: 'bombadil', eorl: 'edoras' };
  function homeOf(c) {
    if (HOME[c.id] && SPECIAL[HOME[c.id]]) return HOME[c.id];
    if (!c.route) return null; const n = {}; for (const [, id] of c.route) if (SPECIAL[id]) n[id] = (n[id] || 0) + 1;
    let best = null; for (const id in n) if (!best || n[id] > n[best]) best = id; return best;
  }
  // ================= puertos: bahía vista desde lo alto =================
  function gulls(n, y0, y1) { P(() => { for (let i = 0; i < n; i++) { const bx = 20 + R() * 320, by = y0 + R() * (y1 - y0), s = 1.5 + R() * 2.5; ctx.moveTo(bx - s, by - s * .4); ctx.quadraticCurveTo(bx - s * .4, by - s * .8, bx, by); ctx.quadraticCurveTo(bx + s * .4, by - s * .8, bx + s, by - s * .4); } }); pen(.35, .7); }
  function bayHaven(o) {
    const st = STONE[o.style || 'elf'], hz = 88 + R() * 10, kind = o.sky || 'day', white = o.white !== false, m = (R() - .5) * 50, J = () => (R() - .5) * 16;
    ctx.save(); if (o.side === 'r') { ctx.translate(W, 0); ctx.scale(-1, 1); }
    skyW(kind, hz); const sx = o.sun ? o.sun[0] : 200 + R() * 80; if (o.sun !== false) sunW(sx, hz - 10, 7, 'rgba(255,228,170,.6)');
    rangeW(hz + 1, 4, 6, 16, { x0: -30, x1: 120 }); rangeW(hz + 1, 3, 5, 12, { x0: 250, x1: W + 30 });
    water(hz + 1, o.waterCol || '#9db4ba');
    // estela de sol
    P(() => { ctx.moveTo(sx - 30, hz + 2); ctx.lineTo(sx + 30, hz + 2); ctx.lineTo(sx + 12, 180); ctx.lineTo(sx - 12, 180); ctx.closePath(); }); ctx.soft('rgba(255,246,214,.3)', 5);
    P(() => { for (let i = 0; i < 40; i++) { const y = hz + 4 + Math.pow(R(), 1.5) * 80, x = sx + (R() - .5) * (20 + (y - hz) * .6); ctx.moveTo(x, y); ctx.lineTo(x + 3 + R() * 6, y); } }); brush('rgba(255,255,240,.8)', .7);
    // brazos de tierra que abrazan la bahía
    const armL = [[-6, 104 + J()], [60, 108 + J()], [118 + m + J(), 116], [150 + m, 124], [138 + m, 138], [104 + m + J(), 154], [74 + J(), 176], [56, H + 6], [-6, H + 6]];
    const armR = [[W + 6, 100 + J()], [310, 104 + J()], [262 + m + J(), 112], [224 + m, 122], [236 + m, 136], [274 + m + J(), 152], [300 + J(), 176], [316, H + 6], [W + 6, H + 6]];
    const tone = VALE[o.tone || 'green'];
    for (const arm of [armL, armR]) {
      const sh = () => { smooth(arm); ctx.closePath(); };
      P(sh); ctx.wash(tone.mid); slopeTex(sh, arm === armL ? -6 : 220, 100, arm === armL ? 160 : W + 6, H, { tufts: 18, rocks: 2 });
      // orilla rocosa
      P(() => smooth(arm.slice(2, 7))); brush('rgba(150,140,120,.8)', 3); pen(.5, .8);
    }
    // espigones con faros en la bocana
    for (const [x0, x1, y] of [[120 + m, 160 + m, 122], [262 + m, 214 + m, 120]]) { P(() => { ctx.moveTo(x0, y); ctx.lineTo(x1, y - 1); ctx.lineTo(x1, y + 2.5); ctx.lineTo(x0, y + 3.5); ctx.closePath(); }); ctx.wash(st[0]); pen(.35, .8); }
    towerW(161 + m, 121, 6, 30, { fill: st[0], roof: o.troof ?? st[1] }); glow(161 + m, 92, 8, 'rgba(255,230,160,.7)');
    towerW(213 + m, 119, 5, 22, { fill: st[0], roof: o.troof ?? st[1] });
    // la ciudad en las laderas
    const rows = (x0, x1, yf, n, s) => cluster((x0 + x1) / 2, Math.abs(x1 - x0), n, { stone: st, roofs: o.roofs || [st[1]], gy: yf, size: s, rowH: 7, timber: o.timber, lit: 1, trees: .25 });
    rows(0, 120, (x) => 116 + (120 - x) * .05 + 6, 2, 11);
    rows(240, W, (x) => 114 + (x - 240) * .04 + 6, 2, 11);
    rows(0, 70, (x) => 168 + x * .1, 2, 17);
    rows(290, W, (x) => 168 + (W - x) * .1, 2, 17);
    if ((o.towers ?? 1) > 0) towerW(40, 150, 11, o.towerH || 70, { fill: st[0], roof: o.troof ?? st[1] });
    if ((o.towers ?? 1) > 1) towerW(326, 146, 10, 54, { fill: st[0], roof: o.troof ?? st[1] });
    // barcos fondeados, más grandes cuanto más cerca
    const n = o.ships ?? 3;
    for (let i = 0; i < n + 2; i++) { const t = (i + R() * .5) / (n + 2), y = 126 + t * 44, x = 186 + m + (R() - .5) * (40 + t * 100), s = 2.5 + t * 6; reflect(y + s * .3, () => shipW(x, y, s, white, o.sail), .3); shipW(x, y, s, white, o.sail); }
    for (let i = 0; i < 4; i++) { const x = 120 + R() * 120, y = 150 + R() * 30; P(() => ctx.ellipse(x, y, 4, 1.2, 0, 0, Math.PI * 2)); ctx.wash('#6a5038'); pen(.25, .6); }
    // muelle cercano
    const qy = 180; P(() => { ctx.moveTo(-6, qy); ctx.lineTo(W + 6, qy - 4); ctx.lineTo(W + 6, H + 6); ctx.lineTo(-6, H + 6); ctx.closePath(); }); ctx.wash('#b4a88e'); ctx.save(); P(() => ctx.rect(0, qy - 6, W, 30)); ctx.clip(); stoneBlocks(-6, qy - 4, W + 6, H + 6, 3.5, .35); shadeRect(0, qy - 4, W, H, 'rgba(255,246,225,.2)', 'rgba(40,36,30,.35)'); ctx.restore();
    P(() => { ctx.moveTo(-6, qy); ctx.lineTo(W + 6, qy - 4); }); pen(.55, .9);
    for (let i = 0; i < 6; i++) { const x = 30 + i * 58 + R() * 10, y = qy - i * .67 - 1; P(() => ctx.rect(x - 1.6, y - 4, 3.2, 4)); ctx.wash('#5a4a3a'); pen(.3, .8); }
    for (let i = 0; i < 3; i++) { const x = 100 + R() * 160; P(() => ctx.rect(x, qy + 2, 7, 5)); ctx.wash(['#8a6a48', '#7a5a3a'][i % 2]); pen(.3, .7); }
    gulls(8, 30, 110);
    ctx.restore();
    glaze(o.glaze || 'rgba(255,225,180,.06)');
  }
  {
    const h0 = haven;
    haven = function (o) { if (o.layout === 'bay') return bayHaven(o); h0(o); gulls(6, 30, 100); };
  }
  // ================= macizos: varias cumbres, caras en sombra, nieve en canales =================
  function massif(x, base, w, h, o = {}) {
    const dark = o.dark, top = base - h, pk = [[x + (R() - .5) * w * .15, top]];
    if (o.lone) { pk.push([x - w * (.55 + R() * .1), base - h * (.38 + R() * .1)]); pk.push([x + w * (.5 + R() * .1), base - h * (.42 + R() * .1)]); }
    else { pk.push([x - w * (.42 + R() * .1), base - h * (.5 + R() * .18)]); pk.push([x + w * (.4 + R() * .12), base - h * (.55 + R() * .18)]); }
    if (!o.lone && R() < .7) pk.push([x - w * (.76 + R() * .08), base - h * (.26 + R() * .1)]);
    if (!o.lone && R() < .7) pk.push([x + w * (.78 + R() * .06), base - h * (.24 + R() * .1)]);
    pk.sort((a, b) => a[0] - b[0]);
    const cps = [[x - w * 1.05, base]], sad = [];
    for (let i = 0; i < pk.length; i++) { const [px, py] = pk[i]; if (i > 0) { const [qx, qy] = pk[i - 1], my = Math.max(py, qy); const s = [(px + qx) / 2 + (R() - .5) * 8, my + (base - my) * (.08 + R() * .14)]; const hi = py < qy; cps.push([lerp(qx, s[0], .55), lerp(qy, s[1], hi ? .45 : .75)]); cps.push(s); cps.push([lerp(s[0], px, .45), lerp(s[1], py, hi ? .55 : .3)]); sad.push(s[0]); } cps.push([px, py]); }
    cps.push([x + w * 1.05, base]); sad.push(x + w * 1.05);
    let sil = []; for (let i = 0; i < cps.length - 1; i++) { const f = fracLine(cps[i][0], cps[i][1], cps[i + 1][0], cps[i + 1][1], .22, 4); sil = sil.concat(i ? f.slice(1) : f); }
    const body = () => { poly(sil); ctx.closePath(); };
    const rock = o.fill || (dark ? '#4a403a' : '#a39d92');
    P(body); ctx.wash(rock); ctx.save(); P(body); ctx.clip();
    for (let k = 0; k < 10; k++) { P(() => ctx.ellipse(x + (R() - .5) * w * 2, top + R() * h, 10 + R() * 30, 4 + R() * 12, (R() - .5), 0, Math.PI * 2)); ctx.globalAlpha = .35; ctx.soft(dark ? 'rgba(90,60,50,.5)' : ['rgba(140,120,100,.5)', 'rgba(110,116,130,.5)', 'rgba(200,190,170,.5)'][k % 3], 4); ctx.globalAlpha = 1; }
    // estratos
    P(() => { for (let k = 0; k < h / 5; k++) { const yy = top + R() * h, xx = x + (R() - .5) * w * 1.8; ctx.moveTo(xx, yy); ctx.lineTo(xx + 6 + R() * 16, yy + 2 + R() * 4); } }); pen(.3, .4);
    // nieve con lenguas que bajan por los canales
    if (o.snow) for (const [px, py] of pk) { const sp = base - py; if (sp < h * .35) continue; const sl = py + sp * (.3 + R() * .12); P(() => { ctx.moveTo(px - sp, py - 6); ctx.lineTo(px + sp, py - 6); for (let k = 0; k <= 14; k++) { const t = 1 - k / 14, xx = px - sp + t * 2 * sp; ctx.lineTo(xx, sl + (k % 2 ? sp * (.05 + R() * .2) : -R() * sp * .06)); } ctx.closePath(); }); ctx.wash('#f3f2ec'); }
    // caras en sombra a la derecha de cada arista
    for (let i = 0; i < pk.length; i++) {
      const [px, py] = pk[i], sp = base - py, rx = sad[i];
      const ridge = [[px, py]]; let cx = px, cy = py; while (cy < base) { cy += 6 + R() * 6; cx += (R() - .35) * 4 - .8; ridge.push([cx, cy]); }
      P(() => { poly(ridge); ctx.lineTo(rx + 4, base + 4); ctx.lineTo(rx + 4, py); ctx.closePath(); }); ctx.wash(dark ? 'rgba(10,8,8,.42)' : 'rgba(46,52,74,.34)');
      P(() => { poly(ridge); ctx.lineTo(cx - sp * .5, base); ctx.lineTo(px - sp * .3, py + sp * .3); ctx.closePath(); }); ctx.soft(dark ? 'rgba(255,140,80,.1)' : 'rgba(255,246,224,.22)', 3);
      PA = .8; pline(ridge.slice(0, Math.ceil(ridge.length * .7)), .45, .7, .2); PA = 1;
    }
    // canales y torrenteras
    P(() => { for (let k = 0; k < w / 3; k++) { const t = R(), idx = Math.floor(t * (sil.length - 1)), [sx, sy] = sil[idx]; if (sy > base - 8) continue; const l = 8 + R() * (base - sy) * .5; ctx.moveTo(sx, sy + 2); ctx.bezierCurveTo(sx + (R() - .5) * 4, sy + l * .4, sx + (R() - .5) * 6, sy + l * .7, sx + (R() - .5) * 8, sy + l); } }); brush(dark ? 'rgba(10,8,8,.35)' : 'rgba(50,52,62,.28)', 1.1); pen(.25, .35);
    // bruma en la base
    shadeRect(x - w * 1.1, base - h * .35, x + w * 1.1, base, 'rgba(236,236,230,0)', 'rgba(236,236,230,.5)');
    ctx.restore(); pline(sil, .6, .9, .05);
    return pk.reduce((a, b) => b[1] < a[1] ? b : a)[0];
  }
  { const m0 = mountainW; mountainW = function (x, base, w, h, opts = {}) { return h >= 95 && !opts.plain ? massif(x, base, w, h, opts) : m0(x, base, w, h, opts); }; }
  // ---------- pintar con el proceso de acuarela (retratos y lugares) ----------
  const CACHE = new Map();
  function paint(canvas, key, sd, draw) {
    prep(canvas);
    const main = ctx, dpr = canvas.width / W, ck = key + '@' + canvas.width;
    const hit = CACHE.get(ck);
    if (hit) { main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.drawImage(hit, 0, 0); main.restore(); return; }
    const mk = () => { const cv = document.createElement('canvas'); cv.width = canvas.width; cv.height = canvas.height; const x = cv.getContext('2d', { willReadFrequently: true }); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.lineJoin = 'round'; x.lineCap = 'round'; return cv; };
    const Lc = mk(), Kc = mk();
    seed(sd); watercolorPaper(main);
    DPR = dpr; PA = 1; ctx = makeDual(Lc.getContext('2d'), Kc.getContext('2d')); ctx.fs = dpr;
    try { draw(); } finally { ctx = main; PA = 1; }
    let h = 7; for (const ch of String(sd)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    watercolorFinish(main, Lc, Kc, dpr, h % 100000);
    try { const cv = document.createElement('canvas'); cv.width = canvas.width; cv.height = canvas.height; cv.getContext('2d').drawImage(canvas, 0, 0); CACHE.set(ck, cv); if (CACHE.size > 48) CACHE.delete(CACHE.keys().next().value); } catch (e) { /* sin caché */ }
  }

  // ---------- API ----------
  function prep(canvas) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const c0 = ctx; c0.fs = 1; c0.wash = (col) => { c0.fillStyle = col; c0.fill(); }; c0.pencil = (w, a) => { c0.strokeStyle = `rgba(42,31,20,${a ?? .85})`; c0.lineWidth = w; c0.stroke(); }; c0.soft = (col, b) => { c0.save(); c0.filter = `blur(${b}px)`; c0.fillStyle = col; c0.fill(); c0.restore(); };
  }
  const CREATURES = new Set(['glaurung', 'smaug', 'balrog', 'shelob', 'treebeard', 'gollum', 'witchking', 'sauron', 'morgoth']);
  return {
    setEnv(e) { E = e; },
    char(canvas, c) {
      paint(canvas, 'c:' + c.id, c.id, () => {
        if (c.obj) objectArt(c);
        else if (CREATURES.has(c.id) || CREATURE_X[c.id]) creature(c.id, c);
        else {
          const l = lookFor(c), kind = l.bg || (c.raza === 'mal' ? 'dark' : l.hobbit ? 'shire' : l.dwarf ? 'dusk' : 'day');
          const home = l.twin ? null : homeOf(c);
          let fx = 150;
          if (home) {
            try { PA = .5; const pl = (typeof PLACES !== 'undefined' && PLACES.find((q) => q.id === home)) || { id: home }; SPECIAL[home](pl, 7040); PA = 1; fx = 118; P(() => ctx.rect(0, 0, W, H)); ctx.wash('rgba(244,238,224,.26)'); glow(fx, 110, 150, 'rgba(246,240,228,.5)'); }
            catch (e) { PA = 1; bg2(kind, 1); fx = 150; }
          } else bg2(kind, 1);
          if (l.glow) glow(fx, 74, 110, 'rgba(255,252,236,.85)');
          const S = l.twin ? 1.3 : 1.72, ty = l.twin ? 82 : l.hobbit || l.dwarf ? 84 : 80;
          const fig = (ll, fx) => figAt(ll, fx, S, ty);
          if (l.twin) { fig(Object.assign({}, l, { item: null }), 112); fig(l, 236); } else fig(l, fx);
        }
      });
    },
    place(canvas, p, t) {
      const st = E.placeState(p, t);
      paint(canvas, 'p:' + p.id + ':' + st + ':' + Math.floor(t), p.id, () => {
        const sp = SPECIAL[p.id];
        RUIN = st === 2;
        try { if (sp) sp(p, t); else genericPlace(p, t, st); } finally { RUIN = false; }
      });
    },
  };
})();

