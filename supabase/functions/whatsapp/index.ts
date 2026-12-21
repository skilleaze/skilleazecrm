// Skilleaze HQ ↔ WhatsEaze (WhatsApp) · 21 Dec 2026.
// The HQ app never calls WhatsEaze itself: it calls this function with the HQ login, and this function calls the
// WhatsEaze CRM API (https://www.whatseaze.com/api/crm) with the secret WHATSEAZE_CRM_KEY.
//
// Who sees which WhatsApp number (decided here, from HQ tables wa_numbers / wa_access, see supabase/68_whatsapp.sql):
//   management, Head of operations  → every number of the business
//   Puttur manager                  → every number that belongs to a Puttur career consultant
//   Cloud sales agent / Puttur consultant → the numbers that belong to them (they connect their own by QR)
//   CV expert                       → the numbers an agent (or the manager / management) shared with them
// Each HQ person gets their own WhatsEaze login (made here, no email sent) whose role and numbers match the list above,
// and every app call is made as that login (X-CRM-User), so WhatsEaze applies the same limits to leads, follow-ups and analytics.
//
// Secrets: WHATSEAZE_CRM_KEY (required), WHATSEAZE_BUSINESS_ID (optional; otherwise the CRM key's business named
// "Skilleaze", else its first business). The existing Skilleaze business must be reachable by the key: on the WhatsEaze
// server, CRM_BUSINESS_IDS must list its id.
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const out = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });
class E extends Error { status: number; constructor(status: number, msg: string) { super(msg); this.status = status; } }
const WZ = 'https://www.whatseaze.com/api/crm';
const KEY = Deno.env.get('WHATSEAZE_CRM_KEY') || '';
let BIZ = Deno.env.get('WHATSEAZE_BUSINESS_ID') || '6b0244f0-a878-4409-8356-a0f672b88e4a'; // the Skilleaze business (checked 21 Dec), so no lookup on a cold start
const SYNCED = new Map<string, string>(); // login + role + numbers → WhatsEaze user id, kept while this function instance lives

async function wz(method: string, path: string, body?: unknown, extra: Record<string, string> = {}, raw = false) {
  const r = await fetch(WZ + path, { method, headers: { 'X-CRM-Key': KEY, 'Content-Type': 'application/json', ...extra }, body: body === undefined || method === 'GET' ? undefined : JSON.stringify(body) });
  if (raw) return r;
  const t = await r.text(); let j: any = null; try { j = t ? JSON.parse(t) : null; } catch (_) { j = { raw: t }; }
  if (!r.ok) throw new E(r.status, (j && j.error) || ('WhatsEaze ' + r.status));
  return j;
}
async function biz(): Promise<string> {
  if (BIZ) return BIZ;
  const list = await wz('GET', '/businesses');
  if (!Array.isArray(list) || !list.length) throw new E(503, 'WhatsEaze: the CRM key cannot see any business yet. On the WhatsEaze server set CRM_BUSINESS_IDS to the Skilleaze business id.');
  BIZ = (list.find((b: any) => /skilleaze/i.test(b.name || '')) || list[0]).id;
  return BIZ;
}

