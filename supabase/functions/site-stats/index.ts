// Skilleaze HQ · website analytics bridge (management only).
// The HQ Marketing → Website page calls this with the signed-in HQ login. It checks the login is an
// active management profile, then asks the skilleaze.com analytics database (the old skilleaze.com/admin
// data) with the HQ bridge account. The bridge password lives only in the private table site_bridge
// (RLS on, no policies: only this function's service role can read it); it never reaches a browser.
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const out = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
// skilleaze.com analytics project (public URL + publishable key, the same ones the website ships)
const SITE_URL = 'https://ojshkwpvkzrkiwannqkk.supabase.co';
const SITE_KEY = 'sb_publishable_m8RvHOepsDfqbMQxLDH_NA_qfv6Vc5G';
const BRIDGE_USER = 'hq-bridge';
const RPCS = new Set(['sk_admin_stats', 'sk_admin_geo', 'sk_insights']);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
    const jwt = (req.headers.get('Authorization') || '').replace('Bearer ', '');
    const { data: { user } } = await admin.auth.getUser(jwt);
    if (!user) return out({ error: 'Not signed in' }, 401);
    const { data: me } = await admin.from('profiles').select('role,active').eq('id', user.id).single();
    if (!me || !me.active || me.role !== 'management') return out({ error: 'Only management can open website analytics' }, 403);
    const { data: b } = await admin.from('site_bridge').select('k').eq('id', 1).single();
    if (!b || !b.k) return out({ error: 'Website link not set up yet' }, 500);
    const { fn, args } = await req.json().catch(() => ({}));
    const a = (args && typeof args === 'object') ? args : {};
    const H = { apikey: SITE_KEY, Authorization: 'Bearer ' + SITE_KEY, 'Content-Type': 'application/json' };
    let r: Response;
    if (fn === 'gsc') {
      r = await fetch(SITE_URL + '/functions/v1/gsc-insights', { method: 'POST', headers: H,
        body: JSON.stringify({ user: BRIDGE_USER, pass: b.k, site: a.site === 'cv' ? 'cv' : 'web', from: a.from, to: a.to }) });
    } else if (RPCS.has(fn)) {
      const body: Record<string, unknown> = { p_user: BRIDGE_USER, p_pass: b.k, p_from: a.p_from ?? null, p_to: a.p_to ?? null };
      if (fn === 'sk_insights') body.p_site = a.p_site === 'cv' ? 'cv' : 'web';
      r = await fetch(SITE_URL + '/rest/v1/rpc/' + fn, { method: 'POST', headers: H, body: JSON.stringify(body) });
    } else return out({ error: 'Unknown request' }, 400);
    const t = await r.text();
    return new Response(t, { status: r.status, headers: { ...cors, 'Content-Type': 'application/json' } });
  } catch (e) { return out({ error: 'Server error: ' + String((e as Error).message || e) }, 500); }
});
