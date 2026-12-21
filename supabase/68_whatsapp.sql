-- 68 · WhatsApp (WhatsEaze) inside Skilleaze HQ · 21 Dec 2026. Safe to run again.
-- The HQ app never talks to WhatsEaze directly: the edge function `whatsapp` does, with the secret WHATSEAZE_CRM_KEY,
-- and decides who may use which number from these tables. RLS on with no policies = only the edge function (service role) reads them.
create table if not exists wa_numbers (
  session_id  text primary key,                 -- WhatsEaze number id
  label       text,
  phone       text,
  owner_kind  text check (owner_kind in ('sales', 'cse')),   -- Cloud sales agent or Puttur career consultant
  owner_code  text,                             -- agent_code (sales) or staff_id (cse)
  updated_at  timestamptz not null default now(),
  updated_by  uuid
);
create table if not exists wa_access (            -- numbers an agent shared with a CV expert
  session_id  text not null references wa_numbers(session_id) on delete cascade,
  profile_id  uuid not null references profiles(id) on delete cascade,
  granted_by  uuid,
  granted_at  timestamptz not null default now(),
  primary key (session_id, profile_id)
);
create table if not exists wa_users (             -- HQ login ↔ WhatsEaze login (made by the edge function)
  profile_id  uuid primary key references profiles(id) on delete cascade,
  wz_user_id  text not null,
  wz_role     text,
  numbers     text[] not null default '{}',
  synced_at   timestamptz not null default now()
);
alter table wa_numbers enable row level security;
alter table wa_access enable row level security;
alter table wa_users enable row level security;
select 'ok' as whatsapp_tables_ready;