const APP_PATHS = /^(inbox\/(chats|messages|send|send-media|media|picture|pictures|chat-action|message-action|presence|typing|labels|assign|ai|check-number)|followups(\/(preview|history|[0-9a-f-]{36}\/(pause|resume|cancel)))?|followup-rules(\/[0-9a-f-]{36})?|analytics|mood|overview|leads(\/(filtered(\/[^/]+\/restore)?|[^/]+\/not-lead))?|labels(\/[0-9a-f-]{36})?)$/;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const t0 = Date.now(); let tag = '';
  try {
    if (!KEY) throw new E(503, 'WhatsApp is not set up yet: add the WhatsEaze CRM key as the secret WHATSEAZE_CRM_KEY.');
    const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
    const jwt = (req.headers.get('Authorization') || '').replace('Bearer ', '');
    const { data: { user } } = await db.auth.getUser(jwt);
    if (!user) throw new E(401, 'Not signed in');
    const [{ data: me }, { data: mapRows }, body, { data: myWa }] = await Promise.all([ // all at once, so each call waits for one round trip, not four
      db.from('profiles').select('id,username,full_name,role,ops_scope,agent_code,staff_id,expert_code,active').eq('id', user.id).single(),
      db.from('wa_numbers').select('*'),
      req.json().catch(() => ({})),
      db.from('wa_users').select('*').eq('profile_id', user.id).maybeSingle(),
    ]);
    if (!me || !me.active) throw new E(403, 'Not allowed');
    const admin = me.role === 'management' || (me.role === 'ops' && me.ops_scope === 'head');
    const mgr = me.role === 'manager';
    const ownKind = me.role === 'sales' ? 'sales' : me.role === 'cse' ? 'cse' : '';
    const ownCode = me.role === 'sales' ? me.agent_code : me.role === 'cse' ? me.staff_id : null;
    if (!admin && !mgr && !ownKind && me.role !== 'expert') throw new E(403, 'WhatsApp is for sales agents, Puttur consultants, CV experts, the Puttur manager, Head of operations and management.');
    if (ownKind && !ownCode) throw new E(403, 'Your login has no agent / consultant code yet.');
    const fn = String(body.fn || 'me'); tag = fn + (body.path ? ' ' + body.path : '');
    // Management / Head of ops pick a branch in WhatsApp: 'cloud' = sales agents' numbers, 'puttur' = Puttur consultants' numbers
    const br = admin && ['cloud', 'puttur'].includes(body.branch) ? String(body.branch) : '';
    const B = await biz();

    const MAP: any[] = mapRows || [];
    // The Puttur team list lives inside the large app_kv 'puttur' value: read only its staff, and only when a name is needed
    // (never on chat, message or send calls, which must stay fast).
    let pStaff: any[] | null = null;
    const loadStaff = async () => { if (pStaff) return pStaff; const { data } = await db.from('app_kv').select('staff:value->staff').eq('key', 'puttur').maybeSingle(); pStaff = (data && (data as any).staff) || []; return pStaff!; };
    if (fn !== 'app') await loadStaff();
    const staffName = (id: string) => { const s = (pStaff || []).find((x: any) => x.id === id); return s ? s.name : id; };

    // numbers this person may use, for any HQ profile
    const allowedFor = async (p: any): Promise<string[] | 'all'> => {
      if (p.role === 'management' || (p.role === 'ops' && p.ops_scope === 'head')) return 'all';
      if (p.role === 'manager') return MAP.filter((m) => m.owner_kind === 'cse').map((m) => m.session_id);
      if (p.role === 'sales') return MAP.filter((m) => m.owner_kind === 'sales' && m.owner_code === p.agent_code).map((m) => m.session_id);
      if (p.role === 'cse') return MAP.filter((m) => m.owner_kind === 'cse' && m.owner_code === p.staff_id).map((m) => m.session_id);
      if (p.role === 'expert') { const { data } = await db.from('wa_access').select('session_id').eq('profile_id', p.id); return (data || []).map((x: any) => x.session_id); }
      return [];
    };
    // keep this person's WhatsEaze login in step with what they may use; returns its id (null = nothing to use)
    const syncUser = async (p: any): Promise<string | null> => {
      const al = await allowedFor(p);
      const role = al === 'all' ? 'manager' : p.role === 'manager' ? 'supervisor' : p.role === 'expert' ? 'assistant' : 'executive';
      const nums = al === 'all' ? [] : [...al].sort();
      const key = p.id + '|' + role + '|' + nums.join(','); if (SYNCED.has(key)) return SYNCED.get(key)!;
      const { data: cur } = p.id === me.id ? { data: myWa } : await db.from('wa_users').select('*').eq('profile_id', p.id).maybeSingle();
      if (al !== 'all' && !nums.length) {
        if (cur) { await wz('DELETE', `/businesses/${B}/users/${cur.wz_user_id}`).catch(() => null); await db.from('wa_users').delete().eq('profile_id', p.id); }
        return null;
      }
      if (cur && cur.wz_role === role && JSON.stringify([...(cur.numbers || [])].sort()) === JSON.stringify(nums)) { SYNCED.set(key, cur.wz_user_id); return cur.wz_user_id; }
      const r = await wz('POST', `/businesses/${B}/users`, { email: `${String(p.username).toLowerCase()}@skilleaze.com`, name: p.full_name || p.username, role, numbers: nums, sendEmail: false });
      await db.from('wa_users').upsert({ profile_id: p.id, wz_user_id: r.userId, wz_role: role, numbers: nums, synced_at: new Date().toISOString() });
      SYNCED.set(key, r.userId); return r.userId;
    };
    // A branch-wide view (analytics, mood) for management: a WhatsEaze supervisor login that holds only that branch's numbers
    const branchUser = async (b: string): Promise<string> => {
      const nums = MAP.filter((m) => m.owner_kind === (b === 'puttur' ? 'cse' : 'sales')).map((m) => m.session_id).sort();
      if (!nums.length) throw new E(404, b === 'puttur' ? 'No Puttur consultant has a WhatsApp number matched yet.' : 'No Cloud agent has a WhatsApp number matched yet.');
      const key = 'branch:' + b + '|' + nums.join(','); if (SYNCED.has(key)) return SYNCED.get(key)!;
      const r = await wz('POST', `/businesses/${B}/users`, { email: `hq-${b}@skilleaze.com`, name: b === 'puttur' ? 'HQ · Puttur office' : 'HQ · Skilleaze Cloud', role: 'supervisor', numbers: nums, sendEmail: false });
      SYNCED.set(key, r.userId); return r.userId;
    };
    const myAllowed = await allowedFor(me);
    const all = async () => { const l = await wz('GET', `/businesses/${B}/numbers`); return Array.isArray(l) ? l : []; };
    const mayUse = async (sid: string) => { if (!sid) return false; if (myAllowed === 'all') return true; return myAllowed.includes(sid); };
    const mayManage = (sid: string) => { // connect / QR / unlink / share: owner, admin, Puttur manager for Puttur numbers
      if (admin) return true; const m = MAP.find((x) => x.session_id === sid); if (!m) return false;
      if (mgr) return m.owner_kind === 'cse'; return !!ownKind && m.owner_kind === ownKind && m.owner_code === ownCode;
    };
    let agentNames: Record<string, string> | null = null; // every Cloud agent's name in one read, not one read per number
    const ownerName = async (m: any) => {
      if (!m || !m.owner_kind) return '';
      if (m.owner_kind === 'cse') return staffName(m.owner_code);
      if (!agentNames) { const { data } = await db.from('profiles').select('agent_code,full_name').not('agent_code', 'is', null); agentNames = Object.fromEntries((data || []).map((x: any) => [x.agent_code, x.full_name || x.agent_code])); }
      return agentNames![m.owner_code] || m.owner_code;
    };

    if (fn === 'me') {
      const [nums, { data: acc }, { data: exps }, wzId] = await Promise.all([all(), db.from('wa_access').select('session_id,profile_id'),
        db.from('profiles').select('id,full_name,expert_code').eq('role', 'expert').eq('active', true).order('full_name'), syncUser(me).catch(() => null)]);
      const vis = myAllowed === 'all' ? nums : nums.filter((n: any) => myAllowed.includes(n.id));
      const expName = Object.fromEntries((exps || []).map((e: any) => [e.id, e.full_name || e.expert_code]));
      const list = [];
      for (const n of vis) { const m = MAP.find((x) => x.session_id === n.id);
        list.push({ ...n, owner_kind: m ? m.owner_kind : null, owner_code: m ? m.owner_code : null, owner: await ownerName(m), canManage: mayManage(n.id),
          shared: (acc || []).filter((a: any) => a.session_id === n.id).map((a: any) => ({ id: a.profile_id, name: expName[a.profile_id] || 'Expert' })) }); }
      let agents: any[] = [];
      if (admin) {
        const { data: sp } = await db.from('profiles').select('agent_code,full_name').eq('role', 'sales').eq('active', true).order('full_name');
        agents = [...(sp || []).filter((x: any) => x.agent_code).map((x: any) => ({ kind: 'sales', code: x.agent_code, name: (x.full_name || x.agent_code) + ' · Cloud' })),
          ...(pStaff || []).filter((x: any) => x && x.id && !x.left && !x.demo).map((x: any) => ({ kind: 'cse', code: x.id, name: x.name + ' · Puttur' }))];
      }
      return out({ business: B, role: me.role, admin, mgr, canConnect: !!ownKind || admin, numbers: list, unmapped: admin ? nums.filter((n: any) => !MAP.find((m) => m.session_id === n.id)).length : 0,
        experts: (admin || mgr || ownKind) ? (exps || []).map((e: any) => ({ id: e.id, name: e.full_name || e.expert_code })) : [], agents, ready: !!wzId });
    }
    if (fn === 'map') { // management / Head of ops: say whose number this is
      if (!admin) throw new E(403, 'Only management or Head of operations can match numbers to agents.');
      const sid = String(body.sid || ''); const n = (await all()).find((x: any) => x.id === sid); if (!n) throw new E(404, 'Number not found');
      if (!body.owner_kind) { await db.from('wa_numbers').delete().eq('session_id', sid); }
      else {
        if (!['sales', 'cse'].includes(body.owner_kind) || !body.owner_code) throw new E(400, 'Pick the agent');
        await db.from('wa_numbers').upsert({ session_id: sid, label: n.label, phone: n.phone, owner_kind: body.owner_kind, owner_code: String(body.owner_code), updated_at: new Date().toISOString(), updated_by: me.id });
      }
      return out({ ok: true });
    }
    if (fn === 'connect') { // add a new WhatsApp number for me (or, for management, for an agent) and start it for the QR
      let kind = ownKind, code = ownCode;
      if (admin && body.owner_kind) { kind = body.owner_kind; code = body.owner_code; }
      if (!kind || !code) throw new E(403, 'Only sales agents and Puttur consultants connect their own WhatsApp (management can connect one for an agent).');
      const nm = kind === 'cse' ? staffName(code) : ((await db.from('profiles').select('full_name').eq('agent_code', code).limit(1)).data || [{}])[0].full_name || code;
      const r = await wz('POST', `/businesses/${B}/numbers`, { label: String(body.label || nm).slice(0, 60) });
      await db.from('wa_numbers').upsert({ session_id: r.id, label: r.label, owner_kind: kind, owner_code: code, updated_at: new Date().toISOString(), updated_by: me.id });
      return out({ ok: true, id: r.id });
    }
    if (['qr', 'status', 'pair', 'start', 'unlink', 'rename'].includes(fn)) {
      const sid = String(body.sid || ''); if (!mayManage(sid)) throw new E(403, 'Not your WhatsApp number');
      const P = `/businesses/${B}/numbers/${encodeURIComponent(sid)}`;
      if (fn === 'qr') return out(await wz('GET', P + '/qr'));
      if (fn === 'status') { const s = await wz('GET', P); if (s && s.phone) await db.from('wa_numbers').update({ phone: s.phone }).eq('session_id', sid); return out(s); }
      if (fn === 'pair') return out(await wz('POST', P + '/pairing-code', { phone: String(body.phone || '').replace(/\D/g, '') }));
      if (fn === 'start') return out(await wz('POST', P + '/start', {}));
      if (fn === 'unlink') return out(await wz('POST', P + '/unlink', {}));
      if (fn === 'rename') { const r = await wz('PUT', P, { label: String(body.label || '').slice(0, 60) }); await db.from('wa_numbers').update({ label: body.label }).eq('session_id', sid); return out(r); }
    }
    if (fn === 'share') { // give / take CV experts' access to a number
      const sid = String(body.sid || ''); if (!mayManage(sid)) throw new E(403, 'Not your WhatsApp number');
      const want = [...new Set((Array.isArray(body.ids) ? body.ids : []).map(String))];
      const { data: ex } = want.length ? await db.from('profiles').select('id').in('id', want).eq('role', 'expert') : { data: [] };
      const ok = (ex || []).map((x: any) => x.id);
      const { data: before } = await db.from('wa_access').select('profile_id').eq('session_id', sid);
      const prev = (before || []).map((x: any) => x.profile_id);
      await db.from('wa_access').delete().eq('session_id', sid).not('profile_id', 'in', `(${ok.length ? ok.join(',') : '00000000-0000-0000-0000-000000000000'})`);
      if (ok.length) await db.from('wa_access').upsert(ok.map((id: string) => ({ session_id: sid, profile_id: id, granted_by: me.id })));
      const touched = [...new Set([...prev, ...ok])];
      const { data: ps } = touched.length ? await db.from('profiles').select('id,username,full_name,role,ops_scope,agent_code,staff_id,active').in('id', touched) : { data: [] };
      for (const p of ps || []) await syncUser(p).catch(() => null);
      return out({ ok: true, shared: ok.length });
    }
    if (fn === 'people') { // who can be assigned a chat on this number
      const sid = String(body.sid || ''); if (!(await mayUse(sid))) throw new E(403, 'Not your WhatsApp number');
      const { data: us } = await db.from('wa_users').select('wz_user_id,wz_role,numbers,profile_id');
      const ids = (us || []).filter((u: any) => u.wz_role === 'manager' || (u.numbers || []).includes(sid)).map((u: any) => u.profile_id);
      const { data: ps } = ids.length ? await db.from('profiles').select('id,full_name,username').in('id', ids) : { data: [] };
      const nm = Object.fromEntries((ps || []).map((p: any) => [p.id, p.full_name || p.username]));
      return out((us || []).filter((u: any) => ids.includes(u.profile_id)).map((u: any) => ({ id: u.wz_user_id, name: nm[u.profile_id] || 'Staff' })));
    }
    if (fn === 'metaleads') { // Business analysis: new WhatsApp contacts per number and IST day; source 'ad' = Meta (click-to-WhatsApp) lead
      if (!admin && !mgr) throw new E(403, 'Only management, Head of operations and the Puttur manager can see WhatsApp leads by agent.');
      const okDay = (x: unknown) => /^\d{4}-\d{2}-\d{2}$/.test(String(x || ''));
      const from = okDay(body.from) ? String(body.from) : '', to = okDay(body.to) ? String(body.to) : '';
      if (!from || !to || from > to) throw new E(400, 'Pick the dates');
      const vis = (await all()).filter((n: any) => myAllowed === 'all' || myAllowed.includes(n.id));
      const lr = await wz('GET', `/businesses/${B}/app/leads`); // as the business owner: every number
      const leads: any[] = (lr && lr.leads) || [];
      const ist = (t: string) => new Date(new Date(t).getTime() + 330 * 60000).toISOString().slice(0, 10);
      const days: Record<string, Record<string, { ad: number; other: number }>> = {};
      let oldest = '';
      for (const l of leads) {
        if (!l.first_at || !l.session_id) continue;
        const d = ist(l.first_at); if (!oldest || d < oldest) oldest = d;
        if (d < from || d > to || !vis.find((n: any) => n.id === l.session_id)) continue;
        const k = (days[l.session_id] = days[l.session_id] || {}); const c = (k[d] = k[d] || { ad: 0, other: 0 });
        if (l.source === 'ad') c.ad++; else c.other++;
      }
      const numbers = [];
      for (const n of vis) { const m = MAP.find((x) => x.session_id === n.id);
        numbers.push({ sid: n.id, label: n.label || '', phone: n.phone || '', status: n.status || '', owner_kind: m ? m.owner_kind : null, owner_code: m ? m.owner_code : null, owner: await ownerName(m) }); }
      return out({ from, to, numbers, days, capped: leads.length >= 2000 && !!oldest && oldest > from, oldest });
    }
    if (fn === 'app') { // the WhatsEaze app itself (inbox, leads, labels, follow-ups, analytics), as this person's login
      const path = String(body.path || '').replace(/^\/+/, ''), method = String(body.method || 'GET').toUpperCase();
      if (!APP_PATHS.test(path) || !['GET', 'POST', 'PUT', 'DELETE'].includes(method)) throw new E(404, 'Not available');
      const sid = body.sid ? String(body.sid) : '';
      if (sid && !(await mayUse(sid))) throw new E(403, 'Not your WhatsApp number');
      const isFU = /^followup/.test(path);
      if (isFU && me.role === 'expert') throw new E(403, 'Follow-ups are for agents, the manager and management.');
      if (/^labels/.test(path) && method !== 'GET' && !admin && !mgr) throw new E(403, 'Only management or the Puttur manager can change labels.');
      const wzId = br && !sid ? await branchUser(br) : await syncUser(me);
      if (!wzId) throw new E(403, me.role === 'expert' ? 'No WhatsApp number has been shared with you yet.' : mgr ? 'No Puttur consultant has a WhatsApp number linked yet.' : 'Connect your WhatsApp number first.');
      let payload = body.body;
      const mine = myAllowed === 'all' ? null : myAllowed;
      if (path.startsWith('followup-rules') && mine && method !== 'GET') {
        const toggle = method === 'PUT' && payload && Object.keys(payload).length === 1 && 'enabled' in payload;
        if (method !== 'POST') { // change / delete only rules that cover my numbers alone
          const id = path.split('/')[1]; const cur = await wz('GET', `/businesses/${B}/app/followup-rules`, undefined, { 'X-CRM-User': wzId });
          const r = ((cur && cur.rules) || []).find((x: any) => x.id === id);
          if (!r || !r.session_ids || !r.session_ids.length || !r.session_ids.every((s: string) => mine.includes(s))) throw new E(403, 'This automatic follow-up covers numbers that are not yours.');
        }
        if (method !== 'DELETE' && !toggle && payload) { // never "all numbers" for an agent
          const ask = Array.isArray(payload.sessionIds) ? payload.sessionIds.filter((s: string) => mine.includes(s)) : [];
          payload = { ...payload, sessionIds: ask.length ? ask : mine };
        }
      }
      const qs = body.query && typeof body.query === 'object' ? '?' + new URLSearchParams(Object.entries(body.query).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => [k, String(v)])).toString() : '';
      const H: Record<string, string> = { 'X-CRM-User': wzId }; if (sid) H['X-WZ-Number'] = sid;
      const t1 = Date.now();
      const r = await wz(method, `/businesses/${B}/app/${path}${qs === '?' ? '' : qs}`, payload, H, true) as Response;
      console.log('wa', tag, r.status, 'hq', t1 - t0, 'ms · whatseaze', Date.now() - t1, 'ms');
      const ct = r.headers.get('content-type') || 'application/octet-stream';
      if (!/json/.test(ct)) return new Response(r.body, { status: r.status, headers: { ...cors, 'Content-Type': ct, 'Cache-Control': 'private, max-age=3600' } });
      let j: any = await r.json().catch(() => ({}));
      if (r.ok && path === 'followup-rules' && method === 'GET' && mine) j = { ...j, rules: (j.rules || []).filter((x: any) => x.session_ids && x.session_ids.length && x.session_ids.every((s: string) => mine.includes(s))) };
      return out(j, r.status);
    }
    throw new E(400, 'Unknown request');
  } catch (e) {
    const st = (e as any).status || 500;
    console.log('wa', tag, 'error', st, Date.now() - t0, 'ms');
    return out({ error: st === 500 ? 'Server error: ' + String((e as Error).message || e) : (e as Error).message }, st);
  }
});
