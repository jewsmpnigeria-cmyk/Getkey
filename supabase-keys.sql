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
