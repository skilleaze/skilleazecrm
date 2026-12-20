// Skilleaze HQ → LIVEEZE admin sync.
// The Puttur team (consultants, Puttur manager, management) can add LIVEEZE enquiries and orders in HQ
// (orders/enquiries with extra.brand = 'liveeze'). This copies all of them to the Liveeze admin
// (skilleaze.com analytics project, lz_hq_sync) as the website admin account 'hq-bridge'. Idempotent: every run
// sends the full LIVEEZE list (it is small), so a missed run is caught up by the next one.
// Called by the app right after a LIVEEZE save (HQ login JWT) and by pg_cron (header x-hq-key = site_bridge key).
// Body {fn:'ads', brand} returns that brand's ad spend (lz_hq_ads / bz_hq_ads) for HQ's brand mode.
// BRANDEEZE works the same way (extra.brand = 'brandeeze' → bz_hq_sync / bz_hq_staff / bz_hq_ads in the same project).
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-hq-key', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const out = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });
const SITE_URL = 'https://ojshkwpvkzrkiwannqkk.supabase.co';
const SITE_KEY = 'sb_publishable_m8RvHOepsDfqbMQxLDH_NA_qfv6Vc5G';
const istDay = (ms: number) => new Date(ms + 5.5 * 3600e3).toISOString().slice(0, 10);
const BR: Record<string, string> = { liveeze: 'lz', brandeeze: 'bz' };
const VIA: Record<string, string> = { haseeb: 'Skilleaze account - 1', inco: 'Indian company account', uae: 'UAE bank account', gwuae: 'Skilleaze Pay UAE', gateway: 'Indian payment gateway', paypal: 'PayPal' };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
    const { data: b } = await admin.from('site_bridge').select('k').eq('id', 1).single();
    if (!b || !b.k) return out({ error: 'Liveeze link not set up' }, 500);
    const hk = req.headers.get('x-hq-key') || '';
    let role = 'key';
    if (hk !== b.k) {
      const jwt = (req.headers.get('Authorization') || '').replace('Bearer ', '');
      const { data: { user } } = await admin.auth.getUser(jwt);
      if (!user) return out({ error: 'Not signed in' }, 401);
      const { data: me } = await admin.from('profiles').select('role,active').eq('id', user.id).single();
      if (!me || !me.active || !['cse', 'manager', 'management'].includes(me.role)) return out({ error: 'Not allowed' }, 403);
      role = me.role;
    }
    // LIVEEZE ad spend for HQ's LIVEEZE mode (read-only)
    const body = await req.json().catch(() => ({}));
    const H = { apikey: SITE_KEY, Authorization: 'Bearer ' + SITE_KEY, 'Content-Type': 'application/json' };
    // current Puttur sales team → Liveeze admin (agent picker for Puttur office ad spend)
    const { data: kv0 } = await admin.from('app_kv').select('value').eq('key', 'puttur').maybeSingle();
    const team = (((kv0 && kv0.value) || {}).staff || []).filter((x: any) => x && x.id && !x.left && !x.demo).map((x: any) => ({ id: x.id, name: x.name }));
    await Promise.all(Object.values(BR).map(px => fetch(SITE_URL + '/rest/v1/rpc/' + px + '_hq_staff', { method: 'POST', headers: H, body: JSON.stringify({ p_user: 'hq-bridge', p_pass: b.k, p: team }) }).catch(() => null)));
    // HQ Daily ads in a brand mode → that brand admin's Puttur office ad spend (Puttur manager / management only)
    if (body && body.fn === 'adPut') {
      if (role !== 'manager' && role !== 'management') return out({ error: 'Only the Puttur manager or management can save ad spend.' }, 403);
      const px = BR[body.brand]; if (!px) return out({ error: 'Unknown brand' }, 400);
      const nm = (id: string) => { const s0 = team.find((x: any) => x.id === id); return s0 ? s0.name : id; };
      const res: unknown[] = [];
      for (const row of (Array.isArray(body.rows) ? body.rows : []).slice(0, 40)) {
        const rr = await fetch(SITE_URL + '/rest/v1/rpc/' + px + '_hq_ad_put', { method: 'POST', headers: H, body: JSON.stringify({ p_user: 'hq-bridge', p_pass: b.k, p: { ...row, agent_name: nm(row.agent) } }) });
        const tt = await rr.text(); if (!rr.ok) return out({ error: tt, saved: res.length }, rr.status); res.push(JSON.parse(tt));
      }
      return out({ ok: true, saved: res.length });
    }
    if (body && body.fn === 'ads') {
      const px = BR[body.brand] || 'lz';
      const ra = await fetch(SITE_URL + '/rest/v1/rpc/' + px + '_hq_ads', { method: 'POST', headers: H, body: JSON.stringify({ p_user: 'hq-bridge', p_pass: b.k }) });
      return new Response(await ra.text(), { status: ra.status, headers: { ...cors, 'Content-Type': 'application/json' } });
    }
    // staff names (consultants) from app_kv.puttur.staff
    const P = (kv0 && kv0.value) || {};
    const staffName = (id: string) => { const s = (P.staff || []).find((x: any) => x.id === id); return s ? s.name : (id === 'MGR' || !id ? 'Puttur manager' : id); };
    // LIVEEZE orders
    const results: Record<string, unknown> = {};
    for (const brand of Object.keys(BR)) {
    const { data: ords, error: e1 } = await admin.from('orders').select('id,date,price,paid,pay_status,status,extra').eq('branch', 'puttur').eq('extra->>brand', brand);
    if (e1) throw e1;
    const orders = (ords || []).map((r: any) => {
      const x = r.extra || {}, price = +r.price || 0, paid = +r.paid || 0;
      const conf = (st: any) => !st || st === 'confirmed';
      const first = x.firstPaid != null ? +x.firstPaid : (x.balanceVia ? Math.max(0, paid - (+x.balanceAmt || 0)) : paid);
      const pays: any[] = [];
      if (first > 0 && conf(x.proofStatus)) pays.push({ label: 'first payment', amount: first, date: istDay(+x.payAt || +x.createdAt || Date.now()), method: VIA[x.via] || x.via || '' });
      const bal = x.balanceVia ? (+x.balanceAmt || Math.max(0, paid - first)) : 0;
      if (bal > 0 && conf(x.balanceProofStatus)) pays.push({ label: 'balance payment', amount: bal, date: istDay(+x.balanceAt || Date.now()), method: VIA[x.balanceVia] || x.balanceVia || '' });
      return { id: r.id, date: r.date, at: x.createdAt, name: x.name, phone: x.phone, services: x.services || [], amount: price,
        cancelled: r.pay_status === 'REFUNDED' || !!x.deleted, enquiry_id: x.enqId || '',
        note: 'Added in Skilleaze HQ by ' + staffName(x.bde || 'MGR') + (x.brief ? ' · ' + x.brief : ''), payments: pays };
    });
    // LIVEEZE enquiries (table + app_kv copy)
    const { data: enqT } = await admin.from('enquiries').select('id,name,phone,source,status,note,order_id,cse_id,extra').eq('extra->>brand', brand);
    const m = new Map<string, any>();
    (P.enquiries || []).filter((e: any) => e && e.brand === brand).forEach((e: any) => m.set(e.id, e));
    (enqT || []).forEach((r: any) => { const e = { ...(r.extra || {}), id: r.id, name: r.name ?? (r.extra || {}).name, phone: r.phone ?? (r.extra || {}).phone, source: r.source ?? (r.extra || {}).source, status: r.status ?? (r.extra || {}).status, note: r.note ?? (r.extra || {}).note, orderId: r.order_id || (r.extra || {}).orderId, by: (r.extra || {}).by || r.cse_id }; const o = m.get(r.id); if (!o || (+e.updatedAt || 0) >= (+o.updatedAt || 0)) m.set(r.id, e); });
    const enquiries = [...m.values()].filter((e: any) => !e.deleted).map((e: any) => ({ id: e.id, at: e.createdAt, name: e.name, phone: e.phone, note: e.note || '', status: e.status, source: e.source,
      by_name: staffName(e.by), converted: !!e.orderId || e.status === 'CONFIRMED' }));
    const r = await fetch(SITE_URL + '/rest/v1/rpc/' + BR[brand] + '_hq_sync', { method: 'POST', headers: H,
      body: JSON.stringify({ p_user: 'hq-bridge', p_pass: b.k, p: { enquiries, orders } }) });
    const t = await r.text(); let j: unknown = t; try { j = JSON.parse(t); } catch (_) { /* text */ }
    if (!r.ok) return out({ error: brand + ': ' + t }, r.status);
    results[brand] = j;
    }
    return out(results);
  } catch (e) { return out({ error: 'Server error: ' + String((e as Error).message || e) }, 500); }
});
