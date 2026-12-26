-- 1) Keys table: only a key and its expiry, nothing else is stored
create table if not exists keys (
  key text primary key,
  expires_at timestamptz not null
);
create index if not exists keys_expires_idx on keys (expires_at);
alter table keys enable row level security;

-- 2) Optional: automatic cleanup every 30 minutes (run these two lines separately)
create extension if not exists pg_cron;
select cron.schedule('purge-expired-keys', '*/30 * * * *', 'delete from public.keys where expires_at < now()');

-- Protected script storage: one row per script, keyed by name.
create table if not exists protected_scripts (
  name text primary key,
  content text not null,
  updated_at timestamptz default now()
);
alter table protected_scripts enable row level security;

-- Supported games list shown on /loader. Edit this table (Table Editor) to
-- add/remove/reorder games -- the page always reads it live, no redeploy needed.
create table if not exists supported_games (
  id bigint generated always as identity primary key,
  name text not null,
  sort_order int not null default 0
);
alter table supported_games enable row level security;

-- seed with your current list (safe to run again -- only inserts if table is empty)
insert into supported_games (name, sort_order)
select * from (values
  ('Find The Anomaly', 1),
  ('Build a Ball', 2),
  ('Build an Army', 3),
  ('Half Punch', 4)
) as v(name, sort_order)
where not exists (select 1 from supported_games);
