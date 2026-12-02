-- supabase/017_site_settings.sql — Site-wide switches the admin sets from /admin (first one: the plaza's season look,
-- key 'plaza_season', value auto | winter | garden). Read and written only by the server. Safe to run again.

create table if not exists site_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);
alter table site_settings enable row level security; -- no policies: only the service role reads or writes it

notify pgrst, 'reload schema';
