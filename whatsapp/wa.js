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
  const S = { tab: 'chats', me: null, err: '', sid: '', chats: [], chatQ: '', chatF: 'all', chat: null, msgs: [], labels: [], people: [], leads: null, leadQ: '', leadSt: '', fu: null, rules: null, hist: null, an: null, days: 7, anSid: 'all', busy: false, media: {} };
  const app = $('#app');
  let timers = [];

  const call = (fn, args) => L.wa(fn, args);
  const appCall = (path, opt) => call('app', { path, method: (opt && opt.method) || 'GET', sid: opt && 'sid' in opt ? opt.sid : S.sid, query: opt && opt.query, body: opt && opt.body });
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
  const nums = () => (S.me && S.me.numbers) || [];
  const numName = (id) => { const n = nums().find((x) => x.id === id); return n ? (n.owner || n.label || n.phone || 'Number') + (n.phone ? ' · +' + n.phone : '') : id; };
  const isExpert = () => S.me && S.me.role === 'expert';
  const fail = (e) => { toast(e.message || String(e)); };

  function stopTimers() { timers.forEach(clearInterval); timers = []; }
  function every(ms, f) { timers.push(setInterval(() => { if (!document.hidden) f(); }, ms)); }

  async function boot() {
    if (!L || !L.wa) { app.innerHTML = '<div class="empty">Open WhatsApp from inside Skilleaze HQ.</div>'; return; }
    try { S.me = await call('me'); S.err = ''; }
    catch (e) { S.err = e.message || String(e); render(); return; }
    const ready = nums().filter((n) => n.status === 'ready');
    if (!S.sid || !nums().some((n) => n.id === S.sid)) S.sid = (ready[0] || nums()[0] || {}).id || '';
    if (!nums().length) S.tab = 'numbers';
    render();
  }

  function tabs() {
    const t = [['chats', 'Chats'], ['leads', 'Enquiries'], ...(isExpert() ? [] : [['fu', 'Follow-ups']]), ['an', 'Analytics'], ['numbers', isExpert() ? 'Shared with me' : 'Numbers']];
    return `<div class="tabs">${t.map(([k, l]) => `<button class="tab${S.tab === k ? ' on' : ''}" data-tab="${k}">${l}${k === 'numbers' && S.me && S.me.unmapped ? `<span class="n">${S.me.unmapped}</span>` : ''}</button>`).join('')}</div>`;
  }
  function numPicker(allOpt) {
    const ns = nums(); if (!ns.length) return '';
    return `<select class="in" id="sidPick">${allOpt ? `<option value="all"${S.anSid === 'all' ? ' selected' : ''}>All my numbers</option>` : ''}${ns.map((n) => `<option value="${esc(n.id)}"${(allOpt ? S.anSid : S.sid) === n.id ? ' selected' : ''}>${esc(numName(n.id))}${n.status !== 'ready' ? ' · ' + esc((NSTAT[n.status] || [n.status])[0]) : ''}</option>`).join('')}</select>`;
  }

  function render() {
    stopTimers();
    if (S.err) {
      app.innerHTML = `<div class="wrap"><div class="card"><h2>WhatsApp</h2><div class="err">${esc(S.err)}</div>
        <div class="muted small">WhatsApp in HQ uses your WhatsEaze account. If this says it is not set up, management needs to add the WhatsEaze CRM key and link the Skilleaze WhatsEaze business.</div>
        <div><button class="btn" id="retry">Try again</button></div></div></div>`;
      $('#retry').onclick = boot; return;
    }
    const head = `<div class="top">${tabs()}${['chats'].includes(S.tab) ? numPicker(false) : ''}</div>`;
    app.innerHTML = `<div class="wrap">${head}<div id="body"></div></div>`;
    app.querySelectorAll('[data-tab]').forEach((b) => b.onclick = () => { S.tab = b.dataset.tab; S.chat = null; render(); });
    const sp = $('#sidPick'); if (sp) sp.onchange = () => { S.sid = sp.value; S.chat = null; S.chats = []; render(); };
    ({ chats: vChats, leads: vLeads, fu: vFu, an: vAn, numbers: vNumbers }[S.tab] || vChats)($('#body'));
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
  function vChats(el) {
    if (!S.sid) { el.innerHTML = `<div class="card"><div class="empty">${isExpert() ? 'No WhatsApp number has been shared with you yet.' : 'Connect a WhatsApp number first (Numbers tab).'}</div></div>`; return; }
    const n = nums().find((x) => x.id === S.sid);
    if (n && n.status !== 'ready') { el.innerHTML = `<div class="card"><div class="row"><h3 class="sp">${esc(numName(S.sid))}</h3>${nPill(n.status)}</div><div class="muted">This number is not connected right now.${n.canManage ? ' Open Numbers and show the QR code to link it again.' : ''}</div></div>`; return; }
    el.innerHTML = `<div class="chat${S.chat ? ' open' : ''}"><div class="list"><div class="hd"><input class="in" id="cq" placeholder="Search name or number" value="${esc(S.chatQ)}">
      <div class="row small"><button class="tab${S.chatF === 'all' ? ' on' : ''}" data-cf="all">All</button><button class="tab${S.chatF === 'unread' ? ' on' : ''}" data-cf="unread">Unread</button><button class="tab${S.chatF === 'leads' ? ' on' : ''}" data-cf="leads">Enquiries</button></div></div>
      <div class="items" id="cl"><div class="empty">Loading chats…</div></div></div>
      <div class="conv" id="cv"></div></div>`;
    $('#cq').oninput = (e) => { S.chatQ = e.target.value; drawList(); };
    el.querySelectorAll('[data-cf]').forEach((b) => b.onclick = () => { S.chatF = b.dataset.cf; el.querySelectorAll('[data-cf]').forEach((x) => x.classList.toggle('on', x === b)); drawList(); });
    loadChats(); every(10000, loadChats);
    if (!S.labels.length) appCall('labels', { sid: '' }).then((r) => { S.labels = Array.isArray(r) ? r : (r && r.labels) || []; }).catch(() => {});
    drawConv(); if (S.chat) { loadMsgs(); every(5000, () => loadMsgs(true)); }
  }
  async function loadChats() { try { const r = await appCall('inbox/chats'); S.chats = Array.isArray(r) ? r : []; drawList(); } catch (e) { const cl = $('#cl'); if (cl) cl.innerHTML = `<div class="err" style="margin:12px;">${esc(e.message)}</div>`; } }
  function drawList() {
    const cl = $('#cl'); if (!cl) return; const q = S.chatQ.trim().toLowerCase(), qd = q.replace(/\D/g, '');
    const list = S.chats.filter((c) => !c.archived && (S.chatF !== 'unread' || c.unread) && (S.chatF !== 'leads' || c.lead) && (!q || String(c.name || '').toLowerCase().includes(q) || (qd.length >= 3 && String(c.phone || '').includes(qd))));
    cl.innerHTML = list.length ? list.map((c) => `<div class="it${S.chat && S.chat.id === c.id ? ' on' : ''}" data-c="${esc(c.id)}"><div class="av">${esc(ini(c.name))}</div><div class="sp" style="min-width:0;">
      <div class="row" style="gap:6px;flex-wrap:nowrap;"><span class="nm sp">${esc(c.name)}</span><span class="tm">${fT(c.ts)}</span></div>
      <div class="row" style="gap:6px;flex-wrap:nowrap;"><span class="lm sp">${c.lastOut ? '✓ ' : ''}${esc(c.last || (c.lastType ? '[' + c.lastType + ']' : ''))}</span>${c.lead ? stPill(c.lead.stage) : ''}${c.unread ? `<span class="ub">${c.unread}</span>` : ''}</div></div></div>`).join('')
      : '<div class="empty">No chats</div>';
    cl.querySelectorAll('[data-c]').forEach((d) => d.onclick = () => { S.chat = S.chats.find((c) => c.id === d.dataset.c); S.msgs = []; render(); });
  }
  function drawConv() {
    const cv = $('#cv'); if (!cv) return;
    if (!S.chat) { cv.innerHTML = '<div class="empty" style="margin:auto;">Pick a chat</div>'; return; }
    const c = S.chats.find((x) => x.id === S.chat.id) || S.chat, st = c.lead ? c.lead.stage : '';
    cv.innerHTML = `<div class="hd"><div class="row" style="flex-wrap:nowrap;"><button class="btn" id="back" style="padding:6px 10px;">←</button><div class="av">${esc(ini(c.name))}</div><div class="sp" style="min-width:0;"><div style="font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(c.name)}</div><div class="muted small">${c.phone ? '+' + esc(c.phone) : esc(c.id)}${c.lead && c.lead.source ? ' · from ' + esc(SRC[c.lead.source] || c.lead.source) : ''}</div></div></div>
      <div class="row small"><label>Stage <select class="in" id="stg"><option value="">Not an enquiry</option>${STAGES.map((s) => `<option value="${s}"${st === s ? ' selected' : ''}>${STL[s]}</option>`).join('')}</select></label>
      <label>Assigned <select class="in" id="asg"><option value="">Nobody</option>${S.people.map((p) => `<option value="${esc(p.id)}"${c.assignee === p.id ? ' selected' : ''}>${esc(p.name)}</option>`).join('')}${c.assignee && !S.people.some((p) => p.id === c.assignee) ? `<option value="${esc(c.assignee)}" selected>Someone else</option>` : ''}</select></label></div>
      ${S.labels.length ? `<div class="row" style="gap:6px;">${S.labels.map((l) => `<span class="lbl${(c.labels || []).includes(String(l.id)) ? ' on' : ''}" data-l="${esc(l.id)}"><span class="dot" style="background:${esc(l.color || '#9fb5dd')}"></span>${esc(l.name)}</span>`).join('')}</div>` : ''}</div>
      <div class="msgs" id="ms"><div class="empty">Loading messages…</div></div>
      <div class="send"><textarea class="in" id="tx" placeholder="Type a reply" rows="1"></textarea><button class="btn pri" id="sd">Send</button></div>`;
    $('#back').onclick = () => { S.chat = null; render(); };
    $('#stg').onchange = async (e) => { const v = e.target.value; if (!v) return toast('To take a chat out of enquiries, use WhatsEaze'); try { await appCall('leads', { method: 'PUT', body: { chatId: c.id, stage: v, sid: S.sid, phone: c.phone, name: c.name } }); toast('Stage: ' + STL[v]); loadChats(); } catch (er) { fail(er); } };
    $('#asg').onchange = async (e) => { try { await appCall('inbox/assign', { method: 'PUT', body: { chatId: c.id, userId: e.target.value || null } }); toast('Saved'); loadChats(); } catch (er) { fail(er); } };
    cv.querySelectorAll('[data-l]').forEach((s) => s.onclick = async () => { const cur = new Set(c.labels || []); const id = String(s.dataset.l); cur.has(id) ? cur.delete(id) : cur.add(id);
      try { await appCall('inbox/labels', { method: 'PUT', body: { chatId: c.id, labelIds: [...cur] } }); c.labels = [...cur]; s.classList.toggle('on'); } catch (er) { fail(er); } });
    const tx = $('#tx'), sd = $('#sd');
    const send = async () => { const t = tx.value.trim(); if (!t) return; sd.disabled = true; try { await appCall('inbox/send', { method: 'POST', body: { chatId: c.id, text: t } }); tx.value = ''; await loadMsgs(true); loadChats(); } catch (er) { fail(er); } sd.disabled = false; tx.focus(); };
    sd.onclick = send; tx.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !('ontouchstart' in window)) { e.preventDefault(); send(); } };
    tx.oninput = () => { tx.style.height = 'auto'; tx.style.height = Math.min(140, tx.scrollHeight) + 'px'; };
    if (!S.people.length) call('people', { sid: S.sid }).then((p) => { S.people = p || []; const a = $('#asg'); if (a && S.chat) { const keep = a.value; a.innerHTML = '<option value="">Nobody</option>' + S.people.map((x) => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join(''); a.value = keep || (c.assignee || ''); } }).catch(() => {});
  }
  async function loadMsgs(quiet) {
    if (!S.chat) return; const id = S.chat.id;
    try { const r = await appCall('inbox/messages', { query: { chatId: id, limit: 60 } }); if (!S.chat || S.chat.id !== id) return;
      const before = JSON.stringify(S.msgs.map((m) => m.id + m.status)); S.msgs = (r && r.messages) || [];
      if (quiet && before === JSON.stringify(S.msgs.map((m) => m.id + m.status))) return; drawMsgs();
    } catch (e) { const ms = $('#ms'); if (ms && !quiet) ms.innerHTML = `<div class="err">${esc(e.message)}</div>`; }
  }
  function drawMsgs() {
    const ms = $('#ms'); if (!ms) return; const atEnd = ms.scrollHeight - ms.scrollTop - ms.clientHeight < 60 || !ms.dataset.done;
    ms.innerHTML = S.msgs.length ? S.msgs.map((m) => `<div class="m${m.out ? ' out' : ''}">${m.authorName ? `<div class="small" style="font-weight:700;">${esc(m.authorName)}</div>` : ''}${m.quoted ? `<div class="q">${esc(m.quoted.body).slice(0, 160)}</div>` : ''}${m.media ? mediaHtml(m) : ''}${m.body ? `<div class="bd">${esc(m.body)}</div>` : (m.media ? '' : `<span class="muted">[${esc(m.type)}]</span>`)}<div class="t">${fDT(m.ts)}${m.out ? ' · ' + esc(m.by === 'ai' ? 'AI' : m.by === 'team' ? 'team' : m.by || '') : ''}</div></div>`).join('') : '<div class="empty">No messages</div>';
    ms.querySelectorAll('[data-media]').forEach((b) => b.onclick = () => loadMedia(b.dataset.media, b.dataset.mt));
    ms.dataset.done = '1'; if (atEnd) ms.scrollTop = ms.scrollHeight;
  }
  function mediaHtml(m) {
    const u = S.media[m.id], mt = m.mimetype || '';
    if (u) { if (/^image\//.test(mt) || m.type === 'image' || m.type === 'sticker') return `<img src="${u}" alt="">`; if (/^video\//.test(mt) || m.type === 'video') return `<video src="${u}" controls></video>`; if (/^audio\//.test(mt) || ['audio', 'ptt', 'voice'].includes(m.type)) return `<audio src="${u}" controls></audio>`; return `<a href="${u}" download="${esc(m.filename || 'file')}">⬇ ${esc(m.filename || 'Download file')}</a>`; }
    const lbl = m.type === 'image' ? '📷 Photo' : m.type === 'video' ? '🎬 Video' : ['audio', 'ptt', 'voice'].includes(m.type) ? '🎤 Voice note' : m.type === 'sticker' ? 'Sticker' : '📎 ' + (m.filename || 'File');
    return `<button class="btn" data-media="${esc(m.id)}" data-mt="${esc(mt)}" style="margin-bottom:4px;">${esc(lbl)} · show</button>`;
  }
  async function loadMedia(id) { try { const b = await L.waBlob({ path: 'inbox/media', sid: S.sid, query: { chatId: S.chat.id, id } }); S.media[id] = URL.createObjectURL(b); drawMsgs(); } catch (e) { fail(e); } }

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
    const sp = $('#sidPick', el); if (sp) sp.onchange = () => { S.anSid = sp.value; vAn(el); };
    $('#anR', el).onclick = () => loadAn(el, true);
    loadAn(el, false);
  }
  async function loadAn(el, refresh) {
    const box = $('#anB', el);
    try { S.an = await appCall('analytics', { sid: '', query: { days: S.days, sid: S.anSid === 'all' ? '' : S.anSid, refresh: refresh ? 1 : '' } }); }
    catch (e) { box.innerHTML = `<div class="err">${esc(e.message)}</div>`; return; }
    const a = S.an, c = (a.kpis && a.kpis.cur) || {}, p = (a.kpis && a.kpis.prev) || {};
    const k = (label, key, sub) => { const v = c[key] || 0, pv = p[key] || 0, d = v - pv; return `<div class="kpi"><div class="k">${label}</div><div class="v">${num(v)}</div><div class="d">${d === 0 ? 'same as before' : (d > 0 ? '▲ ' : '▼ ') + num(Math.abs(d)) + ' vs previous ' + (a.days === 1 ? 'day' : a.days + ' days')}${sub ? ' · ' + sub : ''}</div></div>`; };
    const sent = (x) => (x.ai || 0) + (x.team || 0) + (x.campaign || 0);
    const series = a.series || [], mx = Math.max(1, ...series.map((x) => Math.max(x.received || 0, sent(x))));
    const lt = (a.leads && a.leads.total) || {}, byStage = (a.leads && a.leads.byStage) || {};
    const r = a.responses || {};
    const heatMax = Math.max(1, ...(a.heat || []).map((h) => h.n));
    const H = {}; (a.heat || []).forEach((h) => { H[h.dow + '-' + h.hour] = h.n; });
    box.innerHTML = `<div class="kpis">${k('Messages in', 'received')}<div class="kpi"><div class="k">Messages out</div><div class="v">${num(sent(c))}</div><div class="d">team ${num(c.team)} · AI ${num(c.ai)} · follow-ups ${num(c.campaign)}</div></div>${k('Active chats', 'active_chats')}${k('New chats', 'new_contacts')}${k('Chats answered', 'handled')}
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
  }

  document.addEventListener('visibilitychange', () => { if (!document.hidden && S.tab === 'chats' && S.sid) { /* timers resume on their own */ } });
  boot();
})();
