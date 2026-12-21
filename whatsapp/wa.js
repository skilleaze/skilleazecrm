/* WhatsApp in Skilleaze HQ (21 Dec 2026). Runs inside HQ (same-origin iframe) and talks only to HQ's edge function
   `whatsapp` through window.parent.SKZLive.wa / waBlob, which add the signed-in HQ login. The edge function decides who
   may use which number (agents: their own; Puttur manager: Puttur consultants'; management / Head of ops: all;
   CV experts: numbers shared with them) and calls WhatsEaze as that person's own WhatsEaze login. */
(function () {
  'use strict';
  const L = (window.parent && window.parent !== window && window.parent.SKZLive) || null;
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const STAGES = ['new', 'contacted', 'interested', 'follow_up', 'converted', 'rejected', 'no_answer'];
  const STL = { new: 'New', contacted: 'Contacted', interested: 'Interested', follow_up: 'Follow-up', converted: 'Converted', rejected: 'Rejected', no_answer: 'No answer' };
  const STT = { new: 'b', contacted: 'b', interested: 'a', follow_up: 'a', converted: 'g', rejected: 'r', no_answer: 'n0' };
  const SRC = { ad: 'Ad', campaign: 'Campaign', organic: 'Organic', manual: 'Manual' };
  const NSTAT = { ready: ['Connected', 'g'], qr_ready: ['Waiting for scan', 'a'], authenticating: ['Connecting', 'a'], initializing: ['Starting', 'a'], created: ['Starting', 'a'], disconnected: ['Disconnected', 'r'], action_required: ['Needs attention', 'r'], failed: ['Failed', 'r'], missing: ['Missing', 'r'] };
  const S = { br: 'all', tab: 'chats', me: null, err: '', sid: '', chats: [], chatQ: '', chatF: 'all', chat: null, msgs: [], labels: [], people: [], leads: null, leadQ: '', leadSt: '', fu: null, rules: null, hist: null, an: null, days: 7, anSid: 'all', busy: false, media: {} };
  const app = $('#app');
  let timers = [];

  const call = (fn, args) => L.wa(fn, args);
  const appCall = (path, opt) => call('app', { branch: (opt && opt.branch) || '', path, method: (opt && opt.method) || 'GET', sid: opt && 'sid' in opt ? opt.sid : S.sid, query: opt && opt.query, body: opt && opt.body });
  function toast(t) { const el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { el.hidden = true; }, 3200); }
  function modal(html) { const m = $('#modal'); if (!html) { m.hidden = true; m.innerHTML = ''; return null; } m.innerHTML = '<div class="box">' + html + '</div>'; m.hidden = false; return m; }
  $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') { stopQr(); modal(''); } });
  const fT = (ts) => { if (!ts) return ''; const d = new Date(typeof ts === 'number' ? (ts < 2e10 ? ts * 1000 : ts) : ts); const now = new Date(); return d.toDateString() === now.toDateString() ? d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }) : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); };
  const fDT = (ts) => { if (!ts) return '-'; const d = new Date(typeof ts === 'number' ? (ts < 2e10 ? ts * 1000 : ts) : ts); return d.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }); };
  const num = (n) => (n == null ? '-' : Number(n).toLocaleString('en-IN'));
  const secs = (s) => (s == null ? '-' : s < 60 ? Math.round(s) + ' s' : s < 3600 ? Math.round(s / 60) + ' min' : (s / 3600).toFixed(1) + ' h');
  const ini = (n) => String(n || '?').replace(/[^\p{L}\p{N} ]/gu, '').trim().split(/\s+/).slice(0, 2).map((x) => x[0] || '').join('').toUpperCase() || '#';
  const stPill = (st) => st ? `<span class="pill ${STT[st] || 'n0'}">${esc(STL[st] || st)}</span>` : '';
  const nPill = (st) => { const x = NSTAT[st] || [st || 'Unknown', 'n0']; return `<span class="pill ${x[1]}">${esc(x[0])}</span>`; };
  // Branch: management and Head of ops pick All / Skilleaze Cloud / Puttur office (kept in step with HQ's branch);
  // everyone else is fixed by role (sales agents = Cloud, Puttur team = Puttur).
  const BRS = [['all', 'All numbers'], ['cloud', 'Skilleaze Cloud'], ['puttur', 'Puttur office']];
  const brKind = () => (S.br === 'puttur' ? 'cse' : S.br === 'cloud' ? 'sales' : '');
  const allNums = () => (S.me && S.me.numbers) || [];
  const nums = () => { const k = brKind(); return allNums().filter((n) => !k || n.owner_kind === k); };
  const numName = (id) => { const n = allNums().find((x) => x.id === id); return n ? (n.owner || n.label || n.phone || 'Number') + (n.phone ? ' · +' + n.phone : '') : id; };
  const isExpert = () => S.me && S.me.role === 'expert';
  const fail = (e) => { toast(e.message || String(e)); };

  function stopTimers() { timers.forEach(clearInterval); timers = []; }
  function every(ms, f) { timers.push(setInterval(() => { if (!document.hidden) f(); }, ms)); }

  // Saved on this device per HQ login (another person signing in on the same browser never sees these)
  const UID = (() => { try { return String(window.parent.__skzWaUid() || ''); } catch (e) { return ''; } })();
  const lsGet = (k) => { if (!UID) return null; try { return JSON.parse(localStorage.getItem(UID + ':' + k) || 'null'); } catch (e) { return null; } };
  const lsSet = (k, v) => { if (!UID) return; try { localStorage.setItem(UID + ':' + k, JSON.stringify(v)); } catch (e) { try { localStorage.removeItem(UID + ':' + k); } catch (e2) {} } };
  function pickSid() { const ns = nums(), ready = ns.filter((n) => n.status === 'ready'); if (!S.sid || !ns.some((n) => n.id === S.sid)) S.sid = (lsGet('wa.sid.' + S.br) && ns.some((n) => n.id === lsGet('wa.sid.' + S.br)) ? lsGet('wa.sid.' + S.br) : (ready[0] || ns[0] || {}).id) || ''; }
  async function boot() {
    if (!L || !L.wa) { app.innerHTML = '<div class="empty">Open WhatsApp from inside Skilleaze HQ.</div>'; return; }
    const cached = lsGet('wa.me'); // show the last known numbers at once; the fresh list replaces them a moment later
    if (cached && !S.me) { S.me = cached; pickSid(); render(); }
    const anInit = () => { const a = lsGet('wa.anSid'); S.anSid = a && (a === 'all' || /^g:/.test(a) || nums().some((n) => n.id === a)) ? a : 'all'; };
    if (S.me) anInit();
    try { const me = await call('me'); const changed = JSON.stringify(me) !== JSON.stringify(S.me); S.me = me; S.err = ''; lsSet('wa.me', me); pickSid(); anInit(); if (!cached || changed) render(); }
    catch (e) { if (!S.me) { S.err = e.message || String(e); render(); } else toast(e.message || String(e)); }
  }
  window.addEventListener('message', (ev) => { if (ev.origin === location.origin && ev.data && ev.data.skz === 'wa-branch' && ev.data.br !== S.br) setBranch(ev.data.br, true); });
  function setBranch(br, fromHq) {
    S.br = br; S.sid = ''; S.chat = null; S.chats = []; S.an = null; pickSid(); render();
    lsSet('wa.br', br); // remembered for next time (HQ's own branch is only the starting point)
  }

  function tabs() {
    const t = [['chats', 'Chats'], ['an', 'Analytics']];
    return `<div class="tabs">${t.map(([k, l]) => `<button class="tab${S.tab === k ? ' on' : ''}" data-tab="${k}">${l}</button>`).join('')}</div>`;
  }
  // WhatsApp-style number picker: each number with its WhatsApp photo, owner, number and status, grouped Cloud / Puttur.
  // Chats: pick one number. Analytics (allOpt): All numbers, a whole branch, or one number.
  const NPIC = (() => { const j = lsGet('wa.npics'); return j && j.at > Date.now() - 6 * 3600e3 ? j.p || {} : {}; })();
  let npBusy = false;
  async function loadNumPics() {
    if (npBusy) return; const todo = nums().filter((n) => n.status === 'ready' && n.phone && !(n.id in NPIC)); if (!todo.length) return;
    npBusy = true;
    for (let k = 0; k < todo.length; k += 4) {
      await Promise.all(todo.slice(k, k + 4).map(async (n) => { const jid = String(n.phone).replace(/\D/g, '') + '@c.us';
        try { const r = await appCall('inbox/pictures', { sid: n.id, query: { ids: jid } }); NPIC[n.id] = (r && r[jid]) || null; } catch (e) { NPIC[n.id] = null; } }));
      lsSet('wa.npics', { at: Date.now(), p: NPIC }); document.querySelectorAll('[data-npav]').forEach((el) => { const u = NPIC[el.dataset.npav]; if (u && !el.querySelector('img')) el.innerHTML = `<img src="${esc(u)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">`; });
    }
    npBusy = false;
  }
  const nTitle = (n) => n.owner || n.label || (n.phone ? '+' + n.phone : 'Number');
  const nAv = (n, size) => { const u = NPIC[n.id], t = nTitle(n), st = `width:${size}px;height:${size}px;`;
    return `<span class="av2${u ? '' : ' ini'}" data-npav="${esc(n.id)}" style="${st}${u ? '' : 'background:' + avColor(t) + ';'}font-size:${Math.round(size * 0.38)}px;">${u ? `<img src="${esc(u)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : esc(ini(t))}</span>`; };
  const nSt = (n) => { const x = NSTAT[n.status]; return x ? `<span class="nst ${x[1]}">${x[0]}</span>` : '<span class="nst o">Offline</span>'; };
  const GRP = [['sales', 'Skilleaze Cloud'], ['cse', 'Puttur office'], ['', 'Not matched to an agent']];
  function numPicker(allOpt) {
    const ns = nums(); if (!ns.length) return '';
    const cur = allOpt ? S.anSid : S.sid, n = ns.find((x) => x.id === cur);
    const GL = { all: ['All numbers', ns.length + ' numbers'], 'g:cloud': ['Skilleaze Cloud', ns.filter((x) => x.owner_kind === 'sales').length + ' numbers'], 'g:puttur': ['Puttur office', ns.filter((x) => x.owner_kind === 'cse').length + ' numbers'] };
    const grpIc = (k) => `<span class="av2 grp" style="width:40px;height:40px;">${k === 'g:puttur' ? 'P' : k === 'g:cloud' ? 'C' : IC.group}</span>`;
    const face = n ? `${nAv(n, 40)}<span class="np-t"><b>${esc(nTitle(n))}</b><small>${n.phone ? '+' + esc(n.phone) + ' · ' : ''}${nSt(n)}</small></span>`
      : GL[cur] ? `${grpIc(cur)}<span class="np-t"><b>${GL[cur][0]}</b><small>${GL[cur][1]}</small></span>` : '<span class="np-t"><b>Pick a number</b></span>';
    return `<div class="np" id="np" data-all="${allOpt ? 1 : 0}"><button class="np-b" id="npB" type="button">${face}<svg class="np-c" viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M7 10l5 5 5-5z"/></svg></button></div>`;
  }
  function npOpen(wrap, onPick) {
    const all = wrap.dataset.all === '1', cur = all ? S.anSid : S.sid, ns = nums();
    let pop = wrap.querySelector('.np-p'); if (pop) { pop.remove(); return; }
    pop = document.createElement('div'); pop.className = 'np-p';
    const row = (n) => `<button class="np-r${n.id === cur ? ' on' : ''}" data-v="${esc(n.id)}">${nAv(n, 40)}<span class="np-t"><b>${esc(nTitle(n))}</b><small>${n.phone ? '+' + esc(n.phone) + ' · ' : ''}${nSt(n)}</small></span></button>`;
    const grpRow = (k, l, c) => `<button class="np-r${cur === k ? ' on' : ''}" data-v="${k}"><span class="av2 grp" style="width:40px;height:40px;">${k === 'g:puttur' ? 'P' : k === 'g:cloud' ? 'C' : IC.group}</span><span class="np-t"><b>${l}</b><small>${c} numbers · together</small></span></button>`;
    const draw = (q) => { const qq = q.trim().toLowerCase(), qd = qq.replace(/\D/g, ''), hit = (n) => !qq || nTitle(n).toLowerCase().includes(qq) || (n.label || '').toLowerCase().includes(qq) || (qd.length >= 3 && String(n.phone || '').includes(qd));
      const sorted = (arr) => arr.slice().sort((a, b) => ((b.status === 'ready') - (a.status === 'ready')) || nTitle(a).localeCompare(nTitle(b)));
      let h = '';
      if (all && !qq) h += `<div class="np-g">Analytics for</div>${grpRow('all', 'All numbers', ns.length)}${ns.some((x) => x.owner_kind === 'sales') ? grpRow('g:cloud', 'Skilleaze Cloud', ns.filter((x) => x.owner_kind === 'sales').length) : ''}${ns.some((x) => x.owner_kind === 'cse') ? grpRow('g:puttur', 'Puttur office', ns.filter((x) => x.owner_kind === 'cse').length) : ''}`;
      GRP.forEach(([k, l]) => { const list = sorted(ns.filter((x) => (x.owner_kind || '') === k && hit(x))); if (list.length) h += `<div class="np-g">${l}</div>${list.map(row).join('')}`; });
      pop.querySelector('.np-l').innerHTML = h || '<div class="muted small" style="padding:16px;">No number matches.</div>'; };
    pop.innerHTML = `${ns.length > 6 ? '<div class="np-s"><input class="in" id="npQ" placeholder="Search agent or number" autocomplete="off"></div>' : ''}<div class="np-l"></div>`;
    wrap.appendChild(pop); draw('');
    const q = pop.querySelector('#npQ'); if (q) { q.oninput = () => draw(q.value); setTimeout(() => q.focus(), 0); }
    pop.onclick = (e) => { const b = e.target.closest('[data-v]'); if (!b) return; pop.remove(); onPick(b.dataset.v); };
    setTimeout(() => { const off = (e) => { if (!wrap.contains(e.target)) { pop.remove(); document.removeEventListener('mousedown', off); } }; document.addEventListener('mousedown', off); }, 0);
    loadNumPics();
  }
  function bindNp(root, onPick) { const w = (root || document).querySelector('#np'); if (w) w.querySelector('#npB').onclick = () => npOpen(w, onPick); }


  function render() {
    stopTimers(); stopMsg();
    if (S.err) {
      app.innerHTML = `<div class="wrap"><div class="card"><h2>WhatsApp</h2><div class="err">${esc(S.err)}</div>
        <div class="muted small">WhatsApp in HQ uses your WhatsEaze account. If this says it is not set up, management needs to add the WhatsEaze CRM key and link the Skilleaze WhatsEaze business.</div>
        <div><button class="btn" id="retry">Try again</button></div></div></div>`;
      $('#retry').onclick = boot; return;
    }
    const head = `<div class="top">${tabs()}</div>`;
    app.innerHTML = `<div class="wrap${S.tab === 'chats' ? ' wchat' : ''}">${head}<div id="body"></div></div>`;
    app.querySelectorAll('[data-tab]').forEach((b) => b.onclick = () => { S.tab = b.dataset.tab; S.chat = null; render(); });
    app.querySelectorAll('[data-br]').forEach((b) => b.onclick = () => { if (b.dataset.br !== S.br) setBranch(b.dataset.br); });

    if (S.tab === 'numbers') { const bk = document.createElement('button'); bk.className = 'btn'; bk.textContent = '← Back to chats'; bk.onclick = () => { S.tab = 'chats'; render(); }; $('.top').appendChild(bk); }
    ({ chats: vChats, an: vAn, numbers: vNumbers }[S.tab] || vChats)($('#body'));
  }

  /* ---------------- Numbers: connect, QR, owners, share with experts ---------------- */
  function vNumbers(el) {
    const me = S.me, ns = nums();
    const intro = isExpert() ? 'WhatsApp numbers an agent has shared with you. Open Chats to read and reply.'
      : me.admin ? 'Every WhatsApp number in the Skilleaze WhatsEaze account. Match each number to its agent: then the agent sees it here, the Puttur manager sees all Puttur numbers, and the agent can share it with CV experts.'
      : me.mgr ? 'WhatsApp numbers of the Puttur career consultants. You can share them with CV experts.'
      : 'Your WhatsApp number. Connect it with a QR code, then share it with the CV experts who work on your customers.';
    el.innerHTML = `<div class="card"><div class="row"><h2 class="sp">${isExpert() ? 'Shared with me' : 'WhatsApp numbers'}</h2>
      ${me.canConnect && !me.admin ? '<button class="btn pri" id="conn">Connect my WhatsApp</button>' : ''}
      ${me.admin ? '<button class="btn pri" id="connA">Connect a number for an agent</button>' : ''}</div>
      <div class="muted small">${intro}</div>
      ${me.admin && me.unmapped ? `<div class="note">${me.unmapped} number${me.unmapped > 1 ? 's are' : ' is'} not matched to an agent yet. Pick the agent below.</div>` : ''}
      ${!ns.length ? `<div class="empty">${isExpert() ? 'No WhatsApp number has been shared with you yet.' : me.mgr ? 'No Puttur consultant has a WhatsApp number linked yet.' : 'No WhatsApp number yet. Press “Connect my WhatsApp”.'}</div>` : ''}
      <div class="grid">${ns.map((n) => numCard(n)).join('')}</div></div>`;
    const c = $('#conn'); if (c) c.onclick = () => connect();
    const ca = $('#connA'); if (ca) ca.onclick = () => connectFor();
    el.querySelectorAll('[data-act]').forEach((b) => b.onclick = () => numAct(b.dataset.act, b.dataset.sid));
    el.querySelectorAll('select[data-owner]').forEach((s) => s.onchange = async () => {
      const [kind, code] = s.value ? s.value.split('|') : ['', ''];
      try { await call('map', { sid: s.dataset.owner, owner_kind: kind || null, owner_code: code || null }); toast(kind ? 'Matched to the agent' : 'Agent removed'); await boot(); } catch (e) { fail(e); }
    });
  }
  function numCard(n) {
    const me = S.me, agents = me.agents || [];
    const own = n.owner_kind ? n.owner_kind + '|' + n.owner_code : '';
    return `<div class="card" style="gap:8px;"><div class="row"><div class="av">${esc(ini(n.owner || n.label))}</div><div class="sp" style="min-width:0;"><div style="font-weight:900;">${esc(n.owner || n.label || 'WhatsApp number')}</div>
      <div class="muted small">${n.phone ? '+' + esc(n.phone) : 'No phone yet'}${n.label && n.owner ? ' · ' + esc(n.label) : ''}</div></div>${nPill(n.status)}</div>
      ${me.admin ? `<label class="small muted">Agent<select class="in" data-owner="${esc(n.id)}" style="width:100%;margin-top:4px;"><option value="">Not matched</option>${agents.map((a) => `<option value="${a.kind}|${esc(a.code)}"${own === a.kind + '|' + a.code ? ' selected' : ''}>${esc(a.name)}</option>`).join('')}</select></label>` : ''}
      ${!isExpert() ? `<div class="small"><b>Shared with:</b> ${n.shared && n.shared.length ? n.shared.map((x) => esc(x.name)).join(', ') : '<span class="muted">no CV expert yet</span>'}</div>` : ''}
      ${n.canManage ? `<div class="row">${n.status !== 'ready' ? `<button class="btn pri" data-act="qr" data-sid="${esc(n.id)}">Show QR code</button>` : ''}
        ${n.owner_kind ? `<button class="btn" data-act="share" data-sid="${esc(n.id)}">Share with CV experts</button>` : ''}
        ${n.status === 'ready' ? `<button class="btn red" data-act="unlink" data-sid="${esc(n.id)}">Log out</button>` : `<button class="btn" data-act="start" data-sid="${esc(n.id)}">Restart</button>`}</div>` : ''}
      ${n.status === 'ready' ? `<div><button class="btn" data-act="open" data-sid="${esc(n.id)}">Open chats</button></div>` : ''}</div>`;
  }
  async function numAct(a, sid) {
    if (a === 'open') { S.sid = sid; S.tab = 'chats'; render(); return; }
    if (a === 'qr') return showQr(sid);
    if (a === 'share') return share(sid);
    if (a === 'start') { try { await call('start', { sid }); toast('Restarted. Show the QR code to link it again.'); showQr(sid); } catch (e) { fail(e); } return; }
    if (a === 'unlink') { if (!confirm('Log this WhatsApp number out of WhatsEaze? Chats stop until it is linked again.')) return; try { await call('unlink', { sid }); toast('Logged out'); await boot(); } catch (e) { fail(e); } }
  }
  async function connect(extra) {
    try { const r = await call('connect', extra || {}); toast('Number created. Scan the QR code with your phone.'); await boot(); showQr(r.id); } catch (e) { fail(e); }
  }
  function connectFor() {
    const ag = S.me.agents || [];
    const m = modal(`<h3>Connect a number for an agent</h3><select class="in" id="cfA"><option value="">Pick the agent</option>${ag.map((a) => `<option value="${a.kind}|${esc(a.code)}">${esc(a.name)}</option>`).join('')}</select>
      <div class="row"><span class="sp"></span><button class="btn" id="cfX">Cancel</button><button class="btn pri" id="cfGo">Create and show QR</button></div>`);
    $('#cfX', m).onclick = () => modal(''); $('#cfGo', m).onclick = () => { const v = $('#cfA', m).value; if (!v) return toast('Pick the agent'); const [k, c] = v.split('|'); modal(''); connect({ owner_kind: k, owner_code: c }); };
  }
  let qrT = null; function stopQr() { if (qrT) clearInterval(qrT); qrT = null; }
  function showQr(sid) {
    stopQr();
    const m = modal(`<h3>Link WhatsApp</h3><div class="muted small">On the phone: WhatsApp → Settings → Linked devices → Link a device, then scan this code. It changes every ~20 seconds.</div>
      <div class="qr" id="qrBox"><span class="muted">Getting the QR code…</span></div><div class="center muted small" id="qrSt" style="text-align:center;"></div>
      <details><summary class="small" style="cursor:pointer;">Use phone number instead</summary><div class="row" style="margin-top:8px;"><input class="in sp" id="pPh" placeholder="Phone with country code, e.g. 919876543210" inputmode="numeric"><button class="btn" id="pGo">Get code</button></div><div id="pCode"></div></details>
      <div class="row"><span class="sp"></span><button class="btn" id="qrX">Close</button></div>`);
    $('#qrX', m).onclick = () => { stopQr(); modal(''); boot(); };
    $('#pGo', m).onclick = async () => { try { const r = await call('pair', { sid, phone: $('#pPh', m).value }); $('#pCode', m).innerHTML = `<div class="code">${esc(r.code)}</div><div class="muted small" style="text-align:center;">WhatsApp → Linked devices → Link a device → Link with phone number instead → type this code.</div>`; } catch (e) { fail(e); } };
    const tick = async () => {
      try {
        const st = await call('status', { sid });
        if (st.status === 'ready') { stopQr(); $('#qrBox', m).innerHTML = '<div class="code" style="font-size:20px;">✓ Connected</div>'; $('#qrSt', m).textContent = st.phone ? 'Connected: +' + st.phone : 'Connected'; toast('WhatsApp connected'); setTimeout(() => { modal(''); boot(); }, 1500); return; }
        $('#qrSt', m).textContent = (NSTAT[st.status] || [st.status])[0];
        const q = await call('qr', { sid }); if (q && q.qrCode) $('#qrBox', m).innerHTML = `<img alt="QR code" src="${q.qrCode}">`;
      } catch (e) { $('#qrSt', m).textContent = e.message || String(e); }
    };
    tick(); qrT = setInterval(tick, 3000);
  }
  function share(sid) {
    const n = nums().find((x) => x.id === sid) || {}, on = new Set((n.shared || []).map((x) => x.id)), ex = S.me.experts || [];
    const m = modal(`<h3>Share ${esc(n.owner || n.label || 'this number')} with CV experts</h3><div class="muted small">Ticked experts can read and reply to this WhatsApp inside HQ. Untick to take access back.</div>
      <input class="in" id="shQ" placeholder="Search experts"><div class="chks" id="shL">${ex.map((e) => `<label class="chk" data-n="${esc(String(e.name).toLowerCase())}"><input type="checkbox" value="${esc(e.id)}"${on.has(e.id) ? ' checked' : ''}> ${esc(e.name)}</label>`).join('')}</div>
      <div class="row"><span class="sp"></span><button class="btn" id="shX">Cancel</button><button class="btn pri" id="shGo">Save</button></div>`);
    $('#shQ', m).oninput = () => { const q = $('#shQ', m).value.toLowerCase(); m.querySelectorAll('[data-n]').forEach((l) => { l.style.display = l.dataset.n.includes(q) ? '' : 'none'; }); };
    $('#shX', m).onclick = () => modal('');
    $('#shGo', m).onclick = async () => { const ids = [...m.querySelectorAll('input[type=checkbox]:checked')].map((x) => x.value); try { $('#shGo', m).disabled = true; await call('share', { sid, ids }); modal(''); toast('Saved: shared with ' + ids.length + (ids.length === 1 ? ' expert' : ' experts')); boot(); } catch (e) { $('#shGo', m).disabled = false; fail(e); } };
  }

  /* ---------------- Chats ---------------- */
  /* ---------------- Chats: looks and works like WhatsApp Web ---------------- */
  // Speed: the list and each open chat are kept in memory and in this tab's storage, so they show at once and only
  // the parts that changed are redrawn. The open chat refreshes every 3 s, the list every 8 s, both paused while the
  // page is hidden. Profile pictures come from WhatsApp's own links and are remembered for 6 hours.
  const IC = {
    search: '<svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>',
    back: '<svg viewBox="0 0 24 24" width="24" height="24"><path fill="currentColor" d="M12 4l1.4 1.4L7.8 11H20v2H7.8l5.6 5.6L12 20l-8-8z"/></svg>',
    info: '<svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M11 7h2v2h-2zm0 4h2v6h-2zm1-9C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/></svg>',
    clip: '<svg viewBox="0 0 24 24" width="24" height="24"><path fill="currentColor" d="M16.5 6v11.5a4 4 0 0 1-8 0V5a2.5 2.5 0 0 1 5 0v10.5a1 1 0 0 1-2 0V6H10v9.5a2.5 2.5 0 0 0 5 0V5a4 4 0 0 0-8 0v12.5a5.5 5.5 0 0 0 11 0V6h-1.5z"/></svg>',
    send: '<svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M1.1 21.8 23 12 1.1 2.2l-.01 7.6L16.7 12 1.09 14.2z"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z"/></svg>',
    user: '<svg viewBox="0 0 212 212" width="100%" height="100%"><path fill="#dfe5e7" d="M106 0a106 106 0 1 0 0 212 106 106 0 0 0 0-212z"/><path fill="#fff" d="M173.6 172.6c-12.7-14.4-29.6-24.8-48.3-28.6 13.8-7 23.3-21.3 23.3-37.8 0-23.4-19-42.4-42.4-42.4s-42.4 19-42.4 42.4c0 16.5 9.5 30.8 23.3 37.8-18.7 3.8-35.6 14.2-48.3 28.6a106 106 0 0 0 134.8 0z"/></svg>',
    group: '<svg viewBox="0 0 212 212" width="100%" height="100%"><path fill="#dfe5e7" d="M106 0a106 106 0 1 0 0 212 106 106 0 0 0 0-212z"/><path fill="#fff" d="M102 70a24 24 0 1 1 0 48 24 24 0 0 1 0-48zm-50 12a18 18 0 1 1 0 36 18 18 0 0 1 0-36zm108 0a18 18 0 1 1 0 36 18 18 0 0 1 0-36zM102 128c25 0 46 12 52 30H50c6-18 27-30 52-30zm-44 2c-6 6-10 13-12 21H18c3-12 18-21 40-21zm88 0c22 0 37 9 40 21h-28c-2-8-6-15-12-21z"/></svg>',
    lock: '<svg viewBox="0 0 10 12" width="10" height="12"><path fill="currentColor" d="M5 .5A3 3 0 0 0 2 3.5V5h-.5A1 1 0 0 0 .5 6v4.5a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1H8V3.5a3 3 0 0 0-3-3zm0 1.2c1 0 1.8.8 1.8 1.8V5H3.2V3.5c0-1 .8-1.8 1.8-1.8z"/></svg>',
    doc: '<svg viewBox="0 0 24 24" width="30" height="30"><path fill="#ff5252" d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/><path fill="#ffb4b4" d="M15 2v5h5z"/></svg>',
    mic: '<svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1a7 7 0 0 0 6-6.9h-2z"/></svg>',
    cam: '<svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M9 3 7.2 5H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.2L15 3H9zm3 15a5 5 0 1 1 0-10 5 5 0 0 1 0 10z"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="28" height="28"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>',
  };
  const tick = (s) => { // WhatsApp's receipts: one grey tick sent, two grey delivered, two blue read
    s = String(s || '').toLowerCase();
    if (s === 'pending') return '<span class="rc" title="Sending"><svg viewBox="0 0 16 16" width="15" height="15"><path fill="currentColor" d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zm0 1.2a5.3 5.3 0 1 1 0 10.6A5.3 5.3 0 0 1 8 2.7zM7.4 4.5v4l3.2 1.9.6-1-2.6-1.5V4.5z"/></svg></span>';
    if (s === 'failed') return '<span class="rc fail" title="Not sent">!</span>';
    const two = s === 'delivered' || s === 'read' || s === 'played', blue = s === 'read' || s === 'played';
    return `<span class="rc${blue ? ' rd' : ''}" title="${blue ? 'Read' : two ? 'Delivered' : 'Sent'}"><svg viewBox="0 0 16 11" width="16" height="11"><path fill="currentColor" d="M11.07.65 4.95 8.2 2.46 5.73 1.4 6.8l3.6 3.55L12.2 1.6z"/>${two ? '<path fill="currentColor" d="M15.1.65 8.98 8.2 8.1 7.33 7.04 8.4 9.03 10.35 16.2 1.6z"/>' : ''}</svg></span>`;
  };
  const MOOD = { happy: ['\u{1F60A}', 'Happy'], neutral: ['\u{1F610}', 'Neutral'], unhappy: ['\u{1F61F}', 'Unhappy'] };
  const moodE = (c) => c && c.mood && MOOD[c.mood.mood] ? `<span class="mood" title="Customer seems ${MOOD[c.mood.mood][1].toLowerCase()}${c.mood.reason ? ': ' + esc(c.mood.reason) : ''}">${MOOD[c.mood.mood][0]}</span>` : '';
  const canOrder = () => { try { return !!(window.parent.__skzWaCanOrder && window.parent.__skzWaCanOrder()); } catch (e) { return false; } };
  function toOrder(c) {
    const n = allNums().find((x) => x.id === S.sid) || {};
    try { window.parent.__skzWaOrder({ name: c.name, phone: c.phone || String(c.id || '').split('@')[0], kind: n.owner_kind || '', code: n.owner_code || '', source: c.lead && c.lead.source }); }
    catch (e) { toast('Open HQ to create the order'); }
  }
  const AVC = ['#e17076', '#f5a356', '#7bc862', '#65aadd', '#a695e7', '#ee7aae', '#6ec9cb', '#faa774'];
  const avColor = (s) => { let h = 0; for (const ch of String(s || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return AVC[h % AVC.length]; };
  function avatar(c, size) {
    const u = S.pics[c.id], st = `width:${size}px;height:${size}px;`;
    if (u) return `<span class="av2" style="${st}"><img src="${esc(u)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">${c.isGroup ? IC.group : IC.user}</span>`;
    if (c.isGroup) return `<span class="av2" style="${st}">${IC.group}</span>`;
    const named = c.name && !/^\+?\d[\d\s]+$/.test(c.name) && c.name !== 'Unknown';
    return named ? `<span class="av2 ini" style="${st}background:${avColor(c.name)};font-size:${Math.round(size * 0.38)}px;">${esc(ini(c.name))}</span>` : `<span class="av2" style="${st}">${IC.user}</span>`;
  }
  const t2d = (ts) => new Date(typeof ts === 'number' ? (ts < 2e10 ? ts * 1000 : ts) : ts);
  const sameDay = (a, b) => a.toDateString() === b.toDateString();
  const hm = (d) => d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }).replace(/\s?([ap])\.?m\.?/i, (x, p) => ' ' + p.toLowerCase() + 'm');
  function listTime(ts) {
    if (!ts) return ''; const d = t2d(ts), now = new Date(), y = new Date(now); y.setDate(now.getDate() - 1);
    if (sameDay(d, now)) return hm(d); if (sameDay(d, y)) return 'Yesterday';
    if (now - d < 6 * 864e5) return d.toLocaleDateString('en-IN', { weekday: 'long' });
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }
  function dayLabel(d) {
    const now = new Date(), y = new Date(now); y.setDate(now.getDate() - 1);
    if (sameDay(d, now)) return 'Today'; if (sameDay(d, y)) return 'Yesterday';
    if (now - d < 6 * 864e5) return d.toLocaleDateString('en-IN', { weekday: 'long' });
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  const TYPEL = { image: [IC.cam, 'Photo'], video: [IC.cam, 'Video'], audio: [IC.mic, 'Audio'], ptt: [IC.mic, 'Voice message'], voice: [IC.mic, 'Voice message'], document: ['', 'Document'], sticker: ['', 'Sticker'], location: ['', 'Location'], vcard: ['', 'Contact'], contact: ['', 'Contact'] };
  function lastLine(c) {
    const t = TYPEL[c.lastType];
    if (t && (!c.last || c.last === c.lastType)) return `<span class="ti">${t[0]}</span>${t[1]}`;
    return (t && t[0] ? `<span class="ti">${t[0]}</span>` : '') + esc(c.last || '');
  }
  function linkify(s) { return esc(s).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>').replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/(^|\s)_([^_\n]+)_(?=\s|$)/g, '$1<i>$2</i>').replace(/~([^~\n]+)~/g, '<s>$1</s>'); }
  const store = { get(k) { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const picStore = { get() { try { const j = JSON.parse(localStorage.getItem(UID + ':wa.pics') || '{}'); return j.at > Date.now() - 6 * 3600e3 ? j.p || {} : {}; } catch (e) { return {}; } }, set(p) { try { localStorage.setItem(UID + ':wa.pics', JSON.stringify({ at: Date.now(), p })); } catch (e) {} } };
  if (!S.pics) S.pics = picStore.get();
  S.msgCache = S.msgCache || {}; S.pending = S.pending || [];
  let msgTimer = null, listSig = '', msgSig = '';
  const stopMsg = () => { if (msgTimer) clearInterval(msgTimer); msgTimer = null; };

  function vChats(el) {
    stopMsg();
    if (!S.sid) { el.innerHTML = `<div class="card"><div class="empty">${isExpert() ? 'No WhatsApp number has been shared with you yet.' : S.br === 'puttur' ? 'No Puttur consultant has a WhatsApp number matched yet.' : S.br === 'cloud' ? 'No Cloud agent has a WhatsApp number matched yet.' : 'No WhatsApp number is connected yet.'}</div>${isExpert() ? '' : '<div class="row" style="justify-content:center;"><button class="btn pri" id="goNum">Link or match numbers</button></div>'}</div>`; const g = $('#goNum'); if (g) g.onclick = () => { S.tab = 'numbers'; render(); }; return; }
    const n = nums().find((x) => x.id === S.sid);
    el.innerHTML = `<div class="wa${S.chat ? ' open' : ''}" id="wa">
      <aside class="wl"><div class="wl-hd">${numPicker(false) || '<span class="muted small">No number</span>'}<button class="ic" id="manage" title="${isExpert() ? 'Numbers shared with me' : 'Link, match or share WhatsApp numbers'}"><svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M12 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/></svg></button></div>
        ${n && n.status !== 'ready' ? `<div class="wl-warn">This number is not connected (${esc((NSTAT[n.status] || [n.status])[0])}).${n.canManage ? ' Open Numbers to link it again.' : ''}</div>` : ''}
        <div class="wl-search"><span>${IC.search}</span><input id="cq" placeholder="Search name or number" value="${esc(S.chatQ)}" autocomplete="off"></div>
        <div class="wl-chips">${[['all', 'All'], ['unread', 'Unread'], ['leads', 'Enquiries']].map(([k, l]) => `<button class="chip${S.chatF === k ? ' on' : ''}" data-cf="${k}">${l}</button>`).join('')}</div>
        <div class="wl-items" id="cl"></div></aside>
      <section class="wc" id="cv"></section></div>`;
    bindNp(el, (v) => { if (v === S.sid) return; S.sid = v; lsSet('wa.sid.' + S.br, S.sid); S.chat = null; S.chats = []; listSig = ''; render(); }); loadNumPics();
    const mn = $('#manage'); if (mn) mn.onclick = () => { S.tab = 'numbers'; S.chat = null; render(); };
    $('#cq').oninput = (e) => { S.chatQ = e.target.value; drawList(); };
    el.querySelectorAll('[data-cf]').forEach((b) => b.onclick = () => { S.chatF = b.dataset.cf; el.querySelectorAll('[data-cf]').forEach((x) => x.classList.toggle('on', x === b)); drawList(); });
    $('#cl').onclick = (e) => { const d = e.target.closest('[data-c]'); if (d) openChat(d.dataset.c); };
    if (!S.chats.length) S.chats = lsGet('wa.chats.' + S.sid) || [];
    listSig = ''; drawList(); loadChats(); every(8000, loadChats);
    if (!S.labels.length) appCall('labels', { sid: '' }).then((r) => { S.labels = Array.isArray(r) ? r : (r && r.labels) || []; }).catch(() => {});
    drawConv(); if (S.chat) startMsgs();
  }
  let chatsBusy = false;
  async function loadChats() { // never two at once: a slow WhatsApp answer must not pile up more requests behind it
    if (chatsBusy) return; chatsBusy = true; const sid = S.sid;
    try { const r = await appCall('inbox/chats'); if (sid !== S.sid) return; S.chats = Array.isArray(r) ? r : []; lsSet('wa.chats.' + S.sid, S.chats.slice(0, 120)); drawList(); loadPics();
      if (S.openAfter && S.chats.some((c) => c.id === S.openAfter)) { const id = S.openAfter; S.openAfter = ''; openChat(id); } }
    catch (e) { const cl = $('#cl'); if (cl && !S.chats.length) cl.innerHTML = `<div class="err" style="margin:12px;">${esc(e.message)}</div>`; }
    finally { chatsBusy = false; }
  }
  let picBusy = false;
  async function loadPics() {
    if (picBusy) return; const ids = S.chats.slice(0, 80).map((c) => c.id).filter((id) => !(id in S.pics)).slice(0, 40); if (!ids.length) return;
    picBusy = true;
    try { const r = await appCall('inbox/pictures', { query: { ids: ids.join(',') } }); ids.forEach((id) => { S.pics[id] = (r && r[id]) || null; }); picStore.set(S.pics); listSig = ''; drawList(); if (S.chat && ids.includes(S.chat.id)) drawHead(); }
    catch (e) { ids.forEach((id) => { S.pics[id] = null; }); }
    picBusy = false;
  }
  function filtered() {
    const q = S.chatQ.trim().toLowerCase(), qd = q.replace(/\D/g, '');
    return S.chats.filter((c) => !c.archived && (S.chatF !== 'unread' || c.unread) && (S.chatF !== 'leads' || c.lead) && (!q || String(c.name || '').toLowerCase().includes(q) || (qd.length >= 3 && String(c.phone || '').includes(qd))))
      .sort((a, b) => ((b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)) || (b.ts - a.ts));
  }
  function drawList() {
    const cl = $('#cl'); if (!cl) return; const list = filtered();
    const sig = JSON.stringify([S.chat && S.chat.id, list.map((c) => [c.id, c.ts, c.unread, c.last, c.lastOut, c.name, c.lead && c.lead.stage, c.pinned, c.mood && c.mood.mood, S.pics[c.id] ? 1 : 0])]);
    if (sig === listSig) return; listSig = sig;
    if (!list.length) { cl.innerHTML = `<div class="empty">${S.chats.length ? (S.chatF === 'unread' ? 'No unread chats' : S.chatF === 'leads' ? 'No enquiries right now' : 'No chats found') : 'Loading chats…'}</div>`; return; }
    cl.innerHTML = list.map((c) => `<div class="wr${S.chat && S.chat.id === c.id ? ' on' : ''}" data-c="${esc(c.id)}">${avatar(c, 49)}<div class="wr-b">
      <div class="wr-t"><span class="wr-n">${esc(c.name)}${moodE(c)}</span><span class="wr-tm${c.unread ? ' u' : ''}">${listTime(c.ts)}</span></div>
      <div class="wr-t"><span class="wr-l">${c.lastOut ? tick('delivered') : ''}${lastLine(c)}</span>${c.lead ? `<span class="wr-st st-${esc(c.lead.stage)}">${esc(STL[c.lead.stage] || c.lead.stage)}</span>` : ''}${c.unread ? `<span class="wr-u">${c.unread}</span>` : ''}</div></div></div>`).join('');
  }
  function openChat(id) {
    const c = S.chats.find((x) => x.id === id); if (!c) return;
    S.chat = c; c.unread = 0; S.info = false; S.pending = [];
    S.msgs = S.msgCache[id] || lsGet('wa.m.' + id) || []; msgsBusy = false; msgSig = '';
    const wa = $('#wa'); if (wa) wa.classList.add('open');
    listSig = ''; drawList(); drawConv(); startMsgs();
  }
  function startMsgs() { stopMsg(); loadMsgs(); msgTimer = setInterval(() => { if (!document.hidden) loadMsgs(true); }, 3000); }
  function drawHead() {
    const hd = $('#wch'); if (!hd || !S.chat) return; const c = S.chats.find((x) => x.id === S.chat.id) || S.chat;
    hd.innerHTML = `<button class="ic bk" id="back" title="Back">${IC.back}</button>${avatar(c, 40)}<div class="wc-who"><div class="wc-n">${esc(c.name)}</div><div class="wc-s">${c.phone ? '+' + esc(c.phone) : ''}${c.lead && c.lead.source ? ' · from ' + esc(SRC[c.lead.source] || c.lead.source) : ''}</div></div>
      <div class="wc-chips">${c.mood && MOOD[c.mood.mood] ? `<span class="hchip m-${esc(c.mood.mood)}" title="${esc(c.mood.reason || '')}">${MOOD[c.mood.mood][0]} ${MOOD[c.mood.mood][1]}</span>` : ''}${c.lead ? `<span class="hchip st st-${esc(c.lead.stage)}">${esc(STL[c.lead.stage] || c.lead.stage)}</span>` : ''}</div>
      ${canOrder() && !c.isGroup ? `<button class="ord" id="ordB" title="Open a new order with this customer's name and number filled in">+ Create order</button>` : ''}<button class="ic${S.info ? ' on' : ''}" id="infoB" title="Customer details, stage, mood and labels">${IC.info}</button>`;
    $('#back').onclick = () => { S.chat = null; stopMsg(); const wa = $('#wa'); if (wa) wa.classList.remove('open'); listSig = ''; drawList(); drawConv(); };
    $('#infoB').onclick = () => { S.info = !S.info; drawInfo(); drawHead(); };
    const ob = $('#ordB'); if (ob) ob.onclick = () => toOrder(c);
  }
  function drawConv() {
    const cv = $('#cv'); if (!cv) return;
    if (!S.chat) { cv.innerHTML = `<div class="wc-empty"><div class="wc-logo"><svg viewBox="0 0 64 64" width="72" height="72"><circle cx="32" cy="32" r="32" fill="#25d366"/><path fill="#fff" d="M32 14a18 18 0 0 0-15.5 27.1L14 50l9.2-2.4A18 18 0 1 0 32 14zm0 32.8c-2.8 0-5.5-.8-7.8-2.2l-.6-.3-5.4 1.4 1.4-5.3-.4-.6A14.8 14.8 0 1 1 32 46.8zm8.1-11c-.4-.2-2.6-1.3-3-1.4-.4-.2-.7-.2-1 .2l-1.4 1.7c-.2.3-.5.3-.9.1-.4-.2-1.9-.7-3.6-2.2-1.3-1.2-2.2-2.6-2.5-3-.3-.4 0-.7.2-.9l.7-.8.4-.7c.1-.3.1-.5 0-.7l-1.4-3.3c-.4-.9-.7-.8-1-.8h-.8c-.3 0-.7.1-1.1.5-.4.4-1.4 1.4-1.4 3.4s1.5 4 1.7 4.2c.2.3 2.9 4.5 7.1 6.3 1 .4 1.8.7 2.4.9 1 .3 1.9.3 2.6.2.8-.1 2.6-1 2.9-2.1.4-1 .4-1.9.3-2.1-.2-.2-.5-.3-.9-.5z"/></svg></div><h3>WhatsApp in Skilleaze HQ</h3><p>Send and receive WhatsApp messages from the agent's own number, right here.<br>Pick a chat on the left.</p><div class="wc-lock">${IC.lock} Connected through WhatsEaze</div></div>`; return; }
    const st = S.chat.lead ? S.chat.lead.stage : '';
    cv.innerHTML = `<header class="wc-hd" id="wch"></header><div class="wc-mid"><div class="wc-msgs" id="ms"><div class="wc-load">Loading messages…</div></div><aside class="wc-info" id="inf"${S.info ? '' : ' hidden'}></aside></div>
      <footer class="wc-cmp"><button class="ic" id="att" title="Send a photo, video or file">${IC.clip}</button><input type="file" id="fl" hidden accept="image/*,video/*,audio/*,application/pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip"><div class="wc-in"><textarea id="tx" rows="1" placeholder="Type a message"></textarea></div><button class="snd" id="sd" title="Send">${IC.send}</button></footer>`;
    drawHead(); drawInfo(); if (S.msgs.length) drawMsgs();
    const tx = $('#tx'), sd = $('#sd');
    const send = () => { const t = tx.value.trim(); if (!t) return; tx.value = ''; tx.style.height = 'auto'; sendText(t); tx.focus(); };
    sd.onclick = send; tx.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !('ontouchstart' in window)) { e.preventDefault(); send(); } };
    tx.oninput = () => { tx.style.height = 'auto'; tx.style.height = Math.min(120, tx.scrollHeight) + 'px'; };
    $('#att').onclick = () => $('#fl').click();
    $('#fl').onchange = (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) sendFile(f, tx.value.trim(), () => { tx.value = ''; }); };
    if (!('ontouchstart' in window)) tx.focus();
    void st;
  }
  function drawInfo() {
    const inf = $('#inf'); if (!inf || !S.chat) return; inf.hidden = !S.info; if (!S.info) return;
    const c = S.chats.find((x) => x.id === S.chat.id) || S.chat, st = c.lead ? c.lead.stage : '';
    inf.innerHTML = `<div class="inf-hd"><button class="ic" id="infX">${IC.close}</button><b>Contact info</b></div>
      <div class="inf-top">${avatar(c, 120)}<div class="wc-n">${esc(c.name)}${moodE(c)}</div><div class="wc-s">${c.phone ? '+' + esc(c.phone) : esc(c.id)}</div>${canOrder() && !c.isGroup ? '<button class="ord" id="ordI">+ Create order for this customer</button>' : ''}</div>
      <div class="inf-f"><span>Customer happiness</span>${c.mood && MOOD[c.mood.mood] ? `<div class="moodc m-${esc(c.mood.mood)}"><span class="big">${MOOD[c.mood.mood][0]}</span><div><b>${MOOD[c.mood.mood][1]}${c.mood.topic ? ' · ' + esc(c.mood.topic) : ''}</b>${c.mood.reason ? `<p>${esc(c.mood.reason)}</p>` : ''}<small>Read by the AI${c.mood.at ? ' ' + esc(fDT(c.mood.at)) : ''}</small></div></div>` : '<div class="muted small">Not read yet. The AI reads each chat a few minutes after it goes quiet.</div>'}</div>
      <div class="inf-f"><span>Enquiry stage</span><div class="pipe">${STAGES.map((x) => `<button class="pp${(c.lead && c.lead.stage) === x ? ' on st-' + x : ''}" data-stg="${x}">${STL[x]}</button>`).join('')}</div></div>
      <label class="inf-f"><span>Assigned to</span><select class="in" id="asg"><option value="">Nobody</option>${S.people.map((p) => `<option value="${esc(p.id)}"${c.assignee === p.id ? ' selected' : ''}>${esc(p.name)}</option>`).join('')}${c.assignee && !S.people.some((p) => p.id === c.assignee) ? `<option value="${esc(c.assignee)}" selected>Someone else</option>` : ''}</select></label>
      ${S.labels.length ? `<div class="inf-f"><span>Labels</span><div class="row" style="gap:6px;">${S.labels.map((l) => `<span class="lbl${(c.labels || []).includes(String(l.id)) ? ' on' : ''}" data-l="${esc(l.id)}"><span class="dot" style="background:${esc(l.color || '#9fb5dd')}"></span>${esc(l.name)}</span>`).join('')}</div></div>` : ''}
      ${c.lead && c.lead.source ? `<div class="inf-f"><span>Came from</span><div>${esc(SRC[c.lead.source] || c.lead.source)}${c.lead.detail ? ' · ' + esc(c.lead.detail) : ''}</div></div>` : ''}`;
    $('#infX').onclick = () => { S.info = false; drawInfo(); drawHead(); };
    inf.querySelectorAll('[data-stg]').forEach((b) => b.onclick = async () => { const v = b.dataset.stg; if ((c.lead && c.lead.stage) === v) return; try { await appCall('leads', { method: 'PUT', body: { chatId: c.id, stage: v, sid: S.sid, phone: c.phone, name: c.name } }); c.lead = { ...(c.lead || {}), stage: v }; toast('Stage: ' + STL[v]); drawHead(); drawInfo(); listSig = ''; drawList(); } catch (er) { fail(er); } });
    const oi = $('#ordI'); if (oi) oi.onclick = () => toOrder(c);
    $('#asg').onchange = async (e) => { try { await appCall('inbox/assign', { method: 'PUT', body: { chatId: c.id, userId: e.target.value || null } }); c.assignee = e.target.value || null; toast('Saved'); } catch (er) { fail(er); } };
    inf.querySelectorAll('[data-l]').forEach((s) => s.onclick = async () => { const cur = new Set(c.labels || []); const id = String(s.dataset.l); cur.has(id) ? cur.delete(id) : cur.add(id);
      try { await appCall('inbox/labels', { method: 'PUT', body: { chatId: c.id, labelIds: [...cur] } }); c.labels = [...cur]; s.classList.toggle('on'); } catch (er) { fail(er); } });
    if (!S.people.length) call('people', { sid: S.sid }).then((p) => { S.people = p || []; if (S.info) drawInfo(); }).catch(() => {});
  }
  let msgsBusy = false;
  async function loadMsgs(quiet) {
    if (!S.chat || msgsBusy) return; const id = S.chat.id; msgsBusy = true;
    try {
      const r = await appCall('inbox/messages', { query: { chatId: id, limit: 50 } }); if (!S.chat || S.chat.id !== id) return;
      S.msgs = (r && r.messages) || []; S.msgCache[id] = S.msgs; saveMsgs(id, S.msgs);
      S.pending = S.pending.filter((p) => p.status === 'failed' || (Date.now() - p.at < 60000 && !S.msgs.some((m) => m.out && m.body === p.body && m.ts >= p.ts - 120)));
      drawMsgs();
    } catch (e) { const ms = $('#ms'); if (ms && !quiet && !S.msgs.length) ms.innerHTML = `<div class="err" style="margin:16px;">${esc(e.message)}</div>`; }
    finally { msgsBusy = false; }
  }
  function saveMsgs(id, list) { // the last 25 opened chats are kept on this device, so reopening one is instant
    const idx = (lsGet('wa.mi') || []).filter((x) => x !== id); idx.unshift(id); idx.slice(25).forEach((x) => { try { localStorage.removeItem(UID + ':wa.m.' + x); } catch (e) {} });
    lsSet('wa.mi', idx.slice(0, 25)); lsSet('wa.m.' + id, list.slice(-40));
  }
  const MEDIA_AUTO = (m) => m.type === 'image' || m.type === 'sticker' || /^image\//.test(m.mimetype || '');
  function mediaHtml(m) {
    const u = S.media[m.id], mt = m.mimetype || '', isImg = MEDIA_AUTO(m), isVid = m.type === 'video' || /^video\//.test(mt), isAud = ['audio', 'ptt', 'voice'].includes(m.type) || /^audio\//.test(mt);
    if (u === 'x') return `<div class="mm-miss">${isImg ? 'Photo' : isVid ? 'Video' : isAud ? 'Voice message' : 'File'} is no longer available</div>`;
    if (u) {
      if (isImg) return `<img class="mm-img${m.type === 'sticker' ? ' stk' : ''}" src="${u}" alt="" data-full="${u}">`;
      if (isVid) return `<video class="mm-img" src="${u}" controls playsinline></video>`;
      if (isAud) return `<audio class="mm-aud" src="${u}" controls></audio>`;
      return `<a class="mm-doc" href="${u}" download="${esc(m.filename || 'file')}">${IC.doc}<span>${esc(m.filename || 'Document')}</span></a>`;
    }
    if (isImg) { queueMedia(m); return `<div class="mm-ph${m.type === 'sticker' ? ' stk' : ''}"><span class="spin"></span></div>`; }
    if (isVid) return `<button class="mm-ph vid" data-media="${esc(m.id)}">${IC.play}<span>Play video</span></button>`;
    if (isAud) return `<button class="mm-voice" data-media="${esc(m.id)}">${IC.play}<span>${m.type === 'audio' ? 'Audio' : 'Voice message'} · tap to play</span></button>`;
    return `<button class="mm-doc" data-media="${esc(m.id)}">${IC.doc}<span>${esc(m.filename || 'Document')}<small>Tap to download</small></span></button>`;
  }
  const mq = [], mBusy = new Set();
  function queueMedia(m) { if (S.media[m.id] || mBusy.has(m.id) || mq.some((x) => x.id === m.id)) return; mq.push(m); pumpMedia(); }
  async function pumpMedia() {
    while (mq.length && mBusy.size < 3) {
      const m = mq.shift(); mBusy.add(m.id); const chatId = S.chat && S.chat.id;
      (async () => { try { S.media[m.id] = await fetchMedia(chatId, m); } catch (e) { S.media[m.id] = 'x'; } mBusy.delete(m.id); msgSig = ''; drawMsgs(); pumpMedia(); })();
    }
  }
  async function fetchMedia(chatId, m) { // remembered in the browser's cache, so a photo is downloaded once
    const key = `https://hq.local/wa/${encodeURIComponent(S.sid)}/${encodeURIComponent(m.id)}`; let cache = null;
    try { cache = await caches.open('wa-media'); const hit = await cache.match(key); if (hit) return URL.createObjectURL(await hit.blob()); } catch (e) { cache = null; }
    const b = await L.waBlob({ path: 'inbox/media', sid: S.sid, query: { chatId, id: m.waId || m.id, mt: m.mimetype || '', fn: m.filename || '' } });
    if (cache && b.size < 8e6) cache.put(key, new Response(b)).catch(() => {});
    return URL.createObjectURL(b);
  }
  function drawMsgs() {
    const ms = $('#ms'); if (!ms || !S.chat) return;
    const all = S.msgs.concat(S.pending.filter((p) => p.chat === S.chat.id));
    const sig = JSON.stringify(all.map((m) => [m.id, m.status, m.body, m.edited, S.media[m.id] ? 1 : 0]));
    if (sig === msgSig) return; msgSig = sig;
    const atEnd = !ms.dataset.done || ms.scrollHeight - ms.scrollTop - ms.clientHeight < 80;
    if (!all.length) { ms.innerHTML = '<div class="wc-day"><span>No messages yet</span></div>'; ms.dataset.done = '1'; return; }
    let prevDay = '', prevSide = null, prevAuthor = null, html = '';
    for (const m of all) {
      const d = t2d(m.ts || Date.now() / 1000), dk = d.toDateString();
      if (dk !== prevDay) { html += `<div class="wc-day"><span>${esc(dayLabel(d))}</span></div>`; prevDay = dk; prevSide = null; }
      const side = m.out ? 'o' : 'i', first = side !== prevSide || (m.authorName || null) !== prevAuthor; prevSide = side; prevAuthor = m.authorName || null;
      const media = m.media || ['image', 'video', 'audio', 'ptt', 'voice', 'document', 'sticker'].includes(m.type);
      const bare = m.type === 'sticker';
      html += `<div class="mb ${side}${first ? ' tl' : ''}${bare ? ' bare' : ''}" data-id="${esc(m.id)}">${first && m.authorName ? `<div class="mb-au" style="color:${avColor(m.authorName)}">${esc(m.authorName)}</div>` : ''}${m.quoted ? `<div class="mb-q">${esc(String(m.quoted.body || '').slice(0, 160))}</div>` : ''}${media ? mediaHtml(m) : ''}${m.body ? `<span class="mb-tx">${linkify(m.body)}</span>` : (media || m.type === 'chat' || m.type === 'text' ? '' : `<span class="mb-tx muted">[${esc(m.type)}]</span>`)}<span class="mb-mt">${m.edited ? 'Edited · ' : ''}${m.out && m.by === 'ai' ? 'AI · ' : ''}${hm(d)}${m.out ? tick(m.status) : ''}</span>${m.status === 'failed' ? `<button class="mb-retry" data-retry="${esc(m.id)}">Not sent · tap to retry</button>` : ''}</div>`;
    }
    ms.innerHTML = html; ms.dataset.done = '1';
    ms.querySelectorAll('[data-media]').forEach((b) => b.onclick = async () => { const m = all.find((x) => x.id === b.dataset.media); if (!m) return; b.disabled = true; b.classList.add('busy'); try { S.media[m.id] = await fetchMedia(S.chat.id, m); } catch (e) { S.media[m.id] = 'x'; } msgSig = ''; drawMsgs(); });
    ms.querySelectorAll('img[data-full]').forEach((im) => { im.onclick = () => { const v = modal(`<img src="${im.dataset.full}" alt="" style="max-width:100%;max-height:80vh;border-radius:12px;align-self:center;"><div class="row"><span class="sp"></span><a class="btn" href="${im.dataset.full}" download="photo.jpg">Download</a><button class="btn" id="mX">Close</button></div>`); $('#mX', v).onclick = () => modal(''); }; im.onload = () => { if (atEnd) ms.scrollTop = ms.scrollHeight; }; });
    ms.querySelectorAll('[data-retry]').forEach((b) => b.onclick = () => { const p = S.pending.find((x) => x.id === b.dataset.retry); if (!p) return; S.pending = S.pending.filter((x) => x !== p); sendText(p.body); });
    if (atEnd) ms.scrollTop = ms.scrollHeight;
  }
  async function sendText(t) {
    const c = S.chat; if (!c) return;
    const p = { id: 'tmp-' + Date.now(), chat: c.id, out: true, type: 'text', body: t, ts: Date.now() / 1000, at: Date.now(), status: 'pending' };
    S.pending.push(p); msgSig = ''; drawMsgs(); const ms = $('#ms'); if (ms) ms.scrollTop = ms.scrollHeight;
    c.last = t; c.lastOut = true; c.ts = Math.floor(Date.now() / 1000); listSig = ''; drawList();
    try { await appCall('inbox/send', { method: 'POST', body: { chatId: c.id, text: t } }); p.status = 'sent'; await loadMsgs(true); }
    catch (er) { p.status = 'failed'; msgSig = ''; drawMsgs(); fail(er); }
  }
  // Photos are resized in the browser (long side 1600 px, JPEG) so they go through fast; WhatsApp shrinks them anyway.
  function shrinkImage(f) {
    return new Promise((res) => {
      if (!/^image\/(jpeg|png|webp|heic|heif)$/i.test(f.type)) return res(null);
      const url = URL.createObjectURL(f), im = new Image();
      im.onload = () => { try {
        let w = im.naturalWidth, h = im.naturalHeight; const mx = 1600; if (Math.max(w, h) > mx) { const k = mx / Math.max(w, h); w = Math.round(w * k); h = Math.round(h * k); }
        const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, h); cx.drawImage(im, 0, 0, w, h);
        let q = 0.82, out = cv.toDataURL('image/jpeg', q);
        while (out.length > 190000 && q > 0.35) { q -= 0.12; out = cv.toDataURL('image/jpeg', q); }
        if (out.length > 190000) { const c2 = document.createElement('canvas'); c2.width = Math.round(w * 0.6); c2.height = Math.round(h * 0.6); c2.getContext('2d').drawImage(cv, 0, 0, c2.width, c2.height); out = c2.toDataURL('image/jpeg', 0.6); }
        URL.revokeObjectURL(url); res(out);
      } catch (e) { URL.revokeObjectURL(url); res(null); } };
      im.onerror = () => { URL.revokeObjectURL(url); res(null); }; im.src = url;
    });
  }
  const readB64 = (f) => new Promise((res, rej) => { const rd = new FileReader(); rd.onload = () => res(String(rd.result)); rd.onerror = () => rej(new Error('Could not read that file')); rd.readAsDataURL(f); });
  async function sendFile(f, caption, done) {
    const c = S.chat; if (!c) return;
    if (f.size > 12 * 1024 * 1024) return toast('That file is over 12 MB. Send a smaller one.');
    const kind = /^image\//.test(f.type) ? 'image' : /^video\//.test(f.type) ? 'video' : /^audio\//.test(f.type) ? 'audio' : 'document';
    const p = { id: 'tmp-' + Date.now(), chat: c.id, out: true, type: 'text', body: (kind === 'image' ? 'Photo' : kind === 'video' ? 'Video' : kind === 'audio' ? 'Audio' : f.name) + ' · sending…', ts: Date.now() / 1000, at: Date.now(), status: 'pending' };
    S.pending.push(p); msgSig = ''; drawMsgs(); const ms = $('#ms'); if (ms) ms.scrollTop = ms.scrollHeight;
    try {
      const small = kind === 'image' ? await shrinkImage(f) : null;
      const data = small || await readB64(f);
      await appCall('inbox/send-media', { method: 'POST', body: { chatId: c.id, kind, base64: data.replace(/^data:[^,]*,/, ''), mimetype: small ? 'image/jpeg' : (f.type || 'application/octet-stream'), filename: small ? f.name.replace(/\.[^.]+$/, '') + '.jpg' : f.name, caption: caption || undefined } });
      S.pending = S.pending.filter((x) => x !== p); done && done(); await loadMsgs(true); loadChats();
    } catch (er) {
      S.pending = S.pending.filter((x) => x !== p); msgSig = ''; drawMsgs();
      toast(er && er.status === 413 || /too large|entity/i.test(er && er.message || '') ? 'This file is too big to send from HQ right now. Photos work; send large videos or documents from the WhatsApp app.' : (er.message || String(er)));
    }
  }


  /* ---------------- Enquiries (WhatsEaze leads) ---------------- */
  async function vLeads(el) {
    el.innerHTML = '<div class="card"><div class="empty">Loading enquiries…</div></div>';
    try { const r = await appCall('leads', { sid: '' }); S.leads = (r && r.leads) || []; } catch (e) { el.innerHTML = `<div class="card"><div class="err">${esc(e.message)}</div></div>`; return; }
    drawLeads(el);
  }
  function drawLeads(el) {
    const all = S.leads || [], q = S.leadQ.trim().toLowerCase(), qd = q.replace(/\D/g, '');
    const cnt = Object.fromEntries(STAGES.map((s) => [s, all.filter((l) => l.stage === s).length]));
    const list = all.filter((l) => (!S.leadSt || l.stage === S.leadSt) && (!q || String(l.name || '').toLowerCase().includes(q) || (qd.length >= 3 && String(l.phone || '').includes(qd))));
    el.innerHTML = `<div class="card"><div class="row"><h2 class="sp">Enquiries</h2><span class="muted small">Everyone who wrote to your WhatsApp becomes an enquiry. Change the stage by hand, e.g. to Converted.</span></div>
      <div class="row"><button class="tab${!S.leadSt ? ' on' : ''}" data-ls="">All <span class="n">${all.length}</span></button>${STAGES.map((s) => `<button class="tab${S.leadSt === s ? ' on' : ''}" data-ls="${s}">${STL[s]} <span class="n">${cnt[s]}</span></button>`).join('')}</div>
      <input class="in" id="lq" placeholder="Search name or number" value="${esc(S.leadQ)}">
      <div class="tblw"><table><thead><tr><th>Customer</th><th>Number</th><th>Source</th><th>First message</th><th>First contact</th><th>Stage</th><th></th></tr></thead><tbody>
      ${list.slice(0, 500).map((l) => `<tr><td><b>${esc(l.name || '-')}</b><div class="muted small">${l.phone ? '+' + esc(l.phone) : ''}</div></td><td class="small">${esc(l.number_label || numName(l.session_id))}</td><td class="small">${esc(SRC[l.source] || l.source || '-')}${l.source_detail ? '<div class="muted">' + esc(l.source_detail) + '</div>' : ''}</td>
        <td class="small" style="max-width:260px;">${esc(String(l.first_message || '').slice(0, 120))}</td><td class="small">${fDT(l.first_at)}</td>
        <td><select class="in" data-lead="${esc(l.chat_id)}">${STAGES.map((s) => `<option value="${s}"${l.stage === s ? ' selected' : ''}>${STL[s]}</option>`).join('')}</select>${l.converted_at ? `<div class="muted small">Converted ${fDT(l.converted_at)}</div>` : ''}</td>
        <td>${l.session_id && nums().some((n) => n.id === l.session_id) ? `<button class="btn" data-open="${esc(l.chat_id)}" data-s="${esc(l.session_id)}">Open chat</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="7" class="empty">No enquiries</td></tr>'}
      </tbody></table></div>${list.length > 500 ? '<div class="muted small">Showing the first 500. Search to narrow it down.</div>' : ''}</div>`;
    el.querySelectorAll('[data-ls]').forEach((b) => b.onclick = () => { S.leadSt = b.dataset.ls; drawLeads(el); });
    $('#lq').oninput = (e) => { S.leadQ = e.target.value; const pos = e.target.selectionStart; drawLeads(el); const i = $('#lq'); i.focus(); i.setSelectionRange(pos, pos); };
    el.querySelectorAll('select[data-lead]').forEach((s) => s.onchange = async () => { const l = S.leads.find((x) => x.chat_id === s.dataset.lead); try { await appCall('leads', { method: 'PUT', sid: l && l.session_id || '', body: { chatId: s.dataset.lead, stage: s.value } }); if (l) l.stage = s.value; toast('Stage: ' + STL[s.value]); drawLeads(el); } catch (e) { fail(e); } });
    el.querySelectorAll('[data-open]').forEach((b) => b.onclick = () => { S.sid = b.dataset.s; const l = S.leads.find((x) => x.chat_id === b.dataset.open) || {}; S.chat = { id: b.dataset.open, name: l.name || ('+' + (l.phone || '')), phone: l.phone, lead: { stage: l.stage, source: l.source } }; S.tab = 'chats'; render(); });
  }

  /* ---------------- Follow-ups ---------------- */
  async function vFu(el) {
    el.innerHTML = '<div class="card"><div class="empty">Loading follow-ups…</div></div>';
    try { const [f, r, h] = await Promise.all([appCall('followups', { sid: '' }), appCall('followup-rules', { sid: '' }), appCall('followups/history', { sid: '' })]);
      S.fu = Array.isArray(f) ? f : []; S.rules = (r && r.rules) || []; S.hist = Array.isArray(h) ? h : []; }
    catch (e) { el.innerHTML = `<div class="card"><div class="err">${esc(e.message)}</div></div>`; return; }
    const FST = { scheduled: ['Scheduled', 'b'], running: ['Sending', 'a'], paused: ['Paused', 'n0'], done: ['Done', 'g'], cancelled: ['Cancelled', 'r'], completed: ['Done', 'g'] };
    el.innerHTML = `<div class="card"><div class="row"><h2 class="sp">One-off follow-ups</h2><button class="btn pri" id="fuNew">New follow-up</button></div>
      <div class="muted small">Send one message to your enquiries in chosen stages (for example everyone still "Interested" after 3 quiet days).</div>
      <div class="tblw"><table><thead><tr><th>Name</th><th>Stages</th><th class="n">Sent</th><th class="n">Replied</th><th class="n">Failed</th><th class="n">Waiting</th><th>Status</th><th></th></tr></thead><tbody>
      ${S.fu.map((f) => { const st = FST[f.status] || [f.status, 'n0']; return `<tr><td><b>${esc(f.name)}</b><div class="muted small">${fDT(f.send_at)}${f.nextAt ? ' · next ' + fDT(f.nextAt) : ''}</div></td><td class="small">${(f.stages || []).map((s) => STL[s] || s).join(', ')}</td>
        <td class="n">${num(f.sent)} / ${num(f.total)}</td><td class="n">${num(f.replied)}</td><td class="n">${num(f.failed)}</td><td class="n">${num(f.pending)}</td><td><span class="pill ${st[1]}">${esc(st[0])}</span></td>
        <td class="row" style="flex-wrap:nowrap;">${['scheduled', 'running'].includes(f.status) ? `<button class="btn" data-fa="pause" data-id="${f.id}">Pause</button>` : ''}${f.status === 'paused' ? `<button class="btn" data-fa="resume" data-id="${f.id}">Resume</button>` : ''}${['scheduled', 'running', 'paused'].includes(f.status) ? `<button class="btn red" data-fa="cancel" data-id="${f.id}">Cancel</button>` : ''}</td></tr>`; }).join('') || '<tr><td colspan="8" class="empty">No one-off follow-ups yet</td></tr>'}
      </tbody></table></div></div>
      <div class="card"><div class="row"><h2 class="sp">Automatic follow-ups</h2><button class="btn pri" id="ruNew">New rule</button></div>
      <div class="muted small">A sequence of messages sent automatically when an enquiry has not replied for some hours.</div>
      <div class="tblw"><table><thead><tr><th>Rule</th><th>Stages</th><th>Messages</th><th class="n">Sent</th><th class="n">Last 7 days</th><th class="n">Replied</th><th>On</th><th></th></tr></thead><tbody>
      ${S.rules.map((r) => `<tr><td><b>${esc(r.name)}</b><div class="muted small">${(r.session_ids || []).map(numName).map(esc).join(', ') || 'All numbers'}</div></td><td class="small">${(r.stages || []).map((s) => STL[s] || s).join(', ')}</td>
        <td class="small">${(r.steps || []).map((s, i) => `${i + 1}. after ${s.delay_h} h`).join('<br>')}</td><td class="n">${num(r.sent)}</td><td class="n">${num(r.sent_7d)}</td><td class="n">${num(r.replied)}</td>
        <td><input type="checkbox" data-ron="${r.id}"${r.enabled ? ' checked' : ''}></td><td class="row" style="flex-wrap:nowrap;"><button class="btn" data-redit="${r.id}">Edit</button><button class="btn red" data-rdel="${r.id}">Delete</button></td></tr>`).join('') || '<tr><td colspan="8" class="empty">No automatic follow-ups yet</td></tr>'}
      </tbody></table></div></div>
      <div class="card"><h2>History</h2><div class="tblw"><table><thead><tr><th>When</th><th>Customer</th><th>Follow-up</th><th>Result</th></tr></thead><tbody>
      ${S.hist.slice(0, 200).map((h) => `<tr><td class="small">${fDT(h.sent_at)}</td><td>${esc(h.name || '')}<div class="muted small">${h.phone ? '+' + esc(h.phone) : ''}</div></td><td class="small">${esc(h.what)} · ${h.kind === 'auto' ? 'automatic' : 'one-off'}</td><td>${h.status === 'failed' ? `<span class="pill r">Failed</span><div class="muted small">${esc(h.error || '')}</div>` : '<span class="pill g">Sent</span>'}</td></tr>`).join('') || '<tr><td colspan="4" class="empty">Nothing sent yet</td></tr>'}
      </tbody></table></div></div>`;
    $('#fuNew').onclick = () => fuForm(el);
    $('#ruNew').onclick = () => ruleForm(el, null);
    el.querySelectorAll('[data-fa]').forEach((b) => b.onclick = async () => { if (b.dataset.fa === 'cancel' && !confirm('Cancel this follow-up? Messages not sent yet will not be sent.')) return; try { await appCall('followups/' + b.dataset.id + '/' + b.dataset.fa, { method: 'POST', sid: '', body: {} }); toast('Done'); vFu(el); } catch (e) { fail(e); } });
    el.querySelectorAll('[data-ron]').forEach((c) => c.onchange = async () => { try { await appCall('followup-rules/' + c.dataset.ron, { method: 'PUT', sid: '', body: { enabled: c.checked } }); toast(c.checked ? 'Rule on' : 'Rule off'); } catch (e) { c.checked = !c.checked; fail(e); } });
    el.querySelectorAll('[data-rdel]').forEach((b) => b.onclick = async () => { if (!confirm('Delete this automatic follow-up?')) return; try { await appCall('followup-rules/' + b.dataset.rdel, { method: 'DELETE', sid: '', body: {} }); toast('Deleted'); vFu(el); } catch (e) { fail(e); } });
    el.querySelectorAll('[data-redit]').forEach((b) => b.onclick = () => ruleForm(el, S.rules.find((r) => r.id === b.dataset.redit)));
  }
  const stageChecks = (sel, name) => `<div class="row" style="gap:4px 12px;">${STAGES.map((s) => `<label class="chk small"><input type="checkbox" name="${name}" value="${s}"${(sel || []).includes(s) ? ' checked' : ''}> ${STL[s]}</label>`).join('')}</div>`;
  const checked = (m, name) => [...m.querySelectorAll(`input[name="${name}"]:checked`)].map((x) => x.value);
  function fuForm(el) {
    const now = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    const m = modal(`<h3>New follow-up</h3><input class="in" id="fN" placeholder="Name, e.g. Interested · 3 days quiet">
      <div class="small muted">Send to enquiries in these stages</div>${stageChecks(['interested'], 'fS')}
      <label class="small">Only enquiries quiet for at least <input class="in" id="fQ" type="number" min="0" value="3" style="width:80px;"> days</label>
      <textarea class="in" id="fB" placeholder="Message. {{first_name}} is replaced with the customer's first name."></textarea>
      <div class="row small"><label>Send at <input class="in" id="fT" type="datetime-local" value="${now}"></label><label>between <input class="in" id="fW1" type="number" min="0" max="23" value="9" style="width:64px;"> and <input class="in" id="fW2" type="number" min="1" max="24" value="21" style="width:64px;"> h (Dubai time)</label></div>
      <label class="small">After sending, move them to <select class="in" id="fM"><option value="">Keep their stage</option>${STAGES.map((s) => `<option value="${s}">${STL[s]}</option>`).join('')}</select></label>
      <div id="fP" class="note" hidden></div>
      <div class="row"><button class="btn" id="fPv">Who gets it?</button><span class="sp"></span><button class="btn" id="fX">Cancel</button><button class="btn pri" id="fGo">Create</button></div>`);
    const val = () => ({ name: $('#fN', m).value, stages: checked(m, 'fS'), quietDays: +$('#fQ', m).value || 0, body: $('#fB', m).value, sendAt: new Date($('#fT', m).value).toISOString(), windowFrom: +$('#fW1', m).value, windowTo: +$('#fW2', m).value, moveToStage: $('#fM', m).value || null });
    $('#fX', m).onclick = () => modal('');
    $('#fPv', m).onclick = async () => { try { const r = await appCall('followups/preview', { method: 'POST', sid: '', body: val() }); const p = $('#fP', m); p.hidden = false; p.innerHTML = `<b>${num(r.count)}</b> enquiries${(r.sample || []).length ? ': ' + r.sample.map((x) => esc(x.name || '+' + x.phone)).join(', ') + (r.count > r.sample.length ? '…' : '') : ''}`; } catch (e) { fail(e); } };
    $('#fGo', m).onclick = async () => { try { const r = await appCall('followups', { method: 'POST', sid: '', body: val() }); modal(''); toast('Created for ' + r.recipients + ' enquiries'); vFu(el); } catch (e) { fail(e); } };
  }
  function ruleForm(el, r) {
    const steps = (r && r.steps && r.steps.length ? r.steps : [{ delay_h: 24, body: '' }]);
    const mine = nums();
    const m = modal(`<h3>${r ? 'Edit' : 'New'} automatic follow-up</h3><input class="in" id="rN" placeholder="Name" value="${esc(r ? r.name : '')}">
      <div class="small muted">For enquiries in these stages</div>${stageChecks(r ? r.stages : ['new', 'interested'], 'rS')}
      ${mine.length > 1 ? `<div class="small muted">On these numbers</div><div class="row" style="gap:4px 12px;">${mine.map((n) => `<label class="chk small"><input type="checkbox" name="rI" value="${esc(n.id)}"${!r || !r.session_ids || r.session_ids.includes(n.id) ? ' checked' : ''}> ${esc(numName(n.id))}</label>`).join('')}</div>` : ''}
      <div id="rSt"></div><button class="btn" id="rAdd" style="align-self:flex-start;">+ Add a message</button>
      <label class="chk small"><input type="checkbox" id="rNR"${!r || r.only_if_no_reply !== false ? ' checked' : ''}> Only if they have not replied</label>
      <div class="row small"><label>Send between <input class="in" id="rW1" type="number" min="0" max="23" value="${r ? r.window_from || 9 : 9}" style="width:64px;"> and <input class="in" id="rW2" type="number" min="1" max="24" value="${r ? r.window_to || 21 : 21}" style="width:64px;"> h (Dubai time)</label></div>
      <label class="small">After the last message, move them to <select class="in" id="rM"><option value="">Keep their stage</option>${STAGES.map((s) => `<option value="${s}"${r && r.move_to_stage === s ? ' selected' : ''}>${STL[s]}</option>`).join('')}</select></label>
      <label class="chk small"><input type="checkbox" id="rOn"${!r || r.enabled ? ' checked' : ''}> Rule is on</label>
      <div class="row"><span class="sp"></span><button class="btn" id="rX">Cancel</button><button class="btn pri" id="rGo">Save</button></div>`);
    let st = steps.map((s) => ({ delay_h: s.delay_h, body: s.body }));
    const draw = () => { $('#rSt', m).innerHTML = st.map((s, i) => `<div class="card" style="padding:10px 12px;gap:6px;"><div class="row small"><b>Message ${i + 1}</b><label>after <input class="in" data-d="${i}" type="number" min="1" value="${s.delay_h}" style="width:80px;"> hours with no reply</label><span class="sp"></span>${st.length > 1 ? `<button class="btn red" data-rm="${i}">Remove</button>` : ''}</div><textarea class="in" data-b="${i}" placeholder="Message">${esc(s.body)}</textarea></div>`).join('');
      m.querySelectorAll('[data-d]').forEach((x) => x.oninput = () => { st[+x.dataset.d].delay_h = +x.value; });
      m.querySelectorAll('[data-b]').forEach((x) => x.oninput = () => { st[+x.dataset.b].body = x.value; });
      m.querySelectorAll('[data-rm]').forEach((x) => x.onclick = () => { st.splice(+x.dataset.rm, 1); draw(); }); };
    draw();
    $('#rAdd', m).onclick = () => { if (st.length >= 6) return toast('Up to 6 messages'); st.push({ delay_h: 48, body: '' }); draw(); };
    $('#rX', m).onclick = () => modal('');
    $('#rGo', m).onclick = async () => { const ids = checked(m, 'rI');
      const b = { name: $('#rN', m).value, enabled: $('#rOn', m).checked, stages: checked(m, 'rS'), steps: st, onlyIfNoReply: $('#rNR', m).checked, moveToStage: $('#rM', m).value || null, windowFrom: +$('#rW1', m).value, windowTo: +$('#rW2', m).value, ...(ids.length ? { sessionIds: ids } : mine.length === 1 ? { sessionIds: [mine[0].id] } : {}) };
      try { await appCall('followup-rules' + (r ? '/' + r.id : ''), { method: r ? 'PUT' : 'POST', sid: '', body: b }); modal(''); toast('Saved'); vFu(el); } catch (e) { fail(e); } };
  }

  /* ---------------- Analytics ---------------- */
  async function vAn(el) {
    const ns = nums();
    el.innerHTML = `<div class="card"><div class="row"><h2 class="sp">Analytics</h2><div class="tabs">${[1, 7, 30, 90].map((d) => `<button class="tab${S.days === d ? ' on' : ''}" data-d="${d}">${d === 1 ? 'Today' : d + ' days'}</button>`).join('')}</div>${ns.length > 1 ? numPicker(true) : ''}<button class="btn" id="anR">Refresh</button></div><div id="anB"><div class="empty">Loading…</div></div></div>`;
    el.querySelectorAll('[data-d]').forEach((b) => b.onclick = () => { S.days = +b.dataset.d; vAn(el); });
    bindNp(el, (v) => { S.anSid = v; lsSet('wa.anSid', v); vAn(el); });
    $('#anR', el).onclick = () => loadAn(el, true);
    loadAn(el, false);
  }
  async function loadAn(el, refresh) {
    const box = $('#anB', el), key = 'wa.an.' + S.br + '.' + S.anSid + '.' + S.days, moodKey = key + '.mood';
    const cached = !refresh && lsGet(key); // last figures show at once, fresh ones replace them
    if (cached) { S.an = cached; drawAn(el, lsGet(moodKey)); }
    const grp = /^g:/.test(S.anSid) ? S.anSid.slice(2) : '', one = S.anSid !== 'all' && !grp ? S.anSid : '';
    const q = { days: S.days, sid: one };
    const moodP = appCall('mood', { sid: '', branch: grp, query: q }).then((m) => { lsSet(moodKey, m); return m; }).catch(() => null);
    try { S.an = await appCall('analytics', { sid: '', branch: grp, query: { ...q, refresh: refresh ? 1 : '' } }); lsSet(key, S.an); }
    catch (e) { if (!cached) box.innerHTML = `<div class="err">${esc(e.message)}</div>`; return; }
    drawAn(el, lsGet(moodKey)); moodP.then((m) => { if (m && $('#anB', el) === box) drawAn(el, m); });
  }
  function moodCard(m) {
    if (!m || !m.available || !m.counts) return '';
    const c = m.counts, pc = (n) => (c.total ? Math.round((n / c.total) * 100) : 0), M = [['happy', 'Happy', '#25d366'], ['neutral', 'Neutral', '#9aa4ab'], ['unhappy', 'Unhappy', '#e5534b']];
    const HEADS = ['How customers feel', 'What is going well', 'Why some customers are unhappy', 'What to improve'];
    let ov = '';
    if (m.overview && m.overview.text) { let inList = false; ov = m.overview.text.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const hd = HEADS.find((x) => l.replace(/[:#*]/g, '').trim().toLowerCase() === x.toLowerCase()); if (hd) { const o = (inList ? '</ul>' : '') + `<h4>${esc(hd)}</h4>`; inList = false; return o; } if (/^[-•]\s*/.test(l)) { const o = (inList ? '' : '<ul>') + `<li>${esc(l.replace(/^[-•]\s*/, ''))}</li>`; inList = true; return o; } const o = (inList ? '</ul>' : '') + `<p>${esc(l)}</p>`; inList = false; return o; }).join('') + (inList ? '</ul>' : ''); }
    const lst = (arr, t) => arr && arr.length ? `<div><h4>${t}</h4><ul class="mlist">${arr.map((x) => `<li><button class="lnk" data-oc="${esc(x.chat_id)}" data-os="${esc(x.session_id)}">${esc(x.name)}</button> <span class="muted small">${esc(x.topic || '')}</span><div class="small">${esc(x.reason || '')}</div></li>`).join('')}</ul></div>` : '';
    return `<div class="card mood-card"><div class="row"><h3 class="sp">${MOOD.happy[0]} Customer happiness</h3><span class="muted small">The AI reads each conversation and judges how the customer feels</span></div>
      <div class="kpis">${M.map(([k, l, col]) => `<div class="kpi"><div class="k"><span class="dot" style="background:${col}"></span> ${MOOD[k][0]} ${l}</div><div class="v">${num(c[k])}</div><div class="d">${pc(c[k])}% of ${num(c.total)} customers</div></div>`).join('')}</div>
      ${c.total ? `<div class="mbar">${M.filter(([k]) => c[k]).map(([k, l, col]) => `<i style="flex:${c[k]};background:${col}" title="${l}: ${c[k]}"></i>`).join('')}</div>` : ''}
      ${ov ? `<div class="mov">${ov}</div>` : `<div class="muted small">${c.total < 3 ? 'The written overview appears once at least 3 customers have been read.' : 'The overview is being written. Check again in a few minutes.'}</div>`}
      <div class="grid">${lst(m.unhappy, MOOD.unhappy[0] + ' Unhappy customers')}${lst(m.happy, MOOD.happy[0] + ' Happy customers')}</div></div>`;
  }
  function drawAn(el, mood) {
    const box = $('#anB', el); if (!box || !S.an) return;
    const a = S.an, c = (a.kpis && a.kpis.cur) || {}, p = (a.kpis && a.kpis.prev) || {};
    const k = (label, key, sub) => { const v = c[key] || 0, pv = p[key] || 0, d = v - pv; return `<div class="kpi"><div class="k">${label}</div><div class="v">${num(v)}</div><div class="d">${d === 0 ? 'same as before' : (d > 0 ? '▲ ' : '▼ ') + num(Math.abs(d)) + ' vs previous ' + (a.days === 1 ? 'day' : a.days + ' days')}${sub ? ' · ' + sub : ''}</div></div>`; };
    const sent = (x) => (x.ai || 0) + (x.team || 0) + (x.campaign || 0);
    const series = a.series || [], mx = Math.max(1, ...series.map((x) => Math.max(x.received || 0, sent(x))));
    const lt = (a.leads && a.leads.total) || {}, byStage = (a.leads && a.leads.byStage) || {};
    const r = a.responses || {};
    const heatMax = Math.max(1, ...(a.heat || []).map((h) => h.n));
    const H = {}; (a.heat || []).forEach((h) => { H[h.dow + '-' + h.hour] = h.n; });
    box.innerHTML = `${moodCard(mood)}<div class="kpis">${k('Messages in', 'received')}<div class="kpi"><div class="k">Messages out</div><div class="v">${num(sent(c))}</div><div class="d">team ${num(c.team)} · AI ${num(c.ai)} · follow-ups ${num(c.campaign)}</div></div>${k('Active chats', 'active_chats')}${k('New chats', 'new_contacts')}${k('Chats answered', 'handled')}
      <div class="kpi"><div class="k">New enquiries</div><div class="v">${num(lt.leads)}</div><div class="d">${num(lt.converted)} converted · ${num(lt.converted_in_range)} converted in these days</div></div>
      <div class="kpi"><div class="k">Reply time (median)</div><div class="v">${secs(r.all_median_s)}</div><div class="d">team ${secs(r.team_median_s)} · AI ${secs(r.ai_median_s)} · ${num(r.unanswered)} unanswered</div></div></div>
      <div class="card" style="padding:14px 16px;"><div class="row"><h3 class="sp">Messages per ${a.unit === 'hour' ? 'hour' : 'day'}</h3><span class="small"><span class="dot" style="background:#042d7c"></span> in &nbsp; <span class="dot" style="background:#9fb5dd"></span> out</span></div>
        <div class="bars">${series.map((x) => `<div class="bc" title="${esc(x.t)} · in ${x.received} · out ${sent(x)}"><div class="bo" style="height:${(sent(x) / mx) * 50}%"></div><div class="bi" style="height:${(x.received / mx) * 50}%"></div></div>`).join('')}</div>
        <div class="row small muted"><span>${esc(series[0] ? series[0].t : '')}</span><span class="sp"></span><span>${esc(series.length ? series[series.length - 1].t : '')}</span></div></div>
      <div class="grid">
        <div class="card" style="padding:14px 16px;"><h3>Enquiries by stage</h3><table><tbody>${STAGES.map((s) => `<tr><td>${stPill(s)}</td><td class="n">${num(byStage[s] || 0)}</td></tr>`).join('')}</tbody></table></div>
        <div class="card" style="padding:14px 16px;"><h3>By source</h3><table><thead><tr><th>Source</th><th class="n">Enquiries</th><th class="n">Converted</th></tr></thead><tbody>${((a.leads && a.leads.bySource) || []).map((x) => `<tr><td>${esc(SRC[x.source] || x.source)}</td><td class="n">${num(x.n)}</td><td class="n">${num(x.converted)}</td></tr>`).join('') || '<tr><td colspan="3" class="muted">None</td></tr>'}</tbody></table>
          <table style="margin-top:8px;"><thead><tr><th>Chats from</th><th class="n">Messages in</th><th class="n">Chats</th></tr></thead><tbody>${(a.bySource || []).map((x) => `<tr><td>${esc(SRC[x.source] || x.source)}</td><td class="n">${num(x.received)}</td><td class="n">${num(x.chats)}</td></tr>`).join('')}</tbody></table></div>
        <div class="card" style="padding:14px 16px;"><h3>Reply times</h3><table><thead><tr><th></th><th class="n">Team</th><th class="n">AI</th></tr></thead><tbody>${(r.dist || []).map((x) => `<tr><td>${esc(x.label)}</td><td class="n">${num(x.team)}</td><td class="n">${num(x.ai)}</td></tr>`).join('')}</tbody></table><div class="muted small">${num(r.conversations)} conversations · ${num(r.answered)} answered within 24 h</div></div>
      </div>
      <div class="card" style="padding:14px 16px;"><h3>Busiest days and hours</h3><div class="heat"><div></div>${Array.from({ length: 24 }, (_, h) => `<div style="height:auto;text-align:center;">${h % 3 === 0 ? h : ''}</div>`).join('')}
        ${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => `<div style="height:auto;">${d}</div>${Array.from({ length: 24 }, (_, h) => { const v = H[(i + 1) + '-' + h] || 0; return `<div title="${d} ${h}:00 · ${v}" style="background:rgba(4,45,124,${v ? 0.12 + 0.88 * v / heatMax : 0.04});"></div>`; }).join('')}`).join('')}</div></div>
      <div class="grid">
        <div class="card" style="padding:14px 16px;"><h3>Top chats</h3><table><thead><tr><th>Chat</th><th class="n">In</th><th class="n">Out</th></tr></thead><tbody>${(a.top || []).map((t) => `<tr><td>${esc(t.name || (t.phone ? '+' + t.phone : t.chat_id))}<div class="muted small">${esc(t.number_label || '')}</div></td><td class="n">${num(t.received)}</td><td class="n">${num(t.sent)}</td></tr>`).join('') || '<tr><td colspan="3" class="muted">None</td></tr>'}</tbody></table></div>
        <div class="card" style="padding:14px 16px;"><h3>Follow-up and campaign results</h3><table><thead><tr><th>Name</th><th class="n">Sent</th><th class="n">Replied</th><th class="n">Failed</th></tr></thead><tbody>${(a.campaigns || []).map((x) => `<tr><td>${esc(x.name)}</td><td class="n">${num(x.sent)} / ${num(x.total)}</td><td class="n">${num(x.replied)}</td><td class="n">${num(x.failed)}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">None</td></tr>'}</tbody></table></div>
        ${(a.byNumber || []).length ? `<div class="card" style="padding:14px 16px;"><h3>Per number</h3><table><thead><tr><th>Number</th><th class="n">In</th><th class="n">Out</th><th class="n">Chats</th></tr></thead><tbody>${a.byNumber.map((x) => `<tr><td>${esc(numName(x.id))}</td><td class="n">${num(x.received)}</td><td class="n">${num(x.sent)}</td><td class="n">${num(x.active_chats)}</td></tr>`).join('')}</tbody></table></div>` : ''}
      </div>`;
    box.querySelectorAll('[data-oc]').forEach((b) => b.onclick = () => { if (!nums().some((n) => n.id === b.dataset.os)) return toast('That number is not in this view'); S.sid = b.dataset.os; S.openAfter = b.dataset.oc; S.chat = null; S.chats = []; S.tab = 'chats'; render(); });
  }

  document.addEventListener('visibilitychange', () => { if (!document.hidden && S.tab === 'chats' && S.sid) { /* timers resume on their own */ } });
  boot();
})();
