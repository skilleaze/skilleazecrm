/* Business analysis · WhatsApp leads (21 Dec 2026). Every new WhatsApp contact that WhatsEaze tagged as coming from an ad
   (Meta click-to-WhatsApp, source 'ad') counts as a Meta lead. Shown per agent and per IST day, next to the enquiries the
   agent typed in Daily ads. Data: parent.SKZLive.wa('metaleads') (edge function `whatsapp`, management / Head of ops /
   Puttur manager only) + parent.__skzAdsEnq(branch) for the Daily ads figures already in HQ. */
(function () {
  'use strict';
  const P = window.parent && window.parent !== window ? window.parent : null;
  const L = P && P.SKZLive;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n) => Number(n || 0).toLocaleString('en-IN');
  const BR = new URLSearchParams(location.search).get('br') === 'puttur' ? 'puttur' : 'cloud';
  const KIND = BR === 'puttur' ? 'cse' : 'sales';
  const istToday = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
  const addD = (d, n) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
  const fD = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const fW = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'UTC' });
  const app = $('#app');
  const S = { range: 'month', from: '', to: '', data: null, err: '', busy: false };

  function dates() {
    const T = istToday();
    if (S.range === 'today') return [T, T];
    if (S.range === '7') return [addD(T, -6), T];
    if (S.range === 'last') { const m = T.slice(0, 8) + '01', a = addD(m, -1); return [a.slice(0, 8) + '01', a]; }
    if (S.range === 'custom' && S.from && S.to) return S.from <= S.to ? [S.from, S.to] : [S.to, S.from];
    return [T.slice(0, 8) + '01', T];
  }

  async function load() {
    const [a, b] = dates(); S.busy = true; S.err = ''; render();
    try { S.data = await L.wa('metaleads', { from: a, to: b }); } catch (e) { S.err = e.message || String(e); S.data = null; }
    S.busy = false; render();
  }

  function model() {
    const [a, b] = dates(), D = S.data || { numbers: [], days: {} };
    const ds = []; for (let d = b; d >= a; d = addD(d, -1)) { ds.push(d); if (ds.length > 92) break; }
    const extra = (P && typeof P.__skzAdsEnq === 'function' ? P.__skzAdsEnq(BR) : null) || { people: [], ads: [] };
    const rows = new Map();
    const row = (key, name, sub) => { if (!rows.has(key)) rows.set(key, { key, name, sub: sub || '', nums: [], day: {}, ad: 0, other: 0, ent: 0, hasEnt: false }); return rows.get(key); };
    (extra.people || []).forEach((p) => row(p.code, p.name));
    for (const n of D.numbers || []) {
      if (n.owner_kind && n.owner_kind !== KIND) continue;
      const r = n.owner_kind ? row(n.owner_code, n.owner || n.owner_code) : row('#' + n.sid, 'Not matched to an agent', n.label || n.phone || n.sid);
      r.nums.push(n.phone ? '+' + n.phone : (n.label || 'number'));
      const byDay = (D.days || {})[n.sid] || {};
      for (const d of Object.keys(byDay)) { const c = (r.day[d] = r.day[d] || { ad: 0, other: 0, ent: 0 }); c.ad += byDay[d].ad; c.other += byDay[d].other; r.ad += byDay[d].ad; r.other += byDay[d].other; }
    }
    for (const x of extra.ads || []) {
      if (x.date < a || x.date > b || !rows.has(x.code)) continue;
      const r = rows.get(x.code), c = (r.day[x.date] = r.day[x.date] || { ad: 0, other: 0, ent: 0 }); c.ent += +x.n || 0; r.ent += +x.n || 0; r.hasEnt = true;
    }
    const list = [...rows.values()].filter((r) => r.nums.length || r.ent).sort((p, q) => q.ad - p.ad || q.ent - p.ent || p.name.localeCompare(q.name));
    const tot = list.reduce((t, r) => ({ ad: t.ad + r.ad, other: t.other + r.other, ent: t.ent + (r.nums.length ? r.ent : 0) }), { ad: 0, other: 0, ent: 0 }); // entered: only agents whose WhatsApp is linked, so it compares like with like
    const noWa = [...rows.values()].filter((r) => !r.nums.length && !r.key.startsWith('#')).length;
    return { a, b, ds, list, tot, noWa, linked: list.filter((r) => r.nums.length).length };
  }

  function render() {
    if (!L || !L.wa) { app.innerHTML = '<div class="empty">Open this from Business analysis in Skilleaze HQ.</div>'; return; }
    const R = [['today', 'Today'], ['7', 'Last 7 days'], ['month', 'This month'], ['last', 'Last month'], ['custom', 'Custom']];
    const [a, b] = dates();
    let h = `<div class="card"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center;">
      <div><h2 style="margin:0;">WhatsApp leads · ${BR === 'puttur' ? 'Puttur career consultants' : 'Cloud sales agents'}</h2>
      <div class="small muted">Every new WhatsApp contact that came from a Meta ad (click-to-WhatsApp) counts as a Meta lead. Days are IST. “Entered” = enquiries the agent typed in Daily ads.</div></div>
      <button class="btn" id="rf"${S.busy ? ' disabled' : ''}>${S.busy ? 'Loading…' : 'Refresh'}</button></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">${R.map(([k, l]) => `<button class="btn${S.range === k ? ' pri' : ''}" data-r="${k}">${l}</button>`).join('')}
      ${S.range === 'custom' ? `<input type="date" id="f1" value="${esc(S.from || a)}" max="${istToday()}"> <span class="muted">to</span> <input type="date" id="f2" value="${esc(S.to || b)}" max="${istToday()}">` : `<span class="small muted">${fD(a)}${a !== b ? ' – ' + fD(b) : ''}</span>`}</div></div>`;
    if (S.err) h += `<div class="card"><div class="err">${esc(S.err)}</div><div class="small muted">WhatsApp leads come from WhatsEaze. If this says WhatsApp is not set up, the WhatsEaze CRM key still has to be added.</div></div>`;
    else if (!S.data) h += S.busy ? '<div class="empty">Loading…</div>' : '';
    else {
      const M = model(), nD = M.ds.length || 1;
      h += `<div class="kpis">
        <div class="kpi"><div class="k">Meta leads</div><div class="v">${num(M.tot.ad)}</div><div class="d">${(M.tot.ad / nD).toFixed(1)} a day</div></div>
        <div class="kpi"><div class="k">Other new WhatsApp chats</div><div class="v">${num(M.tot.other)}</div><div class="d">organic, campaign or manual</div></div>
        <div class="kpi"><div class="k">Entered in Daily ads · same agents</div><div class="v">${num(M.tot.ent)}</div><div class="d">${M.tot.ent - M.tot.ad === 0 ? 'same as Meta leads' : (M.tot.ent > M.tot.ad ? num(M.tot.ent - M.tot.ad) + ' more than Meta leads' : num(M.tot.ad - M.tot.ent) + ' fewer than Meta leads')}</div></div>
        <div class="kpi"><div class="k">Agents with WhatsApp linked</div><div class="v">${num(M.linked)}</div><div class="d">${M.noWa ? num(M.noWa) + ' not linked yet' : 'all linked'}</div></div></div>`;
      if (S.data.capped) h += `<div class="card"><div class="small dn">WhatsEaze returned its latest 2,000 leads only (oldest ${fD(S.data.oldest)}); figures before that date may be short.</div></div>`;
      if (!M.list.length) h += '<div class="card"><div class="empty">No WhatsApp numbers are matched to agents yet. Match them in WhatsApp → Numbers.</div></div>';
      else {
        h += `<div class="card"><h3 style="margin:0;">By agent</h3><div class="tblw"><table><thead><tr><th>Agent</th><th>WhatsApp</th><th style="text-align:right;">Meta leads</th><th style="text-align:right;">A day</th><th style="text-align:right;">Other chats</th><th style="text-align:right;">Entered</th><th style="text-align:right;">Difference</th></tr></thead><tbody>
          ${M.list.map((r) => { const df = r.ent - r.ad; return `<tr><td><b>${esc(r.name)}</b>${r.sub ? `<div class="small muted">${esc(r.sub)}</div>` : ''}</td><td class="small">${r.nums.length ? esc(r.nums.join(', ')) : '<span class="muted">Not linked</span>'}</td>
            <td style="text-align:right;"><b>${num(r.ad)}</b></td><td style="text-align:right;">${(r.ad / nD).toFixed(1)}</td><td style="text-align:right;">${num(r.other)}</td><td style="text-align:right;">${r.hasEnt ? num(r.ent) : '<span class="muted">-</span>'}</td>
            <td style="text-align:right;">${!r.nums.length || !r.hasEnt ? '<span class="muted">-</span>' : df === 0 ? '0' : `<span class="${df > 0 ? 'dn' : 'up'}">${df > 0 ? '+' : ''}${num(df)}</span>`}</td></tr>`; }).join('')}
          <tr><td><b>Total</b></td><td></td><td style="text-align:right;"><b>${num(M.tot.ad)}</b></td><td style="text-align:right;">${(M.tot.ad / nD).toFixed(1)}</td><td style="text-align:right;">${num(M.tot.other)}</td><td style="text-align:right;">${num(M.tot.ent)}</td><td></td></tr></tbody></table></div>
          <div class="small muted">Difference = entered in Daily ads − Meta leads on WhatsApp. Red means more enquiries were entered than WhatsApp received from ads.</div></div>`;
        h += `<div class="card"><h3 style="margin:0;">Day by day</h3><div class="small muted">Big number = Meta leads that day; small = entered in Daily ads.</div><div class="tblw"><table class="grid"><thead><tr><th>Agent</th><th>Total</th>${M.ds.map((d) => `<th>${fD(d)}<div class="small muted">${fW(d)}</div></th>`).join('')}</tr></thead><tbody>
          ${M.list.map((r) => `<tr><td><b>${esc(r.name)}</b></td><td><span class="mv">${num(r.ad)}</span><span class="e">${r.hasEnt ? num(r.ent) : '-'}</span></td>${M.ds.map((d) => { const c = r.day[d] || { ad: 0, ent: 0 }; return `<td class="${c.ad ? '' : 'z'}" title="${esc(r.name)} · ${fD(d)}: ${c.ad} Meta leads, ${c.other || 0} other new chats, ${c.ent} entered"><span class="mv">${c.ad}</span><span class="e">${c.ent || (r.hasEnt ? 0 : '-')}</span></td>`; }).join('')}</tr>`).join('')}
          <tr><td><b>All agents</b></td><td><span class="mv">${num(M.tot.ad)}</span><span class="e">${num(M.tot.ent)}</span></td>${M.ds.map((d) => { const t = M.list.reduce((s, r) => { const c = r.nums.length && r.day[d]; return c ? { ad: s.ad + c.ad, ent: s.ent + c.ent } : s; }, { ad: 0, ent: 0 }); return `<td><span class="mv">${t.ad}</span><span class="e">${t.ent}</span></td>`; }).join('')}</tr></tbody></table></div></div>`;
      }
    }
    app.innerHTML = h;
    app.querySelectorAll('[data-r]').forEach((x) => { x.onclick = () => { S.range = x.dataset.r; if (S.range === 'custom') { const [p, q] = dates(); S.from = S.from || p; S.to = S.to || q; } load(); }; });
    const f1 = $('#f1'), f2 = $('#f2'); if (f1) { f1.onchange = () => { S.from = f1.value; load(); }; f2.onchange = () => { S.to = f2.value; load(); }; }
    const rf = $('#rf'); if (rf) rf.onclick = load;
  }
  load();
})();
