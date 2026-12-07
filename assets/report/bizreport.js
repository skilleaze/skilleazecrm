/* Skilleaze HQ · Complete business report (PDF)
 * Loaded only when someone clicks "Download complete report" on Business analysis.
 * The CRM builds the report model (every figure comes from the Business analysis calculation);
 * this file only lays it out on A4 pages and makes one PDF with pdf-lib (assets/report/pdf-lib.min.js, MIT).
 *
 * model = { title, branch, rangeLabel, generated, fileName, notice?, summary: [text],
 *           sections: [{ title, sub?, blocks: [block] }] }
 * block = { type: 'kpis', items: [{ label, value, sub? }] }
 *       | { type: 'table', cols: [{ h, w, align? }], rows: [[cell]], note? }      (w = share of width)
 *       | { type: 'chart', kind: 'bars' | 'combo' | 'barline' | 'hbars', title, ... }
 *       | { type: 'para', text } | { type: 'note', text }
 */
(function () {
  'use strict';
  const W = 794, H = 1123, SC = 2, M = 52, TOP = 92, BOT = 70, CW = W - 2 * M;
  const NAVY = '#042d7c', INK = '#2c3e50', MUTED = '#5f6f7f', LINE = '#e3e4e8', SOFT = '#f6f7f9', GOLD = '#b7791f', GREEN = '#1e6b3f', RED = '#a3321f';
  const SERIF = '"Cormorant Garamond", Georgia, serif', SANS = 'Lato, "Helvetica Neue", Arial, sans-serif';
  const inr = n => '₹' + Math.round(+n || 0).toLocaleString('en-IN');
  const short = n => { n = +n || 0; const a = Math.abs(n); return a >= 1e7 ? (n / 1e7).toFixed(1) + 'Cr' : a >= 1e5 ? (n / 1e5).toFixed(1) + 'L' : a >= 1e3 ? Math.round(n / 1e3) + 'k' : String(Math.round(n)); };
  const fmtOf = f => f === 'inr' ? (n => '₹' + short(n)) : f === 'pct' ? (n => (Math.round(n * 10) / 10) + '%') : (n => short(n));

  function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Could not load ' + src)); document.head.appendChild(s); }); }
  function loadImg(src) { return new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }); }

  // ── measuring + drawing helpers ─────────────────────────────────────────
  const mctx = document.createElement('canvas').getContext('2d');
  function font(ctx, size, weight, fam) { ctx.font = (weight || 400) + ' ' + size + 'px ' + (fam || SANS); }
  function wrap(ctx, text, width) { const out = []; String(text == null ? '' : text).split('\n').forEach(par => { const words = par.split(/\s+/); let line = '';
      words.forEach(wd => { const t = line ? line + ' ' + wd : wd; if (ctx.measureText(t).width <= width || !line) line = t; else { out.push(line); line = wd; } });
      out.push(line); }); return out.map(l => fit(ctx, l, width)); }
  function fit(ctx, text, width) { text = String(text == null ? '' : text); if (ctx.measureText(text).width <= width) return text; let s = text; while (s.length > 1 && ctx.measureText(s + '…').width > width) s = s.slice(0, -1); return s + '…'; }

  // ── layout: turns sections into pages of draw operations ────────────────
  function layout(model) {
    const pages = []; let ops = null, y = 0;
    const newPage = () => { ops = []; pages.push(ops); y = TOP; };
    const need = h => { if (!ops || y + h > H - BOT) newPage(); };
    const push = (h, fn) => { const yy = y; ops.push(ctx => fn(ctx, yy)); y += h; };

    model.sections.forEach((sec, si) => {
      if (!ops || y > H * 0.58) newPage(); else y += 34; // a section starts on a new page only when less than ~40% is left
      font(mctx, 30, 600, SERIF); push(44, (c, yy) => { font(c, 30, 600, SERIF); c.fillStyle = NAVY; c.fillText(sec.title, M, yy + 30); });
      if (sec.sub) { font(mctx, 12.5, 400); const L = wrap(mctx, sec.sub, CW); push(L.length * 18 + 8, (c, yy) => { font(c, 12.5, 400); c.fillStyle = MUTED; L.forEach((l, i) => c.fillText(l, M, yy + 13 + i * 18)); }); }
      push(10, (c, yy) => { c.fillStyle = GOLD; c.fillRect(M, yy, 56, 3); });
      (sec.blocks || []).forEach(b => block(b));
    });
    function block(b) {
      if (b.type === 'para' || b.type === 'note') { const sz = b.type === 'note' ? 11.5 : 13; font(mctx, sz, 400); const L = wrap(mctx, b.text, CW - (b.type === 'note' ? 24 : 0)), lh = sz * 1.5, h = L.length * lh + (b.type === 'note' ? 20 : 8);
        need(Math.min(h, 200)); if (b.type === 'note') push(h + 8, (c, yy) => { c.fillStyle = SOFT; c.fillRect(M, yy, CW, h); font(c, sz, 400); c.fillStyle = MUTED; L.forEach((l, i) => c.fillText(l, M + 12, yy + 10 + sz + i * lh)); });
        else push(h, (c, yy) => { font(c, sz, 400); c.fillStyle = INK; L.forEach((l, i) => c.fillText(l, M, yy + sz + i * lh)); }); return; }
      if (b.type === 'h') { need(140); push(34, (c, yy) => { font(c, 17, 700); c.fillStyle = INK; c.fillText(b.text, M, yy + 22); }); if (b.sub) { font(mctx, 11.5, 400); const L = wrap(mctx, b.sub, CW); push(L.length * 16 + 4, (c, yy) => { font(c, 11.5, 400); c.fillStyle = MUTED; L.forEach((l, i) => c.fillText(l, M, yy + 11 + i * 16)); }); } return; }
      if (b.type === 'kpis') { const cols = b.cols || 3, gap = 12, cw = (CW - gap * (cols - 1)) / cols, ch = 84;
        for (let i = 0; i < b.items.length; i += cols) { const row = b.items.slice(i, i + cols); need(ch + gap); push(ch + gap, (c, yy) => row.forEach((k, j) => { const x = M + j * (cw + gap);
          c.fillStyle = '#fff'; c.strokeStyle = LINE; c.lineWidth = 1; rr(c, x, yy, cw, ch, 10); c.fill(); c.stroke();
          font(c, 11, 700); c.fillStyle = MUTED; c.fillText(fit(c, String(k.label).toUpperCase(), cw - 24), x + 12, yy + 22);
          font(c, 22, 800); c.fillStyle = k.fg || INK; c.fillText(fit(c, k.value, cw - 24), x + 12, yy + 50);
          font(c, 10.5, 400); c.fillStyle = MUTED; c.fillText(fit(c, k.sub || '', cw - 24), x + 12, yy + 70); })); }
        y += 4; return; }
      if (b.type === 'table') { tableBlock(b); return; }
      if (b.type === 'chart') { const h = b.h || 250; need(h + 46); push(h + 46, (c, yy) => chart(c, b, M, yy, CW, h + 36)); return; }
    }
    function tableBlock(b) {
      const tw = b.cols.reduce((a, x) => a + x.w, 0), X = []; let acc = M; b.cols.forEach(cl => { X.push(acc); acc += cl.w / tw * CW; });
      const cwOf = i => b.cols[i].w / tw * CW - 12, fs = b.fs || 11, rowH = r => { font(mctx, fs, 400); return Math.max(1, ...r.map((cell, i) => b.cols[i].wrap ? Math.min(3, wrap(mctx, cell, cwOf(i)).length) : 1)) * (fs + 5) + 10; };
      font(mctx, 9.5, 700); const HL = b.cols.map((cl, i) => wrap(mctx, String(cl.h).toUpperCase(), cwOf(i)).slice(0, 2)), HH = Math.max(...HL.map(l => l.length)) > 1 ? 38 : 28;
      const head = (c, yy) => { c.fillStyle = NAVY; c.fillRect(M, yy, CW, HH); font(c, 9.5, 700); c.fillStyle = '#fff'; b.cols.forEach((cl, i) => { c.textAlign = cl.align === 'right' ? 'right' : 'left'; HL[i].forEach((t, k) => c.fillText(t, cl.align === 'right' ? X[i] + cwOf(i) + 6 : X[i] + 6, yy + (HH === 28 ? 18 : 15 + k * 12))); }); c.textAlign = 'left'; };
      if (!b.rows.length) { need(70); push(HH, head); push(36, (c, yy) => { font(c, 12, 400); c.fillStyle = MUTED; c.fillText(b.empty || 'Nothing recorded in these dates.', M + 6, yy + 22); }); y += 10; return; }
      need(HH + rowH(b.rows[0])); push(HH, head);
      b.rows.forEach((r, ri) => { const h = rowH(r); if (y + h > H - BOT) { newPage(); push(HH, head); }
        push(h, (c, yy) => { if (ri % 2 === 1 || r.total) { c.fillStyle = r.total ? '#eef2fa' : SOFT; c.fillRect(M, yy, CW, h); }
          c.fillStyle = LINE; c.fillRect(M, yy + h - 1, CW, 1);
          r.forEach((cell, i) => { const cl = b.cols[i]; font(c, fs, r.total || (i === 0 && b.boldFirst) ? 700 : 400); c.fillStyle = (b.color && b.color(ri, i, cell)) || INK;
            const L = cl.wrap ? wrap(c, cell, cwOf(i)).slice(0, 3) : [fit(c, cell, cwOf(i))]; c.textAlign = cl.align === 'right' ? 'right' : 'left';
            L.forEach((l, k) => c.fillText(l, cl.align === 'right' ? X[i] + cwOf(i) + 6 : X[i] + 6, yy + 6 + fs + k * (fs + 5))); c.textAlign = 'left'; }); }); });
      if (b.note) { font(mctx, 10.5, 400); const L = wrap(mctx, b.note, CW); push(L.length * 15 + 10, (c, yy) => { font(c, 10.5, 400); c.fillStyle = MUTED; L.forEach((l, i) => c.fillText(l, M, yy + 15 + i * 15)); }); }
      y += 14;
    }
    return pages;
  }

  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  // ── charts ──────────────────────────────────────────────────────────────
  function chart(c, b, x, y, w, h) {
    c.fillStyle = '#fff'; c.strokeStyle = LINE; rr(c, x, y, w, h, 10); c.fill(); c.stroke();
    font(c, 13, 700); c.fillStyle = INK; c.fillText(b.title || '', x + 14, y + 22);
    if (b.legend) { let lx = x + w - 14; font(c, 10.5, 400); b.legend.slice().reverse().forEach(([t, col, line]) => { const tw = c.measureText(t).width; lx -= tw; c.fillStyle = MUTED; c.fillText(t, lx, y + 21); lx -= 18; c.fillStyle = col; if (line) c.fillRect(lx, y + 15, 12, 3); else c.fillRect(lx, y + 11, 12, 11); lx -= 14; }); }
    const px = x + 58, py = y + 40, pw = w - 58 - (b.kind === 'barline' ? 56 : 18), ph = h - 40 - 46;
    if (b.kind === 'hbars') return hbars(c, b, x + 14, py, w - 28, h - 52);
    const L = b.labels || [], n = L.length;
    if (!n) { font(c, 12, 400); c.fillStyle = MUTED; c.fillText('Nothing recorded in these dates.', x + 14, y + h / 2); return; }
    const S = b.series || [], bars = S.filter(s => !s.line), lines = S.filter(s => s.line && !s.right), right = S.filter(s => s.right);
    const max = Math.max(1, ...[...bars, ...lines].flatMap(s => s.values.map(v => +v || 0))) * 1.12, rmax = Math.max(1, ...right.flatMap(s => s.values.map(v => +v || 0))) * 1.12;
    const fmt = fmtOf(b.fmt || 'num'), rfmt = fmtOf(b.rfmt || 'pct');
    font(c, 10, 400); c.textAlign = 'right';
    for (let i = 0; i <= 4; i++) { const yy = py + ph - ph * i / 4; c.fillStyle = LINE; c.fillRect(px, yy, pw, 1); c.fillStyle = MUTED; c.fillText(fmt(max * i / 4), px - 6, yy + 3); if (right.length) { c.textAlign = 'left'; c.fillText(rfmt(rmax * i / 4), px + pw + 6, yy + 3); c.textAlign = 'right'; } }
    c.textAlign = 'center';
    const slot = pw / n, bw = Math.max(2, Math.min(34, slot * 0.7 / Math.max(1, bars.length)));
    bars.forEach((s, si) => { c.fillStyle = s.color || NAVY; s.values.forEach((v, i) => { const bh = (+v || 0) / max * ph, bx = px + slot * i + slot / 2 - bw * bars.length / 2 + si * bw; c.fillRect(bx, py + ph - bh, bw - 1, bh);
      if (n <= 16 && bars.length === 1 && v) { font(c, 9.5, 700); c.fillStyle = INK; c.fillText(fmt(v), bx + bw / 2, py + ph - bh - 4); c.fillStyle = s.color || NAVY; } }); });
    const drawLine = (s, mx) => { c.strokeStyle = s.color || GOLD; c.lineWidth = 2.2; c.beginPath(); s.values.forEach((v, i) => { const lx = px + slot * i + slot / 2, ly = py + ph - (+v || 0) / mx * ph; i ? c.lineTo(lx, ly) : c.moveTo(lx, ly); }); c.stroke();
      c.fillStyle = s.color || GOLD; s.values.forEach((v, i) => { c.beginPath(); c.arc(px + slot * i + slot / 2, py + ph - (+v || 0) / mx * ph, 2.6, 0, 7); c.fill(); }); };
    lines.forEach(s => drawLine(s, max)); right.forEach(s => drawLine(s, rmax));
    font(c, 10, 400); c.fillStyle = MUTED; const every = Math.ceil(n / Math.max(1, Math.floor(pw / 46)));
    L.forEach((l, i) => { if (i % every === 0 || i === n - 1 && n < 60) c.fillText(fit(c, l, slot * every - 2), px + slot * i + slot / 2, py + ph + 16); });
    c.textAlign = 'left';
  }
  function hbars(c, b, x, y, w, h) {
    const R = b.rows || []; if (!R.length) { font(c, 12, 400); c.fillStyle = MUTED; c.fillText('Nothing recorded in these dates.', x, y + 30); return; }
    const lw = Math.min(190, w * 0.3), vw = 120, bw = w - lw - vw - 10, rh = Math.min(30, h / R.length), max = Math.max(1, ...R.map(r => Math.max(+r.v || 0, +r.v2 || 0)));
    R.forEach((r, i) => { const yy = y + i * rh; font(c, 11, 600); c.fillStyle = INK; c.fillText(fit(c, r.label, lw - 8), x, yy + rh * 0.62);
      const bar = (v, col, off, th) => { c.fillStyle = col; c.fillRect(x + lw, yy + off, Math.max(1, (+v || 0) / max * bw), th); };
      if (r.v2 != null) { bar(r.v2, '#d9dfeb', rh * 0.18, rh * 0.64); bar(r.v, r.color || NAVY, rh * 0.32, rh * 0.36); } else bar(r.v, r.color || NAVY, rh * 0.22, rh * 0.56);
      font(c, 10.5, 700); c.fillStyle = INK; c.textAlign = 'right'; c.fillText(fit(c, r.text || '', vw), x + w, yy + rh * 0.62); c.textAlign = 'left'; });
  }

  // ── page chrome: cover, header, footer ──────────────────────────────────
  function cover(c, model, logo, word) {
    c.fillStyle = NAVY; c.fillRect(0, 0, W, 430);
    c.fillStyle = GOLD; c.fillRect(M, 392, 72, 4);
    if (word) { const ww = 210, wh = word.height / word.width * ww; c.save(); c.filter = 'brightness(0) invert(1)'; c.drawImage(word, M, 64, ww, wh); c.restore(); }
    else { font(c, 34, 700, SERIF); c.fillStyle = '#fff'; c.fillText('Skilleaze', M, 96); }
    font(c, 13, 700); c.fillStyle = '#c9d4ea'; c.fillText(String(model.branch || '').toUpperCase(), M, 176);
    font(c, 46, 600, SERIF); c.fillStyle = '#fff'; wrap(c, model.title, CW).forEach((l, i) => c.fillText(l, M, 236 + i * 50));
    font(c, 20, 400); c.fillStyle = '#e8edf7'; c.fillText(model.rangeLabel, M, 350);
    let yy = 482; font(c, 11, 700); c.fillStyle = MUTED; c.fillText('EXECUTIVE SUMMARY', M, yy); yy += 22;
    if (model.notice) { font(c, 13, 700); const L = wrap(c, model.notice, CW - 24); c.fillStyle = '#fdf4e3'; c.fillRect(M, yy - 4, CW, L.length * 20 + 18); c.fillStyle = '#8a5300'; L.forEach((l, i) => c.fillText(l, M + 12, yy + 16 + i * 20)); yy += L.length * 20 + 30; }
    font(c, 14, 400); (model.summary || []).forEach(s => { const L = wrap(c, s, CW - 22); if (yy + L.length * 21 > H - 140) return; c.fillStyle = GOLD; c.beginPath(); c.arc(M + 4, yy + 8, 3, 0, 7); c.fill(); c.fillStyle = INK; L.forEach((l, i) => c.fillText(l, M + 18, yy + 13 + i * 21)); yy += L.length * 21 + 10; });
    if (logo) c.drawImage(logo, W - M - 64, H - 136, 64, 64);
    font(c, 11, 400); c.fillStyle = MUTED; c.fillText('Generated ' + model.generated, M, H - 92); c.fillText('Skilleaze HQ · confidential, for management review', M, H - 74);
  }
  function chrome(c, model, n, total) {
    font(c, 10.5, 700); c.fillStyle = NAVY; c.fillText('Skilleaze · ' + model.title, M, 44); c.textAlign = 'right'; font(c, 10.5, 400); c.fillStyle = MUTED; c.fillText(model.branch + ' · ' + model.rangeLabel, W - M, 44); c.textAlign = 'left';
    c.fillStyle = LINE; c.fillRect(M, 56, CW, 1); c.fillRect(M, H - 48, CW, 1);
    font(c, 10, 400); c.fillStyle = MUTED; c.fillText('Generated ' + model.generated + ' · Skilleaze HQ', M, H - 28); c.textAlign = 'right'; c.fillText('Page ' + n + ' of ' + total, W - M, H - 28); c.textAlign = 'left';
  }

  async function build(model, opt) {
    opt = opt || {}; const base = opt.base || 'assets/report/';
    if (!window.PDFLib) await loadScript(base + 'pdf-lib.min.js?v=' + (opt.v || '1'));
    try { await Promise.all(['400 14px Lato', '700 14px Lato', '800 14px Lato', '600 30px "Cormorant Garamond"'].map(f => document.fonts.load(f))); } catch (e) { /* fall back to system fonts */ }
    const [logo, word] = await Promise.all([loadImg(opt.logo || 'assets/skilleaze-logo-mark.png'), loadImg(opt.word || 'assets/skilleaze-wordmark-sm.png')]);
    const pages = layout(model), total = pages.length + 1, doc = await window.PDFLib.PDFDocument.create();
    doc.setTitle(model.title + ' · ' + model.branch + ' · ' + model.rangeLabel); doc.setAuthor('Skilleaze HQ'); doc.setCreator('Skilleaze HQ CRM'); doc.setSubject('Business analysis report'); doc.setCreationDate(new Date());
    const cv = document.createElement('canvas'); cv.width = W * SC; cv.height = H * SC; const c = cv.getContext('2d');
    const addPage = async (draw, i) => { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); c.setTransform(SC, 0, 0, SC, 0, 0); c.textBaseline = 'alphabetic'; draw(c);
      const url = cv.toDataURL('image/jpeg', 0.86), bytes = Uint8Array.from(atob(url.split(',')[1]), ch => ch.charCodeAt(0)), img = await doc.embedJpg(bytes);
      const p = doc.addPage([595.28, 841.89]); p.drawImage(img, { x: 0, y: 0, width: 595.28, height: 841.89 }); if (opt.onPage) opt.onPage(i + 1, total); await new Promise(r => setTimeout(r, 0)); };
    await addPage(cc => cover(cc, model, logo, word), 0);
    for (let i = 0; i < pages.length; i++) await addPage(cc => { chrome(cc, model, i + 2, total); pages[i].forEach(fn => fn(cc)); }, i + 1);
    return { bytes: await doc.save(), pages: total };
  }

  // ── one-page payslip (People & payroll, 7 Dec 2026) ─────────────────────
  async function payslip(ps, opt) {
    opt = opt || {}; const base = opt.base || 'assets/report/';
    if (!window.PDFLib) await loadScript(base + 'pdf-lib.min.js?v=' + (opt.v || '1'));
    try { await Promise.all(['400 14px Lato', '700 14px Lato', '800 14px Lato', '600 30px "Cormorant Garamond"'].map(f => document.fonts.load(f))); } catch (e) { /* system fonts */ }
    const [logo, word] = await Promise.all([loadImg(opt.logo || 'assets/skilleaze-logo-mark.png'), loadImg(opt.word || 'assets/skilleaze-wordmark-sm.png')]);
    const cv = document.createElement('canvas'); cv.width = W * SC; cv.height = H * SC; const c = cv.getContext('2d');
    c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); c.setTransform(SC, 0, 0, SC, 0, 0); c.textBaseline = 'alphabetic';
    c.fillStyle = NAVY; c.fillRect(0, 0, W, 150);
    if (word) { const ww = 180, wh = word.height / word.width * ww; c.save(); c.filter = 'brightness(0) invert(1)'; c.drawImage(word, M, 40, ww, wh); c.restore(); } else { font(c, 30, 700, SERIF); c.fillStyle = '#fff'; c.fillText(ps.company || 'Skilleaze', M, 74); }
    if (logo) c.drawImage(logo, W - M - 56, 34, 56, 56);
    font(c, 12, 700); c.fillStyle = '#c9d4ea'; c.fillText(String(ps.office || '').toUpperCase(), M, 112);
    font(c, 28, 600, SERIF); c.fillStyle = '#fff'; c.fillText('Payslip · ' + ps.month, M, 136);
    let y = 182;
    const kv = [['Employee', ps.name], ['Employee ID', ps.empId], ['Designation', ps.designation], ['Salary month', ps.month], ['Joined', ps.joined], ['Bank', ps.bank], ['PAN', ps.pan], ['Status', ps.status]].filter(x => x[1]);
    const half = CW / 2; kv.forEach((x, i) => { const cx = M + (i % 2) * half, cy = y + Math.floor(i / 2) * 40; font(c, 10.5, 700); c.fillStyle = MUTED; c.fillText(x[0].toUpperCase(), cx, cy);
      font(c, 15, 700); c.fillStyle = x[0] === 'Status' ? (ps.statusFg || INK) : INK; c.fillText(fit(c, x[1], half - 16), cx, cy + 19); });
    y += Math.ceil(kv.length / 2) * 40 + 10;
    const table = (title, rows, total, x, w) => { let yy = y; c.fillStyle = NAVY; c.fillRect(x, yy, w, 28); font(c, 11.5, 800); c.fillStyle = '#fff'; c.fillText(title.toUpperCase(), x + 10, yy + 18); c.textAlign = 'right'; c.fillText('AMOUNT', x + w - 10, yy + 18); c.textAlign = 'left'; yy += 28;
      (rows.length ? rows : [['None', '–']]).forEach((r, i) => { font(c, 12.5, 400); const L = wrap(c, r[0], w - 120); const h = Math.max(26, L.length * 16 + 10); if (i % 2) { c.fillStyle = SOFT; c.fillRect(x, yy, w, h); } c.fillStyle = INK; L.forEach((l, k) => c.fillText(l, x + 10, yy + 17 + k * 16)); c.textAlign = 'right'; c.fillText(r[1], x + w - 10, yy + 17); c.textAlign = 'left'; yy += h; });
      c.fillStyle = LINE; c.fillRect(x, yy, w, 1); font(c, 13, 800); c.fillStyle = INK; c.fillText(total[0], x + 10, yy + 20); c.textAlign = 'right'; c.fillText(total[1], x + w - 10, yy + 20); c.textAlign = 'left'; return yy + 30; };
    const gw = (CW - 16) / 2, y1 = table('Earnings', ps.earn, ['Gross earnings', ps.gross], M, gw), y2 = table('Deductions', ps.ded, ['Total deductions', ps.dedT], M + gw + 16, gw); y = Math.max(y1, y2) + 10;
    c.fillStyle = '#eef3fb'; c.fillRect(M, y, CW, 64); c.fillStyle = NAVY; c.fillRect(M, y, 5, 64);
    font(c, 12, 700); c.fillStyle = MUTED; c.fillText('NET SALARY', M + 18, y + 24); font(c, 26, 800); c.fillStyle = NAVY; c.fillText(ps.net, M + 18, y + 52);
    const box = (lbl, val, x, fg) => { font(c, 11, 700); c.fillStyle = MUTED; c.fillText(lbl, x, y + 24); font(c, 18, 800); c.fillStyle = fg || INK; c.fillText(val, x, y + 50); };
    box('AMOUNT PAID', ps.paid, M + CW * 0.38, GREEN); box('REMAINING BALANCE', ps.bal, M + CW * 0.62, ps.bal && ps.bal !== '₹0' ? RED : GREEN); y += 84;
    font(c, 13, 800); c.fillStyle = INK; c.fillText('Attendance', M, y); y += 10; const aw = CW / Math.max(1, ps.att.length);
    ps.att.forEach((a, i) => { const x = M + i * aw; c.fillStyle = SOFT; c.fillRect(x + 2, y, aw - 4, 52); font(c, 10, 700); c.fillStyle = MUTED; c.fillText(fit(c, a[0].toUpperCase(), aw - 16), x + 10, y + 19); font(c, 16, 800); c.fillStyle = INK; c.fillText(fit(c, a[1], aw - 16), x + 10, y + 42); }); y += 72;
    font(c, 13, 800); c.fillStyle = INK; c.fillText('Payments', M, y); y += 8;
    if (ps.pays.length) { const cw = [0.24, 0.28, 0.28, 0.2]; c.fillStyle = SOFT; c.fillRect(M, y, CW, 24); font(c, 10.5, 700); c.fillStyle = MUTED; let x = M; ['DATE', 'METHOD', 'REFERENCE', 'AMOUNT'].forEach((h, i) => { if (i === 3) { c.textAlign = 'right'; c.fillText(h, M + CW - 10, y + 16); c.textAlign = 'left'; } else c.fillText(h, x + 10, y + 16); x += cw[i] * CW; }); y += 24;
      ps.pays.forEach(r => { let x2 = M; font(c, 12.5, 400); c.fillStyle = INK; r.forEach((v, i) => { if (i === 3) { c.textAlign = 'right'; c.fillText(v, M + CW - 10, y + 17); c.textAlign = 'left'; } else c.fillText(fit(c, v, cw[i] * CW - 16), x2 + 10, y + 17); x2 += cw[i] * CW; }); c.fillStyle = LINE; c.fillRect(M, y + 25, CW, 1); y += 26; }); }
    else { font(c, 12.5, 400); c.fillStyle = MUTED; c.fillText('No payment recorded yet.', M, y + 18); y += 26; }
    y += 14; font(c, 12, 400); c.fillStyle = MUTED; c.fillText('Last payment: ' + ps.lastPaid, M, y);
    if (ps.note) { y += 26; font(c, 12.5, 700); c.fillStyle = '#8a5300'; wrap(c, ps.note, CW).forEach((l, i) => c.fillText(l, M, y + i * 18)); }
    c.fillStyle = LINE; c.fillRect(M, H - 60, CW, 1); font(c, 10, 400); c.fillStyle = MUTED; c.fillText('Computer-generated payslip from Skilleaze HQ · no signature needed · generated ' + ps.generated, M, H - 38);
    const doc = await window.PDFLib.PDFDocument.create(); doc.setTitle('Payslip · ' + ps.name + ' · ' + ps.month); doc.setAuthor('Skilleaze HQ'); doc.setCreator('Skilleaze HQ CRM');
    const url = cv.toDataURL('image/jpeg', 0.9), bytes = Uint8Array.from(atob(url.split(',')[1]), ch => ch.charCodeAt(0)), img = await doc.embedJpg(bytes), pg = doc.addPage([595.28, 841.89]); pg.drawImage(img, { x: 0, y: 0, width: 595.28, height: 841.89 });
    return { bytes: await doc.save(), pages: 1 };
  }

  // ── salary payment advice for the Accounts Department (People & payroll, 7 Dec 2026) ──
  async function advice(m, opt) {
    opt = opt || {}; const base = opt.base || 'assets/report/';
    if (!window.PDFLib) await loadScript(base + 'pdf-lib.min.js?v=' + (opt.v || '1'));
    try { await Promise.all(['400 14px Lato', '700 14px Lato', '800 14px Lato', '600 30px "Cormorant Garamond"'].map(f => document.fonts.load(f))); } catch (e) { /* system fonts */ }
    const [logo, word] = await Promise.all([loadImg(opt.logo || 'assets/skilleaze-logo-mark.png'), loadImg(opt.word || 'assets/skilleaze-wordmark-sm.png')]);
    const cv = document.createElement('canvas'); cv.width = W * SC; cv.height = H * SC; const c = cv.getContext('2d');
    c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); c.setTransform(SC, 0, 0, SC, 0, 0); c.textBaseline = 'alphabetic';
    const L = 40, CWW = W - 2 * L;
    c.fillStyle = NAVY; c.fillRect(0, 0, W, 108);
    if (word) { const ww = 150, wh = word.height / word.width * ww; c.save(); c.filter = 'brightness(0) invert(1)'; c.drawImage(word, L, 22, ww, wh); c.restore(); } else { font(c, 26, 700, SERIF); c.fillStyle = '#fff'; c.fillText('Skilleaze', L, 50); }
    font(c, 11, 700); c.fillStyle = '#c9d4ea'; c.fillText('SALARY PAYMENT ADVICE · ACCOUNTS DEPARTMENT', L, 78);
    font(c, 22, 600, SERIF); c.fillStyle = '#fff'; c.fillText(m.month + ' · Puttur office', L, 100);
    const stamp = m.final ? (m.paid ? 'PAID' : 'APPROVED') : m.hold ? 'ON HOLD' : 'DRAFT';
    c.textAlign = 'right'; font(c, 10.5, 700); c.fillStyle = '#c9d4ea'; c.fillText('Advice ' + m.advId, W - L, 34); c.fillText('Generated ' + m.generated, W - L, 50);
    font(c, 18, 800); c.fillStyle = m.final ? '#9fe0b8' : '#ffd08a'; c.fillText(stamp, W - L, 96); c.textAlign = 'left';
    let y = 120;
    if (!m.final) { c.fillStyle = '#fbe9e5'; c.fillRect(L, y, CWW, 34); font(c, 12.5, 800); c.fillStyle = RED; c.fillText(fit(c, 'DRAFT — NOT FOR PAYMENT. ' + m.why, CWW - 20), L + 10, y + 22); y += 44;
      c.save(); c.translate(W / 2, H / 2); c.rotate(-Math.PI / 6); font(c, 120, 800); c.fillStyle = 'rgba(163,50,31,0.07)'; c.textAlign = 'center'; c.fillText('DRAFT', 0, 0); c.restore(); c.textAlign = 'left'; }
    const head = (t) => { font(c, 11, 800); c.fillStyle = NAVY; c.fillText(t.toUpperCase(), L, y + 12); c.fillStyle = GOLD; c.fillRect(L, y + 17, 40, 2); y += 26; };
    const grid = (rows, cols, rh) => { const cw = CWW / cols; rows.forEach((r, i) => { const x = L + (i % cols) * cw, yy = y + Math.floor(i / cols) * rh; font(c, 9.5, 700); c.fillStyle = MUTED; c.fillText(String(r[0]).toUpperCase(), x, yy + 10); font(c, 12.5, 700); c.fillStyle = r[1] === 'Not provided' ? RED : INK; c.fillText(fit(c, r[1], cw - 14), x, yy + 26); }); y += Math.ceil(rows.length / cols) * rh + 4; };
    head('Employee'); grid(m.emp, 3, 36);
    head('Bank details (from the employee profile)'); c.fillStyle = SOFT; c.fillRect(L - 6, y - 4, CWW + 12, Math.ceil(m.bank.length / 3) * 36 + 6); grid(m.bank, 3, 36);
    if (m.bankMissing) { font(c, 11.5, 700); c.fillStyle = RED; c.fillText('No account number or UPI ID saved: confirm the bank details with the employee before paying.', L, y + 6); y += 18; }
    y += 4; const top = y, lw = CWW * 0.58, rx = L + lw + 16, rw = CWW - lw - 16;
    head('Salary calculation (approved payroll)');
    m.sal.forEach((r, i) => { const h = 21; if (r[2]) { c.fillStyle = '#eef3fb'; c.fillRect(L, y, lw, h); } font(c, 11.5, r[2] ? 800 : 400); c.fillStyle = INK; c.fillText(fit(c, r[0], lw - 110), L + 8, y + 15); c.textAlign = 'right'; c.fillText(r[1], L + lw - 8, y + 15); c.textAlign = 'left'; c.fillStyle = LINE; c.fillRect(L, y + h, lw, 1); y += h; });
    const ly = y; y = top; font(c, 11, 800); c.fillStyle = NAVY; c.fillText('ATTENDANCE', rx, y + 12); c.fillStyle = GOLD; c.fillRect(rx, y + 17, 40, 2); y += 26;
    m.att.forEach(r => { font(c, 11.5, 400); c.fillStyle = INK; c.fillText(fit(c, r[0], rw - 90), rx, y + 15); c.textAlign = 'right'; font(c, 11.5, 700); c.fillStyle = r[1] === 'Not provided' ? MUTED : INK; c.fillText(fit(c, r[1], 120), rx + rw, y + 15); c.textAlign = 'left'; c.fillStyle = LINE; c.fillRect(rx, y + 21, rw, 1); y += 21; });
    if (m.corr) { y += 6; font(c, 10.5, 700); c.fillStyle = '#8a5300'; wrap(c, m.corr, rw).slice(0, 7).forEach((l, i) => c.fillText(l, rx, y + 12 + i * 14)); y += Math.min(7, wrap(c, m.corr, rw).length) * 14 + 4; }
    if (m.dedDetail.length) { y += 6; font(c, 10, 400); c.fillStyle = MUTED; wrap(c, 'Deductions: ' + m.dedDetail.join(' · '), rw).slice(0, 5).forEach((l, i) => c.fillText(l, rx, y + 11 + i * 13)); y += Math.min(5, wrap(c, 'Deductions: ' + m.dedDetail.join(' · '), rw).length) * 13; }
    y = Math.max(y, ly) + 12;
    c.fillStyle = m.final ? '#e9f6ee' : '#f4f4f4'; c.fillRect(L, y, CWW, 58); c.fillStyle = m.final ? GREEN : MUTED; c.fillRect(L, y, 5, 58);
    font(c, 10.5, 800); c.fillStyle = MUTED; c.fillText('NET SALARY PAYABLE', L + 18, y + 20); font(c, 20, 800); c.fillStyle = INK; c.fillText(m.net, L + 18, y + 46);
    font(c, 10.5, 800); c.fillStyle = MUTED; c.fillText('AMOUNT TO TRANSFER NOW', L + CWW * 0.42, y + 20); font(c, 26, 800); c.fillStyle = m.final ? GREEN : MUTED; c.fillText(m.toPay, L + CWW * 0.42, y + 48); y += 70;
    head('Payment information'); grid(m.pay, 3, 36);
    if (m.paidList.length) { const cw = [0.17, 0.17, 0.26, 0.24, 0.16]; c.fillStyle = SOFT; c.fillRect(L, y, CWW, 20); font(c, 9.5, 700); c.fillStyle = MUTED; let x = L; ['PAID ON', 'METHOD', 'FROM ACCOUNT', 'REFERENCE', 'AMOUNT'].forEach((h, i) => { if (i === 4) { c.textAlign = 'right'; c.fillText(h, L + CWW - 8, y + 14); c.textAlign = 'left'; } else c.fillText(h, x + 8, y + 14); x += cw[i] * CWW; }); y += 20;
      m.paidList.slice(0, 4).forEach(r => { let x2 = L; font(c, 11, 400); c.fillStyle = INK; r.forEach((v, i) => { if (i === 4) { c.textAlign = 'right'; c.fillText(v, L + CWW - 8, y + 14); c.textAlign = 'left'; } else c.fillText(fit(c, v, cw[i] * CWW - 14), x2 + 8, y + 14); x2 += cw[i] * CWW; }); y += 19; });
      if (m.paidList.length > 4) { font(c, 10, 400); c.fillStyle = MUTED; c.fillText((m.paidList.length - 4) + ' more payment(s) in the CRM.', L, y + 12); y += 16; } }
    y += 8; head('Instructions for Accounts');
    const ins = m.final ? (m.paid ? 'This salary is fully paid. No transfer is needed; keep this for the records.' : 'Transfer exactly ' + m.toPay + ' (the remaining approved balance) to the bank account above' + (m.note ? '. ' + m.note : '') + '. After paying, record the payment in the CRM (People & payroll → Pay salary) with the transaction reference, and fill in the box below.') : 'Do not pay from this document. It is a draft: ' + m.why;
    font(c, 11.5, 400); c.fillStyle = m.final ? INK : RED; wrap(c, ins, CWW).slice(0, 4).forEach((l, i) => c.fillText(l, L, y + 12 + i * 16)); y += Math.min(4, wrap(c, ins, CWW).length) * 16 + 8;
    head('Approval'); grid(m.appr, 3, 36);
    const bw = (CWW - 24) / 4; ['Verified by (Accounts)', 'Paid on', 'Transaction reference / UTR', 'Signature'].forEach((t, i) => { const x = L + i * (bw + 8); c.strokeStyle = LINE; c.lineWidth = 1; c.strokeRect(x, y, bw, 46); font(c, 9.5, 700); c.fillStyle = MUTED; c.fillText(t.toUpperCase(), x + 6, y + 13); }); y += 56;
    c.fillStyle = LINE; c.fillRect(L, H - 40, CWW, 1); font(c, 9.5, 400); c.fillStyle = MUTED; c.fillText(fit(c, 'Advice ' + m.advId + ' · valid only while this payroll approval stands; check the CRM before paying · confidential: bank details', CWW), L, H - 24);
    const doc = await window.PDFLib.PDFDocument.create(); doc.setTitle('Salary payment advice · ' + m.month + ' · ' + m.emp[0][1]); doc.setAuthor('Skilleaze HQ'); doc.setCreator('Skilleaze HQ CRM');
    const url = cv.toDataURL('image/jpeg', 0.92), bytes = Uint8Array.from(atob(url.split(',')[1]), ch => ch.charCodeAt(0)), img = await doc.embedJpg(bytes), pg = doc.addPage([595.28, 841.89]); pg.drawImage(img, { x: 0, y: 0, width: 595.28, height: 841.89 });
    return { bytes: await doc.save(), pages: 1 };
  }
  function download(bytes, name) { const blob = new Blob([bytes], { type: 'application/pdf' }), a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }
  window.SKZBizReport = { build, download, inr, payslip, advice };
})();
